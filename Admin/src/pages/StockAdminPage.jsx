import { useEffect, useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import {
  ChevronRight, ChevronDown, Minus, Plus, Check, RefreshCw, AlertTriangle, PackageCheck, XCircle, Boxes
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '../components/AdminLayout';
import { PaginationTop, PaginationBottom } from '../components/Pagination';
import toast from 'react-hot-toast';
import api from '../services/api';
import { checkPermission } from '../utils/rbac';
import { getImageUrl } from '../utils/imageUrl';

const HighlightText = ({ text = '', query = '' }) => {
  const str = String(text || '');
  const q = String(query || '').trim();
  if (!q) return str;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = str.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark key={i} className="bg-brand-gold/30 text-neutral-950 rounded px-0.5 font-semibold">
        {part}
      </mark>
    ) : (
      part
    )
  );
};

const parseAttributes = (raw) => {
  let parsed = raw;
  for (let k = 0; k < 4; k++) {
    if (typeof parsed === 'string') {
      try { parsed = JSON.parse(parsed); } catch { break; }
    }
  }
  if (Array.isArray(parsed) && parsed.length > 0) parsed = parsed[0];
  if (parsed && typeof parsed === 'object') {
    return Object.entries(parsed)
      .filter(([k, v]) => v !== undefined && v !== null && v !== '' && !['id', 'sku', 'price', 'stock'].includes(k))
      .map(([k, v]) => (k.toLowerCase() === 'variant' ? String(v) : `${k}: ${v}`))
      .join(' · ');
  }
  return typeof parsed === 'string' && parsed !== '{}' ? parsed : '';
};

const StockAdminPage = () => {
  const { admin } = useSelector((s) => s.auth);
  const canEditVariant = checkPermission(admin, 'edit_variant');

  const [searchParams] = useSearchParams();
  const [activeHighlightId, setActiveHighlightId] = useState(() => searchParams.get('highlight') || '');

  useEffect(() => {
    const hl = searchParams.get('highlight');
    if (hl) {
      setActiveHighlightId(hl);
    }
  }, [searchParams]);

  const [variants, setVariants] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(() => searchParams.get('search') || '');

  useEffect(() => {
    const q = searchParams.get('search');
    if (q !== null) {
      setSearch(q);
      setPage(1);
    }
  }, [searchParams]);
  const [productFilter, setProductFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'in' | 'low' | 'out'
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [expandedProducts, setExpandedProducts] = useState({});
  const [draftStocks, setDraftStocks] = useState({});
  const [savingId, setSavingId] = useState(null);

  const fetchStockData = async () => {
    setLoading(true);
    try {
      const [vRes, pRes] = await Promise.all([
        api.get('/variants'),
        api.get('/products?limit=1000'),
      ]);
      setVariants(vRes.data.variants || []);
      setProducts(pRes.data.products || []);
    } catch (err) {
      toast.error('Failed to load stock data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStockData();
  }, []);

  useEffect(() => {
    if (!activeHighlightId || loading) return;
    const timer = setTimeout(() => {
      setActiveHighlightId('');
    }, 2500);
    return () => clearTimeout(timer);
  }, [activeHighlightId, loading]);

  const toggleProductExpand = (pid) => {
    setExpandedProducts(prev => ({ ...prev, [pid]: !prev[pid] }));
  };

  const getStockStatus = (v) => {
    const qty = parseInt(v.stock ?? 0, 10);
    const threshold = parseInt(v.lowStockThreshold ?? 10, 10);
    if (qty <= 0) return 'out';
    if (qty <= threshold) return 'low';
    return 'in';
  };

  const summary = useMemo(() => {
    let inCount = 0;
    let lowCount = 0;
    let outCount = 0;
    variants.forEach(v => {
      const st = getStockStatus(v);
      if (st === 'out') outCount += 1;
      else if (st === 'low') lowCount += 1;
      else inCount += 1;
    });
    return {
      total: variants.length,
      inStock: inCount,
      lowStock: lowCount,
      outOfStock: outCount,
    };
  }, [variants]);

  const filteredVariants = useMemo(() => {
    const q = search.trim().toLowerCase();
    return variants.filter(v => {
      const matchesSearch = !q ||
        v.sku?.toLowerCase().includes(q) ||
        v.product?.name?.toLowerCase().includes(q);
      const matchesProduct = productFilter === '' || Number(v.productId) === Number(productFilter);
      const st = getStockStatus(v);
      const matchesStatus = statusFilter === 'all' || st === statusFilter;
      return matchesSearch && matchesProduct && matchesStatus;
    });
  }, [variants, search, productFilter, statusFilter]);

  const productMap = useMemo(() => {
    const map = new Map();
    products.forEach(p => map.set(Number(p.id), p));
    return map;
  }, [products]);

  const groupedProducts = useMemo(() => {
    const groupsMap = new Map();
    filteredVariants.forEach(v => {
      const pid = Number(v.productId);
      const prodMeta = productMap.get(pid) || v.product || {};
      if (!groupsMap.has(pid)) {
        const catParts = [
          prodMeta.category?.name,
          prodMeta.subcategory?.name,
        ].filter(Boolean);
        groupsMap.set(pid, {
          productId: pid,
          productName: prodMeta.name || v.product?.name || `Product #${pid}`,
          productImage: prodMeta.defaultProductImage || prodMeta.images?.[0] || v.image || v.product?.images?.[0] || '',
          categoryLabel: catParts.join(' › '),
          totalStock: 0,
          lowCount: 0,
          outCount: 0,
          variants: [],
        });
      }
      const grp = groupsMap.get(pid);
      const st = getStockStatus(v);
      grp.variants.push(v);
      grp.totalStock += parseInt(v.stock || 0, 10);
      if (st === 'low') grp.lowCount += 1;
      if (st === 'out') grp.outCount += 1;
    });
    return Array.from(groupsMap.values());
  }, [filteredVariants, productMap]);

  const totalPages = Math.max(1, Math.ceil(groupedProducts.length / limit));

  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [totalPages, page]);

  const paginatedGroups = useMemo(() => {
    const startIndex = (page - 1) * limit;
    return groupedProducts.slice(startIndex, startIndex + limit);
  }, [groupedProducts, page, limit]);

  useEffect(() => {
    const hasFilter = Boolean(search.trim()) || productFilter !== '' || statusFilter !== 'all';
    if (hasFilter) {
      const next = {};
      groupedProducts.forEach(g => {
        next[g.productId] = true;
      });
      setExpandedProducts(next);
    } else {
      setExpandedProducts({});
    }
  }, [search, productFilter, statusFilter, loading]);

  const handleDraftChange = (variantId, rawVal) => {
    const cleaned = rawVal === '' ? '' : Math.max(0, parseInt(rawVal, 10) || 0);
    setDraftStocks(prev => ({ ...prev, [variantId]: cleaned }));
  };

  const handleStepStock = (variant, delta) => {
    const current = draftStocks[variant.id] !== undefined
      ? (draftStocks[variant.id] === '' ? 0 : Number(draftStocks[variant.id]))
      : parseInt(variant.stock || 0, 10);
    const next = Math.max(0, current + delta);
    setDraftStocks(prev => ({ ...prev, [variant.id]: next }));
  };

  const handleSaveStock = async (variant) => {
    const draft = draftStocks[variant.id];
    const nextStock = draft === '' || draft === undefined ? parseInt(variant.stock || 0, 10) : parseInt(draft, 10);
    if (isNaN(nextStock) || nextStock < 0) {
      toast.error('Stock must be 0 or greater');
      return;
    }

    setSavingId(variant.id);
    try {
      await api.put(`/variants/update/${variant.id}`, { stock: nextStock });
      setVariants(prev => prev.map(v => (v.id === variant.id ? { ...v, stock: nextStock } : v)));
      setDraftStocks(prev => {
        const copy = { ...prev };
        delete copy[variant.id];
        return copy;
      });
      toast.success(`Stock updated to ${nextStock} for ${variant.sku}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update stock');
    } finally {
      setSavingId(null);
    }
  };

  const stockHeaders = ['#', 'Image', 'SKU', 'Attributes', 'Threshold', 'Status', 'Stock'];
  if (canEditVariant) stockHeaders.push('Update');

  const summaryCards = [
    { key: 'all', label: 'Total Variants', count: summary.total, icon: Boxes, tone: 'text-neutral-900', iconBg: 'bg-neutral-100', ring: 'border-brand-gold' },
    { key: 'in', label: 'In Stock', count: summary.inStock, icon: PackageCheck, tone: 'text-green-600', iconBg: 'bg-green-50', ring: 'border-green-500' },
    { key: 'low', label: 'Low Stock', count: summary.lowStock, icon: AlertTriangle, tone: 'text-amber-600', iconBg: 'bg-amber-50', ring: 'border-amber-500' },
    { key: 'out', label: 'Out of Stock', count: summary.outOfStock, icon: XCircle, tone: 'text-red-600', iconBg: 'bg-red-50', ring: 'border-red-500' },
  ];

  return (
    <AdminLayout title="Stock">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {summaryCards.map((card, idx) => {
          const Icon = card.icon;
          const active = statusFilter === card.key;
          return (
            <motion.button
              key={card.key}
              type="button"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => { setStatusFilter(card.key); setPage(1); }}
              className={`text-left bg-white rounded-2xl p-4 sm:p-5 shadow-sm border transition-colors duration-200 cursor-pointer hover:shadow-md ${
                active ? `${card.ring} ring-1 ring-inset` : 'border-brand-light hover:border-brand-gold/40'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-brand-grey uppercase tracking-wider">{card.label}</span>
                <span className={`w-8 h-8 rounded-xl ${card.iconBg} flex items-center justify-center`}>
                  <Icon size={16} className={card.tone} />
                </span>
              </div>
              <p className={`mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight ${card.tone}`}>{card.count}</p>
            </motion.button>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl border border-brand-light shadow-sm overflow-hidden">
        <PaginationTop
          search={search}
          onSearchChange={(s) => { setSearch(s); setPage(1); }}
          searchPlaceholder="Search SKU or Product..."
          currentPage={page}
          totalItems={groupedProducts.length}
          limit={limit}
          onLimitChange={(l) => { setLimit(l); setPage(1); }}
        >
          <select
            value={productFilter}
            onChange={(e) => { setProductFilter(e.target.value); setPage(1); }}
            className="border border-brand-light bg-brand-bg/60 rounded-xl px-3 py-2 text-xs font-medium text-neutral-800 focus:outline-none focus:border-brand-gold cursor-pointer"
          >
            <option value="">All Products</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="border border-brand-light bg-brand-bg/60 rounded-xl px-3 py-2 text-xs font-medium text-neutral-800 focus:outline-none focus:border-brand-gold cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="in">In Stock</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>
        </PaginationTop>

        <div className="divide-y divide-brand-light">
          {loading ? (
            [...Array(6)].map((_, i) => (
              <div key={i} className="flex items-center justify-between px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <div className="skeleton h-4 w-4 rounded" />
                  <div className="skeleton h-10 w-10 rounded-lg" />
                  <div className="space-y-1.5">
                    <div className="skeleton h-4 w-44" />
                    <div className="skeleton h-3 w-28" />
                  </div>
                </div>
                <div className="skeleton h-4 w-20" />
              </div>
            ))
          ) : groupedProducts.length === 0 ? (
            <div className="px-4 py-10 text-center text-brand-grey italic text-sm">
              No stock records found matching criteria
            </div>
          ) : (
            paginatedGroups.map((group) => {
              const isExpanded = Boolean(expandedProducts[group.productId]);

              return (
                <div key={group.productId} className="bg-white">
                  {/* Product Summary Row */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => toggleProductExpand(group.productId)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        toggleProductExpand(group.productId);
                      }
                    }}
                    aria-expanded={isExpanded}
                    className={`flex items-center justify-between gap-4 px-4 py-3.5 cursor-pointer transition-colors select-none ${
                      isExpanded ? 'bg-brand-light/30' : 'hover:bg-brand-light/20'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-brand-grey shrink-0">
                        {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                      </span>
                      <img
                        src={getImageUrl(group.productImage) || 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=80'}
                        alt={group.productName}
                        className="w-10 h-11 object-cover rounded-lg border border-brand-light shrink-0 bg-neutral-50"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-neutral-900 truncate">
                          <HighlightText text={group.productName} query={search} />
                        </p>
                        <p className="text-xs text-brand-grey truncate">
                          {group.categoryLabel ? `${group.categoryLabel} · ` : ''}
                          Total Stock: <span className="font-semibold text-neutral-800">{group.totalStock}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      {group.outCount > 0 && (
                        <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-50 text-red-600 border border-red-200">
                          {group.outCount} Out
                        </span>
                      )}
                      {group.lowCount > 0 && (
                        <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          {group.lowCount} Low
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600">
                        {group.variants.length} {group.variants.length === 1 ? 'variant' : 'variants'}
                        {isExpanded ? <ChevronDown size={14} className="text-brand-grey" /> : <ChevronRight size={14} className="text-brand-grey" />}
                      </span>
                    </div>
                  </div>

                  {/* Expanded Nested Stock Table */}
                  <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="border-t border-brand-light bg-neutral-50/40 overflow-hidden"
                    >
                      <div className="overflow-x-auto">
                      <table className="w-full text-sm" aria-label={`Stock for ${group.productName}`}>
                        <thead>
                          <tr className="bg-brand-light/40 text-left border-b border-brand-light">
                            {stockHeaders.map(h => (
                              <th
                                key={h}
                                className="px-4 py-2.5 text-[11px] font-semibold text-brand-grey uppercase tracking-wider whitespace-nowrap"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-light/70 bg-white">
                          {group.variants.map((variant, vIdx) => {
                            const attributesStr = parseAttributes(variant.attributes);
                            const st = getStockStatus(variant);
                            const threshold = parseInt(variant.lowStockThreshold ?? 10, 10);
                            const hasDraft = draftStocks[variant.id] !== undefined && Number(draftStocks[variant.id]) !== Number(variant.stock);
                            const displayStock = draftStocks[variant.id] !== undefined ? draftStocks[variant.id] : variant.stock;
                            const isSaving = savingId === variant.id;

                            const isHighlighted = activeHighlightId && String(variant.id) === String(activeHighlightId);

                            return (
                              <tr
                                key={variant.id}
                                className={`transition-colors duration-700 ${
                                  isHighlighted
                                    ? 'bg-amber-50/90 ring-2 ring-inset ring-brand-gold'
                                    : 'hover:bg-brand-light/20'
                                }`}
                              >
                                <td className="px-4 py-3 text-xs font-mono text-brand-grey whitespace-nowrap">
                                  {vIdx + 1}
                                </td>
                                <td className="px-4 py-3">
                                  <img
                                    src={getImageUrl(variant.image || group.productImage) || 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=80'}
                                    alt="Variant"
                                    className="w-9 h-11 object-cover rounded border border-brand-light"
                                  />
                                </td>
                                <td className="px-4 py-3 font-mono text-xs text-neutral-700 whitespace-nowrap">
                                  <HighlightText text={variant.sku} query={search} />
                                </td>
                                <td className="px-4 py-3 text-neutral-800 font-medium text-xs">
                                  <div className="flex items-center gap-2">
                                    {variant.colorHex && (
                                      <span
                                        className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                                        style={{ background: variant.colorHex }}
                                      />
                                    )}
                                    <span>{attributesStr || <span className="italic text-neutral-400">Default Variant</span>}</span>
                                  </div>
                                </td>
                                <td className="px-4 py-3 text-xs text-neutral-500 whitespace-nowrap">
                                  ≤ {threshold}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  {st === 'out' ? (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-50 text-red-600 border border-red-200">
                                      Out of Stock
                                    </span>
                                  ) : st === 'low' ? (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                                      Low Stock
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-green-50 text-green-700 border border-green-200">
                                      In Stock
                                    </span>
                                  )}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  {canEditVariant ? (
                                    <div className="inline-flex items-center border border-brand-light rounded-md bg-white overflow-hidden">
                                      <button
                                        type="button"
                                        onClick={() => handleStepStock(variant, -1)}
                                        disabled={isSaving}
                                        className="px-2 py-1 text-neutral-600 hover:bg-neutral-100 disabled:opacity-50"
                                        aria-label="Decrease stock"
                                      >
                                        <Minus size={12} />
                                      </button>
                                      <input
                                        type="number"
                                        min="0"
                                        value={displayStock}
                                        onChange={(e) => {
                                          const val = e.target.value;
                                          if (val === '' || Number(val) >= 0) handleDraftChange(variant.id, val);
                                        }}
                                        onKeyDown={(e) => {
                                          if (['-', 'e', 'E', '+'].includes(e.key)) {
                                            e.preventDefault();
                                            return;
                                          }
                                          if (e.key === 'Enter' && hasDraft) {
                                            e.preventDefault();
                                            handleSaveStock(variant);
                                          }
                                        }}
                                        className="w-14 text-center text-xs font-semibold text-neutral-900 py-1 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                                      />
                                      <button
                                        type="button"
                                        onClick={() => handleStepStock(variant, 1)}
                                        disabled={isSaving}
                                        className="px-2 py-1 text-neutral-600 hover:bg-neutral-100 disabled:opacity-50"
                                        aria-label="Increase stock"
                                      >
                                        <Plus size={12} />
                                      </button>
                                    </div>
                                  ) : (
                                    <span className={`text-xs font-semibold ${st === 'out' ? 'text-red-600' : st === 'low' ? 'text-amber-600' : 'text-green-600'}`}>
                                      {variant.stock}
                                    </span>
                                  )}
                                </td>
                                {canEditVariant && (
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <button
                                      type="button"
                                      onClick={() => handleSaveStock(variant)}
                                      disabled={!hasDraft || isSaving}
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                                        hasDraft
                                          ? 'bg-neutral-950 text-white hover:bg-brand-gold hover:text-black cursor-pointer'
                                          : 'bg-neutral-100 text-neutral-400 cursor-not-allowed'
                                      }`}
                                    >
                                      {isSaving ? <RefreshCw size={12} className="animate-spin" /> : <Check size={12} />}
                                      Save
                                    </button>
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                      </div>
                    </motion.div>
                  )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </div>

        <PaginationBottom
          currentPage={page}
          totalPages={totalPages}
          totalItems={groupedProducts.length}
          limit={limit}
          onPageChange={(p) => setPage(p)}
        />
      </div>
    </AdminLayout>
  );
};

export default StockAdminPage;
