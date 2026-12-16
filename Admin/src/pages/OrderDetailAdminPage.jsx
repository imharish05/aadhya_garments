import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, MapPin, CreditCard, Package, Phone, Mail, Copy, Printer,
  RefreshCw, Check, AlertTriangle, Truck, ExternalLink, CheckCircle2,
  ChevronRight, Edit3, Download, Clock, ShieldCheck, Box, X, HelpCircle,
  Calendar, Info, Send, PackageCheck
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import currencyJs from 'currency.js';
import toast from 'react-hot-toast';
import { getImageUrl } from '../utils/imageUrl';
import { getPlaceholderSvg } from '../utils/placeholder';
import { printInvoice } from '../utils/invoiceGenerator';
import { checkPermission } from '../utils/rbac';
import { updateOrderStatus } from '../redux/slices/ordersSlice';
import api from '../services/api';

const fmt = (v, currency = 'INR') => {
  const isAed = String(currency).toUpperCase() === 'AED';
  const sym = isAed ? 'AED\u00A0' : (currency === 'USD' ? '$' : (currency === 'EUR' ? '€' : (currency === 'GBP' ? '£' : '₹')));
  return currencyJs(v || 0, { symbol: sym, precision: isAed ? 2 : 2 }).format();
};

const STATUS_LABELS = {
  PENDING: 'New Orders',
  PENDING_PAYMENT: 'Pending Payment',
  PAID: 'Paid',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Packing',
  SHIPPED: 'Dispatched',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  REFUNDED: 'Refunded',
  PAYMENT_RECEIVED_STOCK_FAILED: 'Payment Received (Stock Failed)',
};

const STATUS_COLORS = {
  PENDING_PAYMENT: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  PAID: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  PENDING: 'bg-amber-50 text-amber-700 border-amber-200',
  CONFIRMED: 'bg-blue-50 text-blue-700 border-blue-200',
  PROCESSING: 'bg-purple-50 text-purple-700 border-purple-200',
  SHIPPED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  OUT_FOR_DELIVERY: 'bg-orange-50 text-orange-700 border-orange-200',
  DELIVERED: 'bg-green-50 text-green-700 border-green-200',
  REFUNDED: 'bg-purple-50 text-purple-700 border-purple-200',
  CANCELLED: 'bg-red-50 text-red-700 border-red-200',
  PAYMENT_RECEIVED_STOCK_FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
};

// 5 Fulfillment Stages requested by user
const FULFILLMENT_STEPS = [
  { key: 'CONFIRMED', label: 'Confirmed', statusVal: 'CONFIRMED', desc: 'Order placed & confirmed' },
  { key: 'PROCESSING', label: 'Packing', statusVal: 'PROCESSING', desc: 'Packed in warehouse' },
  { key: 'SHIPPED', label: 'Dispatched', statusVal: 'SHIPPED', desc: 'Handed over to courier' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', statusVal: 'OUT_FOR_DELIVERY', desc: 'Courier out for delivery' },
  { key: 'DELIVERED', label: 'Delivered', statusVal: 'DELIVERED', desc: 'Package delivered to customer' }
];

const SEQUENCE = ['PENDING_PAYMENT', 'PAID', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'];

const parseJsonObj = (val) => {
  if (!val) return null;
  let parsed = val;
  for (let i = 0; i < 5; i++) {
    if (typeof parsed === 'string') {
      const trimmed = parsed.trim();
      if (
        (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
        (trimmed.startsWith('[') && trimmed.endsWith(']')) ||
        (trimmed.startsWith('"') && trimmed.endsWith('"'))
      ) {
        try {
          const next = JSON.parse(parsed);
          if (next === parsed) break;
          parsed = next;
        } catch {
          break;
        }
      } else {
        break;
      }
    } else {
      break;
    }
  }
  if (Array.isArray(parsed) && parsed.length > 0) parsed = parsed[0];
  if (typeof parsed === 'object' && parsed !== null) return parsed;
  if (typeof parsed === 'string' && parsed !== '{}' && parsed !== '[]') return { variant: parsed };
  return null;
};

const renderAddress = (rawAddr) => {
  const addr = parseJsonObj(rawAddr);
  if (!addr) return <p className="text-neutral-400 text-xs italic">No address details recorded</p>;
  if (addr.plainText) {
    return <p className="text-neutral-700 text-xs leading-relaxed">{addr.plainText}</p>;
  }

  const name = addr.fullName || addr.name || `${addr.firstName || ''} ${addr.lastName || ''}`.trim();
  const phone = addr.phone || addr.mobile || '';
  const email = addr.email || '';
  const line1 = addr.flatHouse || addr.addressLine1 || addr.line1 || '';
  const line2 = addr.areaStreet || addr.addressLine2 || addr.line2 || '';
  const landmark = addr.landmark || '';
  const city = addr.city || '';
  const state = addr.state || '';
  const pincode = addr.pincode || addr.postalCode || '';
  const country = addr.country || '';

  return (
    <div className="text-xs space-y-1">
      {name && <p className="font-semibold text-neutral-900">{name}</p>}
      <p className="text-neutral-600 leading-relaxed">
        {line1}{line2 ? `, ${line2}` : ''}{landmark ? ` (near ${landmark})` : ''}{city ? `, ${city}` : ''}{state ? `, ${state}` : ''} {pincode}
        {country ? `, ${country}` : ''}
      </p>
      {(phone || email) && (
        <div className="text-neutral-600 text-[11px] pt-1.5 border-t border-neutral-100 mt-2 space-y-0.5">
          {phone && (
            <p className="flex items-center gap-1">
              <Phone size={11} className="text-brand-gold shrink-0" />
              <span className="font-medium text-neutral-800">Phone : </span>
              <span>{phone}</span>
            </p>
          )}
          {email && (
            <p className="flex items-center gap-1 break-all">
              <Mail size={11} className="text-brand-gold shrink-0" />
              <span className="font-medium text-neutral-800">Email : </span>
              <span>{email}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
};

const formatStepTime = (isoString) => {
  if (!isoString) return null;
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return null;
  const datePart = d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const timePart = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase();
  return `${datePart}, ${timePart}`;
};

const getStepDate = (stepKey, timeline, order) => {
  if (!timeline) timeline = {};
  if (typeof timeline === 'string') {
    try { timeline = JSON.parse(timeline); } catch (e) { timeline = {}; }
  }
  if (stepKey === 'CONFIRMED') {
    return timeline.CONFIRMED || timeline.PAID || timeline.PENDING || order.createdAt;
  }
  if (stepKey === 'PROCESSING') return timeline.PROCESSING;
  if (stepKey === 'SHIPPED') return timeline.SHIPPED;
  if (stepKey === 'OUT_FOR_DELIVERY') return timeline.OUT_FOR_DELIVERY;
  if (stepKey === 'DELIVERED') return timeline.DELIVERED || order.deliveredAt;
  return timeline[stepKey] || null;
};

const STATUS_RANK = {
  PENDING_PAYMENT: 0,
  PENDING: 0,
  PAID: 0,
  CONFIRMED: 1,
  PROCESSING: 2,
  SHIPPED: 3,
  OUT_FOR_DELIVERY: 4,
  DELIVERED: 5
};

const STEP_RANK = {
  CONFIRMED: 1,
  PROCESSING: 2,
  SHIPPED: 3,
  OUT_FOR_DELIVERY: 4,
  DELIVERED: 5
};

const isStepDone = (stepKey, currentStatus) => {
  if (currentStatus === 'DELIVERED') return true;
  const curRank = STATUS_RANK[currentStatus] ?? 0;
  const targetRank = STEP_RANK[stepKey] || 99;
  return curRank >= targetRank;
};

const isStepCurrent = (stepKey, currentStatus) => {
  if (currentStatus === 'DELIVERED') return stepKey === 'DELIVERED';
  const curRank = STATUS_RANK[currentStatus] ?? 0;
  if (curRank === 0 && stepKey === 'CONFIRMED') return true;
  const targetRank = STEP_RANK[stepKey] || 99;
  return curRank === targetRank;
};

const getNextStep = (currentStatus) => {
  if (['PENDING', 'PENDING_PAYMENT', 'PAID'].includes(currentStatus)) {
    return {
      target: 'CONFIRMED',
      label: 'Confirm Order',
      nextLabel: 'Confirmed',
      actionType: 'STATUS',
      buttonClass: 'bg-blue-600 hover:bg-blue-700 text-white shadow-2xs'
    };
  }
  if (currentStatus === 'CONFIRMED') {
    return {
      target: 'PROCESSING',
      label: 'Pack Order 📦',
      nextLabel: 'Packing',
      actionType: 'STATUS',
      buttonClass: 'bg-purple-600 hover:bg-purple-700 text-white shadow-2xs'
    };
  }
  if (currentStatus === 'PROCESSING') {
    return {
      target: 'SHIPPED',
      label: 'Ship Now & Generate AWB 🚚',
      nextLabel: 'Dispatched',
      actionType: 'SHIP_NOW',
      buttonClass: 'bg-[#0e623a] hover:bg-[#0b4d2e] text-white shadow-xs'
    };
  }
  if (currentStatus === 'SHIPPED') {
    return {
      target: 'OUT_FOR_DELIVERY',
      label: 'Out for Delivery 🛵',
      nextLabel: 'Out for Delivery',
      actionType: 'STATUS',
      buttonClass: 'bg-amber-600 hover:bg-amber-700 text-white shadow-2xs'
    };
  }
  if (currentStatus === 'OUT_FOR_DELIVERY') {
    return {
      target: 'DELIVERED',
      label: 'Delivered ✅',
      nextLabel: 'Delivered',
      actionType: 'STATUS',
      buttonClass: 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
    };
  }
  return null;
};

const OrderDetailAdminPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { admin } = useSelector((state) => state.auth);

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Shiprocket states
  const [courierData, setCourierData] = useState(null);
  const [selectedCourier, setSelectedCourier] = useState(null);
  const [loadingCouriers, setLoadingCouriers] = useState(false);
  const [pushingToSr, setPushingToSr] = useState(false);
  const [shippingLoading, setShippingLoading] = useState(false);
  const [labelLoading, setLabelLoading] = useState(false);
  const [pickupLoading, setPickupLoading] = useState(false);
  const [trackingModalOpen, setTrackingModalOpen] = useState(false);
  const [trackingData, setTrackingData] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  // Modals for Double Confirmation & Cancel
  const [shipConfirmModalOpen, setShipConfirmModalOpen] = useState(false);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [statusConfirmModal, setStatusConfirmModal] = useState(null);
  const [cancellingOrder, setCancellingOrder] = useState(false);

  const canUpdateOrder = checkPermission(admin, 'update_orders');

  const fetchOrder = () => {
    return api.get(`/orders/${id}`)
      .then(res => {
        const orderData = res.data.order || res.data;
        setOrder(orderData);
        return orderData;
      })
      .catch(err => {
        toast.error('Failed to load order details');
        navigate('/orders');
      });
  };

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    fetchOrder().finally(() => {
      if (isMounted) setLoading(false);
    });
    return () => { isMounted = false; };
  }, [id, navigate]);

  // Fetch Shiprocket courier serviceability
  const fetchCouriers = async () => {
    if (!order) return;
    setLoadingCouriers(true);
    try {
      const res = await api.get(`/orders/${order.id}/courier-serviceability`);
      if (res.data?.success) {
        setCourierData(res.data);
        if (res.data.recommendedCourier) {
          setSelectedCourier(res.data.recommendedCourier);
        }
      } else {
        toast.error(res.data?.message || 'Could not fetch courier rates');
      }
    } catch (err) {
      console.error('Shiprocket serviceability error:', err);
    } finally {
      setLoadingCouriers(false);
    }
  };

  useEffect(() => {
    if (order && !order.awbCode) {
      fetchCouriers();
    }
  }, [order?.id, order?.awbCode]);

  const handleStatusUpdate = async (newStatus) => {
    if (!order) return;
    setUpdatingStatus(true);
    try {
      await dispatch(updateOrderStatus({ id: order.id, status: newStatus })).unwrap();
      const updated = await fetchOrder();
      toast.success(`Order status updated to ${STATUS_LABELS[newStatus] || newStatus}`);
      window.dispatchEvent(new Event('adminOrderStatusChanged'));
    } catch (err) {
      toast.error(err?.message || err || 'Failed to update order status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleStepClick = (targetStatus, label) => {
    if (updatingStatus) return;
    if (order.status === targetStatus) return;
    setStatusConfirmModal({ targetStatus, label });
  };

  // Push order to Shiprocket
  const handlePushToShiprocket = async () => {
    if (!order) return;
    setPushingToSr(true);
    try {
      const res = await api.post(`/orders/${order.id}/shiprocket-push`);
      if (res.data?.success) {
        toast.success(`Pushed to Shiprocket! Order ID: SR-${res.data.shiprocketOrderId}`);
        await fetchOrder();
        fetchCouriers();
      } else {
        toast.error(res.data?.message || 'Failed to push order to Shiprocket');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Error pushing to Shiprocket');
    } finally {
      setPushingToSr(false);
    }
  };

  // Ship now and assign AWB with selected courier (Lowest price by default)
  const handleShipNow = async () => {
    if (!order) return;
    setShippingLoading(true);
    try {
      const payload = {
        courierId: selectedCourier?.courierCompanyId,
        courierName: selectedCourier?.courierName
      };
      const res = await api.post(`/orders/${order.id}/shiprocket-ship`, payload);
      if (res.data?.success) {
        toast.success(`Shipment Created! AWB: ${res.data.awbCode} via ${res.data.courierName}`);
        setShipConfirmModalOpen(false);
        await fetchOrder();
        window.dispatchEvent(new Event('adminOrderStatusChanged'));
      } else {
        toast.error(res.data?.message || 'Failed to create shipment on Shiprocket');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Error creating shipment');
    } finally {
      setShippingLoading(false);
    }
  };

  // Cancel Order & Restock Inventory + Cancel Shiprocket Order
  const handleConfirmCancelOrder = async () => {
    if (!order) return;
    setCancellingOrder(true);
    try {
      await dispatch(updateOrderStatus({ id: order.id, status: 'CANCELLED' })).unwrap();
      await fetchOrder();
      setCancelModalOpen(false);
      toast.success('Order cancelled. Inventory restocked & Shiprocket notified.');
      window.dispatchEvent(new Event('adminOrderStatusChanged'));
    } catch (err) {
      toast.error(err?.message || err || 'Failed to cancel order');
    } finally {
      setCancellingOrder(false);
    }
  };

  const handleNextStepClick = (info) => {
    if (!info) return;
    if (info.actionType === 'SHIP_NOW') {
      setShipConfirmModalOpen(true);
    } else {
      handleStatusUpdate(info.target);
    }
  };

  // Download Shipping Label PDF
  const handleDownloadLabel = async () => {
    if (!order) return;
    setLabelLoading(true);
    try {
      const res = await api.get(`/orders/${order.id}/shiprocket-label`);
      if (res.data?.success && res.data?.labelUrl) {
        window.open(res.data.labelUrl, '_blank');
        toast.success('Shipping label generated!');
      } else {
        toast.error('Shipping label not yet generated by courier partner');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to fetch shipping label');
    } finally {
      setLabelLoading(false);
    }
  };

  // Request Warehouse Pickup
  const handleRequestPickup = async () => {
    if (!order) return;
    setPickupLoading(true);
    try {
      const res = await api.post(`/orders/${order.id}/shiprocket-pickup`);
      if (res.data?.success) {
        toast.success('Warehouse pickup scheduled with courier partner!');
      } else {
        toast.error(res.data?.message || 'Could not schedule pickup');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error requesting pickup');
    } finally {
      setPickupLoading(false);
    }
  };

  // Track Live Status
  const handleTrackLive = async () => {
    if (!order) return;
    setTrackingLoading(true);
    setTrackingModalOpen(true);
    try {
      const res = await api.get(`/orders/${order.id}/shiprocket-track`);
      setTrackingData(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not fetch live tracking data');
    } finally {
      setTrackingLoading(false);
    }
  };

  const handlePrintInvoice = () => {
    if (!order) return;
    toast.success(`Opening Tax Invoice for Order ${order.orderNumber}...`);
    printInvoice(order);
  };

  if (loading) {
    return (
      <AdminLayout title="Loading Order...">
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
          <RefreshCw size={36} className="animate-spin text-brand-gold" />
          <p className="text-sm font-semibold text-neutral-600">Loading order details...</p>
        </div>
        {/* FULFILLMENT STATUS CONFIRMATION MODAL */}
      <AnimatePresence>
        {statusConfirmModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center border border-neutral-100"
            >
              <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-3">
                <Truck size={24} />
              </div>
              <h3 className="font-playfair text-lg sm:text-xl font-semibold text-neutral-900">
                Update Fulfillment Status?
              </h3>
              <p className="text-xs text-neutral-500 mt-2">
                Are you sure you want to update order <span className="font-semibold text-neutral-700">#{order?.orderNumber || order?.id}</span> directly to <span className="font-bold text-neutral-800">"{statusConfirmModal.label}"</span>?
              </p>

              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => setStatusConfirmModal(null)}
                  className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={async () => {
                    const nextStatus = statusConfirmModal.targetStatus;
                    setStatusConfirmModal(null);
                    await handleStatusUpdate(nextStatus);
                  }}
                  className="px-5 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-xl shadow cursor-pointer disabled:opacity-50"
                >
                  Confirm Update
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </AdminLayout>
    );
  }

  if (!order) {
    return (
      <AdminLayout title="Order Not Found">
        <div className="text-center py-12">
          <p className="text-neutral-500 mb-4">The requested order could not be found.</p>
          <button
            onClick={() => navigate('/orders')}
            className="btn-primary inline-flex items-center gap-2"
          >
            <ArrowLeft size={16} /> Back to Orders
          </button>
        </div>
        {/* FULFILLMENT STATUS CONFIRMATION MODAL */}
      <AnimatePresence>
        {statusConfirmModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center border border-neutral-100"
            >
              <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-3">
                <Truck size={24} />
              </div>
              <h3 className="font-playfair text-lg sm:text-xl font-semibold text-neutral-900">
                Update Fulfillment Status?
              </h3>
              <p className="text-xs text-neutral-500 mt-2">
                Are you sure you want to update order <span className="font-semibold text-neutral-700">#{order?.orderNumber || order?.id}</span> directly to <span className="font-bold text-neutral-800">"{statusConfirmModal.label}"</span>?
              </p>

              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => setStatusConfirmModal(null)}
                  className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={async () => {
                    const nextStatus = statusConfirmModal.targetStatus;
                    setStatusConfirmModal(null);
                    await handleStatusUpdate(nextStatus);
                  }}
                  className="px-5 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-xl shadow cursor-pointer disabled:opacity-50"
                >
                  Confirm Update
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </AdminLayout>
    );
  }

  const currency = order.currency || 'INR';
  const shippingObj = parseJsonObj(order.shippingAddress) || {};
  const billingObj = parseJsonObj(order.billingAddress) || {};

  const customerName = order.customer?.name || billingObj.fullName || billingObj.name || shippingObj.fullName || shippingObj.name || 'Guest / Customer';
  const customerEmail = order.customer?.email || billingObj.email || shippingObj.email || '';
  const customerPhone = order.customer?.phone || billingObj.phone || shippingObj.phone || '';

  const totalDisc = Number(order.discountAmount || 0);
  const couponDisc = Number(order.couponDiscount || 0);
  const resolvedCoupon = couponDisc > 0 ? couponDisc : totalDisc;

  const nextStepInfo = getNextStep(order.status);
  const isOrderCancelled = ['CANCELLED', 'REFUNDED'].includes(order.status);

  return (
    <AdminLayout title={`Order ${order.orderNumber}`}>
      <div className="w-full max-w-7xl mx-auto space-y-6 pb-12">

        {/* Top Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-brand-light">
          <div>
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-brand-gold transition-colors mb-1.5"
            >
              <ArrowLeft size={14} /> Back to Orders
            </button>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="font-playfair text-2xl font-bold text-brand-text">
                Order {order.orderNumber}
              </h1>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${STATUS_COLORS[order.status] || 'bg-neutral-100 text-neutral-700'}`}>
                {STATUS_LABELS[order.status] || (order.status ? order.status.replace(/_/g, ' ') : 'PENDING')}
              </span>
              {order.isFraudFlagged && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-red-700 border border-red-200 uppercase tracking-wider flex items-center gap-1">
                  <AlertTriangle size={11} /> Fraud Flagged
                </span>
              )}
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {['PENDING_PAYMENT', 'PAID', 'PENDING', 'CONFIRMED', 'PROCESSING'].includes(order.status) && canUpdateOrder && (
              <button
                type="button"
                onClick={() => setCancelModalOpen(true)}
                className="px-3.5 py-2 border border-red-300 text-red-600 hover:bg-red-50 hover:border-red-400 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs"
                title="Cancel Order & Restock Inventory"
              >
                <X size={14} className="stroke-[2.5]" />
                <span>Cancel Order</span>
              </button>
            )}
            {/* <button
              type="button"
              onClick={handlePrintInvoice}
              className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-sm text-xs font-semibold flex items-center gap-2 transition-all shadow-sm"
              id="btn-print-gst-invoice"
            >
              <Printer size={14} className="text-brand-gold" />
              <span>Print GST Invoice</span>
            </button> */}
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 border border-neutral-300 rounded-lg transition-colors uppercase tracking-wider bg-white"
            >
              Back
            </button>
          </div>
        </div>

        {/* ── COMPACT FULFILLMENT PROGRESS BAR ── */}
        <div className="bg-white px-5 py-4 rounded-xl border border-neutral-200/90 shadow-2xs space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-100 pb-2.5">
            <div className="flex items-center gap-2">
              <Truck size={15} className="text-brand-gold" />
              <h3 className="font-semibold text-xs text-neutral-900 tracking-wide">
                Fulfillment Status
              </h3>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${STATUS_COLORS[order.status] || ''}`}>
                {STATUS_LABELS[order.status] || order.status}
              </span>
              {order.trackingNumber && (
                <span className="text-[11px] text-neutral-400 font-mono ml-1">
                  AWB: <strong className="text-neutral-700">{order.trackingNumber}</strong>
                </span>
              )}
            </div>

            {/* Quick Advance Button */}
            {canUpdateOrder && !isOrderCancelled && nextStepInfo && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => handleNextStepClick(nextStepInfo)}
                  className={`px-3.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 ${nextStepInfo.buttonClass || 'bg-[#0e623a] text-white'}`}
                >
                  <span>{nextStepInfo.label}</span>
                  <ChevronRight size={13} />
                </button>
              </div>
            )}
          </div>

          {/* Cancelled Banner if applicable */}
          {isOrderCancelled ? (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs text-red-700 flex items-center gap-2">
              <AlertTriangle size={14} className="shrink-0 text-red-600" />
              <span>This order was <strong>{order.status}</strong> on {formatStepTime(order.statusTimeline?.[order.status] || order.updatedAt)}. Fulfillment is cancelled.</span>
            </div>
          ) : (
            /* Compact 5-Stage Stepper View */
            <div className="pt-1 pb-2">
              <div className="grid grid-cols-5 relative items-start">
                {FULFILLMENT_STEPS.map((step, idx) => {
                  const done = isStepDone(step.key, order.status);
                  const isCurrent = isStepCurrent(step.key, order.status);
                  const stepDate = getStepDate(step.key, order.statusTimeline, order);
                  const formattedTime = formatStepTime(stepDate);
                  const isLast = idx === FULFILLMENT_STEPS.length - 1;

                  return (
                    <div
                      key={step.key}
                      onClick={() => canUpdateOrder && handleStepClick(step.statusVal, step.label)}
                      className={`flex flex-col items-center text-center relative group ${canUpdateOrder ? 'cursor-pointer' : ''}`}
                      title={canUpdateOrder ? `Click to set status to ${step.label}` : ''}
                    >
                      {/* Connecting Line to next step */}
                      {!isLast && (
                        <div
                          className={`absolute top-3 left-1/2 w-full h-[2px] -z-0 transition-colors ${
                            isStepDone(FULFILLMENT_STEPS[idx + 1].key, order.status)
                              ? 'bg-[#0e623a]'
                              : 'bg-neutral-200'
                          }`}
                        />
                      )}

                      {/* Smaller Step Circle Node */}
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center z-10 transition-all font-semibold text-[11px] ${
                          done
                            ? 'bg-[#0e623a] text-white shadow-2xs ring-2 ring-emerald-50'
                            : 'bg-white text-neutral-400 border border-neutral-300'
                        } ${isCurrent ? 'ring-2 ring-emerald-300 scale-105' : ''}`}
                      >
                        {done ? (
                          <Check size={13} className="stroke-[3]" />
                        ) : (
                          <span>{idx + 1}</span>
                        )}
                      </div>

                      {/* Label */}
                      <p className={`text-[11px] mt-1.5 font-bold leading-tight ${
                        done ? 'text-neutral-900' : 'text-neutral-400'
                      }`}>
                        {step.label}
                      </p>

                      {/* Date & Time underneath */}
                      {formattedTime ? (
                        <p className="text-[10px] text-neutral-500 mt-0.5 leading-tight font-medium">
                          {formattedTime}
                        </p>
                      ) : (
                        <p className="text-[9px] text-neutral-300 mt-0.5 italic">
                          {done ? 'Pending' : 'Upcoming'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

          {/* Left Column (2 Cols): Purchased Items, Addresses & Shiprocket Fulfillment Card */}
          <div className="lg:col-span-2 space-y-6">

            {/* 1. PURCHASED ITEMS BOX */}
            <div className="bg-white p-6 rounded-xl border border-neutral-200/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <h3 className="font-playfair font-semibold text-base text-neutral-900 flex items-center gap-2">
                  <Package size={16} className="text-brand-gold" />
                  Purchased Items ({order.items?.length || 0})
                </h3>
                <span className="text-xs font-bold text-neutral-500">
                  {order.items?.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0) || 0} Total Units
                </span>
              </div>

              <div className="border border-neutral-200 rounded-lg overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-neutral-50 border-b border-neutral-200 text-[10px] uppercase tracking-wider font-semibold text-neutral-500">
                      <th className="py-2.5 px-4">Item & Variant Details</th>
                      <th className="py-2.5 px-4 text-center">Qty</th>
                      <th className="py-2.5 px-4 text-right">Unit Price</th>
                      <th className="py-2.5 px-4 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100 text-xs">
                    {(order.items || []).map((item, idx) => {
                      const variantObj = parseJsonObj(item.selectedVariant);
                      const itemSku = item.sku || variantObj?.sku || item.variantSku || item.variant?.sku || item.product?.sku;
                      const EXCLUDE_KEYS = new Set(['id', 'sku', 'variantId', 'productId', 'stock', 'price', 'mrp']);
                      const variantEntries = variantObj
                        ? Object.entries(variantObj).filter(([k, v]) =>
                            !EXCLUDE_KEYS.has(k) && v !== undefined && v !== null && v !== ''
                          )
                        : [];

                      return (
                        <tr key={item.id || idx} className="hover:bg-neutral-50/50">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={getImageUrl(item.productImage || item.image) || getPlaceholderSvg(item.productName || item.name || 'Product')}
                                alt={item.productName || item.name}
                                className="w-12 h-14 object-cover rounded border border-neutral-200 flex-shrink-0"
                                onError={(e) => { e.target.onerror = null; e.target.src = getPlaceholderSvg(item.productName || item.name || 'Product'); }}
                              />
                              <div>
                                <p className="font-semibold text-neutral-900 text-xs">{item.productName || item.name || 'Product'}</p>
                                {itemSku && <p className="text-[10px] text-neutral-500 font-mono mt-0.5">SKU: {itemSku}</p>}

                                {variantEntries.length > 0 ? (
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {variantEntries.map(([k, v]) => (
                                      <span key={k} className="text-[10px] bg-neutral-100 text-neutral-700 px-1.5 py-0.5 rounded font-medium border border-neutral-200">
                                        <span className="capitalize">{k}</span>: {v}
                                      </span>
                                    ))}
                                  </div>
                                ) : (
                                  <span className="text-[10px] text-neutral-400 italic block mt-0.5">Standard Variant</span>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-center font-medium text-neutral-700">× {item.quantity}</td>
                          <td className="py-3 px-4 text-right text-neutral-600">{fmt(item.unitPrice || item.price, currency)}</td>
                          <td className="py-3 px-4 text-right font-bold text-brand-gold">{fmt(item.totalPrice || (item.quantity * (item.unitPrice || item.price)), currency)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* 2. SHIPPING & BILLING ADDRESSES BOX */}
            <div className="bg-white p-6 rounded-xl border border-neutral-200/90 shadow-sm space-y-4">
              <div className="border-b border-neutral-100 pb-3">
                <h3 className="font-playfair font-semibold text-base text-neutral-900">Delivery & Billing Addresses</h3>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="bg-neutral-50/60 p-4 rounded-lg border border-neutral-200 flex items-start gap-3">
                  <MapPin size={18} className="text-brand-gold mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2">Shipping Address</h4>
                    {renderAddress(order.shippingAddress)}
                  </div>
                </div>

                <div className="bg-neutral-50/60 p-4 rounded-lg border border-neutral-200 flex items-start gap-3">
                  <CreditCard size={18} className="text-brand-gold mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2">Billing Address</h4>
                    {renderAddress(order.billingAddress || order.shippingAddress)}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. SHIPROCKET FULFILLMENT & SHIPPING DETAILS CARD */}
            <div className="bg-white p-6 rounded-xl border border-neutral-200/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#0e623a]">
                    <Truck size={17} />
                  </div>
                  <div>
                    <h3 className="font-playfair font-semibold text-base text-neutral-900">Shiprocket Logistics</h3>
                    <p className="text-[11px] text-neutral-500">Warehouse: <strong>warehouse-1 (Coimbatore - 641104)</strong></p>
                  </div>
                </div>

                {order.shiprocketOrderId && (
                  <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-md">
                    SR Order: #{order.shiprocketOrderId}
                  </span>
                )}
              </div>

              {/* SECTION A: If order is NOT pushed to Shiprocket */}
              {!order.shiprocketOrderId && (
                <div className="p-4 bg-amber-50/60 border border-amber-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-amber-900">Order not yet synced to Shiprocket</p>
                    <p className="text-amber-700 text-[11px] mt-0.5">Push this order to Shiprocket adhoc API with pickup location warehouse-1.</p>
                  </div>
                  <button
                    type="button"
                    disabled={pushingToSr}
                    onClick={handlePushToShiprocket}
                    className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-md font-semibold text-xs flex items-center gap-1.5 transition-colors shrink-0 disabled:opacity-50"
                  >
                    {pushingToSr ? <RefreshCw size={13} className="animate-spin" /> : <Send size={13} />}
                    <span>{pushingToSr ? 'Syncing...' : 'Retry / Push to Shiprocket'}</span>
                  </button>
                </div>
              )}

                  {order.shiprocketOrderId && (
                    <div className="mt-3 p-4 bg-white border border-neutral-200 rounded-xl space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Truck size={15} className="text-emerald-700" />
                          <span className="text-sm font-bold text-neutral-900">Shiprocket</span>
                        </div>
                        <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                          Synced
                        </span>
                      </div>

                      <div className="p-3 bg-neutral-50 border border-neutral-200/80 rounded-lg space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-neutral-500">Dashboard Order #</span>
                          <span className="font-bold text-emerald-800">{order.orderNumber || order.id}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-neutral-500">Shiprocket System ID</span>
                          <span className="font-medium text-neutral-800">#{order.shiprocketOrderId}</span>
                        </div>
                        {order.shiprocketShipmentId && (
                          <div className="flex items-center justify-between">
                            <span className="text-neutral-500">Shipment ID</span>
                            <span className="font-medium text-neutral-800">#{order.shiprocketShipmentId}</span>
                          </div>
                        )}
                        <p className="text-[11px] text-neutral-400 pt-1.5 border-t border-neutral-200/60">
                          Tip: In Shiprocket dashboard, this order is listed as <span className="font-semibold text-neutral-600">{order.orderNumber || order.id}</span>.
                        </p>
                      </div>

                      <div className="space-y-2">
                        {!order.awbCode && (
                          <button
                            type="button"
                            onClick={() => setShipConfirmModalOpen(true)}
                            className="w-full py-2.5 px-4 bg-emerald-800 hover:bg-emerald-900 text-white rounded-lg font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <PackageCheck size={14} />
                            <span>Assign Courier & AWB</span>
                          </button>
                        )}
                        <button
                          type="button"
                          disabled={trackingLoading || pushingToSr}
                          onClick={order.awbCode ? handleTrackLive : handlePushToShiprocket}
                          className="w-full py-2.5 px-4 bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-200 rounded-lg font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw size={13} className={(trackingLoading || pushingToSr) ? 'animate-spin' : ''} />
                          <span>{trackingLoading || pushingToSr ? 'Syncing...' : 'Track & Sync Status'}</span>
                        </button>
                      </div>
                    </div>
                  )}

              {/* SECTION B: Courier Partner for Shipment (Customer Selection / Lowest Price) */}
              {!order.awbCode && (
                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-600">
                      Courier Partner
                    </span>
                    <button
                      type="button"
                      onClick={fetchCouriers}
                      disabled={loadingCouriers}
                      className="text-xs text-brand-gold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <RefreshCw size={11} className={loadingCouriers ? 'animate-spin' : ''} />
                      <span>Refresh</span>
                    </button>
                  </div>

                  {loadingCouriers ? (
                    <div className="p-4 bg-neutral-50 rounded-lg border border-neutral-200 flex items-center justify-center gap-2 text-xs text-neutral-500">
                      <RefreshCw size={14} className="animate-spin text-brand-gold" />
                      <span>Checking Shiprocket courier rates for pincode {shippingObj.pincode}...</span>
                    </div>
                  ) : (selectedCourier || order.courierName) ? (
                    <div className="p-4 bg-emerald-50/40 border border-emerald-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-neutral-900 text-sm">
                            {order.courierName || selectedCourier?.courierName || 'Delhivery Air'}
                          </span>
                          <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                            Customer Selected
                          </span>
                        </div>
                        <p className="text-xs text-neutral-600">
                          Estimated Delivery: <strong className="text-neutral-800">{selectedCourier?.etd || '2-3 Days'}</strong>
                          {selectedCourier?.rating && <span> • Rating: <strong className="text-neutral-800">★ {selectedCourier.rating}</strong></span>}
                        </p>
                      </div>

                      <div className="text-right">
                        <span className="text-[10px] text-neutral-400 uppercase tracking-wider block font-semibold">Courier Charge</span>
                        <span className="text-base font-bold text-[#0e623a]">
                          ₹{Number(order.shippingAmount) > 0 ? Number(order.shippingAmount).toFixed(2) : (selectedCourier?.rate ? Number(selectedCourier.rate).toFixed(2) : '90.00')}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-200 text-xs text-neutral-500 flex items-center justify-between">
                      <span>Courier partner: <strong>{order.courierName || 'Delhivery Air'}</strong></span>
                      <button
                        type="button"
                        onClick={fetchCouriers}
                        className="text-brand-gold hover:underline font-semibold"
                      >
                        Check Serviceability
                      </button>
                    </div>
                  )}

                  {/* Ship Now & Generate AWB Button - ONLY in Packing Stage */}
                  {order.status === 'PROCESSING' ? (
                    <div className="pt-1 flex items-center gap-3">
                      <button
                        type="button"
                        disabled={shippingLoading || (!selectedCourier && !order.courierName)}
                        onClick={() => setShipConfirmModalOpen(true)}
                        className="px-5 py-2.5 bg-[#0e623a] hover:bg-[#0b4d2e] text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition-all shadow-xs cursor-pointer disabled:opacity-50"
                      >
                        {shippingLoading ? <RefreshCw size={14} className="animate-spin" /> : <Truck size={14} />}
                        <span>Ship Now & Generate AWB</span>
                      </button>
                      <span className="text-[11px] text-neutral-500">
                        Order is packed. Assigns AWB, sets status to <strong>Dispatched</strong>, and syncs Shiprocket.
                      </span>
                    </div>
                  ) : (
                    <div className="pt-1 p-3.5 bg-neutral-50 border border-neutral-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-neutral-600">
                      <div className="flex items-center gap-2">
                        <Box size={16} className="text-neutral-500 shrink-0" />
                        <span>
                          Current Stage: <strong className="text-neutral-900">{STATUS_LABELS[order.status] || order.status}</strong>. Order must be packed before generating AWB.
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* SECTION C: AWB Details & Operations (When Shipment is created / AWB generated) */}
              {order.awbCode && (
                <div className="space-y-4 pt-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-neutral-50 rounded-lg border border-neutral-200">
                    <div>
                      <span className="text-[10px] text-neutral-400 font-semibold uppercase tracking-wider block">AWB Tracking Number</span>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="font-mono text-sm font-bold text-neutral-900 select-all">{order.awbCode}</span>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(order.awbCode);
                            toast.success('AWB copied to clipboard!');
                          }}
                          className="p-1 text-neutral-400 hover:text-brand-gold"
                          title="Copy AWB"
                        >
                          <Copy size={13} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] text-neutral-400 font-semibold uppercase tracking-wider block">Courier Partner</span>
                      <p className="font-bold text-neutral-800 text-sm mt-1">{order.courierName || 'Shiprocket Courier'}</p>
                    </div>
                  </div>

                  {/* Action Buttons for Shipped Order */}
                  <div className="flex items-center gap-3 flex-wrap pt-1">
                    <button
                      type="button"
                      disabled={labelLoading}
                      onClick={handleDownloadLabel}
                      className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                    >
                      {labelLoading ? <RefreshCw size={13} className="animate-spin" /> : <Download size={13} />}
                      <span>Download Shipping Label</span>
                    </button>

                    <button
                      type="button"
                      disabled={pickupLoading}
                      onClick={handleRequestPickup}
                      className="px-4 py-2 bg-white hover:bg-neutral-50 text-neutral-800 border border-neutral-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
                    >
                      {pickupLoading ? <RefreshCw size={13} className="animate-spin" /> : <Clock size={13} />}
                      <span>Request Warehouse Pickup</span>
                    </button>

                    <button
                      type="button"
                      disabled={trackingLoading}
                      onClick={handleTrackLive}
                      className="px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-[#0e623a] border border-emerald-200 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {trackingLoading ? <RefreshCw size={13} className="animate-spin" /> : <ExternalLink size={13} />}
                      <span>Track Live Shipment</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
          {/* END LEFT COLUMN */}

          {/* Right Column (1 Col): Customer, Payment/Status, Summary */}
          <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-4 self-start">

            {/* 1. CUSTOMER DETAILS BOX */}
            <div className="bg-white p-6 rounded-xl border border-neutral-200/90 shadow-sm space-y-4">
              <div className="border-b border-neutral-100 pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">Customer Details</h3>
                <p className="text-[11px] text-neutral-500 mt-0.5">Contact and profile information</p>
              </div>

              <div className="space-y-2.5 text-xs">
                <div>
                  <span className="text-[10px] text-neutral-400 font-semibold uppercase tracking-wider block">Full Name</span>
                  <p className="font-bold text-neutral-900 text-sm mt-0.5">{customerName}</p>
                </div>

                {customerEmail && (
                  <div>
                    <span className="text-[10px] text-neutral-400 font-semibold uppercase tracking-wider block">Email Address</span>
                    <p className="text-neutral-700 font-medium break-all flex items-center gap-1.5 mt-0.5">
                      <Mail size={12} className="text-brand-gold shrink-0" />
                      <span>{customerEmail}</span>
                    </p>
                  </div>
                )}

                {customerPhone && (
                  <div>
                    <span className="text-[10px] text-neutral-400 font-semibold uppercase tracking-wider block">Phone Number</span>
                    <p className="text-neutral-700 font-medium flex items-center gap-1.5 mt-0.5">
                      <Phone size={12} className="text-brand-gold shrink-0" />
                      <span>{customerPhone}</span>
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* 2. PAYMENT & STATUS BOX */}
            <div className="bg-white p-6 rounded-xl border border-neutral-200/90 shadow-sm space-y-4">
              <div className="border-b border-neutral-100 pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">Payment & Fulfillment</h3>
                <p className="text-[11px] text-neutral-500 mt-0.5">Transaction reference and workflow</p>
              </div>

              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                  <span className="font-semibold text-neutral-600">Payment Status</span>
                  <span className={`text-[11px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wide ${
                    order.paymentStatus === 'PAID' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                    order.paymentStatus === 'PARTIAL' ? 'bg-sky-100 text-sky-800 border border-sky-200' :
                    order.paymentStatus === 'REFUNDED' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                    'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}>
                    {order.paymentStatus === 'PAID'
                      ? 'Fully Paid'
                      : order.paymentStatus === 'PARTIAL'
                      ? 'Partially Collected'
                      : order.paymentStatus === 'REFUNDED'
                      ? 'Refunded'
                      : 'Not Collected'}
                  </span>
                </div>

                {canUpdateOrder && order.paymentStatus !== 'PAID' && order.paymentStatus !== 'REFUNDED' && order.status !== 'CANCELLED' && (
                  <div className="pb-3 border-b border-neutral-100">
                    <button
                      type="button"
                      disabled={updatingStatus}
                      onClick={async () => {
                        setUpdatingStatus(true);
                        try {
                          const res = await api.post(`/orders/${order.id}/confirm-payment`);
                          if (res.data?.success && res.data?.order) {
                            setOrder(prev => ({ ...prev, ...res.data.order }));
                            toast.success('Payment confirmed as Fully Paid!');
                          }
                        } catch (err) {
                          toast.error(err.response?.data?.message || 'Failed to confirm payment');
                        } finally {
                          setUpdatingStatus(false);
                        }
                      }}
                      className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                    >
                      <CheckCircle2 size={14} />
                      <span>Confirm Payment (Mark Fully Paid)</span>
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                  <span className="font-semibold text-neutral-600">Payment Method</span>
                  <span className="font-semibold text-neutral-800">{order.paymentMethod || 'Online Payment'}</span>
                </div>

                <div className="pb-3 border-b border-neutral-100">
                  <span className="font-semibold text-neutral-600 block mb-1">Transaction Ref ID</span>
                  {(order.razorpay_payment_id || order.paymentGatewayRef) ? (
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-mono font-bold text-neutral-900 bg-neutral-50 border border-neutral-300 px-2.5 py-1 rounded-md select-all tracking-wide flex-1 break-all">
                        {order.razorpay_payment_id || order.paymentGatewayRef}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(order.razorpay_payment_id || order.paymentGatewayRef);
                          toast.success('Transaction Ref ID copied to clipboard!');
                        }}
                        className="p-1.5 text-neutral-400 hover:text-brand-gold transition-colors rounded hover:bg-neutral-100"
                        title="Copy Transaction Ref ID"
                      >
                        <Copy size={14} />
                      </button>
                    </div>
                  ) : (
                    <span className="text-neutral-400 italic">N/A</span>
                  )}
                </div>

                {(() => {
                  let tl = order.statusTimeline || {};
                  if (typeof tl === 'string') {
                    try { tl = JSON.parse(tl); } catch (e) { tl = {}; }
                  }
                  const refundId = tl?.refundGatewayRef;
                  const refundAmt = tl?.refundAmount;
                  if (!refundId && order.paymentStatus !== 'REFUNDED') return null;
                  return (
                    <div className="pb-3 border-b border-neutral-100">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-semibold text-purple-700">Refund Ref ID</span>
                        {refundAmt !== undefined && refundAmt !== null && (
                          <span className="text-[11px] font-bold text-purple-700">
                            Refunded: {fmt(refundAmt, currency)}
                          </span>
                        )}
                      </div>
                      {refundId ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-mono font-bold text-purple-900 bg-purple-50 border border-purple-200 px-2.5 py-1 rounded-md select-all tracking-wide flex-1 break-all">
                            {refundId}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(refundId);
                              toast.success('Refund Ref ID copied to clipboard!');
                            }}
                            className="p-1.5 text-neutral-400 hover:text-purple-700 transition-colors rounded hover:bg-purple-50"
                            title="Copy Refund Ref ID"
                          >
                            <Copy size={14} />
                          </button>
                        </div>
                      ) : (
                        <span className="text-neutral-500 italic">
                          {tl?.refundNote || 'Refund processed'}
                        </span>
                      )}
                    </div>
                  );
                })()}

              </div>
            </div>

            {/* 3. FINANCIAL SUMMARY BOX */}
            <div className="bg-white p-6 rounded-xl border border-neutral-200/90 shadow-sm space-y-3 text-xs text-neutral-600">
              <div className="border-b border-neutral-100 pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">Financial Summary</h3>
                <p className="text-[11px] text-neutral-500 mt-0.5">Invoice: <strong className="text-neutral-800 font-mono">INV-{order.orderNumber}</strong></p>
              </div>

              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-neutral-800">{fmt(order.subtotal || order.totalAmount, currency)}</span>
              </div>

              {resolvedCoupon > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Coupon Discount{order.coupon?.code ? ` (${order.coupon.code})` : ''}</span>
                  <span>-{fmt(resolvedCoupon, currency)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Shipping Fee</span>
                <span className="font-medium text-neutral-800">{Number(order.shippingAmount) === 0 ? 'FREE' : fmt(order.shippingAmount, currency)}</span>
              </div>

              {Number(order.taxAmount) > 0 && (
                <div className="flex justify-between">
                  <span>GST Tax ({order.taxRate ? Number(order.taxRate) : 'Included'}% Included)</span>
                  <span className="font-medium text-neutral-800">{fmt(order.taxAmount, currency)}</span>
                </div>
              )}

              <div className="flex justify-between items-center pt-3 border-t border-neutral-200 text-neutral-900 font-bold text-sm">
                <span>Total Order Value</span>
                <span className="text-brand-gold text-base font-bold">{fmt(order.totalAmount, currency)}</span>
              </div>

              {String(order.paymentMethod || '').toUpperCase().includes('COD') && (() => {
                const totalVal = Number(order.totalAmount || 0);
                const shipVal = Number(order.shippingAmount || 0);
                const paidAmt = order.paymentStatus === 'PAID'
                  ? totalVal
                  : order.paymentStatus === 'PARTIAL'
                  ? Math.min(totalVal, shipVal)
                  : 0;
                const pendingAmt = order.paymentStatus === 'REFUNDED' || order.status === 'CANCELLED'
                  ? 0
                  : Math.max(0, totalVal - paidAmt);
                return (
                  <div className="pt-2.5 border-t border-dashed border-neutral-200 space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600 font-medium">Paid Amount</span>
                      <span className="font-bold text-emerald-700">{fmt(paidAmt, currency)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-600 font-medium">Pending Amount</span>
                      <span className={`font-bold ${pendingAmt > 0 ? 'text-amber-700' : 'text-neutral-400'}`}>
                        {fmt(pendingAmt, currency)}
                      </span>
                    </div>
                  </div>
                );
              })()}
            </div>

          </div>
          {/* END RIGHT COLUMN */}

        </div>

        {/* Bottom Actions Bar */}
        <div className="flex items-center justify-between pt-6 border-t border-brand-light">
          <button
            type="button"
            onClick={() => navigate('/orders')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors"
          >
            <ArrowLeft size={14} /> Back to Orders
          </button>

          <div className="flex flex-wrap items-center gap-3">
            {canUpdateOrder && !isOrderCancelled && nextStepInfo && (
              <button
                type="button"
                disabled={updatingStatus}
                onClick={() => handleNextStepClick(nextStepInfo)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50 shadow-xs ${nextStepInfo.buttonClass || 'bg-[#0e623a] text-white'}`}
              >
                <span>{nextStepInfo.label}</span>
                <ChevronRight size={13} />
              </button>
            )}
            {/* <button
              type="button"
              onClick={handlePrintInvoice}
              className="px-5 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-semibold flex items-center gap-2 transition-all shadow-sm"
            >
              <Printer size={14} className="text-brand-gold" />
              <span>Print GST Invoice</span>
            </button> */}
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="px-5 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 border border-neutral-300 rounded-lg transition-colors uppercase tracking-wider bg-white shadow-xs"
            >
              Close
            </button>
          </div>
        </div>

      </div>

      {/* ── LIVE TRACKING MODAL ── */}
      {trackingModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <h3 className="font-playfair font-bold text-lg text-neutral-900">Shiprocket Live Tracking</h3>
                <p className="text-xs text-neutral-500 mt-0.5">AWB: <strong className="font-mono text-neutral-800">{order.awbCode || order.trackingNumber}</strong></p>
              </div>
              <button
                type="button"
                onClick={() => setTrackingModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-lg hover:bg-neutral-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {trackingLoading ? (
                <div className="flex flex-col items-center justify-center py-8 gap-2">
                  <RefreshCw size={24} className="animate-spin text-brand-gold" />
                  <p className="text-xs text-neutral-500">Fetching live status from Shiprocket...</p>
                </div>
              ) : trackingData ? (
                <div className="space-y-4">
                  <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-emerald-600 font-semibold uppercase tracking-wider block">Current Status</span>
                      <p className="font-bold text-emerald-900 text-sm mt-0.5">{trackingData.currentStatus || 'In Transit'}</p>
                    </div>
                    {trackingData.expectedDelivery && (
                      <div className="text-right">
                        <span className="text-[10px] text-emerald-600 font-semibold uppercase tracking-wider block">Expected Delivery</span>
                        <p className="font-semibold text-emerald-900 text-xs mt-0.5">{trackingData.expectedDelivery}</p>
                      </div>
                    )}
                  </div>

                  {/* Activity Scan Timeline */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-600">Scan Activities</h4>
                    {Array.isArray(trackingData.activities) && trackingData.activities.length > 0 ? (
                      <div className="space-y-3 border-l-2 border-neutral-200 ml-2 pl-4">
                        {trackingData.activities.map((act, i) => (
                          <div key={i} className="relative text-xs">
                            <div className="w-2.5 h-2.5 rounded-full bg-[#0e623a] absolute -left-[21px] top-1" />
                            <p className="font-semibold text-neutral-800">{act.activity || act.status}</p>
                            <p className="text-[11px] text-neutral-500">{act.location} • {act.date}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-neutral-400 italic">No scan activities logged yet. Courier has been assigned AWB.</p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-neutral-400 italic text-center py-6">No tracking data returned.</p>
              )}
            </div>

            <div className="p-4 bg-neutral-50 border-t border-neutral-200 flex justify-between items-center">
              <a
                href={order.trackingUrl || `https://shiprocket.co/tracking/${order.awbCode || order.trackingNumber}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-[#0e623a] hover:underline flex items-center gap-1 font-semibold"
              >
                <span>Open Shiprocket Tracking Portal</span>
                <ExternalLink size={12} />
              </a>
              <button
                type="button"
                onClick={() => setTrackingModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 border border-neutral-300 rounded-md bg-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── DOUBLE CONFIRMATION MODAL: SHIP NOW & GENERATE AWB ── */}
      {shipConfirmModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150 border border-neutral-200">
            <div className="p-5 border-b border-neutral-100 flex items-center justify-between bg-emerald-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#0e623a] text-white flex items-center justify-center shadow-xs">
                  <Truck size={18} />
                </div>
                <div>
                  <h3 className="font-playfair font-bold text-base text-neutral-900">Ship Now & Generate AWB</h3>
                  <p className="text-[11px] text-neutral-500">Confirm order dispatch via Shiprocket</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShipConfirmModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-lg hover:bg-neutral-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-3.5 text-xs">
              <p className="text-neutral-600">
                You are about to assign an official AWB tracking code and dispatch <strong>Order #{order.orderNumber}</strong> via Shiprocket.
              </p>

              <div className="bg-neutral-50 p-3.5 rounded-lg border border-neutral-200 space-y-2">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Order Number</span>
                  <span className="font-semibold text-neutral-900">#{order.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Shiprocket Order ID</span>
                  <span className="font-semibold text-neutral-900">
                    {order.shiprocketOrderId ? `#${order.shiprocketOrderId}` : 'Auto-sync on dispatch'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Courier Partner</span>
                  <span className="font-bold text-[#0e623a]">
                    {order.courierName || selectedCourier?.courierName || 'Delhivery Air'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Courier Shipping Charge</span>
                  <span className="font-bold text-neutral-900">₹{order.shippingAmount || selectedCourier?.rate || 90}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-500">Pickup Warehouse</span>
                  <span className="font-semibold text-neutral-800">warehouse-1 (Coimbatore - 641104)</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-neutral-200">
                  <span className="text-neutral-500">Destination</span>
                  <span className="font-medium text-neutral-800 text-right truncate max-w-[200px]">
                    {shippingObj.city ? `${shippingObj.city}, ${shippingObj.state} (${shippingObj.pincode})` : shippingObj.pincode || 'Customer Address'}
                  </span>
                </div>
              </div>

              <div className="p-2.5 bg-emerald-50/70 border border-emerald-200 rounded-md text-[11px] text-emerald-900 flex items-center gap-2">
                <CheckCircle2 size={15} className="text-[#0e623a] shrink-0" />
                <span>Order status will transition to <strong>Dispatched</strong> with real-time tracking.</span>
              </div>
            </div>

            <div className="p-4 bg-neutral-50 border-t border-neutral-100 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShipConfirmModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 border border-neutral-300 rounded-md bg-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={shippingLoading}
                onClick={handleShipNow}
                className="px-5 py-2 text-xs font-semibold text-white bg-[#0e623a] hover:bg-[#0b4d2e] rounded-md transition-all shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {shippingLoading ? <RefreshCw size={14} className="animate-spin" /> : <Truck size={14} />}
                <span>Confirm & Ship Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── DOUBLE CONFIRMATION MODAL: CANCEL ORDER ── */}
      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150 border border-neutral-200">
            <div className="p-5 border-b border-neutral-100 flex items-center justify-between bg-red-50/50">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xs">
                  <AlertTriangle size={18} />
                </div>
                <div>
                  <h3 className="font-playfair font-bold text-base text-neutral-900">Cancel Order #{order.orderNumber}?</h3>
                  <p className="text-[11px] text-neutral-500">Double confirmation required</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                className="p-1.5 text-neutral-400 hover:text-neutral-700 rounded-lg hover:bg-neutral-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <p className="text-neutral-700 leading-relaxed">
                Are you sure you want to cancel this order? This action will execute the following automated steps:
              </p>

              <div className="space-y-2 bg-red-50/40 p-3.5 rounded-lg border border-red-200">
                <div className="flex items-start gap-2 text-neutral-800">
                  <Check size={14} className="text-red-600 shrink-0 mt-0.5" />
                  <span>Restock <strong>{order.items?.length || 0} product(s)</strong> back to warehouse inventory.</span>
                </div>
                <div className="flex items-start gap-2 text-neutral-800">
                  <Check size={14} className="text-red-600 shrink-0 mt-0.5" />
                  <span>Cancel order <strong>#{order.shiprocketOrderId || order.orderNumber}</strong> & AWB on Shiprocket logistics.</span>
                </div>
                {order.paymentStatus === 'PAID' && (
                  <div className="flex items-start gap-2 text-neutral-800">
                    <Check size={14} className="text-red-600 shrink-0 mt-0.5" />
                    <span>Initiate 100% full refund of <strong>₹{order.totalAmount}</strong> for customer.</span>
                  </div>
                )}
                <div className="flex items-start gap-2 text-neutral-800">
                  <Check size={14} className="text-red-600 shrink-0 mt-0.5" />
                  <span>Send order cancellation email notification to customer.</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-neutral-50 border-t border-neutral-100 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 border border-neutral-300 rounded-md bg-white cursor-pointer"
              >
                Keep Order
              </button>
              <button
                type="button"
                disabled={cancellingOrder}
                onClick={handleConfirmCancelOrder}
                className="px-5 py-2 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md transition-all shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {cancellingOrder ? <RefreshCw size={14} className="animate-spin" /> : <AlertTriangle size={14} />}
                <span>Yes, Cancel Order</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULFILLMENT STATUS CONFIRMATION MODAL */}
      <AnimatePresence>
        {statusConfirmModal && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 text-center border border-neutral-100"
            >
              <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-3">
                <Truck size={24} />
              </div>
              <h3 className="font-playfair text-lg sm:text-xl font-semibold text-neutral-900">
                Update Fulfillment Status?
              </h3>
              <p className="text-xs text-neutral-500 mt-2">
                Are you sure you want to update order <span className="font-semibold text-neutral-700">#{order?.orderNumber || order?.id}</span> directly to <span className="font-bold text-neutral-800">"{statusConfirmModal.label}"</span>?
              </p>

              <div className="mt-6 flex items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={() => setStatusConfirmModal(null)}
                  className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 rounded-xl cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={updatingStatus}
                  onClick={async () => {
                    const nextStatus = statusConfirmModal.targetStatus;
                    setStatusConfirmModal(null);
                    await handleStatusUpdate(nextStatus);
                  }}
                  className="px-5 py-2 text-xs font-semibold text-white bg-amber-700 hover:bg-amber-800 rounded-xl shadow cursor-pointer disabled:opacity-50"
                >
                  Confirm Update
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </AdminLayout>
  );
};

export default OrderDetailAdminPage;
