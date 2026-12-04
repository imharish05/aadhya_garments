'use strict';
const router = require('express').Router();
const {
  getAll,
  getOne,
  getMyOrders,
  getMyOrderById,
  trackOrder,
  placeOrder,
  updateStatus,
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
} = require('../controllers/orderController');
const { verifyCustomer, verifyAdmin, optionalCustomer } = require('../middleware/auth');
const { hasPermission } = require('../middleware/rbac');

// Shiprocket Public Webhook Endpoint (No Auth)
router.post('/shiprocket-webhook', handleShiprocketWebhook);
// Public courier serviceability check for customer checkout
router.get('/courier-serviceability', getPublicCourierServiceability);

router.get('/stats', verifyAdmin, hasPermission('view_orders'), getDashboardStats);
router.get('/status-counts', verifyAdmin, hasPermission('view_orders'), getStatusCounts);
router.get('/track/:identifier', optionalCustomer, trackOrder);
router.get('/my', verifyCustomer, getMyOrders);
router.get('/my/:id', verifyCustomer, getMyOrderById);
router.post('/:id/cancel', verifyCustomer, cancelOrder);
router.post('/my/:id/cancel', verifyCustomer, cancelOrder);
router.post('/', optionalCustomer, placeOrder); // allow optional guest order placement
router.get('/', verifyAdmin, hasPermission('view_orders'), getAll);
router.get('/:id', verifyAdmin, hasPermission('view_orders'), getOne);
router.patch('/:id/status', verifyAdmin, hasPermission('update_orders'), updateStatus);
router.put('/:id/status', verifyAdmin, hasPermission('update_orders'), updateStatus);

// Shiprocket Admin Actions
router.get('/:id/courier-serviceability', verifyAdmin, hasPermission('view_orders'), getCourierServiceability);
router.post('/:id/shiprocket-push', verifyAdmin, hasPermission('update_orders'), pushToShiprocket);
router.post('/:id/shiprocket-ship', verifyAdmin, hasPermission('update_orders'), shipOrderWithCourier);
router.get('/:id/shiprocket-label', verifyAdmin, hasPermission('view_orders'), getShippingLabel);
router.post('/:id/shiprocket-pickup', verifyAdmin, hasPermission('update_orders'), requestShipmentPickup);
router.get('/:id/shiprocket-track', verifyAdmin, hasPermission('view_orders'), trackOrderShipment);

// Public Shiprocket Webhook for automatic order status sync
router.post('/shiprocket-webhook', async (req, res) => {
  try {
    const { awb, current_status, order_id } = req.body || {};
    if (!awb && !order_id) {
      return res.status(400).json({ success: false, message: 'Missing AWB or order_id' });
    }

    const { Order } = require('../models');
    const whereClause = awb ? { awbCode: String(awb) } : { shiprocketOrderId: String(order_id) };
    const order = await Order.findOne({ where: whereClause });

    if (!order) {
      return res.status(200).json({ success: true, message: 'Order not found, ignored' });
    }

    const rawStatus = String(current_status || '').toUpperCase().trim();
    let mappedStatus = null;
    if (rawStatus.includes('DELIVERED') && !rawStatus.includes('OUT FOR') && !rawStatus.includes('RTO')) {
      mappedStatus = 'DELIVERED';
    } else if (rawStatus.includes('OUT FOR DELIVERY')) {
      mappedStatus = 'OUT_FOR_DELIVERY';
    } else if (rawStatus.includes('IN TRANSIT') || rawStatus.includes('PICKED UP') || rawStatus.includes('SHIPPED')) {
      mappedStatus = 'DISPATCHED';
    } else if (rawStatus.includes('CANCEL')) {
      mappedStatus = 'CANCELLED';
    }

    if (mappedStatus && order.status !== mappedStatus) {
      await order.update({ status: mappedStatus });
    }

    return res.status(200).json({ success: true, status: mappedStatus || order.status });
  } catch (err) {
    console.error('Shiprocket webhook error:', err);
    return res.status(500).json({ success: false, message: 'Webhook processing failed' });
  }
});

module.exports = router;
