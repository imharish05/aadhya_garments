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
router.get('/my/:id/shiprocket-track', verifyCustomer, trackOrderShipment);
router.post('/:id/cancel', verifyCustomer, cancelOrder);
router.post('/my/:id/cancel', verifyCustomer, cancelOrder);
router.post('/', optionalCustomer, placeOrder); // allow optional guest order placement
router.get('/', verifyAdmin, hasPermission('view_orders'), getAll);
router.get('/:id', verifyAdmin, hasPermission('view_orders'), getOne);
router.patch('/:id/status', verifyAdmin, hasPermission('update_orders'), updateStatus);
router.put('/:id/status', verifyAdmin, hasPermission('update_orders'), updateStatus);
router.post('/:id/confirm-payment', verifyAdmin, hasPermission('update_orders'), confirmPayment);

// Shiprocket Admin Actions
router.get('/:id/courier-serviceability', verifyAdmin, hasPermission('view_orders'), getCourierServiceability);
router.post('/:id/shiprocket-push', verifyAdmin, hasPermission('update_orders'), pushToShiprocket);
router.post('/:id/shiprocket-ship', verifyAdmin, hasPermission('update_orders'), shipOrderWithCourier);
router.get('/:id/shiprocket-label', verifyAdmin, hasPermission('view_orders'), getShippingLabel);
router.post('/:id/shiprocket-pickup', verifyAdmin, hasPermission('update_orders'), requestShipmentPickup);
router.get('/:id/shiprocket-track', verifyAdmin, hasPermission('view_orders'), trackOrderShipment);

module.exports = router;
