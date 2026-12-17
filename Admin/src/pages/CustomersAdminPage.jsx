import { useEffect, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Mail, Sparkles, TrendingUp, Tag, X, Send, RefreshCw, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import AdminLayout from '../components/AdminLayout';
import { PaginationTop, PaginationBottom } from '../components/Pagination';
import { fetchCustomers } from '../redux/slices/customersSlice';
import api from '../services/api';
import { getImageUrl } from '../utils/imageUrl';

const DEFAULT_SUBJECTS = {
  best_sellers: 'Customer Favorites: Best Sellers at Twin A Apparels',
  new_arrivals: 'Just Dropped: New Arrivals at Twin A Apparels',
  coupon: 'Exclusive Offer Inside — Twin A Apparels',
};

const DEFAULT_MESSAGES = {
  best_sellers: 'Discover our most-loved pieces that customers cannot get enough of. Handpicked styles, limited stock!',
  new_arrivals: 'Fresh styles have just landed in our store. Be the first to explore our newest collection!',
  coupon: 'Enjoy an exclusive discount on your next Twin A Apparels order. Apply the code at checkout before it expires!',
};

const CustomersAdminPage = () => {
  const dispatch = useDispatch();
  const { items, loading, total, totalPages } = useSelector(s => s.customers);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Selection & Mail Campaign Modal state
  const [selectedIds, setSelectedIds] = useState([]);
  const [mailModalOpen, setMailModalOpen] = useState(false);
  const [sendToAll, setSendToAll] = useState(false);
  const [campaignType, setCampaignType] = useState('best_sellers');
  const [subject, setSubject] = useState(DEFAULT_SUBJECTS.best_sellers);
  const [message, setMessage] = useState(DEFAULT_MESSAGES.best_sellers);
  const [availableProducts, setAvailableProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [loadingCoupons, setLoadingCoupons] = useState(false);
  const [selectedCouponId, setSelectedCouponId] = useState(null);
  const [sendingMail, setSendingMail] = useState(false);

  useEffect(() => {
    dispatch(fetchCustomers({ search: search || undefined, page, limit }));
  }, [search, page, limit, dispatch]);

  const loadProductsForType = useCallback(async (type) => {
    setLoadingProducts(true);
    try {
      const params = type === 'new_arrivals'
        ? { newArrival: true, limit: 12 }
        : { bestSeller: true, limit: 12 };
      const res = await api.get('/products', { params });
      const list = (res.data?.products || []).filter(p => p.isActive !== false);
      setAvailableProducts(list);
      setSelectedProductIds(list.slice(0, 6).map(p => p.id));
    } catch {
      setAvailableProducts([]);
      setSelectedProductIds([]);
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  const loadCoupons = useCallback(async () => {
    setLoadingCoupons(true);
    try {
      const res = await api.get('/coupons');
      const now = new Date();
      const list = (res.data?.coupons || []).filter(c => c.isActive !== false && (!c.validUntil || new Date(c.validUntil) >= now));
      setAvailableCoupons(list);
      if (list.length > 0) {
        setSelectedCouponId(list[0].id);
        setSubject(`Special Offer: Use Code ${list[0].code} — Twin A Apparels`);
      } else {
        setSelectedCouponId(null);
      }
    } catch {
      setAvailableCoupons([]);
      setSelectedCouponId(null);
    } finally {
      setLoadingCoupons(false);
    }
  }, []);

  const openMailModal = () => {
    setSendToAll(selectedIds.length === 0);
    setCampaignType('best_sellers');
    setSubject(DEFAULT_SUBJECTS.best_sellers);
    setMessage(DEFAULT_MESSAGES.best_sellers);
    setMailModalOpen(true);
    loadProductsForType('best_sellers');
  };

  const handleTypeChange = (nextType) => {
    setCampaignType(nextType);
    setSubject(DEFAULT_SUBJECTS[nextType]);
    setMessage(DEFAULT_MESSAGES[nextType]);
    if (nextType === 'coupon') {
      loadCoupons();
    } else {
      loadProductsForType(nextType);
    }
  };

  const toggleCustomerSelection = (id) => {
    setSelectedIds(prev => (
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    ));
  };

  const allOnPageSelected = items.length > 0 && items.every(c => selectedIds.includes(c.id));
  const toggleSelectAllPage = () => {
    if (allOnPageSelected) {
      const pageIds = new Set(items.map(c => c.id));
      setSelectedIds(prev => prev.filter(id => !pageIds.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...items.map(c => c.id)]);
      setSelectedIds(Array.from(merged));
    }
  };

  const toggleProductSelection = (id) => {
    setSelectedProductIds(prev => (
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    ));
  };

  const handleSendCampaign = async (e) => {
    e.preventDefault();
    if (!sendToAll && selectedIds.length === 0) {
      toast.error('Please select at least one customer or choose "All Opted-In Customers".');
      return;
    }
    if (campaignType === 'coupon') {
      if (!selectedCouponId) {
        toast.error('Please select a coupon to send.');
        return;
      }
    } else if (selectedProductIds.length === 0) {
      toast.error('Please select at least one product to include in the email.');
      return;
    }
    setSendingMail(true);
    try {
      const res = await api.post('/customers/campaigns/send', {
        type: campaignType,
        subject,
        message,
        customerIds: sendToAll ? [] : selectedIds,
        sendToAll,
        productIds: campaignType === 'coupon' ? [] : selectedProductIds,
        couponId: campaignType === 'coupon' ? selectedCouponId : null,
      });
      if (res.data?.success) {
        toast.success(res.data.message || 'Campaign queued and sending asynchronously!');
        setMailModalOpen(false);
        setSelectedIds([]);
      } else {
        toast.error(res.data?.message || 'Failed to queue campaign');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to send campaign');
    } finally {
      setSendingMail(false);
    }
  };

  return (
    <AdminLayout title="Customers">
      <div className="space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-5 py-3.5 rounded-xl shadow-sm border border-neutral-100">
          <div className="flex items-center gap-3">
            <h2 className="text-sm font-bold text-neutral-800">Customer Directory & Mail Campaigns</h2>
            {selectedIds.length > 0 && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-900">
                {selectedIds.length} selected
                <button
                  type="button"
                  onClick={() => setSelectedIds([])}
                  className="text-amber-700 hover:text-red-600 ml-0.5 cursor-pointer"
                  title="Clear selection"
                >
                  <X size={12} />
                </button>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={openMailModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-900 hover:bg-black text-[#DFC481] text-xs font-bold uppercase tracking-wider shadow-sm transition-colors cursor-pointer"
          >
            <Mail size={15} />
            <span>
              {selectedIds.length > 0 ? `Trigger Mail (${selectedIds.length})` : 'Trigger Campaign Mail'}
            </span>
          </button>
        </div>

        {/* Customers Table */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <PaginationTop
            search={search}
            onSearchChange={(s) => { setSearch(s); setPage(1); }}
            searchPlaceholder="Search name or email..."
            currentPage={page}
            totalItems={total || 0}
            limit={limit}
            onLimitChange={(l) => { setLimit(l); setPage(1); }}
          />
          <div className="overflow-x-auto">
            <table className="w-full text-sm" aria-label="Customers table">
              <thead>
                <tr className="bg-brand-light/40 text-left">
                  <th className="pl-4 pr-2 py-3 w-10">
                    <input
                      type="checkbox"
                      checked={allOnPageSelected}
                      onChange={toggleSelectAllPage}
                      aria-label="Select all customers on this page"
                      className="w-4 h-4 rounded border-neutral-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                    />
                  </th>
                  {['Customer', 'Phone', 'Orders', 'Joined'].map(h => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold text-brand-grey uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(8)].map((_, i) => (
                    <tr key={i} className="border-b border-brand-light">
                      {[...Array(5)].map((_, j) => <td key={j} className="px-4 py-3"><div className="skeleton h-4 w-20" /></td>)}
                    </tr>
                  ))
                ) : items.map(customer => {
                  const isChecked = selectedIds.includes(customer.id);
                  return (
                    <tr key={customer.id} className={`border-b border-brand-light hover:bg-brand-light/20 transition-colors ${isChecked ? 'bg-amber-50/40' : ''}`}>
                      <td className="pl-4 pr-2 py-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleCustomerSelection(customer.id)}
                          aria-label={`Select ${customer.name}`}
                          className="w-4 h-4 rounded border-neutral-300 text-amber-600 focus:ring-amber-500 cursor-pointer"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-brand-gold flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-xs font-bold">{customer.name?.[0] || '?'}</span>
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{customer.name}</p>
                              {customer.emailOptIn === false && (
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-500">Unsubscribed</span>
                              )}
                            </div>
                            <p className="text-xs text-brand-grey">{customer.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-brand-grey">{customer.phone || '—'}</td>
                      <td className="px-4 py-3 text-center">{customer.orders?.length || 0}</td>
                      <td className="px-4 py-3 text-brand-grey text-xs">{new Date(customer.createdAt).toLocaleDateString('en-IN')}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!loading && items.length === 0 && <div className="py-12 text-center text-brand-grey">No customers found.</div>}
          </div>
          <PaginationBottom
            currentPage={page}
            totalPages={totalPages || 1}
            totalItems={total || 0}
            onPageChange={(p) => setPage(p)}
          />
        </div>
      </div>

      {/* Trigger Campaign Mail Modal */}
      <AnimatePresence>
        {mailModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-neutral-100 my-auto"
            >
              <div className="flex items-center justify-between px-6 py-4 bg-neutral-900 text-white">
                <div className="flex items-center gap-2.5">
                  <Mail size={18} className="text-[#DFC481]" />
                  <div>
                    <h3 className="font-playfair text-base font-bold text-white">Trigger Promotional Email</h3>
                    <p className="text-[11px] text-neutral-300">Sends asynchronously in background batches</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMailModalOpen(false)}
                  className="text-neutral-400 hover:text-white p-1 rounded-lg cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSendCampaign} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
                {/* 1. Recipients */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700">1. Recipients</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      disabled={selectedIds.length === 0}
                      onClick={() => setSendToAll(false)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                        !sendToAll
                          ? 'border-brand-gold bg-amber-50/70 ring-1 ring-brand-gold'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <p className="text-xs font-bold text-neutral-900">Selected Customers ({selectedIds.length})</p>
                      <p className="text-[11px] text-neutral-500 mt-0.5">Send only to checked rows</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSendToAll(true)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        sendToAll
                          ? 'border-brand-gold bg-amber-50/70 ring-1 ring-brand-gold'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <p className="text-xs font-bold text-neutral-900">All Opted-In Customers</p>
                      <p className="text-[11px] text-neutral-500 mt-0.5">All active subscribed customers</p>
                    </button>
                  </div>
                </div>

                {/* 2. Campaign Type */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700">2. Showcase Type</label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      type="button"
                      onClick={() => handleTypeChange('best_sellers')}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        campaignType === 'best_sellers'
                          ? 'border-brand-gold bg-amber-50/70 ring-1 ring-brand-gold'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <TrendingUp size={18} className="text-amber-700 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-neutral-900">Best Sellers</p>
                        <p className="text-[11px] text-neutral-500">Top products</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTypeChange('new_arrivals')}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        campaignType === 'new_arrivals'
                          ? 'border-brand-gold bg-amber-50/70 ring-1 ring-brand-gold'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <Sparkles size={18} className="text-purple-700 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-neutral-900">New Arrivals</p>
                        <p className="text-[11px] text-neutral-500">Latest styles</p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTypeChange('coupon')}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        campaignType === 'coupon'
                          ? 'border-brand-gold bg-amber-50/70 ring-1 ring-brand-gold'
                          : 'border-neutral-200 hover:border-neutral-300'
                      }`}
                    >
                      <Tag size={18} className="text-emerald-700 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-neutral-900">Coupons</p>
                        <p className="text-[11px] text-neutral-500">Discount code</p>
                      </div>
                    </button>
                  </div>
                </div>

                {/* 3. Select Products or Coupon */}
                {campaignType === 'coupon' ? (
                  <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700">
                      3. Select Active Coupon
                    </label>
                    {loadingCoupons ? (
                      <div className="py-6 text-center text-xs text-neutral-500">Loading coupons...</div>
                    ) : availableCoupons.length === 0 ? (
                      <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-500 text-center">
                        No active, non-expired coupons found. Create one in Coupons first.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                        {availableCoupons.map(c => {
                          const isPicked = selectedCouponId === c.id;
                          const offerLabel = c.type === 'PERCENT'
                            ? `${Number(c.value)}% OFF`
                            : c.type === 'FREE_SHIPPING'
                            ? 'FREE SHIPPING'
                            : `₹${Number(c.value)} OFF`;
                          return (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => {
                                setSelectedCouponId(c.id);
                                setSubject(`Special Offer: Use Code ${c.code} — Twin A Apparels`);
                              }}
                              className={`flex items-center justify-between gap-2.5 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                                isPicked
                                  ? 'border-brand-gold bg-amber-50/50 ring-1 ring-brand-gold/50'
                                  : 'border-neutral-200 hover:border-neutral-300 bg-white'
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-mono font-bold text-neutral-900">{c.code}</p>
                                <p className="text-[11px] font-bold text-emerald-700">{offerLabel}</p>
                                {c.validUntil && (
                                  <p className="text-[10px] text-neutral-500">
                                    Expires {new Date(c.validUntil).toLocaleDateString('en-IN')}
                                  </p>
                                )}
                              </div>
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                                isPicked ? 'bg-amber-700 text-white' : 'border border-neutral-300'
                              }`}>
                                {isPicked && <Check size={12} />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                      3. Select Products ({selectedProductIds.length} selected)
                    </label>
                    <span className="text-[11px] text-neutral-400">Up to 6 products recommended</span>
                  </div>
                  {loadingProducts ? (
                    <div className="py-6 text-center text-xs text-neutral-500">Loading products...</div>
                  ) : availableProducts.length === 0 ? (
                    <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-500 text-center">
                      No active {campaignType === 'new_arrivals' ? 'New Arrival' : 'Best Seller'} products found. Mark products in Products first.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                      {availableProducts.map(prod => {
                        const isPicked = selectedProductIds.includes(prod.id);
                        const thumb = prod.defaultProductImage || prod.images?.[0] || prod.variants?.[0]?.image;
                        return (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => toggleProductSelection(prod.id)}
                            className={`flex items-center gap-2.5 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                              isPicked
                                ? 'border-brand-gold bg-amber-50/50 ring-1 ring-brand-gold/50'
                                : 'border-neutral-200 hover:border-neutral-300 bg-white'
                            }`}
                          >
                            {thumb ? (
                              <img src={getImageUrl(thumb)} alt={prod.name} className="w-10 h-10 rounded-lg object-cover border border-neutral-200 shrink-0" />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-neutral-100 shrink-0" />
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-semibold text-neutral-900 truncate">{prod.name}</p>
                              <p className="text-[11px] text-amber-800 font-bold">₹{Number(prod.price || 0).toLocaleString('en-IN')}</p>
                            </div>
                            <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                              isPicked ? 'bg-amber-700 text-white' : 'border border-neutral-300'
                            }`}>
                              {isPicked && <Check size={12} />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                )}

                {/* 4. Subject & Message */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">Email Subject</label>
                    <input
                      type="text"
                      required
                      value={subject}
                      onChange={e => setSubject(e.target.value)}
                      className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-xs text-neutral-900 focus:outline-none focus:border-brand-gold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-neutral-700 mb-1">Intro Message</label>
                    <textarea
                      rows={2}
                      value={message}
                      onChange={e => setMessage(e.target.value)}
                      className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-xs text-neutral-900 focus:outline-none focus:border-brand-gold"
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3 pt-2 border-t border-neutral-100">
                  <button
                    type="button"
                    disabled={sendingMail}
                    onClick={() => setMailModalOpen(false)}
                    className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:bg-neutral-100 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={sendingMail || (campaignType === 'coupon' ? !selectedCouponId : selectedProductIds.length === 0)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold text-[#DFC481] bg-neutral-900 hover:bg-black rounded-xl shadow cursor-pointer disabled:opacity-50"
                  >
                    {sendingMail ? <RefreshCw size={14} className="animate-spin" /> : <Send size={14} />}
                    <span>{sendingMail ? 'Queueing...' : 'Send Mail Async'}</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default CustomersAdminPage;
