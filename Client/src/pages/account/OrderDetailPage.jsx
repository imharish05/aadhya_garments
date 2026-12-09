import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, CheckCircle2, Circle, MapPin, Truck, CreditCard, FileText, Phone, MessageSquare, XCircle, Star, X, Copy, ExternalLink } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchOrderById } from '../../redux/slices/ordersSlice';
import { fetchProfile } from '../../redux/slices/authSlice';
import { createReview } from '../../redux/slices/reviewsSlice';
import { formatPrice, formatOrderAmount } from '../../utils/currency';
import { printInvoice } from '../../utils/invoiceGenerator';
import { getImageUrl } from '../../utils/imageUrl';
import { getPlaceholderSvg } from '../../utils/placeholder';
import toast from 'react-hot-toast';
import { OrderDetailSkeleton } from '../../components/skeletons';
import api from '../../services/api';

const STATUS_COLORS = {
  PENDING_PAYMENT: 'bg-yellow-50 text-yellow-700 border border-yellow-200',
  PAID: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
  PENDING: 'bg-amber-50 text-amber-700 border border-amber-200',
  CONFIRMED: 'bg-blue-50 text-blue-700 border border-blue-200',
  PROCESSING: 'bg-purple-50 text-purple-700 border border-purple-200',
  SHIPPED: 'bg-indigo-50 text-indigo-700 border border-indigo-200',
  OUT_FOR_DELIVERY: 'bg-orange-50 text-orange-700 border border-orange-200',
  DELIVERED: 'bg-green-50 text-green-700 border border-green-200',
  REFUNDED: 'bg-teal-50 text-teal-700 border border-teal-200',
  CANCELLED: 'bg-red-50 text-red-700 border border-red-200',
};

const STATUS_LABELS = {
  PENDING_PAYMENT: 'Pending Payment',
  PAID: 'Paid',
  PENDING: 'Order Placed',
  CONFIRMED: 'Confirmed',
  PROCESSING: 'Processing',
  SHIPPED: 'Dispatched',
  OUT_FOR_DELIVERY: 'Out for Delivery',
  DELIVERED: 'Delivered',
  REFUNDED: 'Refunded',
  CANCELLED: 'Cancelled',
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { current: order, loading, error } = useSelector(s => s.orders);
  const [copiedTxn, setCopiedTxn] = useState(false);

  const handleCopyTxn = (txnId) => {
    if (!txnId) return;
    try {
      navigator.clipboard.writeText(txnId);
      setCopiedTxn(true);
      toast.success('Transaction ID copied');
      setTimeout(() => setCopiedTxn(false), 2000);
    } catch {
      toast.error('Failed to copy transaction ID');
    }
  };

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [targetItem, setTargetItem] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewBody, setReviewBody] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [liveTracking, setLiveTracking] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [reviewedProductIds, setReviewedProductIds] = useState(new Set());

  const handleLiveTrack = async () => {
    if (!order) return;
    setTrackingLoading(true);
    try {
      const res = await api.get(`/orders/my/${order.id}/shiprocket-track`);
      if (res.data?.success) {
        setLiveTracking(res.data);
      } else {
        toast.error(res.data?.message || 'Unable to fetch live tracking');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to fetch live tracking');
    } finally {
      setTrackingLoading(false);
    }
  };

  const orderCreatedAt = order?.createdAt ? new Date(order.createdAt).getTime() : 0;
  const isWithin24Hours = (Date.now() - orderCreatedAt) <= (24 * 60 * 60 * 1000);
  const isCancellableStatus = ['PENDING_PAYMENT', 'PAID', 'PENDING', 'CONFIRMED', 'PROCESSING'].includes(order?.status);
  const canCancel = isWithin24Hours && isCancellableStatus;

  const handleCancelOrder = async () => {
    if (!order) return;
    setIsCancelling(true);
    try {
      const res = await api.post(`/orders/${order.id}/cancel`);
      if (res.data?.success) {
        toast.success(res.data.message || 'Order cancelled successfully! Full refund initiated.');
        setCancelModalOpen(false);
        dispatch(fetchOrderById(id));
      } else {
        toast.error(res.data?.message || 'Failed to cancel order');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel order');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleOpenReviewModal = (item) => {
    setTargetItem(item);
    setReviewRating(5);
    setReviewTitle('');
    setReviewBody('');
    setReviewModalOpen(true);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewBody.trim() || !targetItem) return;
    const resolvedProductId = targetItem.productId || targetItem.product?.id || targetItem.Product?.id || targetItem.id;
    setIsSubmittingReview(true);
    try {
      const res = await dispatch(createReview({
        productId: resolvedProductId,
        orderId: order.id,
        rating: reviewRating,
        title: reviewTitle,
        body: reviewBody,
      }));
      if (createReview.fulfilled.match(res)) {
        toast.success('Thank you! Your product review has been submitted.');
        setReviewModalOpen(false);
        dispatch(fetchOrderById(id));
      } else {
        toast.error(res.payload || 'Failed to submit review');
      }
    } catch (err) {
      toast.error('Failed to submit review');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  useEffect(() => {
    if (id) {
      dispatch(fetchOrderById(id));
    }
  }, [id, dispatch]);

  useEffect(() => {
    if (!order || order.status !== 'DELIVERED' || !Array.isArray(order.items)) return;
    const missingCheckIds = [...new Set(
      order.items
        .filter(it => it.hasReviewed === undefined)
        .map(it => it.productId || it.product?.id)
        .filter(Boolean)
    )];
    if (missingCheckIds.length === 0) return;

    Promise.all(
      missingCheckIds.map(pid =>
        api.get(`/reviews/product/${pid}`)
          .then(res => (res.data?.userReview ? Number(pid) : null))
          .catch(() => null)
      )
    ).then(results => {
      const found = results.filter(Boolean);
      if (found.length > 0) {
        setReviewedProductIds(prev => new Set([...prev, ...found]));
      }
    });
  }, [order]);

  const handleDownloadInvoice = () => {
    if (order) {
      printInvoice(order);
      toast.success('Tax invoice generated!');
    } else {
      toast.error('Order details not ready for invoice printing.');
    }
  };

  if (loading && !order) {
    return <OrderDetailSkeleton />;
  }

  if (error || !order || String(order.id) !== String(id)) {
    return (
      <div className="bg-white shadow-sm p-12 text-center my-6 border border-neutral-200 rounded-lg">
        <XCircle size={36} className="text-red-400 mx-auto mb-3" />
        <h2 className="font-playfair text-xl font-bold mb-2">Order Not Found</h2>
        <p className="text-brand-grey text-sm mb-6">{error || 'The requested order could not be retrieved.'}</p>
        <Link to="/account/orders" className="btn-primary inline-flex items-center gap-2 text-xs py-2.5 px-5">
          <ArrowLeft size={14} /> Back to My Orders
        </Link>
      </div>
    );
  }

  const currency = order.currency || 'INR';

  // Generate tracking steps based on order status
  const trackingSteps = (() => {
    const steps = [
      { key: 'CONFIRMED', label: 'Confirmed' },
      { key: 'PROCESSING', label: 'Packing' },
      { key: 'SHIPPED', label: 'Dispatched' },
      { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
      { key: 'DELIVERED', label: 'Delivered' },
    ];

    let timeline = order.statusTimeline || {};
    if (typeof timeline === 'string') {
      try { timeline = JSON.parse(timeline); } catch (e) { timeline = {}; }
    }

    const STATUS_RANK = {
      PENDING_PAYMENT: 1,
      PENDING: 1,
      PAID: 1,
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

    const currentRank = STATUS_RANK[order.status] || 1;

    return steps.map((step, idx) => {
      const stepRank = STEP_RANK[step.key] || 99;
      const done = currentRank >= stepRank || order.status === 'DELIVERED';
      const isCurrent = currentRank === stepRank;

      let date = null;
      if (done) {
        if (timeline && timeline[step.key]) {
          date = timeline[step.key];
        } else if (step.key === 'CONFIRMED') {
          date = timeline.CONFIRMED || timeline.PAID || timeline.PENDING || order.createdAt;
        } else if (step.key === order.status) {
          date = order.updatedAt || order.createdAt;
        } else if (step.key === 'DELIVERED' && order.deliveredAt) {
          date = order.deliveredAt;
        } else {
          date = order.createdAt;
        }
      }

      return { label: step.label, key: step.key, date, done, isCurrent };
    });
  })();

  const parseAddressObj = (addr) => {
    if (!addr) return null;
    if (typeof addr === 'string') {
      try {
        const parsed = JSON.parse(addr);
        if (typeof parsed === 'object' && parsed !== null) return parsed;
      } catch {
        return { plainText: addr };
      }
    }
    if (typeof addr === 'object') return addr;
    return null;
  };

  const parseVariant = (val) => {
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
    return null;
  };

  const isBillingSameAsShipping = (() => {
    if (!order) return true;
    if (!order.billingAddress) return true;
    const ship = parseAddressObj(order.shippingAddress);
    const bill = parseAddressObj(order.billingAddress);
    if (!ship || !bill) return false;
    const keys = ['fullName', 'name', 'flatHouse', 'addressLine1', 'line1', 'city', 'state', 'pincode', 'postalCode', 'phone'];
    return keys.every(k => {
      const sVal = String(ship[k] || '').trim().toLowerCase();
      const bVal = String(bill[k] || '').trim().toLowerCase();
      if (!sVal && !bVal) return true;
      return sVal === bVal;
    });
  })();

  const renderAddress = (rawAddr, options = {}) => {
    const { compact = false } = options;
    const addr = parseAddressObj(rawAddr);
    if (!addr) return <p className="text-neutral-400 text-sm">No address details recorded</p>;
    if (addr.plainText) {
      return <p className="text-neutral-600 text-sm leading-relaxed font-sans">{addr.plainText}</p>;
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
      <div className="text-sm font-sans space-y-1">
        {name && <p className="font-semibold text-neutral-900 text-sm mb-0.5">{name}</p>}
        <p className="text-neutral-600 text-sm leading-relaxed">
          {line1}{line2 ? `, ${line2}` : ''}{landmark ? ` (near ${landmark})` : ''}{city ? `, ${city}` : ''}{state ? `, ${state}` : ''} {pincode}
          {country ? `, ${country}` : ''}
        </p>
        {!compact && (phone || email) && (
          <div className="text-neutral-500 text-sm mt-3 pt-2 border-t border-neutral-100 space-y-1">
            {phone && (
              <p className="text-sm text-neutral-700">
                <span className="font-medium text-neutral-900">Phone : </span>
                <span className="text-neutral-600">{phone}</span>
              </p>
            )}
            {email && (
              <p className="text-sm text-neutral-700 break-all">
                <span className="font-medium text-neutral-900">Email : </span>
                <span className="text-neutral-600">{email}</span>
              </p>
            )}
          </div>
        )}
      </div>
    );
  };

  const subtotal = parseFloat(order.subtotal || 0);
  const taxAmount = parseFloat(order.taxAmount || 0);
  const shippingAmount = parseFloat(order.shippingAmount || 0);
  const totalDiscount = parseFloat(order.discountAmount || 0);
  const explicitCouponDisc = parseFloat(order.couponDiscount || 0);
  const resolvedCouponDiscount = explicitCouponDisc > 0 ? explicitCouponDisc : totalDiscount;

  const explicitGw = parseFloat(order.giftWrapFee || order.giftWrapPrice || 0);
  const calculatedGwDiff = Math.round(parseFloat(order.totalAmount || 0) - (subtotal + shippingAmount - totalDiscount));
  const giftWrapFee = explicitGw > 0 ? explicitGw : (calculatedGwDiff > 0 ? calculatedGwDiff : 0);
  const totalAmount = parseFloat(order.totalAmount || (subtotal + shippingAmount + giftWrapFee - totalDiscount));

  
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
      <Link to="/account/orders" className="inline-flex items-center gap-1.5 text-sm text-brand-grey hover:text-brand-gold mb-5 transition-colors" id="back-to-orders">
        <ArrowLeft size={15} /> Back to Orders
      </Link>

      {/* Main Order Metadata Header */}
      <div className="bg-white shadow-sm p-4 sm:p-6 mb-5 border border-neutral-100 rounded-lg">
        <div className="flex justify-between items-start flex-wrap gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1.5 flex-wrap">
              <h1 className="font-playfair text-xl font-bold text-neutral-900">Order {order.orderNumber}</h1>
              <span className={`text-xs font-semibold px-3 py-1 rounded-full ${STATUS_COLORS[order.status] || 'bg-gray-100'}`}>
                {STATUS_LABELS[order.status] || order.status}
              </span>
            </div>
            <p className="text-xs text-brand-grey">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            {canCancel && (
              <button
                type="button"
                onClick={() => setCancelModalOpen(true)}
                className="group inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-red-600 bg-red-50 border border-red-200 rounded-lg shadow-sm hover:bg-red-100 hover:border-red-300 active:scale-95 transition-all duration-200 cursor-pointer"
                id="btn-cancel-order"
              >
                <XCircle size={14} className="text-red-500 group-hover:scale-110 transition-transform" />
                <span>Cancel Order</span>
              </button>
            )}

            {!canCancel && isCancellableStatus && !isWithin24Hours && (
              <span className="text-[11px] text-neutral-400 italic bg-neutral-50 px-3 py-1.5 rounded-lg border border-neutral-200">
                Cancellation window (24 hrs) has expired
              </span>
            )}

            <button 
              onClick={handleDownloadInvoice}
              className="group inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-neutral-700 bg-white border border-neutral-300 rounded-lg shadow-sm hover:border-brand-gold hover:text-brand-gold hover:bg-amber-50/50 hover:shadow active:scale-95 transition-all duration-200 cursor-pointer"
              id="btn-download-invoice"
            >
              <FileText size={14} className="text-neutral-500 group-hover:text-brand-gold transition-colors" />
              <span>Download Invoice</span>
            </button>
          </div>
        </div>

        {order.status === 'CANCELLED' && (
          <div className="mt-4 p-4 bg-red-50/90 border border-red-200 rounded-lg flex items-start gap-3">
            <XCircle className="text-red-600 shrink-0 mt-0.5" size={18} />
            <div>
              <p className="text-xs font-bold text-red-900 uppercase tracking-wide">Order Cancelled</p>
              <p className="text-xs text-red-700 mt-0.5 leading-relaxed">
                This order was cancelled within our 24-hour policy window. A full refund of ₹{parseFloat(order.totalAmount || 0).toLocaleString('en-IN')} has been processed to your original payment method. Items have been restocked.
              </p>
            </div>
          </div>
        )}

        
      </div>

      {/* Tracking timeline */}
      <div className="bg-white shadow-sm p-4 sm:p-6 mb-5 border border-neutral-100 rounded-lg">
        <div className="flex items-center justify-between gap-3 mb-5">
          <h2 className="font-semibold text-sm text-neutral-950 flex items-center gap-2">
            <Truck size={16} className="text-brand-gold" /> Order Tracking
          </h2>
          <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${STATUS_COLORS[order.status] || 'bg-gray-100'}`}>
            {STATUS_LABELS[order.status] || order.status}
          </span>
        </div>

        {/* Desktop / Tablet Horizontal Stepper (>= md) */}
        <div className="hidden md:flex items-start justify-between relative px-2">
          {trackingSteps.map((step, i) => (
            <div key={step.label} className="flex-1 flex flex-col items-center text-center relative min-w-0">
              {/* Horizontal connecting line */}
              {i !== 0 && (
                <div
                  className={`absolute top-3.5 right-1/2 w-full h-0.5 -z-0 transition-colors ${
                    trackingSteps[i]?.done ? 'bg-brand-gold' : 'bg-neutral-200'
                  }`}
                />
              )}
              {/* Step Circle Node */}
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center z-10 transition-all ${
                  step.done
                    ? 'bg-brand-gold text-white shadow-xs'
                    : 'bg-neutral-100 text-neutral-400 border border-neutral-200'
                } ${step.isCurrent ? 'ring-4 ring-amber-100' : ''}`}
              >
                {step.done ? (
                  <Check size={14} className="stroke-[2.5]" />
                ) : (
                  <Circle size={7} className="fill-neutral-300" />
                )}
              </div>
              {/* Label */}
              <p
                className={`text-xs mt-2.5 font-medium px-1 leading-snug break-words max-w-[110px] ${
                  step.done ? 'text-neutral-900 font-semibold' : 'text-neutral-400'
                }`}
              >
                {step.label}
              </p>
              {/* Date */}
              {step.date && (
                <p className="text-[10px] text-neutral-500 mt-0.5">
                  {new Date(step.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, {new Date(step.date).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase()}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Mobile Vertical Stepper (< md) */}
        <div className="block md:hidden space-y-0 pl-1">
          {trackingSteps.map((step, i) => {
            const isLast = i === trackingSteps.length - 1;
            return (
              <div key={step.label} className="flex items-start gap-3.5 relative">
                {/* Vertical connecting line */}
                {!isLast && (
                  <div
                    className={`absolute left-[13px] top-7 bottom-0 w-0.5 -translate-x-1/2 ${
                      trackingSteps[i + 1]?.done ? 'bg-brand-gold' : 'bg-neutral-200'
                    }`}
                  />
                )}
                {/* Step Circle Node */}
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 z-10 transition-all ${
                    step.done
                      ? 'bg-brand-gold text-white shadow-xs'
                      : 'bg-neutral-100 text-neutral-400 border border-neutral-200'
                  } ${step.isCurrent ? 'ring-4 ring-amber-100' : ''}`}
                >
                  {step.done ? (
                    <Check size={14} className="stroke-[2.5]" />
                  ) : (
                    <Circle size={7} className="fill-neutral-300" />
                  )}
                </div>
                {/* Content */}
                <div className="flex-1 min-w-0 pb-5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <p
                      className={`text-xs sm:text-sm font-semibold ${
                        step.done ? 'text-neutral-900' : 'text-neutral-400'
                      }`}
                    >
                      {step.label}
                    </p>
                    {step.isCurrent && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-amber-50 text-brand-gold border border-amber-200/60 rounded-full">
                        Current Status
                      </span>
                    )}
                  </div>
                  {step.date && (
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      {new Date(step.date).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Shiprocket Tracking Card for Customer */}
        {(order.awbCode || order.trackingNumber) && (
          <div className="mt-5 pt-4 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-neutral-50 p-3.5 rounded-lg">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#0e623a]">
                <Truck size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-neutral-900">
                  Shipped via {order.courierName || 'Shiprocket Partner'}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[11px] text-neutral-500 font-mono">AWB: {order.awbCode || order.trackingNumber}</span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(order.awbCode || order.trackingNumber);
                      toast.success('AWB copied to clipboard');
                    }}
                    className="text-neutral-400 hover:text-neutral-700 p-0.5"
                    title="Copy AWB"
                  >
                    <Copy size={12} />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleLiveTrack}
                disabled={trackingLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-800 bg-white border border-neutral-300 hover:border-neutral-400 rounded-md transition-colors disabled:opacity-50"
              >
                <span>{trackingLoading ? 'Loading...' : 'Live Track'}</span>
              </button>
              <a
                href={order.trackingUrl || `https://shiprocket.co/tracking/${order.awbCode || order.trackingNumber}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0e623a] bg-emerald-100 hover:bg-emerald-200 rounded-md transition-colors shrink-0"
              >
                <span>Track on Shiprocket</span>
                <ExternalLink size={12} />
              </a>
            </div>
          </div>
        )}

        {liveTracking && (
          <div className="mt-3 p-3.5 bg-neutral-50 border border-neutral-200 rounded-lg text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-bold text-neutral-900">
                Current Status: {liveTracking.currentStatus || 'In Transit'}
              </span>
              {liveTracking.etd && (
                <span className="text-neutral-500">Est. Delivery: {liveTracking.etd}</span>
              )}
            </div>
            {Array.isArray(liveTracking.activities) && liveTracking.activities.length > 0 ? (
              <ul className="space-y-1.5 border-l-2 border-emerald-500 pl-3 mt-2">
                {liveTracking.activities.slice(0, 6).map((act, idx) => (
                  <li key={idx} className="text-neutral-700">
                    <span className="font-semibold">{act.activity || act['sr-status-label'] || 'Update'}</span>
                    {act.location ? ` — ${act.location}` : ''}
                    {act.date ? <span className="block text-[10px] text-neutral-400">{act.date}</span> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-neutral-500">No scan events recorded yet.</p>
            )}
          </div>
        )}
      </div>

      {/* Address Grid: Shipping Address (Left) & Billing Address (Right) */}
      <div className="grid md:grid-cols-2 gap-5 mb-5 items-stretch">
        {/* Shipping Address */}
        <div className="bg-white shadow-sm p-4 sm:p-6 border border-neutral-100 rounded-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 pb-3 mb-4 border-b border-neutral-100">
              <MapPin size={16} className="text-brand-gold shrink-0" />
              <h2 className="font-playfair text-base sm:text-lg font-semibold text-neutral-900">Shipping Address</h2>
            </div>
            {renderAddress(order.shippingAddress)}
          </div>
        </div>

        {/* Billing Address */}
        <div className="bg-white shadow-sm p-4 sm:p-6 border border-neutral-100 rounded-lg flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-100">
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-brand-gold shrink-0" />
                <h2 className="font-playfair text-base sm:text-lg font-semibold text-neutral-900">Billing Address</h2>
              </div>
              {isBillingSameAsShipping && (
                <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1">
                  <Check size={10} className="stroke-[3]" /> Same as Shipping
                </span>
              )}
            </div>
            {renderAddress(order.billingAddress || order.shippingAddress)}
          </div>
        </div>
      </div>

      {/* Payment Details (Below Addresses, Same Style Card, No Box Inside Box) */}
      <div className="bg-white shadow-sm p-4 sm:p-6 mb-5 border border-neutral-100 rounded-lg">
        <div className="flex items-center gap-2 pb-3 mb-4 border-b border-neutral-100">
          <CreditCard size={16} className="text-brand-gold shrink-0" />
          <h2 className="font-playfair text-base sm:text-lg font-semibold text-neutral-900">Payment Details</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 items-start">
          {/* Method */}
          <div>
            <span className="text-xs text-neutral-500 font-medium block">Payment Method</span>
            <p className="text-sm font-semibold text-neutral-900 mt-1">{order.paymentMethod || 'Online Payment'}</p>
          </div>

          {/* Status */}
          <div>
            <span className="text-xs text-neutral-500 font-medium block">Payment Status</span>
            <div className="mt-1">
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full inline-flex items-center gap-1.5 ${
                order.paymentStatus === 'PAID'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                  : 'bg-amber-50 text-amber-700 border border-amber-200/80'
              }`}>
                <span className={`w-1.5 h-1.5 rounded-full ${order.paymentStatus === 'PAID' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                {order.paymentStatus || 'UNPAID'}
              </span>
            </div>
          </div>

          {/* Transaction ID */}
          {order.razorpay_payment_id && (
            <div>
              <span className="text-xs text-neutral-500 font-medium block">Payment Transaction ID</span>
              <div className="mt-1">
                <span className="text-xs sm:text-sm text-neutral-700 mt-1 font-medium">{order.razorpay_payment_id}</span>
                {/* <button
                  type="button"
                  onClick={() => handleCopyTxn(order.razorpay_payment_id)}
                  className="inline-flex items-center  bg-amber-50/70 hover:bg-amber-100/80 border border-amber-200/70 px-2.5 py-1 rounded-md transition-colors cursor-pointer group"
                  title="Click to copy Transaction ID"
                >
                  {copiedTxn ? (
                    <Check size={12} className="text-emerald-600 shrink-0" />
                  ) : (
                    <Copy size={12} className="text-neutral-400 group-hover:text-brand-gold shrink-0 transition-colors" />
                  )}
                </button> */}
              </div>
            </div>
          )}

          {/* Refund Reference ID or Payment / Order Date */}
          {order.statusTimeline?.refundGatewayRef ? (
            <div>
              <span className="text-xs text-neutral-500 font-medium block">Refund Reference ID</span>
              <div className="mt-1">
                <span className="font-sans text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md select-all tracking-tight inline-block">
                  {order.statusTimeline.refundGatewayRef}
                </span>
              </div>
            </div>
          ) : (
            <div>
              <span className="text-xs text-neutral-500 font-medium block">Payment Date</span>
              <p className="text-xs sm:text-sm text-neutral-700 mt-1 font-medium">
                {new Date(order.statusTimeline?.PAID || order.updatedAt || order.createdAt).toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Item details */}
      <div className="bg-white shadow-sm p-4 sm:p-6 mb-5 border border-neutral-100 rounded-lg">
        <h2 className="font-playfair font-semibold text-base sm:text-lg mb-4 text-neutral-900">Ordered Items ({order.items?.length || 0})</h2>
        <div className="space-y-4">
          {(order.items || []).map((item, idx) => {
            const variantObj = parseVariant(item.selectedVariant);
            const EXCLUDE_KEYS = new Set(['id', 'sku', 'variantId', 'productId', 'stock', 'price', 'mrp']);
            const variantEntries = variantObj
              ? Object.entries(variantObj).filter(([k, v]) => !EXCLUDE_KEYS.has(k) && v !== undefined && v !== null && v !== '')
              : [];
            const variantInfo = variantEntries.length > 0
              ? variantEntries.map(([k, v]) => `${k}: ${v}`).join(' · ')
              : null;

            
            return (
              <div key={item.id || idx} className="flex items-start sm:items-center gap-3 sm:gap-4 py-3 border-b border-neutral-100 last:border-0 flex-wrap sm:flex-nowrap">
                <img
                  src={getImageUrl(item.displayImage || item.variantImage || item.variant?.image || item.image || item.productImage || item.product?.defaultProductImage) || getPlaceholderSvg(item.productName || item.name || 'Product')}
                  alt={item.productName || item.name || 'Product'}
                  className="w-16 h-20 object-cover rounded-lg border border-neutral-100 flex-shrink-0"
                  onError={(e) => { e.target.onerror = null; e.target.src = getPlaceholderSvg(item.productName || item.name || 'Product'); }}
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-neutral-900 line-clamp-2 sm:truncate">{item.productName || item.name}</p>
                  {variantInfo && (
                    <p className="text-xs text-brand-grey mt-0.5">{variantInfo}</p>
                  )}
                  <p className="text-xs text-neutral-500 mt-1">
                    Qty: {item.quantity} × {formatOrderAmount(item.unitPrice || item.price, currency)}
                  </p>
                </div>
                <div className="w-full sm:w-auto flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-2 flex-shrink-0 pl-[76px] sm:pl-0">
                  <span className="text-sm font-bold text-brand-gold">
                    {formatOrderAmount(item.totalPrice || (item.quantity * (item.unitPrice || item.price)), currency)}
                  </span>
                  {order.status === 'DELIVERED' && (
                    <div className="flex items-center gap-2 flex-wrap justify-end mt-1">
                      {(item.hasReviewed || reviewedProductIds.has(Number(item.productId || item.product?.id))) ? (
                        <Link
                          to={item.product?.slug ? `/products/${item.product.slug}#reviews` : '#'}
                          className="px-3 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1"
                        >
                          <CheckCircle2 size={12} /> Reviewed
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleOpenReviewModal(item)}
                          className="px-3 py-1 bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200 text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Star size={12} /> Write Review
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Financial summary */}
        <div className="mt-6 pt-5 border-t border-neutral-100 space-y-2 text-sm text-neutral-600">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatOrderAmount(subtotal, currency)}</span>
          </div>
          {resolvedCouponDiscount > 0 && (
            <div className="flex justify-between text-green-600">
              <span>Coupon Discount{order.coupon?.code ? ` (${order.coupon.code})` : ''}</span>
              <span>-{formatOrderAmount(resolvedCouponDiscount, currency)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Shipping Fee</span>
            <span>{shippingAmount === 0 ? 'FREE' : formatOrderAmount(shippingAmount, currency)}</span>
          </div>
          {giftWrapFee > 0 && (
            <div className="flex justify-between">
              <span>Gift Wrap Packaging</span>
              <span>{formatOrderAmount(giftWrapFee, currency)}</span>
            </div>
          )}
          <div className="pt-4 border-t border-neutral-200">
            <div className="flex justify-between items-center text-neutral-900 font-bold text-base">
              <span>Total Value</span>
              <span className="text-brand-gold">{formatOrderAmount(totalAmount, currency)}</span>
            </div>
            <p className="text-[11px] font-medium text-neutral-500 text-right mt-0.5">(Includes GST)</p>
          </div>
        </div>
      </div>

      {/* Customer Action Bar */}
      <div className="bg-white shadow-sm p-5 border border-neutral-100 rounded-lg flex justify-between items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2 text-neutral-500 text-xs">
          <Phone size={14} className="text-brand-gold" />
          <span>Need help with this order? Contact our luxury concierge team.</span>
        </div>
        <div className="flex gap-3">
          
          <a
            href="https://wa.me/919876500000"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 px-4 py-2 border border-neutral-300 text-neutral-700 text-xs font-semibold rounded-lg bg-white shadow-sm hover:border-brand-gold hover:text-brand-gold hover:bg-amber-50/50 hover:shadow active:scale-95 transition-all duration-200"
            id="btn-order-support"
          >
            <MessageSquare size={14} className="text-neutral-500 group-hover:text-brand-gold transition-colors" />
            <span>Support Chat</span>
          </a>
        </div>
      </div>

      {/* Review Modal Form */}
      {reviewModalOpen && targetItem && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => setReviewModalOpen(false)}>
          <div
            className="bg-white rounded-lg max-w-lg w-full p-6 shadow-2xl relative"
            onClick={e => e.stopPropagation()}
          >
            <button
              onClick={() => setReviewModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-neutral-400 hover:text-neutral-700 transition-colors rounded-full"
            >
              <X size={18} />
            </button>

            <h3 className="font-playfair text-xl font-bold mb-1 text-neutral-900">
              Review {targetItem.productName || targetItem.name}
            </h3>
            <p className="text-xs text-neutral-500 mb-5">
              Share your feedback for your delivered purchase (Order {order.orderNumber})
            </p>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              {/* Rating Stars Picker */}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5 uppercase tracking-wider">Rating</label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 hover:scale-110 transition-transform focus:outline-none"
                    >
                      <Star
                        size={26}
                        className={star <= reviewRating ? 'fill-brand-gold text-brand-gold' : 'fill-neutral-200 text-neutral-300'}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-brand-gold ml-2">{reviewRating} / 5 Stars</span>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wider">Review Title (Optional)</label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={e => setReviewTitle(e.target.value)}
                  placeholder="e.g. Absolutely loved it!"
                  className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm focus:border-brand-gold focus:outline-none"
                />
              </div>

              {/* Body */}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1 uppercase tracking-wider">Review Comments *</label>
                <textarea
                  rows={4}
                  value={reviewBody}
                  onChange={e => setReviewBody(e.target.value)}
                  placeholder="Describe what you liked or disliked about the product..."
                  className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm focus:border-brand-gold focus:outline-none resize-none"
                  required
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewModalOpen(false)}
                  className="px-4 py-2 border border-neutral-200 text-neutral-600 text-xs font-semibold rounded-lg hover:bg-neutral-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="btn-primary text-xs py-2 px-5 disabled:opacity-50"
                >
                  {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      
      {/* Cancel Order Confirmation Modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={() => !isCancelling && setCancelModalOpen(false)}>
          <div
            className="bg-white rounded-xl shadow-xl max-w-md w-full p-6 space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
              <h3 className="font-playfair text-lg font-bold text-red-600 flex items-center gap-2">
                <XCircle size={20} /> Cancel Order
              </h3>
              <button
                type="button"
                onClick={() => !isCancelling && setCancelModalOpen(false)}
                className="text-neutral-400 hover:text-neutral-600 p-1"
                disabled={isCancelling}
              >
                <X size={18} />
              </button>
            </div>

            <p className="text-xs text-neutral-600 leading-relaxed">
              Are you sure you want to cancel Order <strong className="text-neutral-900">{order.orderNumber}</strong>?
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs text-amber-900 space-y-1.5">
              <p className="font-semibold flex items-center gap-1.5">
                <span>⏱️</span> Cancel this order ?
              </p>
              <p className="text-[11px] text-amber-800">
                • 100% full refund of <strong>₹{parseFloat(order.totalAmount || 0).toLocaleString('en-IN')}</strong> will be returned to your original payment method.
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCancelModalOpen(false)}
                disabled={isCancelling}
                className="px-4 py-2 border border-neutral-200 text-neutral-600 text-xs font-semibold rounded-lg hover:bg-neutral-50 transition-colors"
              >
                Keep Order
              </button>
              <button
                type="button"
                onClick={handleCancelOrder}
                disabled={isCancelling}
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg shadow transition-colors disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
              >
                {isCancelling ? 'Cancelling...' : 'Confirm Cancellation'}
              </button>
            </div>
          </div>
        </div>
      )}

    </motion.div>
  );
};

export default OrderDetailPage;