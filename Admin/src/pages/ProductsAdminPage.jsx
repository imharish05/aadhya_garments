import { getImageUrl } from '../utils/imageUrl';
import { useEffect, useState, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, X, Upload, ChevronLeft, ChevronRight, ChevronDown, Check, Eye, EyeOff, Play, Pause, RotateCw, RefreshCw, Sparkles, Box, Package, ShieldCheck, Tag, Camera, Palette, Ruler, Lightbulb, ArrowLeft, XCircle } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import Switch from '../components/Switch';
import { PaginationTop, PaginationBottom } from '../components/Pagination';
import { fetchAdminProducts, createProduct, updateProduct, deleteProduct } from '../redux/slices/productsSlice';
import currencyJs from 'currency.js';
import toast from 'react-hot-toast';
import api from '../services/api';
import { checkPermission } from '../utils/rbac';
import { validateImageFile, validateImageDimensionsAndSize } from '../utils/fileValidation';
import { safeBackdropProps } from '../utils/modalBackdrop';

const fmt = (v) => currencyJs(v, { symbol: '₹', precision: 0 }).format();

/** Map color names to CSS color values for visual swatch rendering in Admin */
const COLOR_MAP = {
  red: '#e53e3e', crimson: '#dc143c', maroon: '#800000', pink: '#f687b3', rose: '#f43f5e', magenta: '#d53f8c', hotpink: '#ff69b4', blush: '#ffb6c1',
  blue: '#3b82f6', navy: '#1e3a8a', cobalt: '#0047ab', royal: '#4169e1', sky: '#38bdf8', cyan: '#06b6d4', teal: '#0d9488', aqua: '#00ffff',
  green: '#22c55e', olive: '#6b8e23', mint: '#3eb489', emerald: '#10b981', forest: '#228b22', lime: '#84cc16', sage: '#9dc183',
  yellow: '#f59e0b', gold: '#b8860b', amber: '#f59e0b', lemon: '#fff44f', mustard: '#ffdb58',
  orange: '#f97316', coral: '#ff6b6b', salmon: '#fa8072', peach: '#ffcba4',
  purple: '#9333ea', lavender: '#c4b5fd', violet: '#7c3aed', indigo: '#6366f1', mauve: '#9f8fba', plum: '#8b008b', lilac: '#c8a2c8', burgundy: '#800020',
  brown: '#92400e', tan: '#d2b48c', beige: '#f5f5dc', caramel: '#c68642', chocolate: '#7b3f00', coffee: '#6f4e37',
  black: '#111111', charcoal: '#374151', grey: '#9ca3af', gray: '#9ca3af', silver: '#c0c0c0', ash: '#b2beb5', steel: '#4682b4', neutral: '#d1d5db',
  white: '#ffffff', cream: '#fffdd0', ivory: '#fffff0', off: '#faf9f6', clear: 'linear-gradient(135deg,#e2e8f0 0%,#cbd5e1 100%)', 'pastel blue': '#90caf9',
  multicolor: 'linear-gradient(135deg,#e53e3e 0%,#f59e0b 25%,#22c55e 50%,#3b82f6 75%,#9333ea 100%)',
  multi: 'linear-gradient(135deg,#e53e3e 0%,#f59e0b 25%,#22c55e 50%,#3b82f6 75%,#9333ea 100%)',
};

const resolveColor = (name = '') => {
  if (!name) return '#cccccc';
  const lower = String(name).toLowerCase().trim();
  if (COLOR_MAP[lower]) return COLOR_MAP[lower];
  for (const [key, val] of Object.entries(COLOR_MAP)) {
    if (lower.includes(key)) return val;
  }
  return lower;
};

const PRESET_OPTION_NAMES = [
  'Size',
  'Color',
  'Double Color',
  'Age',
  'Pieces',
];

const PRESET_VALUES_BY_OPTION = {
  Size: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'FREE SIZE'],
  Color: ['Black', 'White', 'Red', 'Blue', 'Green', 'Gray', 'Navy', 'Pink', 'Gold', 'Brown'],
  Age: ['0-1 Yrs', '1-2 Yrs', '2-3 Yrs', '3-4 Yrs', '4-5 Yrs', '5-6 Yrs', '7-8 Yrs', '9-10 Yrs'],
  Pieces: ['1 Pc', '2 Pcs', '3 Pcs', '4 Pcs', '5 Pcs', '6 Pcs', '10 Pcs', '12 Pcs'],
};

const resolvePresetValues = (optName = '') => {
  if (!optName || !String(optName).trim()) return [];
  const raw = String(optName).trim();

  // 1. Direct match
  if (PRESET_VALUES_BY_OPTION[raw]) {
    return PRESET_VALUES_BY_OPTION[raw].slice(0, 8);
  }

  // 2. Case-insensitive exact match
  const lower = raw.toLowerCase();
  for (const [key, val] of Object.entries(PRESET_VALUES_BY_OPTION)) {
    if (key.toLowerCase() === lower) return val.slice(0, 8);
  }

  // 3. Normalized match (strip trailing 's')
  const norm = lower.replace(/s$/, '');
  for (const [key, val] of Object.entries(PRESET_VALUES_BY_OPTION)) {
    if (key.toLowerCase().replace(/s$/, '') === norm) return val.slice(0, 8);
  }

  // 4. Substring match
  for (const [key, val] of Object.entries(PRESET_VALUES_BY_OPTION)) {
    if (lower.includes(key.toLowerCase()) || key.toLowerCase().includes(lower)) return val.slice(0, 8);
  }

  // For unselected or custom unrecognized options, return empty array!
  return [];
};

// ── Custom Searchable Combobox Dropdown for Option Type ─────────────────────
const OptionTypeSelect = ({ value, onChange, usedOptions = [] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredPresets = PRESET_OPTION_NAMES.filter(name =>
    name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const isExactPreset = PRESET_OPTION_NAMES.some(
    name => name.toLowerCase() === searchTerm.trim().toLowerCase()
  );

  const handleSelect = (selectedName) => {
    const isUsedByOther = usedOptions.some(
      u => String(u || '').trim().toLowerCase() === String(selectedName || '').trim().toLowerCase() &&
           String(u || '').trim().toLowerCase() !== String(value || '').trim().toLowerCase()
    );
    if (isUsedByOther) {
      toast.error(`Option type '${selectedName}' is already added!`);
      return;
    }
    onChange(selectedName);
    setIsOpen(false);
    setSearchTerm('');
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      {/* Trigger Button matching reference UI */}
      <div
        onClick={() => setIsOpen(prev => !prev)}
        className="w-full border border-neutral-300 px-3 py-2 text-xs rounded-lg bg-white flex items-center justify-between cursor-pointer hover:border-brand-gold focus:border-brand-gold transition-colors font-medium text-neutral-800 shadow-sm"
      >
        <span className={value ? 'text-neutral-900 font-semibold' : 'text-neutral-400'}>
          {value || 'Select type...'}
        </span>
        <ChevronDown size={14} className={`text-neutral-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {/* Floating Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 top-full mt-1.5 w-full min-w-[220px] bg-white border border-neutral-200 shadow-2xl rounded-xl z-50 p-2.5 space-y-2 animate-in fade-in slide-in-from-top-1 duration-150">
          {/* Search or type custom input box */}
          <input
            type="text"
            autoFocus
            placeholder="Search or type custom..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchTerm.trim()) {
                e.preventDefault();
                handleSelect(searchTerm.trim());
              }
            }}
            className="w-full border border-neutral-300 px-3 py-1.5 text-xs rounded-md focus:outline-none focus:border-brand-gold bg-neutral-50 font-medium text-neutral-800"
          />

          {/* Options List */}
          <div className="max-h-48 overflow-y-auto space-y-1 custom-scrollbar py-0.5">
            {filteredPresets.map((name) => {
              const isSelected = value && String(value || '').trim().toLowerCase() === name.trim().toLowerCase();
              const isUsedByOther = usedOptions.some(
                u => String(u || '').trim().toLowerCase() === name.trim().toLowerCase() &&
                     String(u || '').trim().toLowerCase() !== String(value || '').trim().toLowerCase()
              );

              return (
                <button
                  key={name}
                  type="button"
                  disabled={isUsedByOther}
                  onClick={() => handleSelect(name)}
                  className={`w-full text-left px-3 py-2 text-xs rounded-md flex items-center justify-between transition-colors ${
                    isSelected
                      ? 'bg-amber-100 text-amber-900 font-bold'
                      : isUsedByOther
                      ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed line-through opacity-60'
                      : 'hover:bg-neutral-100 text-neutral-800 font-medium'
                  }`}
                >
                  <span>{name}</span>
                  {isSelected && <Check size={14} className="text-amber-800" />}
                  {isUsedByOther && <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider">Added</span>}
                </button>
              );
            })}

            {/* Custom option prompt if user types custom name */}
            {searchTerm.trim() && !isExactPreset && (
              <button
                type="button"
                onClick={() => handleSelect(searchTerm.trim())}
                className="w-full text-left px-3 py-2 text-xs rounded-md bg-amber-50 hover:bg-amber-100 text-amber-900 font-semibold flex items-center gap-1.5 mt-1 border border-amber-200 transition-colors"
              >
                <Plus size={13} /> Add "{searchTerm.trim()}"
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const EMPTY_FORM = {
  name: '', slug: '', shortDescription: '', description: '', price: '', comparePrice: '',
  stock: '', sku: '', categoryId: '', subCategoryId: '',
  gstRate: '0%',
  isNewArrival: false, isBestSeller: false, isActive: true,
  defaultProductImage: null,
  shippingWeight: '', shippingLength: '', shippingWidth: '', shippingBreadth: '',
};

const getFullImageUrl = getImageUrl;

// ── Storefront Product Live Preview Modal ────────────────────────────────────
const ProductLivePreviewModal = ({ product, onClose }) => {
  const [activeImg, setActiveImg] = useState(product?.defaultProductImage || product?.images?.[0] || 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600');

  const images = product?.images && product.images.length > 0 ? product.images : [activeImg];
  const discountPct = product.comparePrice && product.comparePrice > product.price
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  const attributes = typeof product.attributes === 'string' ? JSON.parse(product.attributes) : (product.attributes || {});

  return (
    <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4" {...safeBackdropProps(onClose)}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="bg-white rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-neutral-900 text-white flex items-center justify-between border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <Eye size={18} className="text-brand-gold" />
            <div>
              <h2 className="font-playfair text-lg font-semibold">Storefront Live Preview</h2>
              <p className="text-[11px] text-neutral-400">Live Customer View Showcase</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-neutral-400 hover:text-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-8">
          
          {/* Card View Preview */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold mb-3">1. Product Card View (Listing Page)</h3>
            <div className="w-full max-w-xs bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden group">
              <div className="relative aspect-[4/5] bg-neutral-100 overflow-hidden">
                <img src={activeImg} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                {discountPct > 0 && (
                  <span className="absolute top-2 left-2 bg-red-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    {discountPct}% OFF
                  </span>
                )}
                
              </div>
              <div className="p-4 space-y-2">
                <p className="text-xs text-neutral-500 font-medium">{product.category?.name || 'Category'}</p>
                <h4 className="font-playfair text-base font-semibold text-neutral-900 line-clamp-1">{product.name || 'Untitled Product'}</h4>
                <div className="flex items-baseline gap-2">
                  <span className="text-base font-bold text-neutral-900">{fmt(product.price || 0)}</span>
                  {product.comparePrice > 0 && (
                    <span className="text-xs text-neutral-400 line-through">{fmt(product.comparePrice)}</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Full Showcase View */}
          <div className="border-t border-neutral-200 pt-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold mb-3">2. Product Details View (PDP)</h3>
            
            <div className="grid md:grid-cols-2 gap-8 bg-neutral-50 p-6 rounded-xl border border-neutral-200">
              
              {/* Media Section */}
              <div className="space-y-4">
                <div className="space-y-3">
                  <div className="aspect-[4/5] bg-white rounded-lg border border-neutral-200 overflow-hidden">
                    <img src={activeImg} alt={product.name} className="w-full h-full object-cover" />
                  </div>
                  {images.length > 1 && (
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {images.map((img, i) => (
                        <button
                          key={i}
                          onClick={() => setActiveImg(img)}
                          className={`w-14 h-14 rounded overflow-hidden border-2 flex-shrink-0 ${activeImg === img ? 'border-brand-gold' : 'border-neutral-200'}`}
                        >
                          <img src={img} alt={`Thumb ${i}`} className="w-full h-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

              </div>

              {/* Details Section */}
              <div className="space-y-4">
                <div>
                  <span className="text-xs text-brand-gold font-bold uppercase tracking-wider">{product.category?.name || 'Category'}</span>
                  <h2 className="font-playfair text-2xl font-bold text-neutral-900 mt-1">{product.name || 'Untitled Product'}</h2>
                  <p className="text-xs text-neutral-500 font-mono mt-0.5">SKU: {product.sku || 'N/A'}</p>
                </div>

                <div className="flex items-baseline gap-3">
                  <span className="text-2xl font-bold text-neutral-900">{fmt(product.price || 0)}</span>
                  {product.comparePrice > 0 && (
                    <span className="text-base text-neutral-400 line-through">{fmt(product.comparePrice)}</span>
                  )}
                </div>

                {product.shortDescription && (
                  <p className="text-xs text-neutral-600 leading-relaxed border-t border-b border-neutral-200 py-3">{product.shortDescription}</p>
                )}

                {/* Attributes / Options */}
                {Object.keys(attributes).length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-neutral-800 uppercase tracking-wider">Specifications & Attributes</h4>
                    <div className="flex flex-wrap gap-2">
                      {Object.entries(attributes).map(([k, v]) => (
                        <div key={k} className="bg-white border border-neutral-200 px-3 py-1.5 rounded text-xs flex items-center gap-2">
                          <span className="font-semibold text-neutral-500">{k}:</span>
                          <span className="font-bold text-neutral-900">{v}</span>
                          {k.toLowerCase() === 'color' && (
                            <span className="w-3 h-3 rounded-full border border-neutral-300" style={{ backgroundColor: v.startsWith('#') ? v : '#000' }} />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}



                <div className="flex items-center gap-3 text-xs pt-2">
                  <span className={`px-2.5 py-1 rounded font-bold ${product.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                    {product.stock > 0 ? `In Stock (${product.stock} units)` : 'Out of Stock'}
                  </span>
                  
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ── Product Add / Edit Modal Component ──────────────────────────────────────
const parseBool = (val, defaultVal = false) => {
  if (val === undefined || val === null) return defaultVal;
  return val === true || val === 1 || val === '1' || val === 'true';
};

const ProductModal = ({ product, onClose, onSave, saving = false, uploadProgress = null }) => {
  const [form, setForm] = useState(product ? {
    name: product.name || '',
    sku: product.sku || '',
    slug: product.slug || '',
    shortDescription: product.shortDescription || '',
    description: product.description || '',
    price: product.price || '',
    comparePrice: product.comparePrice || '',
    stock: product.stock !== undefined ? product.stock : '0',
    categoryId: product.categoryId || '',
    subCategoryId: product.subCategoryId || '',
    gstRate: product.gstRate || '0%',

    isNewArrival: parseBool(product.isNewArrival),
    isBestSeller: parseBool(product.isBestSeller),
        isActive: parseBool(product.isActive, true),
            defaultProductImage: product.defaultProductImage || product.images?.[0] || null,
    shippingWeight: product.shippingWeight ?? product.weight ?? '',
    shippingLength: product.shippingLength ?? product.length ?? '',
    shippingWidth: product.shippingWidth ?? product.width ?? '',
    shippingBreadth: product.shippingBreadth ?? product.breadth ?? '',
  } : { ...EMPTY_FORM });



  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);

  // Live Storefront Preview state inside modal
  const [previewOpen, setPreviewOpen] = useState(false);

  // Dynamic Key-Value Option Rows with Color Support (Single Base Variant focus)
  const [optionRows, setOptionRows] = useState(() => {
    // 1. Extract primary variant attributes from product.variants[0] if present
    if (product && Array.isArray(product.variants) && product.variants.length > 0) {
      const primaryVar = product.variants[0];
      const rawAttrs = typeof primaryVar.attributes === 'string' ? (JSON.parse(primaryVar.attributes) || {}) : (primaryVar.attributes || {});
      if (Object.keys(rawAttrs).length > 0) {
        return Object.entries(rawAttrs).map(([k, v], i) => {
          const keyStr = String(k || '').trim();
          const valStr = Array.isArray(v) ? v.join(', ') : (v !== null && v !== undefined ? String(v).trim() : '');
          return {
            id: Date.now() + i,
            optionName: keyStr,
            optionValue: valStr,
            colorHex: primaryVar.colorHex || (valStr.startsWith('#') ? valStr : '#8B0000'),
            savedColorHex: keyStr.toLowerCase() === 'color' ? (primaryVar.colorHex || null) : null,
          };
        });
      }
    }
    return [{ id: Date.now(), optionName: 'Size', optionValue: '', colorHex: '#8B0000' }];
  });

  const generateAutoVariantSku = useCallback((baseSku, productName, combo, idx = 0) => {
    if (product?.id) {
      return `SKU-P${product.id}-V${idx + 1}`;
    }
    if (baseSku && baseSku.trim() !== '') {
      const cleanPrefix = baseSku.trim().toUpperCase().replace(/^SKU-/, '');
      return `SKU-${cleanPrefix}-V${idx + 1}`;
    }
    return `SKU-P-V${idx + 1}`;
  }, [product]);

  // Product Variants Matrix State (Single Base Variant Focus)
  const [productVariants, setProductVariants] = useState(() => {
    if (product && Array.isArray(product.variants) && product.variants.length > 0) {
      const primaryVar = product.variants[0];
      const rawAttrs = typeof primaryVar.attributes === 'string' ? (JSON.parse(primaryVar.attributes) || {}) : (primaryVar.attributes || {});
      const rawImgs = typeof primaryVar?.images === 'string' ? (JSON.parse(primaryVar.images) || []) : (Array.isArray(primaryVar?.images) ? primaryVar.images : []);
      const mainImg = primaryVar.image || null;
      const gallery = rawImgs.filter(img => img && img !== mainImg).slice(0, 5);

      const initialSku = (primaryVar.sku && primaryVar.sku.trim() !== '')
        ? primaryVar.sku.trim()
        : generateAutoVariantSku(product.sku || form.sku, product.name || form.name, rawAttrs, 0);

      return [{
        id: primaryVar.id || Date.now(),
        sku: initialSku,
        price: primaryVar.price !== undefined ? String(primaryVar.price) : String(product.price || ''),
        mrp: primaryVar.mrp !== undefined ? String(primaryVar.mrp) : String(product.comparePrice || ''),
        stock: primaryVar.stock !== undefined ? String(primaryVar.stock) : String(product.stock || '0'),
        lowStockThreshold: primaryVar.lowStockThreshold !== undefined ? String(primaryVar.lowStockThreshold) : '10',
        gstRate: primaryVar.gstRate || product?.gstRate || '0%',
        attributes: rawAttrs,
        colorHex: primaryVar.colorHex || null,
        existingImages: gallery,
        mainImagePreview: mainImg,
        warehouseId: primaryVar.warehouseId || '',
        newFiles: [],
      }];
    }
    return [];
  });

  const isInitialMountRef = useRef(true);

  // Real-time auto-sync variant combinations from Section 4 optionRows
  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (product && Array.isArray(product.variants) && product.variants.length > 0) {
        return;
      }
    }

    const validRows = optionRows.filter(r => {
      const name = String(r.optionName || '');
      const val = Array.isArray(r.optionValue) ? r.optionValue.join(', ') : String(r.optionValue || '');
      return name.trim() !== '' && val.trim() !== '';
    });
    if (validRows.length === 0) {
      setProductVariants([]);
      return;
    }

    const optionMap = [];
    validRows.forEach(r => {
      const name = String(r.optionName || '').trim();
      const valStr = Array.isArray(r.optionValue) ? r.optionValue.join(', ') : String(r.optionValue || '');
      const vals = valStr.split(',').map(v => v.trim()).filter(Boolean);
      if (vals.length > 0) {
        optionMap.push({ name, vals });
      }
    });

    if (optionMap.length === 0) {
      setProductVariants([]);
      return;
    }

    const cartesian = (arrays) => {
      return arrays.reduce((acc, curr) => {
        return acc.flatMap(d => curr.vals.map(e => ({ ...d, [curr.name]: e })));
      }, [{}]);
    };

    const combinations = cartesian(optionMap);
    const colorHex = validRows.find(r => r.optionName.toLowerCase() === 'color')?.savedColorHex || null;

    setProductVariants(prev => {
      const existingMap = new Map();
      prev.forEach(v => {
        const key = Object.entries(v.attributes || {})
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([k, val]) => `${k.trim().toLowerCase()}:${String(val).trim().toLowerCase()}`)
          .join('|');
        existingMap.set(key, v);
      });

      return combinations.map((combo, idx) => {
        const key = Object.entries(combo)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([k, val]) => `${k.trim().toLowerCase()}:${String(val).trim().toLowerCase()}`)
          .join('|');
        const existing = existingMap.get(key) || prev[idx];
        const generatedSku = generateAutoVariantSku(form.sku, form.name, combo, idx);

        if (existing) {
          const currentSku = (existing.sku && existing.sku.trim() !== '') ? existing.sku : generatedSku;
          return { ...existing, attributes: combo, colorHex, sku: currentSku };
        }

        const basePrice = form.price || '';
        const baseMrp = form.comparePrice || '';

        return {
          id: Date.now() + Math.random() + idx,
          sku: generatedSku,
          price: basePrice,
          mrp: baseMrp,
          stock: form.stock || '0',
          lowStockThreshold: '10',
          gstRate: form.gstRate || '0%',
          attributes: combo,
          colorHex,
          existingImages: [],
          newFiles: [],
        };
      });
    });
  }, [optionRows, form.sku, form.name, form.price, form.comparePrice, generateAutoVariantSku]);

  const handleVariantPriceChange = (variantId, val) => {
    setProductVariants(prev => prev.map(v => (v.id === variantId ? { ...v, price: val } : v)));
  };

  const handleVariantMrpChange = (variantId, val) => {
    setProductVariants(prev => prev.map(v => (v.id === variantId ? { ...v, mrp: val } : v)));
  };

  const removeVariantRow = (variantId) => {
    setProductVariants(prev => prev.filter(v => v.id !== variantId));
  };

  const updateVariantRow = (variantId, field, val) => {
    setProductVariants(prev => prev.map(v => v.id === variantId ? { ...v, [field]: val } : v));
  };

  const updateVariantAttribute = (variantId, attrKey, attrVal) => {
    setProductVariants(prev => {
      const target = prev.find(v => v.id === variantId);
      if (!target) return prev;

      const nextAttrs = { ...(target.attributes || {}), [attrKey]: attrVal };

      const conflict = prev.some(v => {
        if (v.id === variantId) return false;
        const eAttrs = v.attributes || {};
        const keysA = Object.keys(eAttrs).sort();
        const keysB = Object.keys(nextAttrs).sort();
        if (keysA.length !== keysB.length) return false;
        return keysA.every(k => String(eAttrs[k]).trim().toLowerCase() === String(nextAttrs[k]).trim().toLowerCase());
      });

      if (conflict) {
        const label = Object.entries(nextAttrs).map(([k, v]) => `${k}: ${v}`).join(', ');
        toast.error(`Variant combination '${label}' already exists!`);
        return prev;
      }

      return prev.map(v => v.id === variantId ? { ...v, attributes: nextAttrs } : v);
    });
  };

  const handleVariantRowFilesSelect = async (variantId, e) => {
    const rawFiles = Array.from(e.target.files || []);
    const validFiles = [];
    for (const file of rawFiles) {
      const val = await validateImageDimensionsAndSize(file, { maxSizeMB: 3, minWidth: 400, minHeight: 400, requireSquare: true });
      if (!val.isValid) {
        toast.error(val.error);
      } else {
        validFiles.push(file);
      }
    }
    if (validFiles.length === 0) return;

    setProductVariants(prev => prev.map(v => {
      if (v.id !== variantId) return v;
      const galleryCount = (v.existingImages?.length || 0) + (v.newFiles?.length || 0);
      const remaining = 5 - galleryCount;
      if (remaining <= 0) {
        toast.error('Maximum 5 gallery images allowed');
        return v;
      }
      const selected = validFiles.slice(0, remaining).map(file => {
        file.preview = URL.createObjectURL(file);
        return file;
      });
      return { ...v, newFiles: [...(v.newFiles || []), ...selected] };
    }));
  };

  const removeVariantRowImage = (variantId, isNew, idx) => {
    setProductVariants(prev => prev.map(v => {
      if (v.id !== variantId) return v;
      if (isNew) {
        return { ...v, newFiles: v.newFiles.filter((_, i) => i !== idx) };
      } else {
        return { ...v, existingImages: v.existingImages.filter((_, i) => i !== idx) };
      }
    }));
  };

  // Image Upload States
  const [defaultProductImageFile, setDefaultProductImageFile] = useState(null);
  const [defaultProductImagePreview, setDefaultProductImagePreview] = useState(form.defaultProductImage);
  const [isDraggingDefault, setIsDraggingDefault] = useState(false);

  // Variant Gallery Images
  const [existingVariantImages, setExistingVariantImages] = useState(product ? [...(product?.images || [])] : []);
  const [newVariantImageFiles, setNewVariantImageFiles] = useState([]);

  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const [catRes, subRes, venRes, whRes] = await Promise.all([
          api.get('/categories?all=true'),
          api.get('/subcategories?all=true'),
          
        ]);
        setCategories(catRes.data.categories || []);
        setSubCategories(subRes.data.subCategories || []);
                        
        
      } catch (err) {
        console.error('Error fetching metadata', err);
      }
    };
    loadMetadata();
  }, []);

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const handleNameChange = (nameVal) => {
    setForm(p => ({ ...p, name: nameVal }));
  };

  // Filtered Subcategories
  const filteredSubCategories = subCategories.filter(
    sub => Number(sub.categoryId) === Number(form.categoryId)
  );

  const handleCategoryChange = (val) => {
    setForm(p => ({ ...p, categoryId: val, subCategoryId: '' }));
  };

  const handleSubCategoryChange = (val) => {
    setForm(p => ({ ...p, subCategoryId: val }));
  };

  // Rich Text Editor Ref & Helpers
  const richEditorRef = useRef(null);

  // Seed editor content when editing an existing product
  useEffect(() => {
    if (richEditorRef.current && form.description) {
      richEditorRef.current.innerHTML = form.description;
    }
    // Only run on mount — we don't want to reset on every form change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyRichTextCommand = (command, value = null) => {
    richEditorRef.current?.focus();

    // Smart "Normal" — exit any active list before switching to paragraph
    if (command === 'formatBlock' && value === 'P') {
      const selection = window.getSelection();
      if (selection && selection.rangeCount) {
        let node = selection.getRangeAt(0).startContainer;
        if (node.nodeType === Node.TEXT_NODE) node = node.parentNode;
        let cursor = node;
        while (cursor && cursor !== richEditorRef.current) {
          if (cursor.tagName === 'UL') {
            document.execCommand('insertUnorderedList'); // toggles UL off
            break;
          }
          if (cursor.tagName === 'OL') {
            document.execCommand('insertOrderedList'); // toggles OL off
            break;
          }
          cursor = cursor.parentNode;
        }
      }
    }

    document.execCommand(command, false, value);
    // Sync HTML back to form state after command
    if (richEditorRef.current) {
      set('description', richEditorRef.current.innerHTML);
    }
  };

  // Exit list on Enter when current <li> is empty
  const handleEditorKeyDown = (e) => {
    if (e.key !== 'Enter') return;

    const selection = window.getSelection();
    if (!selection || !selection.rangeCount) return;

    // Walk up from cursor to find the nearest <li>
    let node = selection.getRangeAt(0).startContainer;
    if (node.nodeType === Node.TEXT_NODE) node = node.parentNode;

    let li = null;
    let cursor = node;
    while (cursor && cursor !== richEditorRef.current) {
      if (cursor.tagName === 'LI') { li = cursor; break; }
      cursor = cursor.parentNode;
    }

    if (li && li.textContent.trim() === '') {
      // Empty list item — break out of the list and insert a normal paragraph
      e.preventDefault();
      const parentList = li.parentNode; // UL or OL
      const listParent = parentList?.parentNode;

      // Remove the empty <li>
      parentList.removeChild(li);

      // Remove the list element too if it became empty
      if (parentList && parentList.children.length === 0) {
        listParent?.removeChild(parentList);
      }

      // Insert a fresh <p> after the list
      const p = document.createElement('p');
      p.innerHTML = '<br>'; // keeps the block focusable

      if (listParent) {
        // Insert after the list (or after where it was)
        const refNode = parentList.parentNode ? parentList.nextSibling : null;
        richEditorRef.current.insertBefore(p, refNode);
      } else {
        richEditorRef.current.appendChild(p);
      }

      // Move cursor into the new paragraph
      const range = document.createRange();
      range.setStart(p, 0);
      range.collapse(true);
      selection.removeAllRanges();
      selection.addRange(range);

      if (richEditorRef.current) {
        set('description', richEditorRef.current.innerHTML);
      }
    }
  };

  // Option Row Handlers
  const addOptionRow = () => {
    if (optionRows.length >= 10) {
      toast.error('Maximum variant options reached');
      return;
    }
    setOptionRows(prev => [...prev, { id: Date.now(), optionName: '', optionValue: '', colorHex: '#8B0000' }]);
  };

  const removeOptionRow = (id) => {
    if (optionRows.length === 1) {
      toast.error('At least 1 variant option is required');
      return;
    }
    setOptionRows(prev => prev.filter(r => r.id !== id));
  };

  const updateOptionRow = (id, key, value) => {
    if (key === 'optionName' && value.trim() !== '') {
      const isDuplicate = optionRows.some(r => r.id !== id && r.optionName.trim().toLowerCase() === value.trim().toLowerCase());
      if (isDuplicate) {
        toast.error(`Option type '${value}' is already added!`);
        return;
      }
    }
    setOptionRows(prev => prev.map(r => r.id === id ? { ...r, [key]: value } : r));
  };

  // Image Selection & Drag-and-Drop Handlers
  const processDefaultImageFile = async (file) => {
    if (!file) return false;
    const val = await validateImageDimensionsAndSize(file, { maxSizeMB: 5, minWidth: 200, minHeight: 200, requireSquare: false });
    if (!val.isValid) {
      toast.error(val.error);
      return false;
    }
    setDefaultProductImageFile(file);
    setDefaultProductImagePreview(URL.createObjectURL(file));
    return true;
  };

  const handleDefaultImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      await processDefaultImageFile(file);
    }
    e.target.value = '';
  };

  const handleDefaultImageDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingDefault(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      await processDefaultImageFile(file);
    }
  };

  const processVariantMainImage = async (variantId, file) => {
    if (!file) return false;
    const val = await validateImageDimensionsAndSize(file, { maxSizeMB: 5, minWidth: 200, minHeight: 200, requireSquare: false });
    if (!val.isValid) {
      toast.error(val.error);
      return false;
    }
    updateVariantRow(variantId, 'mainImageFile', file);
    updateVariantRow(variantId, 'mainImagePreview', URL.createObjectURL(file));
    return true;
  };

  const processVariantGalleryFiles = async (variantId, rawFiles) => {
    const validFiles = [];
    for (const file of rawFiles) {
      const val = await validateImageDimensionsAndSize(file, { maxSizeMB: 5, minWidth: 200, minHeight: 200, requireSquare: false });
      if (!val.isValid) {
        toast.error(val.error);
      } else {
        validFiles.push(file);
      }
    }
    if (validFiles.length === 0) return;

    setProductVariants(prev => prev.map(v => {
      if (v.id !== variantId) return v;
      const galleryCount = (v.existingImages?.length || 0) + (v.newFiles?.length || 0);
      const remaining = 5 - galleryCount;
      if (remaining <= 0) {
        toast.error('Maximum 5 gallery images allowed');
        return v;
      }
      const selected = validFiles.slice(0, remaining).map(file => {
        file.preview = URL.createObjectURL(file);
        return file;
      });
      return { ...v, newFiles: [...(v.newFiles || []), ...selected] };
    }));
  };

  const handleVariantImagesSelect = async (e) => {
    const rawFiles = Array.from(e.target.files || []);
    const validFiles = [];
    for (const file of rawFiles) {
      const val = await validateImageDimensionsAndSize(file, { maxSizeMB: 5, minWidth: 200, minHeight: 200, requireSquare: false });
      if (!val.isValid) {
        toast.error(val.error);
      } else {
        validFiles.push(file);
      }
    }
    if (validFiles.length === 0) return;

    const remainingSlots = 10 - (existingVariantImages.length + newVariantImageFiles.length);
    if (remainingSlots <= 0) {
      toast.error('Maximum 10 variant gallery images allowed');
      return;
    }
    const selected = validFiles.slice(0, remainingSlots).map(file => {
      file.preview = URL.createObjectURL(file);
      return file;
    });
    setNewVariantImageFiles(prev => [...prev, ...selected]);
  };

  const removeExistingVariantImage = (index) => {
    setExistingVariantImages(prev => prev.filter((_, i) => i !== index));
  };

  const removeNewVariantFile = (index) => {
    setNewVariantImageFiles(prev => prev.filter((_, i) => i !== index));
  };

  const moveNewVariantFile = (index, direction) => {
    const newIdx = index + direction;
    if (newIdx < 0 || newIdx >= newVariantImageFiles.length) return;
    setNewVariantImageFiles(prev => {
      const arr = [...prev];
      const temp = arr[index];
      arr[index] = arr[newIdx];
      arr[newIdx] = temp;
      return arr;
    });
  };

  // Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || form.name.trim() === '') {
      toast.error('Product Name is required');
      return;
    }
    let finalProductSku = form.sku ? form.sku.trim() : '';
    if (!form.categoryId) {
      toast.error('Category is required');
      return;
    }
    if (filteredSubCategories.length > 0 && !form.subCategoryId) {
      toast.error('Sub-Category is required');
      return;
    }

    if (!form.shortDescription || !form.shortDescription.trim()) {
      toast.error('Short Description is required');
      return;
    }

    const sanitizedLongDesc = (form.description || '').replace(/<img[^>]*>/gi, '');
    const plainLongDesc = sanitizedLongDesc
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .trim();
    if (!plainLongDesc) {
      toast.error('Long Description is required');
      return;
    }
    

    const validOptions = optionRows.filter(r => {
      const name = String(r.optionName || '');
      const val = Array.isArray(r.optionValue) ? r.optionValue.join(', ') : String(r.optionValue || '');
      return name.trim() !== '' && val.trim() !== '';
    });
    if (validOptions.length === 0) {
      toast.error('At least 1 variant option is required before publishing');
      return;
    }

    if (!defaultProductImageFile && !defaultProductImagePreview) {
      toast.error('Default Product Listing Image is required');
      return;
    }

    // Required Shipping dimensions for Shiprocket
    const weightVal = parseFloat(form.shippingWeight);
    if (!form.shippingWeight || isNaN(weightVal) || weightVal <= 0) {
      toast.error('Shipping Weight (kg) is required and must be greater than 0');
      return;
    }
    const lengthVal = parseFloat(form.shippingLength);
    if (!form.shippingLength || isNaN(lengthVal) || lengthVal <= 0) {
      toast.error('Shipping Length (cm) is required and must be greater than 0');
      return;
    }
    const widthVal = parseFloat(form.shippingWidth);
    if (!form.shippingWidth || isNaN(widthVal) || widthVal <= 0) {
      toast.error('Shipping Width (cm) is required and must be greater than 0');
      return;
    }
    const breadthVal = parseFloat(form.shippingBreadth);
    if (!form.shippingBreadth || isNaN(breadthVal) || breadthVal <= 0) {
      toast.error('Shipping Breadth/Height (cm) is required and must be greater than 0');
      return;
    }

    if (productVariants.length > 0) {
      for (let i = 0; i < productVariants.length; i++) {
        const v = productVariants[i];
        const nameStr = v.attributes ? Object.values(v.attributes).filter(Boolean).join(' / ') : `Variant ${i + 1}`;
        const vPrice = parseFloat(v.price);
        if (v.price === '' || v.price === null || v.price === undefined || isNaN(vPrice) || vPrice <= 0) {
          toast.error(`Selling Price must be greater than 0 for variant (${nameStr})`);
          return;
        }
        if (v.mrp !== '' && v.mrp !== null && v.mrp !== undefined) {
          const vMrp = parseFloat(v.mrp);
          if (isNaN(vMrp) || vMrp < 0) {
            toast.error(`MRP must be a valid number for variant (${nameStr})`);
            return;
          }
          if (vMrp <= vPrice) {
            toast.error(`MRP (₹${vMrp}) must be greater than Selling Price (₹${vPrice}) for variant (${nameStr})`);
            return;
          }
        }
        const vStock = parseInt(v.stock, 10);
        if (v.stock === '' || v.stock === null || v.stock === undefined || isNaN(vStock) || vStock < 0) {
          toast.error(`Stock Units must be 0 or greater for variant (${nameStr})`);
          return;
        }
        const hasMain = Boolean(
          v.mainImageFile ||
          (v.mainImagePreview && String(v.mainImagePreview).trim()) ||
          (v.existingImages && v.existingImages.length > 0) ||
          (v.newFiles && v.newFiles.length > 0)
        );
        if (!hasMain) {
          toast.error(`At least one variant image is required for variant (${nameStr})`);
          return;
        }
      }
    }

    

    const finalSubCategoryId = form.subCategoryId;

    const generatedSlug = form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const firstVar = productVariants[0];
    const topPrice = (firstVar && firstVar.price !== undefined && firstVar.price !== '') ? firstVar.price : (form.price || '0');
    const topComparePrice = (firstVar && firstVar.mrp !== undefined && firstVar.mrp !== '') ? firstVar.mrp : (form.comparePrice || '');
    
    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('slug', form.slug && form.slug.trim() !== '' ? form.slug.trim() : generatedSlug);
    fd.append('sku', finalProductSku);
    fd.append('price', String(topPrice));
    if (topComparePrice) {
      fd.append('comparePrice', String(topComparePrice));
    }
    fd.append('stock', form.stock === '' ? '0' : String(form.stock));
    fd.append('shortDescription', form.shortDescription.trim());
    fd.append('description', sanitizedLongDesc);
    fd.append('categoryId', form.categoryId || '');
    fd.append('subCategoryId', finalSubCategoryId || '');
    fd.append('gstRate', form.gstRate || '0%');

    if (form.shippingWeight !== undefined && form.shippingWeight !== '') {
      fd.append('shippingWeight', String(form.shippingWeight));
      fd.append('weight', String(form.shippingWeight));
    }
    if (form.shippingLength !== undefined && form.shippingLength !== '') {
      fd.append('shippingLength', String(form.shippingLength));
      fd.append('length', String(form.shippingLength));
    }
    if (form.shippingWidth !== undefined && form.shippingWidth !== '') {
      fd.append('shippingWidth', String(form.shippingWidth));
      fd.append('width', String(form.shippingWidth));
    }
    if (form.shippingBreadth !== undefined && form.shippingBreadth !== '') {
      fd.append('shippingBreadth', String(form.shippingBreadth));
      fd.append('breadth', String(form.shippingBreadth));
    }

    fd.append('isFeatured', 'false');
    fd.append('isNewArrival', String(form.isNewArrival));
    fd.append('isBestSeller', String(form.isBestSeller));
    fd.append('isActive', String(form.isActive));

    fd.append('variantOptions', JSON.stringify(validOptions));

    const isLocalPreviewUrl = (url) => {
      if (!url || typeof url !== 'string') return true;
      const lower = url.trim().toLowerCase();
      return lower.startsWith('blob:') || lower.startsWith('data:');
    };

    if (defaultProductImageFile) {
      fd.append('defaultProductImage', defaultProductImageFile);
    } else if (defaultProductImagePreview && !isLocalPreviewUrl(defaultProductImagePreview)) {
      fd.append('defaultProductImage', defaultProductImagePreview);
    }

    if (productVariants.length > 0) {
      fd.append('variants', JSON.stringify(productVariants.map((v, vIdx) => {
        const rawId = Number(v.id);
        const isValidDbId = Boolean(v.id && !isNaN(rawId) && rawId > 0 && rawId < 1000000000000);
        const autoVariantSku = (v.sku && v.sku.trim() !== '')
          ? v.sku.trim()
          : generateAutoVariantSku(finalProductSku, form.name, v.attributes, vIdx);

        return {
          id: isValidDbId ? rawId : null,
          sku: autoVariantSku,
          price: v.price,
          mrp: v.mrp,
          stock: v.stock,
          lowStockThreshold: v.lowStockThreshold || '10',
          gstRate: v.gstRate || form.gstRate || '0%',
          attributes: v.attributes,
          colorHex: v.colorHex || null,
          image: (v.mainImagePreview && !isLocalPreviewUrl(v.mainImagePreview)) ? v.mainImagePreview : (v.existingImages?.[0] || null),
          existingImages: (v.existingImages || []).filter(img => img && !isLocalPreviewUrl(img) && img !== v.mainImagePreview),
          warehouseId: v.warehouseId || form.warehouseId || null,
        };
      })));

      productVariants.forEach((v, vIdx) => {
        if (v.mainImageFile) {
          fd.append(`variantMain_${vIdx}`, v.mainImageFile);
        }
        if (Array.isArray(v.newFiles)) {
          v.newFiles.forEach(file => {
            fd.append(`variantFiles_${vIdx}`, file);
          });
        }
      });
    }

    fd.append('isSingleVariantEdit', productVariants.length <= 1 ? 'true' : 'false');
    const preservedImages = [
      ...existingVariantImages.filter(img => !isLocalPreviewUrl(img)),
      ...(defaultProductImagePreview && !isLocalPreviewUrl(defaultProductImagePreview) && !existingVariantImages.includes(defaultProductImagePreview) ? [defaultProductImagePreview] : [])
    ];
    fd.append('existingImages', JSON.stringify(preservedImages));
    newVariantImageFiles.forEach(file => {
      fd.append('variantImages', file);
    });

    onSave(fd);
  };


  const constructedPreviewProduct = {
    ...form,
    images: [
      ...(defaultProductImagePreview ? [defaultProductImagePreview] : []),
      ...existingVariantImages,
      ...newVariantImageFiles.map(f => f.preview)
    ],
    attributes: optionRows.reduce((acc, r) => {
      const name = String(r.optionName || '').trim();
      const val = Array.isArray(r.optionValue) ? r.optionValue.join(', ') : String(r.optionValue || '');
      if (name && val) acc[name] = val;
      return acc;
    }, {}),
    category: categories.find(c => String(c.id) === String(form.categoryId)),
  };

  return (
    <div className="w-full space-y-6 pb-12">
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-brand-light">
        <div>
          <button
            type="button"
            onClick={() => !saving && onClose()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-brand-gold transition-colors mb-1.5"
          >
            <ArrowLeft size={14} /> Back to Products
          </button>
          <h1 className="font-playfair text-2xl font-bold text-brand-text">
            {product ? (form.name || 'Edit Product') : 'Add New Product'}
          </h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Single Base Variant Catalog Architecture
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 border border-neutral-300 rounded-sm transition-colors uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="px-6 py-2 text-xs font-bold text-white bg-brand-gold hover:bg-brand-gold/90 rounded-sm transition-colors uppercase tracking-wider shadow-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {saving ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                {uploadProgress !== null && uploadProgress > 0 ? `${uploadProgress}%` : (product ? 'Updating...' : 'Saving...')}
              </>
            ) : (
              product ? 'Save Changes' : 'Add Product'
            )}
          </button>
        </div>
      </div>

      {/* Main Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-6 text-neutral-800">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Left Column (2 Cols): Details, Description, Images, Shipping, Variant Options */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* SECTION 1: DETAILS */}
            <div className="bg-neutral-50 p-5 rounded-lg border border-brand-light space-y-4">
              <div className="flex items-center justify-between border-b border-neutral-200 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">1. Details</h3>
                <span className="text-[10px] text-neutral-400">* Required Fields</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Product Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={e => handleNameChange(e.target.value)}
                  required
                  placeholder="e.g. Emerald Silk Kaftan"
                  className="w-full border border-brand-light px-3 py-2 text-sm focus:outline-none focus:border-brand-gold rounded-sm bg-white"
                />
              </div>
            </div>

          {/* SECTION 2: DESCRIPTION */}
          <div className="bg-neutral-50 p-5 rounded-lg border border-brand-light space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold border-b border-neutral-200 pb-2">2. Description</h3>
            
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-xs font-semibold text-neutral-700">Short Description (Cards/Listings) *</label>
                <span className={`text-[11px] font-mono font-semibold ${form.shortDescription.length > 160 ? 'text-red-500' : 'text-neutral-500'}`}>
                  {form.shortDescription.length} / 160 chars
                </span>
              </div>
              <textarea
                rows={2}
                maxLength={200}
                required
                value={form.shortDescription}
                onChange={e => set('shortDescription', e.target.value)}
                placeholder="Brief excerpt shown on product cards."
                className="w-full border border-brand-light px-3 py-2 text-sm focus:outline-none focus:border-brand-gold rounded-sm bg-white resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Long Description (Product Detail Page) *</label>
              <div className="border border-brand-light rounded-sm bg-white overflow-hidden">
                {/* Toolbar */}
                <div className="flex flex-wrap items-center gap-1 p-2 bg-neutral-100 border-b border-brand-light text-xs font-semibold text-neutral-700">
                  {/* Heading buttons */}
                  <button
                    type="button"
                    title="Heading 1"
                    onClick={() => applyRichTextCommand('formatBlock', 'H1')}
                    className="px-2.5 py-1 bg-white border border-neutral-300 rounded text-[11px] font-extrabold hover:bg-brand-gold hover:text-white hover:border-brand-gold transition-colors"
                  >H1</button>
                  <button
                    type="button"
                    title="Heading 2"
                    onClick={() => applyRichTextCommand('formatBlock', 'H2')}
                    className="px-2.5 py-1 bg-white border border-neutral-300 rounded text-[11px] font-bold hover:bg-brand-gold hover:text-white hover:border-brand-gold transition-colors"
                  >H2</button>
                  <button
                    type="button"
                    title="Heading 3"
                    onClick={() => applyRichTextCommand('formatBlock', 'H3')}
                    className="px-2.5 py-1 bg-white border border-neutral-300 rounded text-[11px] font-semibold hover:bg-brand-gold hover:text-white hover:border-brand-gold transition-colors"
                  >H3</button>

                  <span className="w-px h-4 bg-neutral-300 mx-0.5" />

                  {/* List buttons */}
                  <button
                    type="button"
                    title="Bullet List"
                    onClick={() => applyRichTextCommand('insertUnorderedList')}
                    className="px-2.5 py-1 bg-white border border-neutral-300 rounded hover:bg-brand-gold hover:text-white hover:border-brand-gold transition-colors"
                  >• List</button>

                  <span className="w-px h-4 bg-neutral-300 mx-0.5" />

                  {/* Reset to paragraph */}
                  <button
                    type="button"
                    title="Normal Paragraph"
                    onClick={() => applyRichTextCommand('formatBlock', 'P')}
                    className="px-2.5 py-1 bg-white border border-neutral-300 rounded text-[11px] hover:bg-neutral-200 transition-colors"
                  >¶ Normal</button>
                </div>

                {/* Contenteditable editor */}
                <div
                  ref={richEditorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onKeyDown={handleEditorKeyDown}
                  onPaste={(e) => {
                    const items = Array.from(e.clipboardData?.items || []);
                    const hasImageFile = items.some(item => item.type.startsWith('image/'));
                    const html = e.clipboardData?.getData('text/html') || '';
                    if (hasImageFile || /<img\b/i.test(html)) {
                      e.preventDefault();
                      toast.error('Images are not allowed in Long Description');
                      const plain = e.clipboardData?.getData('text/plain');
                      if (plain) document.execCommand('insertText', false, plain);
                      return;
                    }
                    e.preventDefault();
                    const text = e.clipboardData?.getData('text/plain') || '';
                    document.execCommand('insertText', false, text);
                  }}
                  onDrop={(e) => {
                    const files = Array.from(e.dataTransfer?.files || []);
                    const html = e.dataTransfer?.getData('text/html') || '';
                    if (files.length > 0 || /<img\b/i.test(html)) {
                      e.preventDefault();
                      toast.error('Images are not allowed in Long Description');
                    }
                  }}
                  onInput={() => {
                    if (richEditorRef.current) {
                      const imgs = richEditorRef.current.querySelectorAll('img');
                      if (imgs.length > 0) {
                        imgs.forEach(img => img.remove());
                        toast.error('Images are not allowed in Long Description');
                      }
                      set('description', richEditorRef.current.innerHTML);
                    }
                  }}
                  data-placeholder="Detailed text description..."
                  className="w-full p-3 text-sm focus:outline-none min-h-[120px] font-sans rich-editor-area"
                  style={{ lineHeight: '1.6' }}
                />
              </div>
              <p className="text-[11px] text-neutral-400 mt-1">Use the toolbar to add headings, bullet points, and text formatting. Content renders as-is on the product page.</p>
            </div>
          </div>

          {/* SECTION 3: PRODUCT IMAGE & GALLERY */}
          <div className="bg-neutral-50 p-5 rounded-lg border border-brand-light space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold border-b border-neutral-200 pb-2">3. Product Image & Gallery</h3>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700">
                Default Listing Image * • Recommended 400×400px (1:1) • Max: 3MB
              </label>

              {defaultProductImagePreview ? (
                <div className="relative w-32 h-32 border border-neutral-300 rounded-2xl overflow-hidden shadow-md group bg-neutral-900">
                  <img src={getImageUrl(defaultProductImagePreview)} alt="Default Thumbnail" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => { setDefaultProductImageFile(null); setDefaultProductImagePreview(null); }}
                    className="absolute top-2 right-2 bg-black/80 hover:bg-red-600 text-white p-1 rounded-full shadow-lg transition-colors"
                    title="Remove Image"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <label
                  onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingDefault(true); }}
                  onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingDefault(true); }}
                  onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingDefault(false); }}
                  onDrop={handleDefaultImageDrop}
                  className={`border-2 border-dashed ${isDraggingDefault ? 'border-brand-gold bg-amber-50/60 ring-2 ring-brand-gold/30' : 'border-neutral-300 hover:border-brand-gold bg-white hover:bg-neutral-50/50'} rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all group`}
                >
                  <div className="flex items-center gap-1.5 text-xs text-neutral-500 font-medium group-hover:text-neutral-800">
                    <Camera size={16} className={`text-neutral-400 group-hover:text-brand-gold transition-transform ${isDraggingDefault ? 'text-brand-gold scale-125' : ''}`} />
                    <span>Click to <strong>browse</strong> or <strong>drag & drop</strong></span>
                  </div>
                  <span className="text-[10px] text-neutral-400 mt-1">Supports JPG, PNG, WebP up to 5MB</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleDefaultImageSelect} className="hidden" />
                </label>
              )}
            </div>
          </div>

          {/* SECTION 4: SHIPPING DIMENSIONS */}
          <div className="bg-neutral-50 p-5 rounded-lg border border-brand-light space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">4. Shipping Dimensions (Shiprocket) *</h3>
                <p className="text-[11px] text-neutral-500 mt-0.5">Required for Shiprocket logistics. Enter dimensions of the packed product.</p>
              </div>
              {/* <span className="text-[10px] text-red-600 font-bold uppercase tracking-wider bg-red-50 border border-red-200 px-2 py-0.5 rounded">* Required</span> */}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Weight (kg) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={form.shippingWeight}
                  onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                  onChange={e => {
                    const val = e.target.value;
                    if (val === '' || Number(val) >= 0) set('shippingWeight', val);
                  }}
                  placeholder="e.g. 0.5"
                  className="w-full border border-brand-light px-3 py-2 text-sm focus:outline-none focus:border-brand-gold rounded-sm bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Length (cm) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  value={form.shippingLength}
                  onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                  onChange={e => {
                    const val = e.target.value;
                    if (val === '' || Number(val) >= 0) set('shippingLength', val);
                  }}
                  placeholder="e.g. 60"
                  className="w-full border border-brand-light px-3 py-2 text-sm focus:outline-none focus:border-brand-gold rounded-sm bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Width (cm) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  value={form.shippingWidth}
                  onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                  onChange={e => {
                    const val = e.target.value;
                    if (val === '' || Number(val) >= 0) set('shippingWidth', val);
                  }}
                  placeholder="e.g. 40"
                  className="w-full border border-brand-light px-3 py-2 text-sm focus:outline-none focus:border-brand-gold rounded-sm bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Breadth/Height (cm) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  value={form.shippingBreadth}
                  onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                  onChange={e => {
                    const val = e.target.value;
                    if (val === '' || Number(val) >= 0) set('shippingBreadth', val);
                  }}
                  placeholder="e.g. 5"
                  className="w-full border border-brand-light px-3 py-2 text-sm focus:outline-none focus:border-brand-gold rounded-sm bg-white"
                />
              </div>
            </div>
          </div>

          {/* SECTION 5: VARIANT OPTIONS & COLOR PICKER */}
          <div className="bg-neutral-50 p-5 rounded-lg border border-brand-light space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-2">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">5. Variant Options & Color Picker</h3>
                <p className="text-[11px] text-neutral-500">Select pre-determined options (Color, Size, Material) or type custom specs.</p>
              </div>
              <span className="text-xs font-bold text-neutral-600 bg-neutral-200 px-2 py-0.5 rounded">{optionRows.length} Options</span>
            </div>

            <div className="space-y-4">
              {optionRows.map((row) => {
                const optName = String(row.optionName || '');
                const isColor = optName.toLowerCase() === 'color';
                const selectedValue = Array.isArray(row.optionValue)
                  ? (row.optionValue[0] || '').trim()
                  : (String(row.optionValue || '').split(',')[0] || '').trim();

                const presets = resolvePresetValues(optName);

                const toggleValue = (valToToggle, hex = null) => {
                  const nextValue = selectedValue === valToToggle ? '' : valToToggle;
                  updateOptionRow(row.id, 'optionValue', nextValue);
                  if (isColor) updateOptionRow(row.id, 'savedColorHex', nextValue ? hex : null);
                };

                return (
                  <div key={row.id} className="bg-white p-4 sm:p-5 rounded-2xl border border-neutral-200 shadow-sm space-y-3 hover:border-neutral-300 transition-all">
                    {/* Header: Icon + Option Name + Red Remove Option */}
                    <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                      <div className="flex items-center gap-2">
                        {isColor ? (
                          <Palette size={16} className="text-amber-600 shrink-0" />
                        ) : (
                          <Ruler size={16} className="text-neutral-500 shrink-0" />
                        )}
                        <OptionTypeSelect
                          value={row.optionName}
                          onChange={(newName) => updateOptionRow(row.id, 'optionName', newName)}
                          usedOptions={optionRows.map(r => r.optionName)}
                        />
                        <span className="text-red-500 font-bold text-xs">*</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeOptionRow(row.id)}
                        className="text-xs font-semibold text-red-600 hover:text-red-700 hover:underline flex items-center gap-1 transition-colors"
                      >
                        <X size={14} /> Remove Option
                      </button>
                    </div>

                    {/* Sub-row: Green Dashed Add Pill Button + Value Chips */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {row.showCustomInput ? (
                        <div className="flex items-center gap-1.5 bg-white border-2 border-emerald-500 rounded-full px-3 py-1 shadow-sm">
                          {isColor && (
                            <input
                              type="color"
                              value={row.colorHex || '#8B0000'}
                              onChange={e => updateOptionRow(row.id, 'colorHex', e.target.value)}
                              className="w-5 h-5 rounded-full cursor-pointer border-0 p-0"
                            />
                          )}
                          <input
                            type="text"
                            autoFocus
                            placeholder={`Type custom ${row.optionName || 'value'}...`}
                            value={row.customInput || ''}
                            onChange={e => updateOptionRow(row.id, 'customInput', e.target.value)}
                            onKeyDown={e => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                if (row.customInput?.trim()) {
                                  toggleValue(row.customInput.trim(), isColor ? (/^#[0-9a-f]{6}$/i.test(row.customInput.trim()) ? row.customInput.trim() : row.colorHex) : null);
                                  updateOptionRow(row.id, 'customInput', '');
                                  updateOptionRow(row.id, 'showCustomInput', false);
                                }
                              }
                            }}
                            className="text-xs font-medium focus:outline-none bg-transparent w-32 text-neutral-800"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (row.customInput?.trim()) {
                                toggleValue(row.customInput.trim(), isColor ? (/^#[0-9a-f]{6}$/i.test(row.customInput.trim()) ? row.customInput.trim() : row.colorHex) : null);
                                updateOptionRow(row.id, 'customInput', '');
                              }
                              updateOptionRow(row.id, 'showCustomInput', false);
                            }}
                            className="text-emerald-700 text-xs font-bold hover:text-emerald-900"
                          >
                            Set
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateOptionRow(row.id, 'showCustomInput', true)}
                          className="border-2 border-dashed border-emerald-500 text-emerald-600 bg-emerald-50/40 hover:bg-emerald-50 text-xs font-bold px-3 py-1.5 rounded-full transition-colors flex items-center gap-1 cursor-pointer"
                        >
                          <Plus size={14} /> Add {row.optionName || 'Option'}
                        </button>
                      )}

                      {/* Preset Option Values Chips (Single Value Selection) */}
                      {presets.map(val => {
                        const isSelected = selectedValue === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => toggleValue(val)}
                            className={`text-xs font-medium px-3.5 py-1.5 rounded-full border transition-all cursor-pointer flex items-center gap-1.5 ${
                              isSelected
                                ? 'border-2 border-emerald-500 bg-emerald-50 text-emerald-950 font-bold shadow-sm'
                                : 'border-neutral-200 bg-white hover:bg-neutral-100 text-neutral-700'
                            }`}
                          >
                            {isColor && (
                              <span
                                className="w-3.5 h-3.5 rounded-full border border-neutral-300 shadow-sm flex-shrink-0 inline-block"
                                style={{ background: (isSelected && row.savedColorHex) || resolveColor(val) }}
                              />
                            )}
                            <span>{val}</span>
                          </button>
                        );
                      })}

                      {/* Custom Added Value Chip (if custom value selected and not in presets) */}
                      {selectedValue && !presets.includes(selectedValue) && (
                        <button
                          type="button"
                          onClick={() => toggleValue(selectedValue)}
                          className="text-xs font-bold px-3 py-1.5 rounded-full border-2 border-emerald-500 bg-emerald-50 text-emerald-950 flex items-center gap-1.5 shadow-sm cursor-pointer"
                        >
                          {isColor && (
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-neutral-300 shadow-sm flex-shrink-0 inline-block"
                              style={{ background: row.savedColorHex || resolveColor(selectedValue) }}
                            />
                          )}
                          <span>{selectedValue}</span>
                          <X size={12} className="text-emerald-700 hover:text-red-600 ml-0.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

              <button
                type="button"
                onClick={addOptionRow}
                className="bg-brand-gold text-white text-xs px-4 py-2 font-semibold uppercase tracking-wider rounded-sm flex items-center gap-1.5 hover:bg-brand-gold/90 transition-colors"
              >
                <Plus size={14} /> Add Option
              </button>
            </div>

            {/* Generated Variant Cards */}
            {productVariants.length > 0 && (
              <div className="pt-4 border-t border-neutral-200 space-y-4">
                {productVariants.map((v, vIdx) => {
                  const galleryCount = (v.existingImages?.length || 0) + (v.newFiles?.length || 0);

                  return (
                    <div key={v.id} className="bg-white p-5 border border-amber-300 rounded-xl shadow-sm space-y-4 hover:border-amber-400 transition-colors">
                      {/* Top Header: Selected Option Value Tags & Delete Action */}
                      <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                        <div className="flex items-center gap-2 flex-wrap">
                          {Object.entries(v.attributes || {}).map(([k, val]) => (
                            <span key={k} className="text-xs font-semibold bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-1 rounded-md">
                              {k}: <strong className="font-bold">{val}</strong>
                            </span>
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => removeVariantRow(v.id)}
                          className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors"
                          title="Remove Variant"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      {/* Row 1: SKU CODE, STOCK QTY, LOW STOCK THRESHOLD */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-600 mb-1">SKU CODE</label>
                          <input
                            type="text"
                            value={v.sku}
                            onChange={e => updateVariantRow(v.id, 'sku', e.target.value)}
                            placeholder="SKU Code"
                            className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-xs font-sans font-medium text-neutral-800 focus:outline-none focus:border-brand-gold bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-600 mb-1">STOCK QTY</label>
                          <input
                            type="number"
                            min="0"
                            value={v.stock !== undefined ? v.stock : ''}
                            onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                            onChange={e => {
                              const val = e.target.value;
                              if (val === '' || Number(val) >= 0) updateVariantRow(v.id, 'stock', val);
                            }}
                            placeholder="0"
                            className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-xs font-sans font-medium text-neutral-800 focus:outline-none focus:border-brand-gold bg-white"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-600 mb-1">LOW STOCK THRESHOLD</label>
                          <input
                            type="number"
                            min="0"
                            value={v.lowStockThreshold || '10'}
                            onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                            onChange={e => {
                              const val = e.target.value;
                              if (val === '' || Number(val) >= 0) updateVariantRow(v.id, 'lowStockThreshold', val);
                            }}
                            placeholder="10"
                            className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-xs font-sans font-medium text-neutral-800 focus:outline-none focus:border-brand-gold bg-white"
                          />
                        </div>
                      </div>

                      {/* Row 2: Pricing (₹ INR Only) */}
                      <div className="bg-neutral-50/80 p-3.5 rounded-xl border border-neutral-200/80 space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-brand-gold" />
                          <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-700">
                            Pricing (INR ₹)
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          {/* 1. SELLING PRICE (₹) */}
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-700 mb-1">
                              SELLING PRICE (₹) *
                            </label>
                            <div className="relative rounded-lg shadow-sm">
                              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5">
                                <span className="text-neutral-500 font-bold text-xs">₹</span>
                              </div>
                              <input
                                type="number"
                                min="0"
                                step="1"
                                value={v.price !== undefined ? v.price : ''}
                                onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                                onChange={e => {
                                  const val = e.target.value;
                                  if (val === '' || Number(val) >= 0) handleVariantPriceChange(v.id, val);
                                }}
                                placeholder="0.00"
                                className="w-full pl-7 pr-3 py-2 text-xs font-sans font-semibold text-neutral-900 bg-white border border-neutral-300 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold rounded-lg outline-none transition-all"
                              />
                            </div>
                          </div>

                          {/* 2. MRP (₹) */}
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-700 mb-1">
                              MRP / COMPARE (₹)
                            </label>
                            <div className="relative rounded-lg shadow-sm">
                              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5">
                                <span className="text-neutral-500 font-bold text-xs">₹</span>
                              </div>
                              <input
                                type="number"
                                min="0"
                                step="1"
                                value={v.mrp !== undefined ? v.mrp : ''}
                                onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                                onChange={e => {
                                  const val = e.target.value;
                                  if (val === '' || Number(val) >= 0) handleVariantMrpChange(v.id, val);
                                }}
                                placeholder="0.00"
                                className="w-full pl-7 pr-3 py-2 text-xs font-sans font-semibold text-neutral-900 bg-white border border-neutral-300 focus:border-brand-gold focus:ring-1 focus:ring-brand-gold rounded-lg outline-none transition-all"
                              />
                            </div>

                          </div>
                        </div>
                      </div>

                      {/* Main Variant Image (PDP / Cart / Checkout Display) */}
                      <div className="space-y-1.5 pt-2 border-t border-neutral-100">
                        <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                          Main Variant Image * (PDP / Cart / Checkout Display) • Recommended 400×400px (1:1) • Max: 3MB
                        </label>
                        {v.mainImagePreview ? (
                          <div className="relative w-24 h-24 border border-neutral-300 rounded-xl overflow-hidden shadow-md bg-neutral-900">
                            <img src={v.mainImagePreview} alt="Main Variant" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => {
                                updateVariantRow(v.id, 'mainImagePreview', '');
                                updateVariantRow(v.id, 'mainImageFile', null);
                              }}
                              className="absolute top-1.5 right-1.5 bg-black/80 hover:bg-red-600 text-white p-1 rounded-full shadow transition-colors"
                            >
                              <X size={12} />
                            </button>
                          </div>
                        ) : (
                          <label
                            onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                            onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); }}
                            onDrop={async (e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              const file = e.dataTransfer?.files?.[0];
                              if (file) {
                                await processVariantMainImage(v.id, file);
                              }
                            }}
                            className="border-2 border-dashed border-neutral-300 hover:border-brand-gold bg-white hover:bg-neutral-50/50 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-all group"
                          >
                            <div className="flex items-center gap-1.5 text-xs text-neutral-500 font-medium group-hover:text-neutral-800">
                              <Camera size={16} className="text-neutral-400 group-hover:text-brand-gold" />
                              <span>Click to <strong>browse</strong> or <strong>drag & drop</strong> main image</span>
                            </div>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              onChange={async e => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  await processVariantMainImage(v.id, file);
                                }
                                e.target.value = '';
                              }}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>

                      {/* Variant Gallery (Max 5 Images) */}
                      <div className="space-y-1.5 pt-2 border-t border-neutral-100">
                        <div className="flex justify-between items-center">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-600">
                            VARIANT GALLERY (MAX 5 IMAGES)
                          </label>
                          <span className="text-[10px] font-mono font-bold text-amber-600">{galleryCount} / 5</span>
                        </div>
                        <div className="flex items-center gap-2 overflow-x-auto py-1 custom-scrollbar">
                          {v.existingImages?.map((imgUrl, iIdx) => (
                            <div key={`exist-${iIdx}`} className="relative w-14 h-14 border border-neutral-300 rounded-lg overflow-hidden flex-shrink-0 bg-neutral-100">
                              <img src={imgUrl} alt={`Variant ${iIdx + 1}`} className="w-full h-full object-cover" />
                              <span className="absolute top-0.5 left-0.5 bg-black/70 text-white text-[8px] font-bold px-1 rounded">#{iIdx + 1}</span>
                              <button
                                type="button"
                                onClick={() => removeVariantRowImage(v.id, false, iIdx)}
                                className="absolute top-0.5 right-0.5 bg-red-600 text-white p-0.5 rounded-full opacity-90 hover:opacity-100 shadow"
                              >
                                <X size={10} />
                              </button>
                            </div>
                          ))}
                          {v.newFiles?.map((file, iIdx) => {
                            const globalPos = (v.existingImages?.length || 0) + iIdx + 1;
                            return (
                              <div key={`new-${iIdx}`} className="relative w-14 h-14 border-2 border-brand-gold/60 rounded-lg overflow-hidden flex-shrink-0 bg-neutral-100">
                                <img src={file.preview} alt={`Upload ${globalPos}`} className="w-full h-full object-cover" />
                                <span className="absolute top-0.5 left-0.5 bg-brand-gold text-white text-[8px] font-bold px-1 rounded">#{globalPos}</span>
                                <button
                                  type="button"
                                  onClick={() => removeVariantRowImage(v.id, true, iIdx)}
                                  className="absolute top-0.5 right-0.5 bg-red-600 text-white p-0.5 rounded-full opacity-90 hover:opacity-100 shadow"
                                >
                                  <X size={10} />
                                </button>
                              </div>
                            );
                          })}
                          {galleryCount < 5 && (
                            <label
                              onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                              onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); }}
                              onDrop={async (e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const files = Array.from(e.dataTransfer?.files || []);
                                if (files.length > 0) {
                                  await processVariantGalleryFiles(v.id, files);
                                }
                              }}
                              className="w-14 h-14 border-2 border-dashed border-neutral-300 hover:border-brand-gold flex flex-col items-center justify-center text-neutral-400 hover:text-brand-gold cursor-pointer rounded-lg bg-neutral-50 transition-colors"
                              title="Click to browse or drop images here"
                            >
                              <Plus size={16} />
                              <span className="text-[9px] font-semibold">Image</span>
                              <input
                                type="file"
                                multiple
                                accept="image/jpeg,image/png,image/webp"
                                onChange={e => handleVariantRowFilesSelect(v.id, e)}
                                className="hidden"
                              />
                            </label>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          {/* END SECTION 5 */}
          </div>
          {/* END LEFT COLUMN (lg:col-span-2) */}

          {/* Right 1 Column: Organisation (TOP) & Visibility (BELOW) - STICKY */}
          <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-4 self-start">
            
            {/* 1. ORGANISATION CARD (ON TOP) */}
            <div className="bg-neutral-50 p-5 rounded-lg border border-brand-light space-y-4 shadow-sm">
              <div className="border-b border-neutral-200 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">Organisation</h3>
                <p className="text-[11px] text-neutral-500 mt-0.5">Category classification and tracking SKU</p>
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Category *</label>
                <select
                  value={form.categoryId}
                  onChange={e => handleCategoryChange(e.target.value)}
                  required
                  className="w-full border border-brand-light bg-white px-3 py-2 text-sm focus:outline-none focus:border-brand-gold rounded-sm"
                >
                  <option value="">Select Category</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Sub-Category */}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  Sub-Category {filteredSubCategories.length > 0 ? '*' : ''}
                </label>
                <select
                  value={form.subCategoryId}
                  onChange={e => handleSubCategoryChange(e.target.value)}
                  required={filteredSubCategories.length > 0}
                  disabled={!form.categoryId}
                  className="w-full border border-brand-light bg-white px-3 py-2 text-sm focus:outline-none focus:border-brand-gold rounded-sm disabled:bg-neutral-100 disabled:text-neutral-400 font-medium text-neutral-800"
                >
                  <option value="">
                    {!form.categoryId ? '— Select Category First —' : 'Select Sub-Category'}
                  </option>
                  {filteredSubCategories.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              {/* Product SKU */}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">
                  SKU (optional) <span className="text-neutral-400 font-normal text-[11px]">(leave blank to auto-generate)</span>
                </label>
                <input
                  type="text"
                  value={form.sku}
                  onChange={e => set('sku', e.target.value)}
                  placeholder="Auto-assigned (e.g. SKU-P104)"
                  className="w-full border border-brand-light px-3 py-2 text-sm focus:outline-none focus:border-brand-gold rounded-sm bg-white font-mono uppercase"
                />
              </div>
            </div>

            {/* 2. VISIBILITY CARD (BELOW ORGANISATION) */}
            <div className="bg-neutral-50 p-5 rounded-lg border border-brand-light space-y-4 shadow-sm">
              <div className="border-b border-neutral-200 pb-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">Visibility</h3>
                <p className="text-[11px] text-neutral-500 mt-0.5">Control where and how this product appears</p>
              </div>

              <div className="space-y-4">
                {/* Visible in store */}
                <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
                  <div>
                    <p className="text-xs font-semibold text-neutral-800">Visible in store</p>
                    <p className="text-[11px] text-neutral-500">Switch off to hide without deleting</p>
                  </div>
                  <Switch checked={form.isActive} onChange={val => set('isActive', typeof val === 'boolean' ? val : Boolean(val?.target?.checked))} />
                </div>

                {/* Best seller */}
                <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
                  <div>
                    <p className="text-xs font-semibold text-neutral-800">Best seller</p>
                    <p className="text-[11px] text-neutral-500">Shown in the home page best sellers</p>
                  </div>
                  <Switch checked={form.isBestSeller} onChange={val => set('isBestSeller', typeof val === 'boolean' ? val : Boolean(val?.target?.checked))} />
                </div>

                {/* New arrival */}
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-neutral-800">New arrival</p>
                    <p className="text-[11px] text-neutral-500">Shows a "New" tag across listings</p>
                  </div>
                  <Switch checked={form.isNewArrival} onChange={val => set('isNewArrival', typeof val === 'boolean' ? val : Boolean(val?.target?.checked))} />
                </div>
              </div>
            </div>

          </div>
          {/* END RIGHT COLUMN */}

        </div>
        {/* END GRID */}

        {/* Footer Action Buttons */}
        <div className="flex items-center justify-between pt-6 border-t border-brand-light">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors"
          >
            <ArrowLeft size={14} /> Back to Products
          </button>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-5 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 border border-neutral-300 rounded-sm transition-colors uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 text-xs font-bold text-white bg-brand-gold hover:bg-brand-gold/90 rounded-sm transition-colors uppercase tracking-wider shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {saving ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  {uploadProgress !== null && uploadProgress > 0 ? `${uploadProgress}%` : (product ? 'Updating...' : 'Saving...')}
                </>
              ) : (
                product ? 'Save Changes' : 'Add Product'
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Live Storefront Preview Modal */}
      <AnimatePresence>
        {previewOpen && (
          <ProductLivePreviewModal
            product={constructedPreviewProduct}
            onClose={() => setPreviewOpen(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// ── Main Products Admin Page ────────────────────────────────────────────────
const ProductsAdminPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { items, loading, total, totalPages, page: serverPage, limit: serverLimit } = useSelector(s => s.products);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [previewProduct, setPreviewProduct] = useState(null);
  const [productStats, setProductStats] = useState({ total: 0, active: 0, hidden: 0, outOfStock: 0 });

  const loadProductStats = useCallback(async () => {
    try {
      const res = await api.get('/products', { params: { page: 1, limit: 1000, admin: 'true' } });
      const all = res.data?.products || [];
      let active = 0;
      let hidden = 0;
      let outOfStock = 0;
      all.forEach(p => {
        if (p.isActive === false) hidden += 1;
        else active += 1;
        const pStock = Array.isArray(p.variants) && p.variants.length > 0
          ? p.variants.reduce((s, v) => s + (parseInt(v.stock || 0, 10)), 0)
          : parseInt(p.stock || 0, 10);
        if (pStock <= 0) outOfStock += 1;
      });
      setProductStats({ total: res.data?.total ?? all.length, active, hidden, outOfStock });
    } catch {
      // ignore stats fetch failure
    }
  }, []);

  useEffect(() => {
    dispatch(fetchAdminProducts({ search: search || undefined, page, limit }));
  }, [search, page, limit, dispatch]);

  useEffect(() => {
    loadProductStats();
  }, [loadProductStats, total]);

  const handleSave = async (form) => {
    setSaving(true);
    setUploadProgress(0);
    try {
      const onUploadProgress = (pe) => {
        if (pe.total) {
          const pct = Math.round((pe.loaded / pe.total) * 100);
          setUploadProgress(pct);
        }
      };

      if (editing) {
        await dispatch(updateProduct({ id: editing.id, data: form, onUploadProgress })).unwrap();
        toast.success('Product updated successfully');
      } else {
        await dispatch(createProduct({ data: form, onUploadProgress })).unwrap();
        toast.success('Product created successfully');
      }
      setModalOpen(false);
      setEditing(null);
      dispatch(fetchAdminProducts({ search: search || undefined, page, limit }));
    } catch (err) {
      const errMsg = typeof err === 'string' ? err : (err?.message || err?.error || 'Failed to save product');
      toast.error(errMsg);
    } finally {
      setSaving(false);
      setUploadProgress(null);
    }
  };

  const executeDelete = async (id) => {
    try {
      await dispatch(deleteProduct(id)).unwrap();
      toast.success('Product deleted successfully');
      dispatch(fetchAdminProducts({ search: search || undefined, page, limit }));
    } catch (err) {
      toast.error('Failed to deleted product');
    }
  };

  const handleDelete = (id) => {
    toast((t) => (
      <div className="flex flex-col items-center text-center gap-2 p-1">
        <p className="text-sm font-semibold text-neutral-800">Confirm Deletion</p>
        <p className="text-xs text-neutral-600 max-w-xs">Are you sure you want to delete this product?</p>
        <div className="flex justify-center items-center gap-3 mt-2 w-full">
          <button
            onClick={() => {
              toast.dismiss(t.id);
              executeDelete(id);
            }}
            className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors rounded shadow-sm"
          >
            Yes, Delete
          </button>
          <button
            onClick={() => toast.dismiss(t.id)}
            className="px-3.5 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold uppercase tracking-wider transition-colors rounded border border-neutral-200"
          >
            Cancel
          </button>
        </div>
      </div>
    ), {
      duration: 6000,
      position: 'top-center'
    });
  };

  const { admin } = useSelector((s) => s.auth);
  const canAddProduct = checkPermission(admin, 'add_product');
  const canEditProduct = checkPermission(admin, 'edit_product');
  const canDeleteProduct = checkPermission(admin, 'delete_product');
  const canShowActions = canEditProduct || canDeleteProduct;

  const tableHeaders = ['Image', 'Name', 'Category', 'Price', 'Stock', 'Status'];
  if (canShowActions) tableHeaders.push('Actions');

  const productSummaryCards = [
    { key: 'total', label: 'Total Products', count: productStats.total || total || 0, icon: Package, tone: 'text-neutral-900' },
    { key: 'active', label: 'Active in Store', count: productStats.active, icon: Eye, tone: 'text-green-600' },
    { key: 'hidden', label: 'Hidden', count: productStats.hidden, icon: EyeOff, tone: 'text-amber-600' },
    { key: 'out', label: 'Out of Stock', count: productStats.outOfStock, icon: XCircle, tone: 'text-red-600' },
  ];

  return (
    <AdminLayout title="Products">
      {canAddProduct && (
        <div className="mb-6 flex justify-end">
          <button onClick={() => navigate('/products/new')} className="btn-primary flex items-center gap-2 whitespace-nowrap" id="add-product-btn">
            <Plus size={16} /> Add Product
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {productSummaryCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.key}
              className="bg-white rounded-xl p-4 shadow-sm border border-brand-light"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-brand-grey uppercase tracking-wider">{card.label}</span>
                <Icon size={16} className={card.tone} />
              </div>
              <p className={`mt-2 text-2xl font-bold ${card.tone}`}>{card.count}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <PaginationTop
          search={search}
          onSearchChange={(s) => { setSearch(s); setPage(1); }}
          searchPlaceholder="Search products..."
          currentPage={page}
          totalItems={total || 0}
          limit={limit}
          onLimitChange={(l) => { setLimit(l); setPage(1); }}
        />
        <div className="overflow-x-auto">
          <table className="w-full text-sm" aria-label="Products table">
            <thead>
              <tr className="bg-brand-light/40 text-left">
                {tableHeaders.map(h => (
                  <th key={h} className="px-4 py-3 text-xs font-semibold text-brand-grey uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i} className="border-b border-brand-light">
                    {[...Array(tableHeaders.length)].map((_, j) => <td key={j} className="px-4 py-3"><div className="skeleton h-4 w-16" /></td>)}
                  </tr>
                ))
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={tableHeaders.length} className="px-4 py-12 text-center text-sm text-brand-grey">
                    No Products found
                  </td>
                </tr>
              ) : items.map(product => (
                <tr key={product.id} className="border-b border-brand-light hover:bg-brand-light/20 transition-colors">
                  <td className="px-4 py-3">
                    <img src={product.defaultProductImage || product.images?.[0] || product.variants?.[0]?.image || 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=80'} alt={product.name} className="w-10 h-12 object-cover rounded" />
                  </td>
                  <td className="px-4 py-3 font-medium text-brand-text max-w-xs truncate" title={product.name}>{product.name}</td>
                  <td className="px-4 py-3 text-brand-grey">{product.category?.name || '—'}</td>
                  <td className="px-4 py-3 font-semibold">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span>{fmt(product.variants?.[0]?.price !== undefined ? product.variants[0].price : product.price)}</span>
                      {(() => {
                        const inrMrp = product.variants?.[0]?.mrp || product.comparePrice;
                        return inrMrp && Number(inrMrp) > 0 ? (
                          <span className="text-xs text-neutral-400 line-through">{fmt(inrMrp)}</span>
                        ) : null;
                      })()}
                    </div>

                  </td>
                  <td className="px-4 py-3">
                    {(() => {
                      const displayStock = product.variants?.[0]?.stock !== undefined
                        ? (parseInt(product.variants[0].stock, 10) || 0)
                        : (parseInt(product.stock, 10) || 0);
                      return (
                        <span className={`font-semibold ${displayStock > 0 ? 'text-green-600' : 'text-red-500'}`}>
                          {displayStock > 0 ? `${displayStock} in stock` : 'Out of stock'}
                        </span>
                      );
                    })()}
                  </td>


                  <td className="px-4 py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${product.isActive ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                      {product.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  {canShowActions && (
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        {canEditProduct && (
                          <button onClick={() => navigate(`/products/${product.id}`)} className="p-1.5 text-brand-grey hover:text-brand-gold transition-colors" title="Edit">
                            <Edit2 size={14} />
                          </button>
                        )}
                        {canDeleteProduct && (
                          <button onClick={() => handleDelete(product.id)} className="p-1.5 text-brand-grey hover:text-red-400 transition-colors" title="Delete">
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBottom
          currentPage={page}
          totalPages={totalPages || 1}
          totalItems={total || 0}
          onPageChange={(p) => setPage(p)}
        />
      </div>

      <AnimatePresence>
        {previewProduct && <ProductLivePreviewModal product={previewProduct} onClose={() => setPreviewProduct(null)} />}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default ProductsAdminPage;