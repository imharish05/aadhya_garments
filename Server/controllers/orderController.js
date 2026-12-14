const { couponReason, couponDiscount } = require('../services/couponRules');
'use strict';
const { sequelize, Order, OrderItem, Product, ProductVariant, Customer, Coupon, Cart, CartItem, InventoryMovementLog, SiteSetting, Category, Review, Wishlist } = require('../models');
const { Op } = require('sequelize');
const { v4: uuidv4 } = require('uuid');
const { sendOrderStatusNotification } = require('../services/emailService');
const currencyRateService = require('../services/currencyRateService');
const { toAbsoluteUrl } = require('../utils/imageUrl');
const { validatePhoneNumber } = require('../utils/phoneValidation');
const locationService = require('../services/locationService');

const orderItemInclude = {
  model: OrderItem,
  as: 'items',
  required: false,
  include: [
    {
      model: ProductVariant,
      as: 'variant',
      attributes: ['id', 'sku', 'image', 'attributes', 'gstRate'],
      required: false
    },
    {
      model: Product,
      as: 'product',
      attributes: ['id', 'name', 'sku', 'images', 'defaultProductImage', 'slug', 'categoryId', 'gstRate'],
      required: false,
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name'], required: false },
        { model: ProductVariant, as: 'variants', attributes: ['id', 'sku', 'image', 'attributes', 'gstRate'], required: false }
      ]
    }
  ]
};

const formatOrder = (order, req) => {
  if (!order) return order;
  const json = typeof order.toJSON === 'function' ? order.toJSON() : { ...order };
  if (Array.isArray(json.items)) {
    json.items = json.items.map(item => {
      // Resolve proper GST rate for item
      item.gstRate = item.gstRate || item.variant?.gstRate || item.product?.gstRate || (json.taxRate !== undefined && json.taxRate !== null ? `${json.taxRate}%` : '0%');

      // Prioritize variant-specific image
      let variantImg = item.variant?.image || item.variantImage || null;

      // Fallback: If variant not directly attached but product has variants, match by variantId or selectedVariant
      if (!variantImg && item.product?.variants && Array.isArray(item.product.variants)) {
        const found = item.product.variants.find(v => {
          if (item.variantId && v.id === item.variantId) return true;
          if (v.image && item.selectedVariant && typeof item.selectedVariant === 'object') {
            try {
              const sv = typeof v.attributes === 'string' ? JSON.parse(v.attributes) : v.attributes;
              return JSON.stringify(sv) === JSON.stringify(item.selectedVariant);
            } catch (e) {
              return false;
            }
          }
          return false;
        });
        if (found?.image) variantImg = found.image;
        if (!item.gstRate && found?.gstRate) item.gstRate = found.gstRate;
      }

      // Default product fallback image
      const productImg = item.productImage || item.image || item.product?.defaultProductImage || (Array.isArray(item.product?.images) ? item.product.images[0] : null);

      const resolvedDisplayImg = variantImg || productImg || '';

      if (item.variant?.image) item.variant.image = toAbsoluteUrl(item.variant.image, req);
      if (item.variantImage) item.variantImage = toAbsoluteUrl(item.variantImage, req);
      if (item.productImage) item.productImage = toAbsoluteUrl(item.productImage, req);
      if (item.image) item.image = toAbsoluteUrl(item.image, req);

      item.displayImage = toAbsoluteUrl(resolvedDisplayImg, req);

      if (variantImg) {
        item.variantImage = toAbsoluteUrl(variantImg, req);
        item.image = toAbsoluteUrl(variantImg, req);
        item.productImage = toAbsoluteUrl(variantImg, req);
      }

      return item;
    });
  }

  return json;
};

const getAll = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, customerId, search } = req.query;
    const { Op } = require('sequelize');

    const where = {};

    const validOrderList = [
      { paymentStatus: { [Op.in]: ['PAID', 'REFUNDED', 'PARTIALLY_REFUNDED'] } },
      { paymentMethod: { [Op.in]: ['COD', 'Cash on Delivery', 'Cash on Delivery (COD)'] } },
      { paymentMethod: { [Op.like]: '%COD%' } },
      { status: { [Op.in]: ['PAID', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'OUT_FOR_DELIVERY', 'REFUNDED'] } }
    ];

    if (status) {
      if (status === 'PENDING' || status === 'New Orders') {
        where[Op.and] = [
          { [Op.or]: validOrderList },
          { status: { [Op.in]: ['PENDING', 'PENDING_PAYMENT', 'PAID', 'PAYMENT_RECEIVED_STOCK_FAILED'] } }
        ];
      } else {
        where.status = status;
      }
    } else {
      where[Op.or] = validOrderList;
    }

    if (customerId) where.customerId = customerId;
    if (search) {
      where[Op.or] = [
        { orderNumber: { [Op.like]: `%${search}%` } },
        { id: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await Order.findAndCountAll({
      where,
      distinct: true,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [['createdAt', 'DESC']],
      include: [
        { model: Customer, as: 'customer', attributes: ['id', 'name', 'email', 'phone'], required: false },
        orderItemInclude,
      ],
    });
    const p = Math.max(1, parseInt(page, 10));
    const l = Math.max(1, parseInt(limit, 10));
    const formattedOrders = rows.map(o => formatOrder(o, req));
    res.json({ success: true, orders: formattedOrders, total: count, page: p, limit: l, totalPages: Math.ceil(count / l) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const { Op } = require('sequelize');

    const orders = await Order.findAll({
      where: {
        customerId: req.customer.id,
        [Op.or]: [
          { paymentStatus: { [Op.in]: ['PAID', 'REFUNDED', 'REFUND_PENDING'] } },
          { paymentMethod: 'Cash on Delivery (COD)' },
          { paymentMethod: 'COD' },
          { status: { [Op.in]: ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'REFUNDED', 'CANCELLED'] } }
        ]
      },
      order: [['createdAt', 'DESC']],
      include: [
        orderItemInclude,
      ],
    });
    const formattedOrders = orders.map(o => formatOrder(o, req));
    res.json({ success: true, orders: formattedOrders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getMyOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, customerId: req.customer.id },
      include: [
        orderItemInclude,
        { model: Coupon, as: 'coupon' },
      ],
    });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    const formatted = formatOrder(order, req);

    // Annotate each item with whether this customer has already reviewed the product
    if (Array.isArray(formatted.items) && formatted.items.length > 0) {
      const productIds = [...new Set(formatted.items.map(it => it.productId).filter(Boolean))];
      if (productIds.length > 0) {
        const userReviews = await Review.findAll({
          where: { customerId: req.customer.id, productId: { [Op.in]: productIds } },
          attributes: ['id', 'productId', 'rating', 'isApproved']
        });
        const reviewMap = new Map(userReviews.map(r => [r.productId, r]));
        formatted.items = formatted.items.map(it => {
          const rev = reviewMap.get(it.productId);
          return {
            ...it,
            hasReviewed: Boolean(rev),
            reviewApproved: rev ? Boolean(rev.isApproved) : false
          };
        });
      }
    }

    res.json({ success: true, order: formatted });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const isNumeric = /^\d+$/.test(req.params.id);
    const where = isNumeric ? { id: req.params.id } : { orderNumber: req.params.id };
    const order = await Order.findOne({
      where,
      include: [
        { model: Customer, as: 'customer', attributes: ['id', 'name', 'email', 'phone'] },
        orderItemInclude,
        { model: Coupon, as: 'coupon' },
      ],
    });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    // Auto-sync with Shiprocket if not yet pushed
    if (!order.shiprocketOrderId && !['CANCELLED', 'REFUNDED', 'PENDING_PAYMENT'].includes(order.status) && (order.paymentStatus === 'PAID' || String(order.paymentMethod || '').includes('COD')) && process.env.SHIPROCKET_AUTO_PUSH !== 'false') {
      try {
        const srRes = await shiprocketService.pushOrder(order.id);
        if (srRes && srRes.orderId) {
          order.shiprocketOrderId = String(srRes.orderId);
          order.shiprocketShipmentId = String(srRes.shipmentId);
        }
      } catch (srErr) {
        console.warn(`[getOne] Auto-push to Shiprocket warning for Order #${order.id}:`, srErr.message);
      }
    }

    res.json({ success: true, order: formatOrder(order, req) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const trackOrder = async (req, res) => {
  try {
    const { identifier } = req.params;
    const isNum = !isNaN(identifier) && !isNaN(parseInt(identifier, 10)) && String(parseInt(identifier, 10)) === String(identifier).trim();

    const whereClause = isNum
      ? { [Op.or]: [{ id: parseInt(identifier, 10) }, { orderNumber: identifier }] }
      : { orderNumber: identifier };

    const order = await Order.findOne({
      where: whereClause,
      include: [
        { model: Customer, as: 'customer', attributes: ['id', 'name', 'email', 'phone'] },
        orderItemInclude,
        { model: Coupon, as: 'coupon' },
      ],
    });

    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    // IDOR Protection: Verify ownership or access credentials
    const reqSessionId = req.cookies?.sessionId || req.headers['x-session-id'];
    const isCustomerOwner = req.customer && order.customerId && req.customer.id === order.customerId;
    const isGuestSessionOwner = order.sessionId && reqSessionId && order.sessionId === reqSessionId;
    const isAdmin = Boolean(req.admin);

    if (isNum) {
      if (!isCustomerOwner && !isGuestSessionOwner && !isAdmin) {
        return res.status(404).json({ success: false, message: 'Order not found' });
      }
    } else {
      if (order.customerId && !isCustomerOwner && !isGuestSessionOwner && !isAdmin) {
        const qEmail = (req.query.email || '').trim().toLowerCase();
        const qPhone = (req.query.phone || '').trim().replace(/[^0-9]/g, '');
        const orderPhone = (order.shippingAddress?.phone || '').replace(/[^0-9]/g, '');
        const orderEmail = (order.customer?.email || order.billingAddress?.email || '').trim().toLowerCase();

        const matchesContact = (qEmail && qEmail === orderEmail) || (qPhone && orderPhone && orderPhone.endsWith(qPhone.slice(-10)));
        if (!matchesContact) {
          return res.status(404).json({ success: false, message: 'Order not found' });
        }
      }
    }

    res.json({ success: true, order: formatOrder(order, req) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const placeOrder = async (req, res) => {
  console.log('[placeOrder] --- Place Order Triggered ---');
  console.log('[placeOrder] Customer authenticated:', req.customer ? `Yes (ID: ${req.customer.id})` : 'No (Guest)');
  console.log('[placeOrder] Header x-session-id:', req.headers['x-session-id']);
  const transaction = await sequelize.transaction();
  try {
    // 1. Force session lock wait timeout to protect against locking bottlenecks
    await sequelize.query('SET SESSION innodb_lock_wait_timeout = 5', { transaction });

    const { shippingAddress, billingAddress, paymentMethod, couponCode, isBuyNow, buyNowItem } = req.body;

    // Validate Indian pincode & state for shippingAddress (and billingAddress if provided)
    if (shippingAddress && shippingAddress.pincode) {
      const shipCheck = await locationService.validateAddressLocation({
        pincode: shippingAddress.pincode,
        state: shippingAddress.state,
        city: shippingAddress.city,
        strictCity: false
      });
      if (!shipCheck.valid) {
        await transaction.rollback();
        return res.status(400).json({ success: false, message: shipCheck.message });
      }
    }
    if (billingAddress && billingAddress.pincode) {
      const billCheck = await locationService.validateAddressLocation({
        pincode: billingAddress.pincode,
        state: billingAddress.state,
        city: billingAddress.city,
        strictCity: false
      });
      if (!billCheck.valid) {
        await transaction.rollback();
        return res.status(400).json({ success: false, message: billCheck.message });
      }
    }
    const isCod = paymentMethod === 'COD' || paymentMethod === 'Cash on Delivery (COD)' || (typeof paymentMethod === 'string' && paymentMethod.includes('Cash on Delivery'));

    // 2. Fetch server-side cart or process isolated Buy Now item
    let cart = null;
    let itemsToLock = [];

    if (isBuyNow && buyNowItem && buyNowItem.productId) {
      const p = await Product.findOne({ where: { id: buyNowItem.productId, isActive: true }, transaction });
      if (!p) {
        await transaction.rollback();
        return res.status(404).json({ success: false, message: 'Selected product is no longer available' });
      }
      let v = null;
      if (buyNowItem.variantId) {
        v = await ProductVariant.findOne({ where: { id: buyNowItem.variantId, productId: p.id }, transaction });
        if (!v) {
          await transaction.rollback();
          return res.status(404).json({ success: false, message: 'Selected product variant is no longer available' });
        }
      }
      const itemPrice = v && v.price ? parseFloat(v.price) : parseFloat(p.price);
      itemsToLock = [{
        productId: p.id,
        variantId: v ? v.id : null,
        quantity: Math.max(1, parseInt(buyNowItem.quantity, 10) || 1),
        price: itemPrice,
        name: p.name,
        image: v?.image || p.defaultProductImage || (Array.isArray(p.images) ? p.images[0] : '') || '',
        selectedVariant: v?.attributes || buyNowItem.selectedVariant || {}
      }];
    } else {
      let cartWhere = {};
      if (req.customer && req.customer.id) {
        cartWhere = { customerId: req.customer.id };
      } else {
        const sessionId = req.cookies?.sessionId || req.headers['x-session-id'];
        if (!sessionId) {
          await transaction.rollback();
          return res.status(400).json({ success: false, message: 'Cart session is missing' });
        }
        cartWhere = { sessionId };
      }

      cart = await Cart.findOne({
        where: cartWhere,
        include: [{
          model: CartItem,
          as: 'items',
          include: [
            { model: Product, as: 'product' },
            { model: ProductVariant, as: 'variant' }
          ]
        }],
        transaction
      });

      if (!cart || !cart.items || cart.items.length === 0) {
        await transaction.rollback();
        return res.status(400).json({ success: false, message: 'Cart is empty' });
      }

      itemsToLock = cart.items.map(item => ({
        productId: item.productId,
        variantId: item.variantId || null,
        quantity: item.quantity,
        price: parseFloat(item.priceAtAdd),
        name: item.product?.name || 'Product',
        image: item.variant?.image || item.variantImage || item.image || item.product?.defaultProductImage || item.product?.images?.[0] || '',
        selectedVariant: item.selectedVariant || {}
      }));
    }

    itemsToLock.sort((a, b) => {
      if (a.productId !== b.productId) return a.productId - b.productId;
      return (a.variantId || 0) - (b.variantId || 0);
    });

    // 4. Lock products/variants inside transaction
    const outOfStockItems = [];
    const lockedStock = {};

    for (const item of itemsToLock) {
      let currentStock = 0;
      if (item.variantId) {
        const variant = await ProductVariant.findOne({
          where: { id: item.variantId },
          lock: transaction.LOCK.UPDATE,
          transaction
        });
        if (!variant) {
          await transaction.rollback();
          return res.status(404).json({ success: false, message: `Product variant ${item.variantId} not found` });
        }
        currentStock = variant.stock;
        lockedStock[`v_${item.variantId}`] = variant;
        if (!lockedStock[`p_${item.productId}`]) {
          const parentProd = await Product.findByPk(item.productId, { transaction });
          if (parentProd) lockedStock[`p_${item.productId}`] = parentProd;
        }
        if (variant.image) {
          item.image = variant.image;
        }
        // If cart item didn't carry variant attributes, fill from the locked variant record
        if (!item.selectedVariant || Object.keys(item.selectedVariant).length === 0) {
          item.selectedVariant = variant.attributes || {};
        }
      } else {
        const product = await Product.findOne({
          where: { id: item.productId },
          lock: transaction.LOCK.UPDATE,
          transaction
        });
        if (!product) {
          await transaction.rollback();
          return res.status(404).json({ success: false, message: `Product ${item.productId} not found` });
        }
        currentStock = product.stock;
        lockedStock[`p_${item.productId}`] = product;
      }

      if (currentStock < item.quantity) {
        outOfStockItems.push({
          productId: item.productId,
          productName: item.name,
          availableStock: currentStock,
          requestedQty: item.quantity
        });
      }
    }

    // 5. If stock validation fails, rollback and return CHECKOUT_STOCK_CHANGED
    if (outOfStockItems.length > 0) {
      await transaction.rollback();
      return res.status(409).json({
        success: false,
        code: 'CHECKOUT_STOCK_CHANGED',
        items: outOfStockItems
      });
    }

    // 6. Calculate amounts
    let subtotal = itemsToLock.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    let discountAmount = 0;
    let couponId = null;
    let couponFreeShipping = false;

    if (couponCode) {
      const coupon = await Coupon.findOne({ where: { code: String(couponCode).trim().toUpperCase(), isActive: true }, transaction });
      if (coupon && !couponReason(coupon, subtotal)) {
        // Check per-person redemption limit
        const customerId = req.customer?.id || req.user?.id || req.user?.customerId || null;
        let limitExceeded = false;
        if (coupon.usageLimit !== null && coupon.usageLimit !== undefined && Number(coupon.usageLimit) > 0 && customerId) {
          const priorUsageCount = await Order.count({
            where: { customerId, couponId: coupon.id, status: { [Op.ne]: 'CANCELLED' } },
            transaction
          });
          if (priorUsageCount >= Number(coupon.usageLimit)) limitExceeded = true;
        }

        if (!limitExceeded) {
          couponId = coupon.id;
          discountAmount = couponDiscount(coupon, subtotal);
          couponFreeShipping = coupon.type === 'FREE_SHIPPING';
          await coupon.increment('usageCount', { transaction });
        }
      }
    }

    // Standard Shipping Calculation using dynamic threshold from SiteSetting
    let freeShippingThreshold = 1499;
    try {
      const shippingSetting = await SiteSetting.findOne({ where: { key: 'shipping' } });
      if (shippingSetting?.value) {
        const parsedShipping = JSON.parse(shippingSetting.value);
        if (parsedShipping?.freeShippingThreshold !== undefined && !isNaN(Number(parsedShipping.freeShippingThreshold))) {
          freeShippingThreshold = Math.max(0, Number(parsedShipping.freeShippingThreshold));
        }
      }
    } catch (e) {}

    let shippingAmount = subtotal >= freeShippingThreshold ? 0 : 99;
    if (req.body.shippingAmount !== undefined && !isNaN(Number(req.body.shippingAmount)) && Number(req.body.shippingAmount) >= 0) {
      shippingAmount = Math.round(Number(req.body.shippingAmount));
    }
    if (couponId && couponFreeShipping) shippingAmount = 0;
    const totalDiscount = discountAmount;
    const taxableSubtotal = Math.max(0, subtotal - totalDiscount);

    // Calculate tax per item using configured product / variant gstRate
    let taxAmount = 0;
    let weightedTaxSum = 0;
    for (const item of itemsToLock) {
      const itemLineTotal = item.price * item.quantity;
      const itemDiscount = subtotal > 0 ? (totalDiscount * itemLineTotal) / subtotal : 0;
      const itemTaxable = Math.max(0, itemLineTotal - itemDiscount);

      const variantRec = item.variantId ? lockedStock[`v_${item.variantId}`] : null;
      const productRec = lockedStock[`p_${item.productId}`];
      const rawGst = variantRec?.gstRate ?? productRec?.gstRate ?? '0%';
      const parsedRate = parseFloat(String(rawGst).replace(/[^0-9.]/g, ''));
      const itemGstRate = !isNaN(parsedRate) ? parsedRate : 0;

      const itemTax = Math.round((itemTaxable * itemGstRate) / (100 + itemGstRate));
      taxAmount += itemTax;
      weightedTaxSum += itemGstRate * itemLineTotal;
    }

    const taxRate = subtotal > 0 ? Math.round((weightedTaxSum / subtotal) * 10) / 10 : 0;
    const totalAmount = Math.round(taxableSubtotal + shippingAmount);
    const resolvedPaymentMethod = isCod ? 'Cash on Delivery (COD)' : 'Razorpay Secure Online';
    const needsOnlineShippingPayment = isCod && shippingAmount > 0;
    const immediateConfirmCod = isCod && !needsOnlineShippingPayment;

    // 7. Create Order record (INR only)
    const order = await Order.create({
      orderNumber: `TA${uuidv4().slice(0, 8).toUpperCase()}`,
      customerId: req.customer ? req.customer.id : null,
      sessionId: req.customer ? null : (cart ? cart.sessionId : (req.cookies?.sessionId || req.headers['x-session-id'])),
      couponId,
      status: immediateConfirmCod ? 'PENDING' : 'PENDING_PAYMENT',
      paymentStatus: 'UNPAID',
      paymentMethod: resolvedPaymentMethod,
      subtotal,
      discountAmount,
      couponDiscount: discountAmount,
      shippingAmount,
      taxAmount,
      taxRate,
      totalAmount,
      currency: 'INR',
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      notes: (isBuyNow ? '[BUY_NOW] ' : '') + (req.body.notes || ''),
      inventoryProcessed: immediateConfirmCod,
      courierCompanyId: req.body.courierCompanyId || null,
      courierName: req.body.courierName || null,
      shippingDetails: req.body.shippingDetails || null,
      statusTimeline: immediateConfirmCod
        ? { PENDING: new Date().toISOString() }
        : { PENDING_PAYMENT: new Date().toISOString(), PENDING: new Date().toISOString() }
    }, { transaction });

    // 8. Snap order items
    const orderItemsPayload = itemsToLock.map(item => {
      const variantRec = item.variantId ? lockedStock[`v_${item.variantId}`] : null;
      const productRec = lockedStock[`p_${item.productId}`];
      const unitPrice = item.price;
      const totalPrice = Math.round((unitPrice * item.quantity) * 100) / 100;
      const itemGst = item.gstRate || variantRec?.gstRate || productRec?.gstRate || '0%';
      return {
        orderId: order.id,
        productId: item.productId,
        variantId: item.variantId,
        productName: item.name,
        productImage: item.image,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
        gstRate: itemGst,
        selectedVariant: (() => {
          let sv = item.selectedVariant;
          if (typeof sv === 'string') {
            try { sv = JSON.parse(sv); } catch (e) { sv = null; }
          }
          return (sv && typeof sv === 'object' && Object.keys(sv).length > 0) ? sv : null;
        })()
      };
    });

    for (const snapItem of orderItemsPayload) {
      await OrderItem.create(snapItem, { transaction });
    }

    // 9. Process stock deduction immediately upon order placement ONLY for immediate COD orders (0 shipping).
    // Online orders and COD-with-online-shipping orders deduct stock upon payment confirmation in paymentController.
    if (immediateConfirmCod) {
      for (const item of itemsToLock) {
        if (item.variantId) {
          const varObj = lockedStock[`v_${item.variantId}`];
          if (varObj) {
            await varObj.decrement('stock', { by: item.quantity, transaction });
          }
          const parentProduct = await Product.findOne({
            where: { id: item.productId },
            lock: transaction.LOCK.UPDATE,
            transaction
          });
          if (parentProduct) {
            await parentProduct.decrement('stock', { by: item.quantity, transaction });
          }
        } else {
          const prodObj = lockedStock[`p_${item.productId}`];
          if (prodObj) {
            await prodObj.decrement('stock', { by: item.quantity, transaction });
          }
        }

        // Log movement
        await InventoryMovementLog.create({
          productId: item.productId,
          variantId: item.variantId || null,
          orderId: order.id,
          quantity: -item.quantity,
          type: 'ORDER_DEDUCTION',
          reason: `COD Order placement: ${order.orderNumber}`
        }, { transaction });
      }

      await order.update({ inventoryProcessed: true }, { transaction });

      // Clear server-side cart items for COD orders (unless Buy Now)
      if (!isBuyNow && cart) {
        await CartItem.destroy({ where: { cartId: cart.id }, transaction });
      }

      // Remove purchased products from customer's wishlist
      const custId = req.customer?.id || order.customerId;
      const purchasedProductIds = [...new Set(orderItemsPayload.map(it => it.productId).filter(Boolean))];
      if (custId && purchasedProductIds.length > 0) {
        await Wishlist.destroy({
          where: { customerId: custId, productId: { [Op.in]: purchasedProductIds } },
          transaction
        });
      }
    }

    await transaction.commit();



    // Send email notification for new order (only for immediate COD orders; orders paying online receive confirmation email after payment completes)
    if (immediateConfirmCod) {
      Order.findByPk(order.id, {
        include: [
          { model: OrderItem, as: 'items' },
          { model: Customer, as: 'customer', attributes: ['id', 'name', 'email'] }
        ]
      }).then(fullOrder => {
        if (fullOrder) {
          sendOrderStatusNotification(fullOrder, 'PENDING', { notifyAdmin: true }).catch(err => console.error('[orderController] Error sending placeOrder notification email:', err.message));
        }
      }).catch(err => console.error('[orderController] Error fetching full order for email notification:', err.message));
      // Auto-push COD order to Shiprocket
      if (process.env.SHIPROCKET_AUTO_PUSH !== 'false') {
        try {
          shiprocketService.pushOrder(order.id)
            .then(srRes => console.log(`[Shiprocket] Auto-pushed COD order #${order.id} (SR Order: ${srRes.orderId}, Shipment: ${srRes.shipmentId})`))
            .catch(srErr => console.error(`[Shiprocket] Auto-push error for COD order #${order.id}:`, srErr.message));
        } catch (srErr) {
          console.error('[Shiprocket] Error initiating Shiprocket auto-push for COD order:', srErr.message);
        }
      }
    }

    res.status(201).json({
      success: true,
      order: {
        ...order.toJSON(),
        items: orderItemsPayload
      }
    });
  } catch (err) {
    if (transaction && !transaction.finished) {
      try { await transaction.rollback(); } catch (rbErr) {}
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

// Admin status update: handles restocking when order is cancelled or refunded
const updateStatus = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    await sequelize.query('SET SESSION innodb_lock_wait_timeout = 5', { transaction });
    const { status, paymentStatus } = req.body;

    const order = await Order.findOne({
      where: { id: req.params.id },
      include: [{ model: OrderItem, as: 'items' }],
      lock: transaction.LOCK.UPDATE,
      transaction
    });

    if (!order) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const previousStatus = order.status;
    const previousProcessed = order.inventoryProcessed;

    // Handle restocking if transition goes to REFUNDED or CANCELLED and stock was previously deducted
    const isRestockRequired = (status === 'REFUNDED' || status === 'CANCELLED') &&
      previousStatus !== 'REFUNDED' &&
      previousStatus !== 'CANCELLED' &&
      previousProcessed === true;

    if (isRestockRequired) {
      const sortedItems = [...order.items].sort((a, b) => {
        if (a.productId !== b.productId) return a.productId - b.productId;
        return (a.variantId || 0) - (b.variantId || 0);
      });

      for (const item of sortedItems) {
        if (item.variantId) {
          const variant = await ProductVariant.findOne({
            where: { id: item.variantId },
            lock: transaction.LOCK.UPDATE,
            transaction
          });
          if (variant) {
            await variant.increment('stock', { by: item.quantity, transaction });
          }
        }
        
        const product = await Product.findOne({
          where: { id: item.productId },
          lock: transaction.LOCK.UPDATE,
          transaction
        });
        if (product) {
          await product.increment('stock', { by: item.quantity, transaction });
        }

        // Log movement
        await InventoryMovementLog.create({
          productId: item.productId,
          variantId: item.variantId || null,
          orderId: order.id,
          quantity: item.quantity,
          type: 'ORDER_CANCEL_RESTOCK',
          reason: `Order refunded. Status: ${status}. Previous: ${previousStatus}`
        }, { transaction });
      }

      order.inventoryProcessed = false;
    }

    let currentTimeline = order.statusTimeline || {};
    if (typeof currentTimeline === 'string') {
      try { currentTimeline = JSON.parse(currentTimeline); } catch (e) { currentTimeline = {}; }
    }
    const updatedTimeline = {
      ...currentTimeline,
      [status]: new Date().toISOString()
    };
    if (!updatedTimeline.PENDING) {
      updatedTimeline.PENDING = order.createdAt ? new Date(order.createdAt).toISOString() : new Date().toISOString();
    }

    const isCancelOrRefund = status === 'REFUNDED' || status === 'CANCELLED';
    const isCodOrder = String(order.paymentMethod || '').toUpperCase().includes('COD');
    const hasOnlinePayment = order.paymentStatus === 'PAID' || order.paymentStatus === 'PARTIAL';
    const paymentId = order.razorpay_payment_id || order.razorpay_order_id || order.paymentGatewayRef;
    const refundAmount = isCodOrder
      ? (order.razorpay_payment_id ? parseFloat(order.shippingAmount || 0) : 0)
      : parseFloat(order.totalAmount || 0);

    let resolvedPaymentStatus = paymentStatus || order.paymentStatus;

    if (isCancelOrRefund && hasOnlinePayment && paymentId && refundAmount > 0 && order.paymentStatus !== 'REFUNDED') {
      try {
        const gatewayResolver = require('../services/paymentGatewayResolver');
        const gateway = gatewayResolver.getGateway(order.currency || 'INR');
        const refundResult = await gateway.refund(paymentId, refundAmount);

        if (refundResult.success) {
          resolvedPaymentStatus = 'REFUNDED';
          if (refundResult.gatewayPaymentId && !order.razorpay_payment_id) {
            order.razorpay_payment_id = refundResult.gatewayPaymentId;
          }
          updatedTimeline.refundStatus = 'COMPLETED';
          updatedTimeline.refundGatewayRef = refundResult.gatewayRef || paymentId;
          updatedTimeline.refundAmount = refundResult.amount || refundAmount;
          updatedTimeline.refundNote = `100% full refund of ₹${refundAmount} processed successfully via Razorpay (Ref: ${refundResult.gatewayRef || paymentId}).`;

          const logProductId = order.items?.[0]?.productId;
          if (logProductId) {
            await InventoryMovementLog.create({
              productId: logProductId,
              orderId: order.id,
              quantity: 0,
              type: 'REFUND_OOS',
              reason: `Automated 100% full refund of ${order.currency || 'INR'} ${refundAmount} on status transition to ${status} (Gateway Ref: ${refundResult.gatewayRef || paymentId}).`
            }, { transaction });
          }
        } else {
          console.warn(`[updateStatus] Gateway refund note: ${refundResult.status}`);
          updatedTimeline.refundStatus = 'PENDING_MANUAL';
          updatedTimeline.refundNote = `Automated gateway refund note: ${refundResult.status}. Full refund will be processed manually.`;
        }
      } catch (refundErr) {
        console.error('[updateStatus] Error executing payment refund:', refundErr.message);
        updatedTimeline.refundStatus = 'PENDING_MANUAL';
        updatedTimeline.refundNote = `Full refund of ${order.currency || 'INR'} ${refundAmount} will be processed manually.`;
      }
    }

// Loyalty points removed

    const orderUpdatePayload = {
      status,
      paymentStatus: resolvedPaymentStatus,
      inventoryProcessed: order.inventoryProcessed,
      statusTimeline: updatedTimeline
    };
    if (status === 'DELIVERED' && !order.deliveredAt) {
      orderUpdatePayload.deliveredAt = new Date();
    }

    await order.update(orderUpdatePayload, { transaction });

    await transaction.commit();

    // Cancel order/shipment on Shiprocket if cancelled
    if (status === 'CANCELLED' || status === 'REFUNDED') {
      if (order.shiprocketOrderId || order.awbCode) {
        shiprocketService.cancelShiprocketOrder({
          orderId: order.shiprocketOrderId,
          awbCode: order.awbCode
        }).catch(e => console.error('[Shiprocket] Cancel error:', e.message));
      }
    }

    // Auto-push to Shiprocket if confirmed or processing and not pushed yet
    if ((status === 'CONFIRMED' || status === 'PROCESSING') && !order.shiprocketOrderId && process.env.SHIPROCKET_AUTO_PUSH !== 'false') {
      shiprocketService.pushOrder(order.id).catch(e => console.warn('[Shiprocket] Auto-push note:', e.message));
    }

    // Fetch full order with items and customer details for email notification
    Order.findByPk(order.id, {
      include: [
        { model: OrderItem, as: 'items' },
        { model: Customer, as: 'customer', attributes: ['id', 'name', 'email'] }
      ]
    }).then(fullOrder => {
      if (fullOrder) {
        sendOrderStatusNotification(fullOrder, status).catch(err => console.error('[orderController] Error sending status email:', err.message));
      }
    }).catch(console.error);

    res.json({ success: true, order });
  } catch (err) {
    if (transaction && !transaction.finished) {
      try { await transaction.rollback(); } catch (rbErr) {}
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const today = new Date(); today.setHours(0,0,0,0);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const validOrderWhere = {
      status: { [Op.notIn]: ['CANCELLED', 'REFUNDED'] },
      [Op.or]: [
        { paymentStatus: { [Op.in]: ['PAID', 'PARTIAL'] } },
        { paymentMethod: { [Op.in]: ['COD', 'Cash on Delivery', 'Cash on Delivery (COD)'] } },
        { paymentMethod: { [Op.like]: '%COD%' } }
      ]
    };

    const [totalOrders, todayOrders, monthOrders, totalCustomers, pendingOrders, deliveredOrders] = await Promise.all([
      Order.count({ where: validOrderWhere }),
      Order.count({ where: { ...validOrderWhere, createdAt: { [Op.gte]: today } } }),
      Order.count({ where: { ...validOrderWhere, createdAt: { [Op.gte]: thisMonth } } }),
      Customer.count(),
      Order.count({ where: { status: 'PENDING' } }),
      Order.count({ where: { status: 'DELIVERED' } }),
    ]);

    const revenueData = await Order.findAll({
      where: {
        status: { [Op.notIn]: ['CANCELLED', 'REFUNDED'] },
        [Op.or]: [
          { paymentStatus: { [Op.in]: ['PAID', 'PARTIAL'] } },
          { paymentMethod: { [Op.like]: '%COD%' } }
        ]
      },
      attributes: ['totalAmount', 'shippingAmount', 'paymentStatus'],
    });
    
    let totalRevenueINR = 0;
    let pendingAmountINR = 0;
    revenueData.forEach(o => {
      const total = parseFloat(o.totalAmount) || 0;
      const shipping = parseFloat(o.shippingAmount) || 0;
      if (o.paymentStatus === 'PAID') {
        totalRevenueINR += total;
      } else if (o.paymentStatus === 'PARTIAL') {
        const paid = Math.min(total, shipping);
        totalRevenueINR += paid;
        pendingAmountINR += Math.max(0, total - paid);
      } else if (o.paymentStatus === 'UNPAID') {
        pendingAmountINR += total;
      }
    });

    // Build real 7-day revenue & orders chart
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const recentOrders = await Order.findAll({
      where: { ...validOrderWhere, createdAt: { [Op.gte]: sevenDaysAgo } },
      attributes: ['totalAmount', 'shippingAmount', 'paymentStatus', 'createdAt'],
    });

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const chartMap = new Map();
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      chartMap.set(key, { day: dayNames[d.getDay()], revenue: 0, orders: 0 });
    }

    recentOrders.forEach(o => {
      const key = new Date(o.createdAt).toISOString().slice(0, 10);
      const bucket = chartMap.get(key);
      if (bucket) {
        bucket.orders += 1;
        if (o.paymentStatus === 'PAID') {
          bucket.revenue += Math.round(parseFloat(o.totalAmount) || 0);
        } else if (o.paymentStatus === 'PARTIAL') {
          bucket.revenue += Math.round(parseFloat(o.shippingAmount) || 0);
        }
      }
    });

    const revenueChart = Array.from(chartMap.values());

    res.json({
      success: true,
      stats: { 
        totalOrders, 
        todayOrders, 
        monthOrders, 
        totalCustomers, 
        pendingOrders, 
        deliveredOrders, 
        totalRevenue: Math.round(totalRevenueINR),
        pendingAmount: Math.round(pendingAmountINR)
      },
      revenueChart,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getStatusCounts = async (req, res) => {
  try {
    const validOrderCondition = {
      [Op.or]: [
        { paymentStatus: { [Op.in]: ['PAID', 'REFUNDED', 'PARTIALLY_REFUNDED'] } },
        { paymentMethod: { [Op.in]: ['COD', 'Cash on Delivery', 'Cash on Delivery (COD)'] } },
        { paymentMethod: { [Op.like]: '%COD%' } },
        { status: { [Op.in]: ['PAID', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'OUT_FOR_DELIVERY', 'REFUNDED', 'CANCELLED'] } }
      ]
    };

    const orderCounts = await Order.findAll({
      where: validOrderCondition,
      attributes: ['status', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
      group: ['status'],
      raw: true
    });

    const counts = {
      ALL: 0,
      PENDING: 0,
      CONFIRMED: 0,
      PROCESSING: 0,
      SHIPPED: 0,
      OUT_FOR_DELIVERY: 0,
      DELIVERED: 0,
      CANCELLED: 0,
      REFUNDED: 0
    };

    let totalValidOrders = 0;

    orderCounts.forEach(row => {
      const c = parseInt(row.count, 10) || 0;
      totalValidOrders += c;
      const st = row.status;
      if (st === 'PENDING' || st === 'PENDING_PAYMENT' || st === 'PAID' || st === 'PAYMENT_RECEIVED_STOCK_FAILED') {
        counts.PENDING += c;
      } else if (Object.prototype.hasOwnProperty.call(counts, st)) {
        counts[st] += c;
      }
    });

    counts.ALL = totalValidOrders;

    res.json({ success: true, counts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const cancelOrder = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    await sequelize.query('SET SESSION innodb_lock_wait_timeout = 5', { transaction });

    const customerId = req.customer?.id;
    const orderId = req.params.id;

    const order = await Order.findOne({
      where: { id: orderId, customerId },
      include: [{ model: OrderItem, as: 'items' }],
      lock: transaction.LOCK.UPDATE,
      transaction
    });

    if (!order) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    // Check cancellable statuses
    const nonCancellableStatuses = ['SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'REFUNDED', 'EXPIRED'];
    if (nonCancellableStatuses.includes(order.status)) {
      await transaction.rollback();
      return res.status(400).json({ success: false, message: `Order cannot be cancelled in '${order.status}' status.` });
    }

    // 24-hour window check
    const orderAge = Date.now() - new Date(order.createdAt).getTime();
    const hours24 = 24 * 60 * 60 * 1000;
    if (orderAge > hours24) {
      await transaction.rollback();
      return res.status(400).json({
        success: false,
        message: 'Cancellation window has expired. Orders can only be cancelled within 24 hours of placement.'
      });
    }

    let currentTimeline = order.statusTimeline || {};
    if (typeof currentTimeline === 'string') {
      try { currentTimeline = JSON.parse(currentTimeline); } catch (e) { currentTimeline = {}; }
    }
    const updatedTimeline = { ...currentTimeline, CANCELLED: new Date().toISOString() };

    // Replenish stock if inventory was processed
    if (order.inventoryProcessed) {
      const sortedItems = [...order.items].sort((a, b) => {
        if (a.productId !== b.productId) return a.productId - b.productId;
        return (a.variantId || 0) - (b.variantId || 0);
      });
      for (const item of sortedItems) {
        if (item.variantId) {
          const variant = await ProductVariant.findOne({ where: { id: item.variantId }, lock: transaction.LOCK.UPDATE, transaction });
          if (variant) await variant.increment('stock', { by: item.quantity, transaction });
        }
        const product = await Product.findOne({ where: { id: item.productId }, lock: transaction.LOCK.UPDATE, transaction });
        if (product) await product.increment('stock', { by: item.quantity, transaction });
        await InventoryMovementLog.create({
          productId: item.productId,
          variantId: item.variantId || null,
          orderId: order.id,
          quantity: item.quantity,
          type: 'ORDER_CANCEL_RESTOCK',
          reason: `Customer cancelled order within 24 hours.`
        }, { transaction });
      }
    }

    // Refund online payment via Razorpay (full total for online orders; shipping charge only for COD partial orders)
    let resolvedPaymentStatus = order.paymentStatus;
    const isCodOrder = String(order.paymentMethod || '').toUpperCase().includes('COD');
    const hasOnlinePayment = order.paymentStatus === 'PAID' || order.paymentStatus === 'PARTIAL';
    const paymentId = order.razorpay_payment_id || order.razorpay_order_id || order.paymentGatewayRef;
    const refundAmount = isCodOrder
      ? (order.razorpay_payment_id ? parseFloat(order.shippingAmount || 0) : 0)
      : parseFloat(order.totalAmount || 0);

    if (hasOnlinePayment && paymentId && refundAmount > 0) {
      try {
        const gatewayResolver = require('../services/paymentGatewayResolver');
        const gateway = gatewayResolver.getGateway(order.currency || 'INR');
        const refundResult = await gateway.refund(paymentId, refundAmount);
        if (refundResult.success) {
          resolvedPaymentStatus = 'REFUNDED';
          updatedTimeline.refundStatus = 'COMPLETED';
          updatedTimeline.refundGatewayRef = refundResult.gatewayRef || paymentId;
          updatedTimeline.refundAmount = refundAmount;
          updatedTimeline.refundNote = `Full refund of ₹${refundAmount} processed via Razorpay on customer cancellation.`;
          const cancelLogProductId = order.items?.[0]?.productId;
          if (cancelLogProductId) {
            await InventoryMovementLog.create({
              productId: cancelLogProductId, orderId: order.id, quantity: 0, type: 'REFUND_OOS',
              reason: `Customer cancellation full refund of INR ${refundAmount} (Ref: ${refundResult.gatewayRef || paymentId}).`
            }, { transaction });
          }
        } else {
          updatedTimeline.refundStatus = 'PENDING_MANUAL';
          updatedTimeline.refundNote = `Refund pending manual processing. Reason: ${refundResult.status}`;
        }
      } catch (refundErr) {
        console.error('[cancelOrder] Refund error:', refundErr.message);
        updatedTimeline.refundStatus = 'PENDING_MANUAL';
        updatedTimeline.refundNote = `Full refund of INR ${refundAmount} to be processed manually.`;
      }
    }

    await order.update({
      status: 'CANCELLED',
      paymentStatus: resolvedPaymentStatus,
      inventoryProcessed: false,
      statusTimeline: updatedTimeline
    }, { transaction });

    await transaction.commit();

    // Cancel order/shipment on Shiprocket if pushed
    if (order.shiprocketOrderId || order.awbCode) {
      shiprocketService.cancelShiprocketOrder({
        orderId: order.shiprocketOrderId,
        awbCode: order.awbCode
      }).catch(e => console.error('[Shiprocket] Cancel error on order cancel:', e.message));
    }

    // Send email notification
    try {
      const { sendOrderStatusNotification } = require('../services/emailService');
      await sendOrderStatusNotification(order, 'CANCELLED');
    } catch (emailErr) {
      console.error('[cancelOrder] Email notification failed:', emailErr.message);
    }

    return res.json({
      success: true,
      message: 'Order cancelled successfully. Full refund will be processed within 5-7 business days.',
      refundStatus: updatedTimeline.refundStatus || 'NOT_APPLICABLE'
    });
  } catch (err) {
    if (transaction && !transaction.finished) {
      try { await transaction.rollback(); } catch (e) {}
    }
    console.error('[cancelOrder] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

const shiprocketService = require('../services/shiprocketService');

const getCourierServiceability = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    let addr = order.shippingAddress;
    if (typeof addr === 'string') {
      try { addr = JSON.parse(addr); } catch (e) { addr = {}; }
    }
    const deliveryPincode = req.query.pincode || addr.pincode || addr.postalCode;
    if (!deliveryPincode) {
      return res.status(400).json({ success: false, message: 'No delivery pincode found for this order' });
    }

    const pickupPincode = req.query.pickupPincode || process.env.SHIPROCKET_PICKUP_PINCODE || '641104';
    const isCod = String(order.paymentMethod || '').toUpperCase().includes('COD');

    const result = await shiprocketService.checkCourierServiceability({
      pickupPincode,
      deliveryPincode,
      weight: parseFloat(req.query.weight) || 0.5,
      cod: isCod ? 1 : 0,
      declaredValue: parseFloat(order.totalAmount || order.subtotal) || 498
    });

    res.json(result);
  } catch (err) {
    console.error('[getCourierServiceability] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

const getPublicCourierServiceability = async (req, res) => {
  try {
    const deliveryPincode = req.query.pincode || req.query.deliveryPincode;
    if (!deliveryPincode) {
      return res.status(400).json({ success: false, message: 'deliveryPincode is required' });
    }
    const pickupPincode = req.query.pickupPincode || process.env.SHIPROCKET_PICKUP_PINCODE || '641104';
    const weight = parseFloat(req.query.weight) || 0.5;
    const cod = req.query.cod === '1' || req.query.cod === 'true' ? 1 : 0;
    const declaredValue = parseFloat(req.query.declaredValue || req.query.subtotal) || 498;

    const result = await shiprocketService.checkCourierServiceability({
      pickupPincode,
      deliveryPincode,
      weight,
      cod,
      declaredValue
    });
    res.json(result);
  } catch (err) {
    console.error('[getPublicCourierServiceability] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

const pushToShiprocket = async (req, res) => {
  try {
    const result = await shiprocketService.pushOrder(req.params.id);
    const updatedOrder = await Order.findByPk(req.params.id);
    res.json({
      success: true,
      message: 'Order pushed to Shiprocket successfully',
      shiprocketOrderId: updatedOrder.shiprocketOrderId,
      shiprocketShipmentId: updatedOrder.shiprocketShipmentId,
      order: updatedOrder
    });
  } catch (err) {
    console.error('[pushToShiprocket] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

const shipOrderWithCourier = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    let shipmentId = order.shiprocketShipmentId;
    if (!shipmentId) {
      const pushRes = await shiprocketService.pushOrder(order.id);
      shipmentId = pushRes.shipmentId;
    }

    let courierId = req.body.courierId;
    if (!courierId) {
      let addr = order.shippingAddress;
      if (typeof addr === 'string') {
        try { addr = JSON.parse(addr); } catch (e) { addr = {}; }
      }
      const pincode = addr.pincode || addr.postalCode;
      const isCod = String(order.paymentMethod || '').toUpperCase().includes('COD');
      const serviceability = await shiprocketService.checkCourierServiceability({
        pickupPincode: process.env.SHIPROCKET_PICKUP_PINCODE || '641104',
        deliveryPincode: pincode,
        weight: 0.5,
        cod: isCod ? 1 : 0
      });
      if (serviceability.recommendedCourier) {
        courierId = serviceability.recommendedCourier.courierCompanyId;
      }
    }

    const assignRes = await shiprocketService.assignAwbAndCourier({
      shipmentId,
      courierId
    });

    const awb = assignRes.awbCode;
    const courierName = assignRes.courierName || req.body.courierName || 'Shiprocket Partner';
    const trackingUrl = `https://shiprocket.co/tracking/${awb}`;

    let timeline = order.statusTimeline || {};
    if (typeof timeline === 'string') {
      try { timeline = JSON.parse(timeline); } catch (e) { timeline = {}; }
    }
    const nowIso = new Date().toISOString();
    const updatedTimeline = {
      ...timeline,
      PROCESSING: timeline.PROCESSING || nowIso,
      SHIPPED: nowIso
    };

    await order.update({
      status: 'SHIPPED',
      awbCode: awb,
      trackingNumber: awb,
      courierCompanyId: courierId,
      courierName: courierName,
      trackingUrl: trackingUrl,
      statusTimeline: updatedTimeline,
      shippingDetails: {
        courierCompanyId: courierId,
        courierName: courierName,
        awbCode: awb,
        assignedAt: nowIso
      }
    });

    res.json({
      success: true,
      message: 'Shipment created and AWB assigned successfully!',
      awbCode: awb,
      courierName,
      trackingUrl,
      order
    });
  } catch (err) {
    console.error('[shipOrderWithCourier] Error:', err.stack || err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

const getShippingLabel = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (!order.shiprocketShipmentId) {
      return res.status(400).json({ success: false, message: 'Order has not been created on Shiprocket yet' });
    }

    const result = await shiprocketService.generateLabel({ shipmentId: order.shiprocketShipmentId });
    res.json({
      success: true,
      labelUrl: result.labelUrl
    });
  } catch (err) {
    console.error('[getShippingLabel] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

const requestShipmentPickup = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (!order.shiprocketShipmentId) {
      return res.status(400).json({ success: false, message: 'Order has not been created on Shiprocket yet' });
    }

    const result = await shiprocketService.requestPickup({ shipmentId: order.shiprocketShipmentId });
    res.json(result);
  } catch (err) {
    console.error('[requestShipmentPickup] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

const trackOrderShipment = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (req.customer && !req.admin && order.customerId !== req.customer.id) {
      return res.status(403).json({ success: false, message: 'Unauthorized to track this order' });
    }

    const awb = order.awbCode || order.trackingNumber;
    if (!awb) {
      return res.status(400).json({ success: false, message: 'No AWB tracking code assigned to this order yet' });
    }

    const result = await shiprocketService.trackByAwb(awb);
    res.json(result);
  } catch (err) {
    console.error('[trackOrderShipment] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

const handleShiprocketWebhook = async (req, res) => {
  try {
    const configuredToken = process.env.SHIPROCKET_WEBHOOK_TOKEN;
    if (configuredToken) {
      const providedToken =
        req.headers['x-api-key'] ||
        (req.headers['authorization'] || '').replace(/^Bearer\s+/i, '').trim();
      if (!providedToken || providedToken !== configuredToken) {
        return res.status(401).json({ success: false, message: 'Unauthorized webhook request' });
      }
    }

    const payload = req.body || {};
    console.log('[Shiprocket Webhook] Received payload:', JSON.stringify(payload).substring(0, 300));

    const awb = payload.awb || payload.awb_code;
    const orderId = payload.order_id;
    const shipmentId = payload.shipment_id;
    const currentStatus = String(payload.current_status || payload.status || '').toUpperCase();
    const courierName = payload.courier_name;
    const etd = payload.etd;

    const whereConditions = [];
    if (awb) whereConditions.push({ awbCode: awb }, { trackingNumber: awb });
    if (orderId) whereConditions.push({ shiprocketOrderId: String(orderId) }, { orderNumber: String(orderId) });
    if (shipmentId) whereConditions.push({ shiprocketShipmentId: String(shipmentId) });

    if (whereConditions.length === 0) {
      return res.status(200).json({ success: true, message: 'No matching identifier in webhook' });
    }

    const order = await Order.findOne({
      where: { [Op.or]: whereConditions }
    });

    if (!order) {
      console.warn('[Shiprocket Webhook] No matching order found for payload');
      return res.status(200).json({ success: true, message: 'Order not found in database' });
    }

    let timeline = order.statusTimeline || {};
    if (typeof timeline === 'string') {
      try { timeline = JSON.parse(timeline); } catch (e) { timeline = {}; }
    }
    const nowIso = new Date().toISOString();

    const updateData = {};
    if (awb && !order.awbCode) updateData.awbCode = awb;
    if (awb && !order.trackingNumber) updateData.trackingNumber = awb;
    if (courierName && !order.courierName) updateData.courierName = courierName;
    if (etd) updateData.estimatedDelivery = new Date(etd);

    const statusId = Number(payload.current_status_id);
    if (statusId === 7 || currentStatus.includes('DELIVERED')) {
      updateData.status = 'DELIVERED';
      updateData.deliveredAt = new Date();
      timeline.DELIVERED = nowIso;
    } else if (statusId === 17 || currentStatus.includes('OUT FOR DELIVERY')) {
      updateData.status = 'OUT_FOR_DELIVERY';
      timeline.OUT_FOR_DELIVERY = nowIso;
    } else if (statusId === 6 || statusId === 18 || statusId === 42 || currentStatus.includes('SHIPPED') || currentStatus.includes('IN TRANSIT') || currentStatus.includes('PICKED UP')) {
      if (order.status !== 'DELIVERED' && order.status !== 'OUT_FOR_DELIVERY') {
        updateData.status = 'SHIPPED';
      }
      timeline.SHIPPED = timeline.SHIPPED || nowIso;
      timeline[currentStatus.replace(/\s+/g, '_') || 'SHIPPED'] = nowIso;
    } else if (statusId === 8 || currentStatus.includes('CANCEL') || currentStatus.includes('RTO')) {
      updateData.status = 'CANCELLED';
      timeline.CANCELLED = nowIso;
      if (order.inventoryProcessed && order.status !== 'CANCELLED') {
        const orderItems = await OrderItem.findAll({ where: { orderId: order.id } });
        for (const item of orderItems) {
          if (item.variantId) {
            await ProductVariant.increment('stock', { by: item.quantity, where: { id: item.variantId } });
          } else {
            await Product.increment('stock', { by: item.quantity, where: { id: item.productId } });
          }
        }
        updateData.inventoryProcessed = false;
      }
    }

    updateData.statusTimeline = timeline;
    await order.update(updateData);

    console.log(`[Shiprocket Webhook] Successfully updated Order #${order.id} status to ${updateData.status || order.status}`);
    return res.status(200).json({ success: true, message: 'Webhook processed successfully' });
  } catch (err) {
    console.error('[Shiprocket Webhook] Error:', err.message);
    return res.status(200).json({ success: false, error: err.message });
  }
};

const confirmPayment = async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    if (order.paymentStatus === 'PAID') {
      return res.json({ success: true, order, message: 'Order is already fully paid' });
    }
    if (order.paymentStatus === 'REFUNDED' || order.status === 'CANCELLED') {
      return res.status(400).json({ success: false, message: `Cannot confirm payment for ${order.status} / ${order.paymentStatus} order` });
    }

    let timeline = order.statusTimeline || {};
    if (typeof timeline === 'string') {
      try { timeline = JSON.parse(timeline); } catch (e) { timeline = {}; }
    }
    const nowIso = new Date().toISOString();
    await order.update({
      paymentStatus: 'PAID',
      statusTimeline: {
        ...timeline,
        PAID: timeline.PAID || nowIso,
        paymentConfirmedAt: nowIso,
        paymentConfirmedBy: req.admin?.email || req.admin?.id || 'admin'
      }
    });

    res.json({ success: true, order, message: 'Payment confirmed as Fully Paid' });
  } catch (err) {
    console.error('[confirmPayment] Error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAll,
  getOne,
  getMyOrders,
  getMyOrderById,
  trackOrder,
  placeOrder,
  updateStatus,
  confirmPayment,
  getDashboardStats,
  getStatusCounts,
  cancelOrder,
  getCourierServiceability,
  getPublicCourierServiceability,
  pushToShiprocket,
  shipOrderWithCourier,
  getShippingLabel,
  requestShipmentPickup,
  trackOrderShipment,
  handleShiprocketWebhook
};

