'use strict';

const crypto = require('crypto');
const axios = require('axios');
const { sequelize, Order, OrderItem, Product, ProductVariant, InventoryMovementLog, Customer, Cart, CartItem, Wishlist } = require('../models');
const { Op } = require('sequelize');
const resolver = require('../services/paymentGatewayResolver');
const { sendOrderStatusNotification } = require('../services/emailService');

// Helper to check and alert administrators of low stock events
const checkAndNotifyLowStock = async (items) => {
  try {
    const variantIds = [...new Set(items.map(i => i.variantId).filter(Boolean))];
    const productIds = [...new Set(items.map(i => i.productId).filter(Boolean))];

    const [variants, products] = await Promise.all([
      variantIds.length > 0 ? ProductVariant.findAll({ where: { id: variantIds }, attributes: ['id', 'stock', 'sku'] }) : [],
      productIds.length > 0 ? Product.findAll({ where: { id: productIds }, attributes: ['id', 'stock', 'sku', 'name'] }) : []
    ]);

    const variantMap = new Map(variants.map(v => [v.id, v]));
    const productMap = new Map(products.map(p => [p.id, p]));

    for (const item of items) {
      let currentStock = 0;
      let name = item.productName || '';
      let sku = '';

      if (item.variantId) {
        const variant = variantMap.get(item.variantId);
        if (variant) {
          currentStock = variant.stock;
          sku = variant.sku;
        }
      } else {
        const product = productMap.get(item.productId);
        if (product) {
          currentStock = product.stock;
          sku = product.sku;
          if (!name) name = product.name;
        }
      }

      if (currentStock <= 10) {
        console.warn(`[InventoryAlert] LOW STOCK WARNING: SKU "${sku}" for product "${name}" has dropped to ${currentStock} units!`);
      }
    }
  } catch (err) {
    console.error('[InventoryAlert] Error verifying stock reorder alerts:', err.message);
  }
};

// Idempotent Refund function using the resolved gateway service
const initiateIdempotentRefund = async (orderId, paymentId, amount) => {
  try {
    // 1. Double check if refund log already exists (idempotency check)
    const existingLog = await InventoryMovementLog.findOne({
      where: { orderId, type: 'REFUND_OOS' }
    });
    if (existingLog) {
      console.log(`[Refund] Refund already processed for Order ID ${orderId}`);
      return;
    }

    const order = await Order.findByPk(orderId);
    if (!order) {
      console.error(`[Refund] Order with ID ${orderId} not found for refund`);
      return;
    }

    console.log(`[Refund] Initiating automatic refund of ${order.currency} ${amount} for Payment ID: ${paymentId}...`);
    
    // Resolve gateway and process refund
    const gateway = resolver.getGateway(order.currency);
    const refundResult = await gateway.refund(paymentId, amount);

    if (!refundResult.success) {
      throw new Error(`Refund failed on gateway: ${refundResult.status}`);
    }

    // Update order status and payment status to REFUNDED
    let currentTimeline = order.statusTimeline || {};
    if (typeof currentTimeline === 'string') {
      try { currentTimeline = JSON.parse(currentTimeline); } catch (e) { currentTimeline = {}; }
    }
    await order.update({
      status: 'REFUNDED',
      paymentStatus: 'REFUNDED',
      statusTimeline: {
        ...currentTimeline,
        REFUNDED: new Date().toISOString()
      }
    });

    // 2. Log refund to audit trail (only if order has a valid productId for FK)
    const firstItem = await OrderItem.findOne({ where: { orderId }, attributes: ['productId'] });
    if (firstItem?.productId) {
      await InventoryMovementLog.create({
        productId: firstItem.productId,
        orderId,
        quantity: 0,
        type: 'REFUND_OOS',
        reason: `Automated refund of ${order.currency} ${amount} completed successfully via gateway ref: ${refundResult.gatewayRef}.`
      });
    }
    console.log(`[Refund] Idempotent refund logged for Order ID ${orderId}`);
  } catch (err) {
    console.error(`[Refund] Error during refund of payment ${paymentId}:`, err.message);
  }
};

// Initiate payment details for a client using resolved currency gateway
const initiatePayment = async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'orderId is required' });
    }

    // Lookup order with customer details if available
    const order = await Order.findOne({
      where: { id: orderId },
      include: [
        { model: Customer, as: 'customer', attributes: ['id', 'name', 'email', 'phone'], required: false }
      ]
    });
    if (!order) {
      return res.status(404).json({ success: false, message: `Order ${orderId} not found` });
    }
    if (req.customer && order.customerId && order.customerId !== req.customer.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized to initiate payment for this order' });
    }

    if (order.status !== 'PENDING_PAYMENT') {
      return res.status(400).json({
        success: false,
        message: `Order is in '${order.status}' state, not PENDING_PAYMENT. Cannot initiate payment.`
      });
    }

    // Resolve gateway (Razorpay)
    const gateway = resolver.getGateway('INR');
    console.log(`[initiatePayment] Order ${order.orderNumber} | Currency: INR | Gateway: Razorpay`);

    let billingAddr = order.billingAddress;
    if (typeof billingAddr === 'string') {
      try { billingAddr = JSON.parse(billingAddr); } catch (e) {}
    }
    let shippingAddr = order.shippingAddress;
    if (typeof shippingAddr === 'string') {
      try { shippingAddr = JSON.parse(shippingAddr); } catch (e) {}
    }

    const isCodOrder = String(order.paymentMethod || '').toUpperCase().includes('COD');
    const payableAmount = isCodOrder
      ? Math.round(parseFloat(order.shippingAmount || 0))
      : Math.round(parseFloat(order.totalAmount || 0));

    if (!payableAmount || payableAmount <= 0) {
      return res.status(400).json({ success: false, message: 'Payable amount must be greater than zero' });
    }

    const gatewayOrder = await gateway.createOrder({
      amount: payableAmount,
      currency: 'INR',
      receipt: order.orderNumber,
      orderId: order.id,
      customer: order.customer,
      billingAddress: billingAddr,
      shippingAddress: shippingAddr,
    });

    console.log(`[initiatePayment] Gateway order created: ${gatewayOrder.gatewayRef} | Amount: ₹${payableAmount}${isCodOrder ? ' (COD Shipping)' : ''}`);

    // Update order with gateway references (keep status as PENDING_PAYMENT until verified)
    await order.update({
      razorpay_order_id: gatewayOrder.gatewayRef,
      paymentGatewayRef: gatewayOrder.gatewayRef,
    });

    res.json({
      success: true,
      gateway: 'razorpay',
      key: process.env.RAZORPAY_KEY_ID,
      amount: Math.round(payableAmount * 100),
      currency: 'INR',
      name: 'Twin A Apparels',
      description: isCodOrder
        ? `Shipping Charge for COD Order ${order.orderNumber}`
        : `Payment for Order ${order.orderNumber}`,
      order_id: gatewayOrder.gatewayRef,
    });
  } catch (err) {
    console.error('[initiatePayment] Error:', err.message, err.stack);
    res.status(err.status || 500).json({ success: false, ...(err.code ? { code: err.code } : {}), message: err.message || 'Internal server error during payment initiation' });
  }
};

// Normalized order update logic called after verified signature check
const processConfirmedPayment = async ({ orderQuery, gatewayPaymentId, signature, paymentAmount, gatewayType, gatewayTransactionRef, res }) => {
  const transaction = await sequelize.transaction();
  try {
    // 1. Configure InnoDB lock wait timeout for this transaction
    await sequelize.query('SET SESSION innodb_lock_wait_timeout = 5', { transaction });

    // 2. Find and lock the order row
    const order = await Order.findOne({
      where: orderQuery,
      include: [{ model: OrderItem, as: 'items' }],
      lock: transaction.LOCK.UPDATE,
      transaction
    });

    if (!order) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Order associated with payment not found' });
    }

    const isCodOrder = String(order.paymentMethod || '').toUpperCase().includes('COD');

    // 3. Webhook / Client Idempotency Check
    if ((order.status === 'PAID' && order.paymentStatus === 'PAID') || (isCodOrder && ['PENDING', 'CONFIRMED'].includes(order.status) && order.paymentStatus === 'PARTIAL')) {
      if (transaction && !transaction.finished) {
        await transaction.rollback();
      }
      return res.json({ success: true, status: order.status, message: 'Payment already processed previously (no-op)' });
    }
    if (order.status === 'EXPIRED' || order.status === 'CANCELLED') {
      if (transaction && !transaction.finished) {
        await transaction.rollback();
      }
      return res.status(400).json({ success: false, message: `Cannot confirm payment for ${order.status} order` });
    }

    // Verify duplicate payment ID check at order level (excluding current order)
    if (gatewayType === 'razorpay' && gatewayPaymentId) {
      const duplicatePayment = await Order.findOne({
        where: {
          razorpay_payment_id: gatewayPaymentId,
          id: { [Op.ne]: order.id }
        },
        transaction
      });
      if (duplicatePayment) {
        await transaction.rollback();
        return res.json({ success: true, message: 'Duplicate transaction ignored' });
      }
    }

    // 4. Gather and Sort items in consistent ascending order to prevent deadlocks
    const sortedItems = [...order.items].sort((a, b) => {
      if (a.productId !== b.productId) return a.productId - b.productId;
      return (a.variantId || 0) - (b.variantId || 0);
    });

    const lockedStock = {};
    let isInventoryValid = true;

    // 5. Lock and evaluate stock inside transaction (skip check if inventory was already deducted during order placement)
    if (!order.inventoryProcessed) {
      for (const item of sortedItems) {
        if (item.variantId) {
          const variant = await ProductVariant.findOne({
            where: { id: item.variantId },
            lock: transaction.LOCK.UPDATE,
            transaction
          });
          if (!variant || variant.stock < item.quantity) {
            isInventoryValid = false;
          }
          lockedStock[`v_${item.variantId}`] = variant;
        } else {
          const product = await Product.findOne({
            where: { id: item.productId },
            lock: transaction.LOCK.UPDATE,
            transaction
          });
          if (!product || product.stock < item.quantity) {
            isInventoryValid = false;
          }
          lockedStock[`p_${item.productId}`] = product;
        }
      }
    }

    // 6. Process stock deduction or initiate refund
    if (isInventoryValid) {
      // Deduct inventory if not already processed
      if (!order.inventoryProcessed) {
        for (const item of sortedItems) {
          if (item.variantId && lockedStock[`v_${item.variantId}`]) {
            await lockedStock[`v_${item.variantId}`].decrement('stock', { by: item.quantity, transaction });
            const parentProduct = await Product.findOne({
              where: { id: item.productId },
              lock: transaction.LOCK.UPDATE,
              transaction
            });
            if (parentProduct) {
              await parentProduct.decrement('stock', { by: item.quantity, transaction });
            }
          } else if (lockedStock[`p_${item.productId}`]) {
            await lockedStock[`p_${item.productId}`].decrement('stock', { by: item.quantity, transaction });
          }

          // Log movement
          await InventoryMovementLog.create({
            productId: item.productId,
            variantId: item.variantId || null,
            orderId: order.id,
            quantity: -item.quantity,
            type: 'ORDER_DEDUCTION',
            reason: `${gatewayType} payment confirmation: ${gatewayPaymentId}`
          }, { transaction });
        }
      }

      let currentTimeline = order.statusTimeline || {};
      if (typeof currentTimeline === 'string') {
        try { currentTimeline = JSON.parse(currentTimeline); } catch (e) { currentTimeline = {}; }
      }
      const nowIso = new Date().toISOString();
      const updatedTimeline = {
        ...currentTimeline,
        ...(isCodOrder ? { SHIPPING_PAID: nowIso } : { PAID: nowIso }),
        PENDING: currentTimeline.PENDING || (order.createdAt ? new Date(order.createdAt).toISOString() : nowIso)
      };

      // Update Order status (COD with shipping paid online -> PENDING + PARTIAL; full online -> PAID + PAID)
      await order.update({
        status: isCodOrder ? 'PENDING' : 'PAID',
        paymentStatus: isCodOrder ? 'PARTIAL' : 'PAID',
        razorpay_payment_id: gatewayPaymentId,
        razorpay_signature: signature || null,
        paymentGatewayRef: order.paymentGatewayRef || gatewayPaymentId,
        inventoryProcessed: true,
        statusTimeline: updatedTimeline
      }, { transaction });

      // Clear server-side cart items upon online payment confirmation (unless Buy Now order)
      const isBuyNowOrder = Boolean(order.notes && order.notes.includes('[BUY_NOW]'));
      const cartWhere = (!isBuyNowOrder && order.customerId) ? { customerId: order.customerId } : ((!isBuyNowOrder && order.sessionId) ? { sessionId: order.sessionId } : null);
      if (cartWhere) {
        const userCart = await Cart.findOne({ where: cartWhere, transaction });
        if (userCart) {
          await CartItem.destroy({ where: { cartId: userCart.id }, transaction });
        }
      }

      // Remove purchased products from customer's wishlist
      if (order.customerId && Array.isArray(sortedItems) && sortedItems.length > 0) {
        const purchasedProductIds = [...new Set(sortedItems.map(it => it.productId).filter(Boolean))];
        if (purchasedProductIds.length > 0) {
          await Wishlist.destroy({
            where: { customerId: order.customerId, productId: { [Op.in]: purchasedProductIds } },
            transaction
          });
        }
      }

      // Loyalty points removed
      await transaction.commit();

      // Post-commit async hooks (safely wrapped so no post-commit error crashes payment confirmation)
      try {
        checkAndNotifyLowStock(sortedItems).catch(console.error);
      } catch (lowStockErr) {
        console.error('[paymentController] Error checking low stock:', lowStockErr.message);
      }

      // Send confirmed order & payment receipt notification email to customer
      try {
        Order.findByPk(order.id, {
          include: [
            { model: OrderItem, as: 'items' },
            { model: Customer, as: 'customer', attributes: ['id', 'name', 'email'] }
          ]
        }).then(fullOrder => {
          if (fullOrder) {
            sendOrderStatusNotification(fullOrder, 'PAID', { notifyAdmin: true }).catch(err => console.error('[paymentController] Error sending order paid email:', err.message));
          }
        }).catch(err => console.error('[paymentController] Error fetching full order for email notification:', err.message));
      } catch (emailErr) {
        console.error('[paymentController] Error initiating email notification:', emailErr.message);
      }

      // Auto-push order to Shiprocket immediately upon payment confirmation
      if (process.env.SHIPROCKET_AUTO_PUSH !== 'false') {
        try {
          const { pushOrder } = require('../services/shiprocketService');
          const srRes = await pushOrder(order.id);
          console.log(`[Shiprocket] Auto-pushed order #${order.id} (SR Order: ${srRes.orderId}, Shipment: ${srRes.shipmentId})`);
        } catch (srErr) {
          console.error(`[Shiprocket] Auto-push error for order #${order.id}:`, srErr.message);
        }
      }

      return res.json({ success: true, status: isCodOrder ? 'PENDING' : 'PAID' });
    } else {
      // Inventory sold out before confirmation! Rollback & Refund
      await order.update({
        status: 'PAYMENT_RECEIVED_STOCK_FAILED',
        paymentStatus: 'PAID',
        razorpay_payment_id: gatewayPaymentId,
        paymentGatewayRef: order.paymentGatewayRef || gatewayPaymentId,
        inventoryProcessed: false
      }, { transaction });

      await transaction.commit();

      // Trigger automatic, idempotent refund asynchronously
      initiateIdempotentRefund(order.id, gatewayPaymentId, paymentAmount).catch(console.error);

      return res.json({
        success: false,
        status: 'PAYMENT_RECEIVED_STOCK_FAILED',
        message: 'One or more items sold out. Refund initiated.'
      });
    }
  } catch (err) {
    if (transaction && !transaction.finished) {
      try {
        await transaction.rollback();
      } catch (rbErr) {
        console.error('[processConfirmedPayment] Rollback error:', rbErr.message);
      }
    }
    console.error('[processConfirmedPayment] Error:', err);
    if (transaction && transaction.finished === 'commit') {
      return res.json({ success: true, status: isCodOrder ? 'PENDING' : 'PAID' });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// Webhook for Razorpay
const handleRazorpayWebhook = async (req, res) => {
  try {
    const signature = req.headers['x-razorpay-signature'] || '';
    const gateway = resolver.getGateway('INR');

    // 1. Signature Verification
    const isValid = await gateway.verifySignature(req.body, signature);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Razorpay webhook signature verification failed' });
    }

    const event = req.body.event;
    const payload = req.body.payload;

    console.log(`[RazorpayWebhook] Received event: ${event}`);

    // ── CASE 1: REFUND PROCESSED / CREATED ──────────────────────────────
    if (event === 'refund.processed' || event === 'refund.created') {
      const refundEntity = payload?.refund?.entity;
      const paymentId = refundEntity?.payment_id;
      const refundId = refundEntity?.id;
      const refundAmount = refundEntity?.amount ? refundEntity.amount / 100 : 0;

      if (paymentId) {
        const order = await Order.findOne({
          where: {
            [Op.or]: [
              { razorpay_payment_id: paymentId },
              { paymentGatewayRef: paymentId },
              ...(refundEntity?.notes?.orderId ? [{ id: refundEntity.notes.orderId }] : [])
            ]
          },
          include: [{ model: OrderItem, as: 'items' }]
        });

        if (order) {
          let currentTimeline = order.statusTimeline || {};
          if (typeof currentTimeline === 'string') {
            try { currentTimeline = JSON.parse(currentTimeline); } catch (e) { currentTimeline = {}; }
          }

          const updatedTimeline = {
            ...currentTimeline,
            refundStatus: 'COMPLETED',
            refundGatewayRef: refundId || paymentId,
            refundAmount: refundAmount || order.totalAmount,
            refundProcessedAt: new Date().toISOString()
          };

          // Replenish stock if order had inventoryProcessed === true
          if (order.inventoryProcessed) {
            for (const item of (order.items || [])) {
              if (item.variantId) {
                const variant = await ProductVariant.findByPk(item.variantId);
                if (variant) await variant.increment('stock', { by: item.quantity });
              }
              const product = await Product.findByPk(item.productId);
              if (product) await product.increment('stock', { by: item.quantity });

              await InventoryMovementLog.create({
                productId: item.productId,
                variantId: item.variantId || null,
                orderId: order.id,
                quantity: item.quantity,
                type: 'ORDER_CANCEL_RESTOCK',
                reason: `Razorpay webhook refund processed (${refundId || paymentId}). Stock replenished.`
              });
            }
          }

          await order.update({
            paymentStatus: 'REFUNDED',
            status: order.status === 'CANCELLED' ? 'CANCELLED' : 'REFUNDED',
            inventoryProcessed: false,
            statusTimeline: updatedTimeline
          });

          console.log(`[RazorpayWebhook] Order ${order.orderNumber} updated to REFUNDED successfully via webhook.`);
        }
      }
      return res.json({ success: true, message: 'Refund webhook processed' });
    }

    // ── CASE 2: PAYMENT CAPTURED / AUTHORIZED ───────────────────────────
    if (event === 'payment.captured' || event === 'order.paid' || (payload && payload.payment && !event)) {
      const paymentEntity = payload.payment?.entity;
      if (!paymentEntity) {
        return res.json({ success: true, message: 'Payment entity missing from webhook payload' });
      }

      const razorpayPaymentId = paymentEntity.id;
      const razorpayOrderId = paymentEntity.order_id;
      const paymentAmount = paymentEntity.amount / 100;

      return await processConfirmedPayment({
        orderQuery: { razorpay_order_id: razorpayOrderId },
        gatewayPaymentId: razorpayPaymentId,
        signature: signature,
        paymentAmount: paymentAmount,
        gatewayType: 'razorpay',
        res
      });
    }

    // ── CASE 3: PAYMENT FAILED ──────────────────────────────────────────
    if (event === 'payment.failed') {
      const paymentEntity = payload.payment?.entity;
      const razorpayOrderId = paymentEntity?.order_id;
      if (razorpayOrderId) {
        const order = await Order.findOne({ where: { razorpay_order_id: razorpayOrderId } });
        if (order && order.status === 'PENDING_PAYMENT') {
          await order.update({ paymentStatus: 'FAILED' });
        }
      }
      return res.json({ success: true, message: 'Payment failure logged' });
    }

    // Default: acknowledge other non-critical Razorpay events
    return res.json({ success: true, message: `Webhook event ${event || 'unknown'} acknowledged` });
  } catch (err) {
    console.error('[handleRazorpayWebhook] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};


// GET Admin revenue grouped by currency and gateway
const getPaymentSummary = async (req, res) => {
  try {
    const summary = await Order.findAll({
      where: { paymentStatus: 'PAID' },
      attributes: [
        'currency',
        [sequelize.fn('SUM', sequelize.col('totalAmount')), 'totalRevenue'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'transactionCount']
      ],
      group: ['currency'],
      raw: true
    });

    const refundedSummary = await Order.findAll({
      where: {
        [Op.or]: [
          { paymentStatus: { [Op.in]: ['REFUNDED', 'PARTIALLY_REFUNDED'] } },
          { status: 'REFUNDED' }
        ]
      },
      attributes: [
        'currency',
        [sequelize.fn('SUM', sequelize.col('totalAmount')), 'totalRefunded']
      ],
      group: ['currency'],
      raw: true
    });

    // Fetch details of recent transactions (including paid and refunded transactions)
    const { search } = req.query;
    const paymentWhere = {
      [Op.or]: [
        { paymentStatus: { [Op.in]: ['PAID', 'REFUNDED', 'PARTIALLY_REFUNDED', 'FAILED'] } },
        { status: { [Op.in]: ['PAID', 'REFUNDED', 'PAYMENT_RECEIVED_STOCK_FAILED'] } }
      ]
    };

    if (search && search.trim()) {
      const q = search.trim();
      paymentWhere[Op.and] = [
        {
          [Op.or]: [
            { orderNumber: { [Op.like]: `%${q}%` } },
            { id: { [Op.like]: `%${q}%` } },
            { paymentGatewayRef: { [Op.like]: `%${q}%` } },
            { razorpay_payment_id: { [Op.like]: `%${q}%` } }
          ]
        }
      ];
    }

    const recentPayments = await Order.findAll({
      where: paymentWhere,
      order: [['createdAt', 'DESC']],
      limit: 500,
      include: [
        { model: Customer, as: 'customer', attributes: ['id', 'name', 'email'] }
      ]
    });

    res.json({
      success: true,
      summary: summary.map(item => ({
        currency: item.currency,
        totalRevenue: parseFloat(item.totalRevenue || 0),
        transactionCount: parseInt(item.transactionCount || 0),
        gateway: 'Razorpay'
      })),
      refundedSummary: refundedSummary.map(item => ({
        currency: item.currency,
        totalRefunded: parseFloat(item.totalRefunded || 0)
      })),
      payments: recentPayments.map(p => ({
        id: p.id,
        orderNo: p.orderNumber,
        amount: parseFloat(p.totalAmount),
        currency: p.currency,
        method: p.paymentMethod,
        ref: p.razorpay_payment_id || p.paymentGatewayRef || 'N/A',
        status: p.paymentStatus || p.status,
        paymentStatus: p.paymentStatus,
        orderStatus: p.status,
        customerName: p.customer?.name || 'Guest / Customer',
        customerEmail: p.customer?.email || 'N/A',
        date: p.createdAt
      }))
    });
  } catch (err) {
    console.error('[getPaymentSummary] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// Razorpay (INR) payment verification endpoint
const verifyPayment = async (req, res) => {
  try {
    const { orderId, razorpayPaymentId, razorpayOrderId, razorpaySignature, orderRef } = req.body;

    if (!orderId) {
      return res.status(400).json({ 
        success: false, 
        message: 'orderId is required for payment verification' 
      });
    }

    // Fetch the order
    const order = await Order.findOne({ where: { id: orderId }, include: [{ model: OrderItem, as: 'items' }] });
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const isCodOrder = String(order.paymentMethod || '').toUpperCase().includes('COD');

    // If order is already paid (or COD shipping already paid), return success immediately
    if ((order.status === 'PAID' && order.paymentStatus === 'PAID') || (isCodOrder && ['PENDING', 'CONFIRMED'].includes(order.status) && order.paymentStatus === 'PARTIAL')) {
      return res.json({ success: true, status: order.status, message: 'Order payment already verified' });
    }
    if (order.status !== 'PENDING_PAYMENT') {
      return res.status(400).json({ success: false, message: `Order is in '${order.status}' state and cannot be verified` });
    }

    // ── RAZORPAY / INR ORDER VERIFICATION ─────────────────────────────
    if (!razorpayPaymentId || !razorpayOrderId || !razorpaySignature) {
      return res.status(400).json({ 
        success: false, 
        message: 'razorpayPaymentId, razorpayOrderId, and razorpaySignature are all required for INR payment verification' 
      });
    }

    // Strictly verify order ID matches recorded razorpay_order_id
    if (!order.razorpay_order_id || order.razorpay_order_id !== razorpayOrderId) {
      return res.status(400).json({ success: false, message: 'Razorpay order mismatch for this order record' });
    }

    // Strictly verify signature using HMAC-SHA256 and constant-time comparison
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      return res.status(500).json({ success: false, message: 'Payment gateway secret not configured' });
    }

    const body = razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(body)
      .digest('hex');

    const expectedBuf = Buffer.from(expectedSignature, 'utf8');
    const providedBuf = Buffer.from(String(razorpaySignature).trim(), 'utf8');

    if (expectedBuf.length !== providedBuf.length || !crypto.timingSafeEqual(expectedBuf, providedBuf)) {
      return res.status(400).json({ success: false, message: 'Invalid payment signature' });
    }

    return await processConfirmedPayment({
      orderQuery: { id: orderId },
      gatewayPaymentId: razorpayPaymentId,
      signature: razorpaySignature,
      paymentAmount: isCodOrder ? parseFloat(order.shippingAmount || 0) : parseFloat(order.totalAmount),
      gatewayType: 'razorpay',
      res
    });
  } catch (err) {
    console.error('[verifyPayment] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// In-memory cache for IP country lookups
const ipCountryCache = new Map();

// Geolocation auto-detection & country restriction handler
const detectGeoLocation = async (req, res) => {
  try {
    const overrideGeo = req.query.geo ? String(req.query.geo).toUpperCase() : null;
    const cfCountry = req.headers['cf-ipcountry'] ? String(req.headers['cf-ipcountry']).toUpperCase() : null;
    const xCountry = req.headers['x-appengine-country'] || req.headers['x-country-code'] || req.headers['cloudfront-viewer-country'];

    let countryCode = overrideGeo || cfCountry || (xCountry ? String(xCountry).toUpperCase() : null);

    // Extract client IP (handle comma-separated proxies)
    const rawIp = req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '';
    const clientIp = rawIp.split(',')[0].trim().replace(/^::ffff:/, '');

    if (!countryCode) {
      const isLocalOrPrivate = !clientIp ||
        clientIp === '127.0.0.1' ||
        clientIp === '::1' ||
        clientIp === 'localhost' ||
        clientIp.startsWith('10.') ||
        clientIp.startsWith('192.168.') ||
        /^172\.(1[6-9]|2\d|3[01])\./.test(clientIp);

      if (isLocalOrPrivate) {
        countryCode = 'IN'; // Local development default
      } else if (ipCountryCache.has(clientIp)) {
        countryCode = ipCountryCache.get(clientIp);
      } else {
        try {
          const geoRes = await axios.get(`http://ip-api.com/json/${clientIp}?fields=countryCode`, { timeout: 1500 });
          if (geoRes.data?.countryCode) {
            countryCode = String(geoRes.data.countryCode).toUpperCase();
            ipCountryCache.set(clientIp, countryCode);
          }
        } catch {
          countryCode = 'IN';
        }
      }
    }

    if (!countryCode) {
      countryCode = 'IN';
    }

    return res.json({
      success: true,
      countryCode: 'IN',
      countryName: 'India',
      currency: 'INR',
      gateway: 'razorpay',
      isAllowed: true
    });
  } catch (err) {
    console.error('[detectGeoLocation] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  detectGeoLocation,
  initiatePayment,
  handleRazorpayWebhook,
  getPaymentSummary,
  verifyPayment,
  verifyRazorpayPayment: verifyPayment, // Backward compatibility alias
};


