import { useEffect, useState, useRef, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, X, Upload, ChevronLeft, ChevronRight, ChevronDown, Camera, Copy, Palette, Ruler, AlertTriangle, RefreshCw, Boxes, Layers, XCircle } from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import { PaginationTop, PaginationBottom } from '../components/Pagination';
import currencyJs from 'currency.js';
import toast from 'react-hot-toast';
import api from '../services/api';
import { checkPermission } from '../utils/rbac';
import { getImageUrl } from '../utils/imageUrl';
import { validateImageFile, validateImageDimensionsAndSize } from '../utils/fileValidation';
import { safeBackdropProps } from '../utils/modalBackdrop';
import ColorOptionEditor from '../components/ColorOptionEditor';
import { isColorAttributeKey, isDoubleColorKey, resolveColorSwatch, formatColorDisplayLabel } from '../utils/colorUtils';

const fmt = (v) => currencyJs(v, { symbol: '₹', precision: 0 }).format();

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
  return lower; // allows hex codes like #FF0000 or valid CSS colors directly
};

// Preset suggestion chips per option name (mirrors ProductsAdminPage)
const VARIANT_PRESET_VALUES = {
  Size: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'FREE SIZE'],
  Color: ['Black', 'White', 'Red', 'Blue', 'Green', 'Gray', 'Navy', 'Pink', 'Gold', 'Brown'],
};

/**
 * VariantAttributeChips
 * Replica of Product CRUD Section 5 chip UI with Color Swatches & Color Picker support:
 * - Dashed green "+ Add {label}" button to open inline custom input
 * - Color Picker (input type="color") when label is Color
 * - Preset chips with visual color swatches
 * - Custom typed value chip with color swatch dot
 */
const VariantAttributeChips = ({ label, value, onChange, colorHex, suggestions = [] }) => {
  const [showInput, setShowInput] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const isColor = isColorAttributeKey(label);
  const isDoubleColor = isDoubleColorKey(label);

  // Resolve presets — case-insensitive + handle plural labels & partial matches
  const presets = useMemo(() => {
    const rawLabel = String(label || '').trim();
    if (!rawLabel) return [];

    let globalPresets = [];
    if (VARIANT_PRESET_VALUES[rawLabel]) {
      globalPresets = VARIANT_PRESET_VALUES[rawLabel];
    } else {
      const normalize = (s) => s.toLowerCase().replace(/s$/, '');
      const labelNorm = normalize(rawLabel);
      const matchedKey = Object.keys(VARIANT_PRESET_VALUES).find(
        k => normalize(k) === labelNorm || rawLabel.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(rawLabel.toLowerCase())
      );
      if (matchedKey) {
        globalPresets = VARIANT_PRESET_VALUES[matchedKey];
      }
    }

    const slicedGlobal = globalPresets.slice(0, 8);
    return [...new Set([...slicedGlobal, ...suggestions.filter(s => !slicedGlobal.includes(s))])];
  }, [label, suggestions]);

  const toggleValue = (v) => {
    // clicking the same value deselects it; clicking another selects it
    onChange(value === v ? '' : v);
    setShowInput(false);
    setCustomInput('');
  };

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-neutral-200 shadow-sm space-y-3 hover:border-neutral-300 transition-all">
      {/* Header row */}
      <div className="flex items-center gap-2 border-b border-neutral-100 pb-2.5">
        {isColor
          ? <Palette size={16} className="text-amber-600 shrink-0" />
          : <Ruler size={16} className="text-neutral-500 shrink-0" />}
        <span className="text-xs font-bold text-neutral-800 capitalize">{label}</span>
        <span className="text-red-500 font-bold text-xs">*</span>
      </div>

      {/* Color Editor or Chips row */}
      {isColor ? (
        <ColorOptionEditor
          mode={isDoubleColor ? 'double' : 'single'}
          value={value}
          colorHex={colorHex}
          onChange={onChange}
        />
      ) : (
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {/* + Add custom (dashed green) */}
        {showInput ? (
          <div className="flex items-center gap-1.5 bg-white border-2 border-emerald-500 rounded-full px-3 py-1 shadow-sm">
            {isColor && (
              <input
                type="color"
                value={colorPickerHex}
                onChange={e => setColorPickerHex(e.target.value)}
                className="w-5 h-5 rounded-full cursor-pointer border border-neutral-300 p-0 overflow-hidden flex-shrink-0"
                title="Pick hex color"
              />
            )}
            <input
              type="text"
              autoFocus
              placeholder={isColor ? 'Type color name or #hex...' : `Type custom ${label}...`}
              value={customInput}
              onChange={e => setCustomInput(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  if (customInput.trim()) {
                    onChange(customInput.trim(), isColor ? (/^#[0-9a-f]{6}$/i.test(customInput.trim()) ? customInput.trim() : colorPickerHex) : null);
                    setCustomInput('');
                    setShowInput(false);
                  }
                }
                if (e.key === 'Escape') { setShowInput(false); setCustomInput(''); }
              }}
              className="text-xs font-medium focus:outline-none bg-transparent w-36 text-neutral-800"
            />
            <button
              type="button"
              onClick={() => {
                if (customInput.trim()) { onChange(customInput.trim(), isColor ? (/^#[0-9a-f]{6}$/i.test(customInput.trim()) ? customInput.trim() : colorPickerHex) : null); setCustomInput(''); }
                setShowInput(false);
              }}
              className="text-emerald-700 text-xs font-bold hover:text-emerald-900"
            >
              Set
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setCustomInput(value || '');
              setColorPickerHex(colorHex || (/^#[0-9a-f]{6}$/i.test(value) ? value : '#e53e3e'));
              setShowInput(true);
            }}
            className="border-2 border-dashed border-emerald-500 text-emerald-600 bg-emerald-50/40 hover:bg-emerald-50 text-xs font-bold px-3 py-1.5 rounded-full transition-colors flex items-center gap-1 cursor-pointer"
          >
            <Plus size={14} /> Add {label}
          </button>
        )}

        {/* Preset chips */}
        {presets.map(chip => {
          const isSelected = value === chip;
          return (
            <button
              key={chip}
              type="button"
              onClick={() => toggleValue(chip)}
              className={`text-xs font-medium px-3.5 py-1.5 rounded-full border transition-all cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? 'border-2 border-emerald-500 bg-emerald-50 text-emerald-950 font-bold shadow-sm'
                  : 'border-neutral-200 bg-white hover:bg-neutral-100 text-neutral-700'
              }`}
            >
              {isColor && (
                <span
                  className="w-3.5 h-3.5 rounded-full border border-neutral-300 shadow-sm flex-shrink-0 inline-block"
                  style={{ background: (isSelected && colorHex) || resolveColor(chip) }}
                />
              )}
              <span>{chip}</span>
            </button>
          );
        })}

        {/* Custom typed chip — shows if value not in presets */}
        {value && !presets.includes(value) && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-xs font-bold px-3 py-1.5 rounded-full border-2 border-emerald-500 bg-emerald-50 text-emerald-950 flex items-center gap-1.5 shadow-sm"
          >
            {isColor && (
              <span
                className="w-3.5 h-3.5 rounded-full border border-neutral-300 shadow-sm flex-shrink-0 inline-block"
                style={{ background: colorHex || resolveColor(value) }}
              />
            )}
            <span>{value}</span>
            <X size={12} className="text-emerald-700 hover:text-red-600 ml-0.5" />
          </button>
        )}
      </div>
      )}

      {!value && (
        <p className="text-[11px] text-red-400 italic">Select or type a value above</p>
      )}
    </div>
  );
};


const VariantModal = ({ variant, variants = [], onClose, onSave, products, saving = false, uploadProgress = null }) => {
  const isEdit = !!variant?.id;
  const [selectedProductId, setSelectedProductId] = useState(variant?.productId || '');
  const [sku, setSku] = useState(variant?.sku || '');
  const [price, setPrice] = useState(variant?.price || '');
  const [mrp, setMrp] = useState(variant?.mrp || '');
  const [stock, setStock] = useState(variant?.stock !== undefined ? String(variant?.stock) : '0');
  const [attributes, setAttributes] = useState(variant?.attributes || {});
  const [colorHex, setColorHex] = useState(variant?.colorHex || '');
  
  const [lowStockThreshold, setLowStockThreshold] = useState(variant?.lowStockThreshold !== undefined ? String(variant.lowStockThreshold) : '10');

  const [mainImageFile, setMainImageFile] = useState(null);
  const [mainImagePreview, setMainImagePreview] = useState(variant?.image || '');
  const [isDraggingMain, setIsDraggingMain] = useState(false);



  const handlePriceChange = (newPrice) => {
    setPrice(newPrice);

  };

  const handleMrpChange = (newMrp) => {
    setMrp(newMrp);

  };

  // Multi-Image Upload States (Up to 5 Images per Variant)
  const [existingImages, setExistingImages] = useState(() => {
    const mainImg = variant?.image || null;
    const rawImgs = Array.isArray(variant?.images) ? variant.images : (variant?.image ? [variant.image] : []);
    return rawImgs.filter(img => img && img !== mainImg).slice(0, 5);
  });
  const [newImageFiles, setNewImageFiles] = useState([]);

  // Selected Product details
  const selectedProduct = products.find(p => Number(p.id) === Number(selectedProductId));

  // Determine allowed option keys (attributes) based ONLY on Section 4 options defined on selectedProduct
  const optionKeys = useMemo(() => {
    if (!selectedProduct) return [];
    if (selectedProduct.attributes) {
      if (Array.isArray(selectedProduct.attributes)) {
        return selectedProduct.attributes.map(a => a.optionName || a.name || a.key).filter(Boolean);
      }
      if (typeof selectedProduct.attributes === 'object') {
        return Object.keys(selectedProduct.attributes).filter(k => k.trim() !== '');
      }
    }
    if (selectedProduct.variants?.[0]?.attributes) {
      return Object.keys(selectedProduct.variants[0].attributes).filter(k => k.trim() !== '');
    }
    return [];
  }, [selectedProduct]);

  // Get existing / defined option values for each option key (from Section 4 or existing variants)
  const getExistingValues = (key) => {
    if (!selectedProduct) return [];
    const valuesSet = new Set();
    
    if (selectedProduct.attributes) {
      if (Array.isArray(selectedProduct.attributes)) {
        const item = selectedProduct.attributes.find(a => (a.optionName || a.name || a.key)?.toLowerCase() === key.toLowerCase());
        if (item) {
          const raw = item.optionValue || item.values || item.value || '';
          if (Array.isArray(raw)) raw.forEach(v => valuesSet.add(v));
          else if (typeof raw === 'string') raw.split(',').forEach(v => v.trim() && valuesSet.add(v.trim()));
        }
      } else if (typeof selectedProduct.attributes === 'object') {
        const raw = selectedProduct.attributes[key];
        if (Array.isArray(raw)) raw.forEach(v => valuesSet.add(v));
        else if (typeof raw === 'string') raw.split(',').forEach(v => v.trim() && valuesSet.add(v.trim()));
      }
    }

    if (selectedProduct.variants) {
      selectedProduct.variants.forEach(v => {
        if (v.attributes && v.attributes[key]) {
          valuesSet.add(v.attributes[key]);
        }
      });
    }
    return Array.from(valuesSet);
  };

  // Sync attributes with selected product's option keys & auto-generate suggested sequential SKU
  useEffect(() => {
    if (!isEdit && selectedProductId) {
      const nextAttrs = {};
      optionKeys.forEach(k => {
        nextAttrs[k] = '';
      });
      setAttributes(nextAttrs);
      setColorHex('');
      const prodVariants = (variants || selectedProduct?.variants || []).filter(v => Number(v.productId) === Number(selectedProductId));
      const nextNum = prodVariants.length + 1;
      setSku(`SKU-P${selectedProductId}-V${nextNum}`);
    }
  }, [selectedProductId, isEdit, optionKeys, variants]);

  const handleAttributeChange = (key, val) => {
    setAttributes(prev => ({
      ...prev,
      [key]: val
    }));
  };

  const processMainImageFile = async (file) => {
    if (!file) return false;
    const val = await validateImageDimensionsAndSize(file, { maxSizeMB: 5, minWidth: 200, minHeight: 200, requireSquare: false });
    if (!val.isValid) {
      toast.error(val.error);
      return false;
    }
    setMainImageFile(file);
    setMainImagePreview(URL.createObjectURL(file));
    return true;
  };

  const handleMainImageChange = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      await processMainImageFile(file);
    }
    e.target.value = '';
  };

  const handleMainImageDrop = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingMain(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      await processMainImageFile(file);
    }
  };

  const processMultipleFiles = async (rawFiles) => {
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

    const galleryCount = existingImages.length + newImageFiles.length;
    const remainingSlots = 5 - galleryCount;
    if (remainingSlots <= 0) {
      toast.error('Maximum 5 variant gallery images allowed');
      return;
    }
    const selected = validFiles.slice(0, remainingSlots).map(file => {
      file.preview = URL.createObjectURL(file);
      return file;
    });
    setNewImageFiles(prev => [...prev, ...selected]);
  };

  const handleMultipleFilesSelect = async (e) => {
    const rawFiles = Array.from(e.target.files || []);
    if (rawFiles.length > 0) {
      await processMultipleFiles(rawFiles);
    }
    e.target.value = '';
  };

  const removeExistingImage = (idx) => {
    setExistingImages(prev => prev.filter((_, i) => i !== idx));
  };

  const removeNewFile = (idx) => {
    setNewImageFiles(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedProductId) {
      toast.error('Please select a product');
      return;
    }

    // Verify all required option types have values
    for (const key of optionKeys) {
      if (!attributes[key] || attributes[key].trim() === '') {
        toast.error(`Please provide a value for option "${key}"`);
        return;
      }
    }

    // Check attribute combo conflict for creation and edit
    if (selectedProduct?.variants) {
      const isConflict = selectedProduct.variants.some(v => {
        if (isEdit && Number(v.id) === Number(variant.id)) return false;
        const vAttrs = v.attributes || {};
        return optionKeys.every(k => String(vAttrs[k] || '').trim().toLowerCase() === String(attributes[k] || '').trim().toLowerCase());
      });

      if (isConflict) {
        const comboStr = Object.entries(attributes).map(([k, v]) => `${k}: ${v}`).join(', ');
        toast.error(`Same variant already present! (${comboStr})`);
        return;
      }
    }

    let finalSku = sku ? sku.trim() : '';
    if (!finalSku && selectedProductId) {
      const prodVariants = (variants || selectedProduct?.variants || []).filter(v => Number(v.productId) === Number(selectedProductId));
      finalSku = `SKU-P${selectedProductId}-V${prodVariants.length + 1}`;
    }

    const pVal = parseFloat(price);
    if (price === '' || price === null || price === undefined || isNaN(pVal) || pVal <= 0) {
      toast.error('Selling Price is required and must be greater than 0');
      return;
    }
    if (mrp !== '' && mrp !== null && mrp !== undefined) {
      const mVal = parseFloat(mrp);
      if (isNaN(mVal) || mVal <= 0) {
        toast.error('MRP must be a valid number greater than 0');
        return;
      }
      if (mVal <= pVal) {
        toast.error(`MRP (₹${mVal}) must be greater than Selling Price (₹${pVal})`);
        return;
      }
    }
    const sVal = parseInt(stock, 10);
    if (stock === '' || stock === null || stock === undefined || isNaN(sVal) || sVal < 0) {
      toast.error('Stock must be 0 or greater');
      return;
    }

    if (!mainImageFile && !mainImagePreview) {
      toast.error('Main Variant Image is required');
      return;
    }

    const fd = new FormData();
    fd.append('productId', selectedProductId);
    fd.append('sku', finalSku);
    fd.append('price', price);
    fd.append('mrp', mrp);
    fd.append('stock', stock);
    fd.append('lowStockThreshold', lowStockThreshold);
    fd.append('attributes', JSON.stringify(attributes));
    fd.append('colorHex', colorHex);
    fd.append('existingImages', JSON.stringify(existingImages));
    
    if (mainImageFile) {
      fd.append('variantImages', mainImageFile);
    }

    newImageFiles.forEach(file => {
      fd.append('variantImages', file);
    });

    onSave(fd);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto" {...safeBackdropProps(onClose)}>
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: 10 }}
        className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl border border-neutral-200/80 my-auto"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200/80 sticky top-0 bg-white/95 backdrop-blur-sm z-10">
          <div>
            <h2 className="font-playfair text-xl font-bold text-neutral-900">{isEdit ? 'Edit Variant' : 'Add Variant'}</h2>
            <p className="text-xs text-neutral-500 font-mono mt-0.5">
              {variant?.product?.name ? `${variant.product.name} ` : ''}
              {variant?.sku ? `• ${variant.sku}` : ''}
            </p>
          </div>
          <button onClick={() => !saving && onClose()} disabled={saving} className="p-2 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-lg transition-colors disabled:opacity-40" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-6">
          <div className="space-y-4">
            {/* Product selection (read-only in Edit mode) */}
            <div>
              <label className="block text-xs font-semibold text-brand-grey mb-1.5" htmlFor="var-product">Product *</label>
              {isEdit ? (
                <div className="w-full border border-brand-light bg-neutral-50 px-3 py-2 text-sm text-brand-grey font-medium rounded-md">
                  {variant.product?.name}
                </div>
              ) : (
                <select
                  id="var-product"
                  value={selectedProductId}
                  onChange={e => setSelectedProductId(e.target.value)}
                  required
                  className="w-full border border-brand-light bg-white px-3 py-2 text-sm focus:outline-none focus:border-brand-gold transition-colors rounded-md"
                >
                  <option value="">Select Product</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              )}
            </div>

            {/* Dynamic Attributes / Option Types inputs */}
            {selectedProductId && (
              <div className="border border-brand-light p-4 bg-neutral-50/50 rounded-lg space-y-4">
                {/* Section header with Copy icon */}
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-brand-gold uppercase tracking-wider">Configure Product Option Attributes</h3>
                    <p className="text-[11px] text-neutral-500 mt-0.5">Select pre-determined options or type custom specs.</p>
                  </div>
                  {/* Copy icon — always visible if product has at least 1 existing variant */}
                  {selectedProduct?.variants?.length > 0 && (() => {
                    // find the first existing variant (exclude current edit variant)
                    const sourceVariant = isEdit
                      ? (selectedProduct.variants.find(v => Number(v.id) !== Number(variant?.id)) || selectedProduct.variants[0])
                      : selectedProduct.variants[0];
                    if (!sourceVariant?.attributes) return null;
                    return (
                      <button
                        type="button"
                        title="Copy values from first existing variant"
                        onClick={() => {
                          const copied = {};
                          optionKeys.forEach(k => { copied[k] = sourceVariant.attributes[k] || ''; });
                          setAttributes(copied);
                          setColorHex(sourceVariant.colorHex || '');
                          toast.success('Variant values copied!');
                        }}
                        className="flex items-center gap-1.5 text-xs font-semibold text-neutral-600 hover:text-brand-gold border border-neutral-200 hover:border-brand-gold px-2.5 py-1.5 rounded-lg transition-colors bg-white shadow-sm"
                      >
                        <Copy size={13} /> Copy Existing
                      </button>
                    );
                  })()}
                </div>

                {optionKeys.length === 0 ? (
                  <p className="text-xs text-brand-grey italic">
                    This product does not have custom option types defined in Section 4.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {optionKeys.map(key => {
                      const isColorKey = isColorAttributeKey(key);
                      return (
                        <VariantAttributeChips
                          key={key}
                          label={key}
                          value={attributes[key] || ''}
                          colorHex={isColorKey ? colorHex : null}
                          onChange={(val, hex) => {
                            handleAttributeChange(key, val);
                            if (isColorKey) setColorHex(hex || '');
                          }}
                          suggestions={[]}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 1. Identification & Location */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* SKU Code Input */}
              <div>
                <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5" htmlFor="var-sku">
                  SKU Code *
                </label>
                <input
                  id="var-sku"
                  type="text"
                  required
                  value={sku}
                  onChange={e => setSku(e.target.value)}
                  placeholder="e.g. SKU-P104-V1"
                  className="w-full border border-neutral-300 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15 px-3.5 py-2.5 text-sm rounded-lg font-mono uppercase bg-white text-neutral-900 transition-all outline-none"
                />
              </div>


            </div>

            {/* 2. Pricing Section (INR Only) */}
            <div className="rounded-xl border border-neutral-200/90 bg-neutral-50/60 p-4 space-y-4">
              <div className="flex items-center gap-2 pb-2.5 border-b border-neutral-200/70">
                <span className="w-2 h-2 rounded-full bg-brand-gold animate-pulse" />
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-800">
                  Pricing (INR ₹)
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Selling Price (₹) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-neutral-700" htmlFor="var-price">
                      Selling Price (₹) *
                    </label>
                    <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">INR • Base</span>
                  </div>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <span className="text-neutral-500 font-bold text-sm">₹</span>
                    </div>
                    <input
                      id="var-price"
                      type="number"
                      min="0"
                      step="1"
                      required
                      value={price}
                      onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                      onChange={e => {
                        const val = e.target.value;
                        if (val === '' || Number(val) >= 0) setPrice(val);
                      }}
                      placeholder="0.00"
                      className="w-full pl-8 pr-3 py-2.5 text-sm font-semibold text-neutral-900 bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15 transition-all"
                    />
                  </div>
                  <p className="text-[10px] text-neutral-400">Customer price in INR</p>
                </div>

                {/* MRP (₹) */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-neutral-700" htmlFor="var-mrp">
                      MRP / Compare Price (₹)
                    </label>
                    <span className="text-[10px] font-semibold text-neutral-400 uppercase tracking-wider">INR • Strikethrough</span>
                  </div>
                  <div className="relative rounded-lg shadow-sm">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                      <span className="text-neutral-500 font-bold text-sm">₹</span>
                    </div>
                    <input
                      id="var-mrp"
                      type="number"
                      min="0"
                      step="1"
                      value={mrp}
                      onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                      onChange={e => {
                        const val = e.target.value;
                        if (val === '' || Number(val) >= 0) setMrp(val);
                      }}
                      placeholder="0.00"
                      className="w-full pl-8 pr-3 py-2.5 text-sm font-semibold text-neutral-900 bg-white border border-neutral-300 rounded-lg focus:outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15 transition-all"
                    />
                  </div>
                  <p className="text-[10px] text-neutral-400">Original price before discount</p>
                </div>
              </div>
            </div>

            {/* 3. Inventory Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider" htmlFor="var-stock">
                    Stock Quantity *
                  </label>
                  {Number(stock) > 0 ? (
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">In Stock</span>
                  ) : (
                    <span className="text-[10px] font-semibold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">Out of Stock</span>
                  )}
                </div>
                <input
                  id="var-stock"
                  type="number"
                  min="0"
                  required
                  value={stock}
                  onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                  onChange={e => {
                    const val = e.target.value;
                    if (val === '' || Number(val) >= 0) setStock(val);
                  }}
                  placeholder="0"
                  className="w-full border border-neutral-300 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15 px-3.5 py-2.5 text-sm font-semibold rounded-lg bg-white text-neutral-900 transition-all outline-none"
                />
                <p className="text-[10px] text-neutral-400 mt-1">Available inventory units</p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider" htmlFor="var-threshold">
                    Low Stock Threshold
                  </label>
                  <span className="text-[10px] text-neutral-400 font-mono">Default: 10</span>
                </div>
                <input
                  id="var-threshold"
                  type="number"
                  min="0"
                  value={lowStockThreshold}
                  onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                  onChange={e => {
                    const val = e.target.value;
                    if (val === '' || Number(val) >= 0) setLowStockThreshold(val);
                  }}
                  placeholder="10"
                  className="w-full border border-neutral-300 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15 px-3.5 py-2.5 text-sm font-semibold rounded-lg bg-white text-neutral-900 transition-all outline-none"
                />
                <p className="text-[10px] text-neutral-400 mt-1">Alerts when inventory falls below this</p>
              </div>
            </div>

            {/* Main Variant Image Input (Dashed Dropzone & Rounded Preview Card) */}
            <div className="pt-2 border-t border-neutral-200 space-y-1.5">
              <label className="block text-xs font-semibold text-neutral-700">
                Main Variant Image * • Recommended 400×400px (1:1) • Max: 3MB
              </label>

              {mainImagePreview ? (
                <div className="relative w-28 h-28 border border-neutral-300 rounded-2xl overflow-hidden shadow-md group bg-neutral-900">
                  <img src={getImageUrl(mainImagePreview)} alt="Main Variant" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => {
                      setMainImageFile(null);
                      setMainImagePreview('');
                    }}
                    className="absolute top-2 right-2 bg-black/80 hover:bg-red-600 text-white p-1 rounded-full shadow-lg transition-colors"
                    title="Remove Main Image"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <label
                  onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingMain(true); }}
                  onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingMain(true); }}
                  onDragLeave={(e) => { e.preventDefault(); e.stopPropagation(); setIsDraggingMain(false); }}
                  onDrop={handleMainImageDrop}
                  className={`border-2 border-dashed ${isDraggingMain ? 'border-brand-gold bg-amber-50/60 ring-2 ring-brand-gold/30' : 'border-neutral-300 hover:border-brand-gold bg-white hover:bg-neutral-50/50'} rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer transition-all group`}
                >
                  <div className="flex items-center gap-1.5 text-xs text-neutral-500 font-medium group-hover:text-neutral-800">
                    <Camera size={16} className={`text-neutral-400 group-hover:text-brand-gold transition-transform ${isDraggingMain ? 'text-brand-gold scale-125' : ''}`} />
                    <span>Click to <strong>browse</strong> or <strong>drag & drop</strong></span>
                  </div>
                  <span className="text-[10px] text-neutral-400 mt-1">Supports JPG, PNG, WebP up to 5MB</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleMainImageChange} className="hidden" />
                </label>
              )}
            </div>

            {/* Variant Gallery (Up to 5 Images) */}
            <div className="pt-2 border-t border-neutral-200 space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-xs font-bold text-neutral-800">Variant Gallery (Max 5 Images)</label>
                <span className="text-xs font-mono font-semibold text-brand-gold bg-brand-gold/10 px-2 py-0.5 rounded">
                  {existingImages.length + newImageFiles.length} / 5
                </span>
              </div>

              <div className="grid grid-cols-5 gap-3">
                {existingImages.map((imgUrl, idx) => (
                  <div key={`existing-${idx}`} className="relative aspect-square border border-neutral-300 rounded-md overflow-hidden bg-neutral-100 shadow-sm">
                    <img src={getImageUrl(imgUrl)} alt={`Variant ${idx + 1}`} className="w-full h-full object-cover" />
                    <span className="absolute top-1 left-1 bg-black/70 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                      #{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeExistingImage(idx)}
                      className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/75 hover:bg-red-600 text-white rounded-full border border-white/25 backdrop-blur-xs flex items-center justify-center transition-colors shadow-md cursor-pointer"
                      title="Remove image"
                      aria-label="Remove image"
                    >
                      <X size={13} strokeWidth={2.5} />
                    </button>
                  </div>
                ))}

                {newImageFiles.map((file, idx) => {
                  const globalPos = existingImages.length + idx + 1;
                  return (
                    <div key={`new-${idx}`} className="relative aspect-square border-2 border-brand-gold/60 rounded-md overflow-hidden bg-neutral-100 shadow-sm">
                      <img src={file.preview} alt={`Upload ${globalPos}`} className="w-full h-full object-cover" />
                      <span className="absolute top-1 left-1 bg-brand-gold text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                        #{globalPos}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeNewFile(idx)}
                        className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/75 hover:bg-red-600 text-white rounded-full border border-white/25 backdrop-blur-xs flex items-center justify-center transition-colors shadow-md cursor-pointer"
                        title="Remove image"
                        aria-label="Remove image"
                      >
                        <X size={13} strokeWidth={2.5} />
                      </button>
                    </div>
                  );
                })}

                {existingImages.length + newImageFiles.length < 5 && (
                  <label
                    onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); }}
                    onDragEnter={(e) => { e.preventDefault(); e.stopPropagation(); }}
                    onDrop={async (e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const files = Array.from(e.dataTransfer?.files || []);
                      if (files.length > 0) {
                        await processMultipleFiles(files);
                      }
                    }}
                    className="aspect-square border-2 border-dashed border-neutral-300 hover:border-brand-gold flex flex-col items-center justify-center text-neutral-400 hover:text-brand-gold cursor-pointer rounded-md bg-neutral-50 transition-colors"
                    title="Click to browse or drop images here"
                  >
                    <Plus size={20} />
                    <span className="text-[10px] font-semibold mt-1">Add Photo</span>
                    <input
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handleMultipleFilesSelect}
                    />
                  </label>
                )}
              </div>
            </div>
          </div>

          <div className="flex gap-3 pt-6 border-t border-brand-light">
            <button type="button" onClick={onClose} disabled={saving} className="w-full border border-brand-light py-3 font-semibold text-xs tracking-wider uppercase text-neutral-800 hover:bg-neutral-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">Cancel</button>
            <button type="submit" disabled={saving} className="w-full bg-neutral-950 text-white hover:bg-neutral-800 py-3 font-semibold text-xs tracking-wider uppercase transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2">
              {saving ? (
                <>
                  <RefreshCw size={14} className="animate-spin" />
                  {uploadProgress !== null && uploadProgress > 0 ? `${uploadProgress}%` : (isEdit ? 'Updating...' : 'Saving...')}
                </>
              ) : (
                isEdit ? 'Update Variant' : 'Save Variant'
              )}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

const VariantsAdminPage = () => {
  const [variants, setVariants] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [productFilter, setProductFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [expandedProducts, setExpandedProducts] = useState({});

  const toggleProductExpand = (pid) => {
    setExpandedProducts(prev => ({ ...prev, [pid]: !prev[pid] }));
  };

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [vRes, pRes, wRes] = await Promise.all([
        api.get('/variants'),
        api.get('/products?limit=1000'),
      ]);
      setVariants(vRes.data.variants || []);
      setProducts(pRes.data.products || []);
    } catch (err) {
      toast.error('Failed to load variants database');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleSave = async (formData) => {
    setSaving(true);
    setUploadProgress(0);
    try {
      const config = {
        onUploadProgress: (pe) => {
          if (pe.total) {
            setUploadProgress(Math.round((pe.loaded / pe.total) * 100));
          }
        },
      };
      if (editing?.id) {
        await api.put(`/variants/update/${editing.id}`, formData, config);
        toast.success('Variant updated successfully');
      } else {
        await api.post('/variants/add', formData, config);
        toast.success('Variant created successfully');
      }
      setModalOpen(false);
      setEditing(null);
      fetchInitialData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save variant');
    } finally {
      setSaving(false);
      setUploadProgress(null);
    }
  };

  const executeDelete = async (id) => {
    try {
      const res = await api.delete(`/variants/${id}`);
      const data = res.data;

      if (data.cascadeDeletedProduct) {
        toast.success(`Last variant deleted — product has been removed from the catalog.`);
      } else {
        toast.success('Variant deleted. Product default updated to next available variant.');
      }

      fetchInitialData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete variant');
    }
  };

  const handleDelete = (id) => {
    const targetVar = variants.find(v => Number(v.id) === Number(id));

    // Count how many variants this product has (using local state for UI context)
    const prodVariants = targetVar
      ? variants.filter(v => Number(v.productId) === Number(targetVar.productId))
      : [];

    const isLastVariant = prodVariants.length <= 1;
    const productName = targetVar?.product?.name || 'this product';
    const variantSku = targetVar?.sku || 'this variant';

    // ── CASE: Last remaining variant → cascade warning ───────────────────────
    if (isLastVariant) {
      toast((t) => (
        <div className="flex flex-col items-center text-center gap-2 p-1 bg-white">
          <p className="text-sm font-semibold text-neutral-800">Delete Last Variant?</p>
          <p className="text-xs text-neutral-600 max-w-xs leading-relaxed">
            This is the last variant of <strong className="text-neutral-900 font-semibold">{productName}</strong>.
            <br />
            Deleting it will permanently remove the entire product.
          </p>
          <div className="flex justify-center items-center gap-3 mt-2 w-full">
            <button
              onClick={() => { toast.dismiss(t.id); executeDelete(id); }}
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
      ), { duration: 6000, position: 'top-center' });
      return;
    }

    // ── CASE: Multiple variants exist → standard confirmation ─────────────────
    toast((t) => (
      <div className="flex flex-col items-center text-center gap-2 p-1">
        <p className="text-sm font-semibold text-neutral-800">Confirm Deletion</p>
        <p className="text-xs text-neutral-600 max-w-xs">
          Delete variant <strong>{variantSku}</strong>? The product's default variant will automatically update to the next available option.
        </p>
        <div className="flex justify-center items-center gap-3 mt-2 w-full">
          <button
            onClick={() => { toast.dismiss(t.id); executeDelete(id); }}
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
    ), { duration: 6000, position: 'top-center' });
  };

  const [stockFilter, setStockFilter] = useState('all'); // 'all' | 'low' | 'out'

  const variantSummary = useMemo(() => {
    const prodIds = new Set();
    let lowCount = 0;
    let outCount = 0;
    variants.forEach(v => {
      if (v.productId) prodIds.add(Number(v.productId));
      const qty = parseInt(v.stock ?? 0, 10);
      const threshold = parseInt(v.lowStockThreshold ?? 10, 10);
      if (qty <= 0) outCount += 1;
      else if (qty <= threshold) lowCount += 1;
    });
    return {
      totalProducts: prodIds.size,
      totalVariants: variants.length,
      lowStock: lowCount,
      outOfStock: outCount,
    };
  }, [variants]);

  // Filter variants based on search (product name or SKU) and product selection
  const filteredVariants = useMemo(() => {
    const q = search.trim().toLowerCase();
    return variants.filter(v => {
      const matchesSearch = !q ||
        v.sku?.toLowerCase().includes(q) || 
        v.product?.name?.toLowerCase().includes(q);
      const matchesProduct = productFilter === '' || Number(v.productId) === Number(productFilter);
      const qty = parseInt(v.stock ?? 0, 10);
      const threshold = parseInt(v.lowStockThreshold ?? 10, 10);
      const matchesStock =
        stockFilter === 'all' ||
        (stockFilter === 'out' && qty <= 0) ||
        (stockFilter === 'low' && qty > 0 && qty <= threshold);
      return matchesSearch && matchesProduct && matchesStock;
    });
  }, [variants, search, productFilter, stockFilter]);

  // Group filtered variants by productId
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
          variants: [],
        });
      }
      const grp = groupsMap.get(pid);
      grp.variants.push(v);
      grp.totalStock += parseInt(v.stock || 0, 10);
    });
    return Array.from(groupsMap.values());
  }, [filteredVariants, productMap]);

  const totalPages = Math.max(1, Math.ceil(groupedProducts.length / limit));

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [totalPages, page]);

  const paginatedGroups = useMemo(() => {
    const startIndex = (page - 1) * limit;
    return groupedProducts.slice(startIndex, startIndex + limit);
  }, [groupedProducts, page, limit]);

  useEffect(() => {
    const hasFilter = Boolean(search.trim()) || productFilter !== '' || stockFilter !== 'all';
    if (hasFilter) {
      const next = {};
      groupedProducts.forEach(g => {
        next[g.productId] = true;
      });
      setExpandedProducts(next);
    } else {
      setExpandedProducts({});
    }
  }, [search, productFilter, stockFilter, loading]);

  const { admin } = useSelector((s) => s.auth);
  const canAddVariant = checkPermission(admin, 'add_variant');
  const canEditVariant = checkPermission(admin, 'edit_variant');
  const canDeleteVariant = checkPermission(admin, 'delete_variant');
  const canShowActions = canEditVariant || canDeleteVariant;

  const variantHeaders = ['#', 'Image', 'SKU', 'Attributes', 'MRP', 'Selling Price', 'Stock'];
  if (canShowActions) variantHeaders.push('Actions');

  const summaryCards = [
    { key: 'all-products', filter: 'all', label: 'Products with Variants', count: variantSummary.totalProducts, icon: Layers, tone: 'text-neutral-900', ring: 'border-brand-gold' },
    { key: 'all', filter: 'all', label: 'Total Variants', count: variantSummary.totalVariants, icon: Boxes, tone: 'text-neutral-900', ring: 'border-brand-gold' },
    { key: 'low', filter: 'low', label: 'Low Stock', count: variantSummary.lowStock, icon: AlertTriangle, tone: 'text-amber-600', ring: 'border-amber-500' },
    { key: 'out', filter: 'out', label: 'Out of Stock', count: variantSummary.outOfStock, icon: XCircle, tone: 'text-red-600', ring: 'border-red-500' },
  ];

  return (
    <AdminLayout title="Variants">
      {canAddVariant && (
        <div className="mb-6 flex justify-end">
          <button onClick={() => { setEditing(null); setModalOpen(true); }} className="btn-primary flex items-center gap-2 whitespace-nowrap">
            <Plus size={16} /> Add Variant
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          const active = card.key === 'all-products' ? false : stockFilter === card.filter;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => { setStockFilter(card.filter); setPage(1); }}
              className={`text-left bg-white rounded-xl p-4 shadow-sm border transition-all cursor-pointer ${
                active ? `${card.ring} ring-1 ring-inset` : 'border-brand-light hover:border-neutral-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-brand-grey uppercase tracking-wider">{card.label}</span>
                <Icon size={16} className={card.tone} />
              </div>
              <p className={`mt-2 text-2xl font-bold ${card.tone}`}>{card.count}</p>
            </button>
          );
        })}
      </div>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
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
            className="border border-neutral-300 bg-neutral-50/50 rounded-lg px-3 py-1.5 text-xs font-medium text-neutral-800 focus:outline-none focus:border-brand-gold cursor-pointer"
          >
            <option value="">All Products</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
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
              No variants found matching criteria
            </div>
          ) : (
            paginatedGroups.map((group) => {
              const isExpanded = Boolean(expandedProducts[group.productId]);
              const totalProdVariants = variants.filter(v => Number(v.productId) === Number(group.productId)).length;
              const isLastVariant = totalProdVariants <= 1;

              return (
                <div
                  key={group.productId}
                  className={`transition-all duration-200 ${
                    isExpanded
                      ? 'my-2 rounded-xl border border-[#BEA266]/50 bg-white shadow-[0_6px_20px_rgba(190,162,102,0.12)] overflow-hidden'
                      : 'bg-white'
                  }`}
                >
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
                      isExpanded
                  ? 'bg-[#FBF7EE] border-l-[3px] border-l-[#BEA266]'
                  : 'hover:bg-neutral-50/80 border-l-[3px] border-l-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-brand-grey shrink-0 transition-transform">
                        <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full transition-colors ${isExpanded ? 'bg-[#BEA266]/20 text-[#7A5F28] ring-1 ring-[#BEA266]/40' : 'text-brand-grey'}`}>
                {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </span>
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
                          {group.categoryLabel || `Total Stock: ${group.totalStock}`}
                          {group.categoryLabel ? ` · Stock: ${group.totalStock}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      {canAddVariant && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditing({ productId: group.productId });
                            setModalOpen(true);
                          }}
                          className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-brand-light bg-white text-[11px] font-semibold text-neutral-700 hover:border-brand-gold hover:text-brand-gold transition-colors"
                          title="Add variant to this product"
                        >
                          <Plus size={12} /> Add
                        </button>
                      )}
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-600">
                        {group.variants.length} {group.variants.length === 1 ? 'variant' : 'variants'}
                        {isExpanded ? <ChevronDown size={14} className="text-brand-grey" /> : <ChevronRight size={14} className="text-brand-grey" />}
                      </span>
                    </div>
                  </div>

                  {/* Expanded Nested Variants Table */}
                  {isExpanded && (
                    <div className="border-t border-brand-light bg-neutral-50/40 overflow-x-auto">
                      <table className="w-full text-sm" aria-label={`Variants for ${group.productName}`}>
                        <thead>
                          <tr className="bg-brand-light/40 text-left border-b border-brand-light">
                            {variantHeaders.map(h => {
                              const isPrice = h === 'Selling Price' || h === 'MRP';
                              return (
                                <th
                                  key={h}
                                  className={`px-4 py-2.5 text-[11px] font-semibold text-brand-grey uppercase tracking-wider whitespace-nowrap ${
                                    isPrice ? 'min-w-[120px]' : ''
                                  }`}
                                >
                                  {h}
                                </th>
                              );
                            })}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-light/70 bg-white">
                          {group.variants.map((variant, vIdx) => {
                            let rawAttrs = variant.attributes;
                            for (let k = 0; k < 4; k++) {
                              if (typeof rawAttrs === 'string') {
                                try { rawAttrs = JSON.parse(rawAttrs); } catch { break; }
                              }
                            }
                            if (Array.isArray(rawAttrs) && rawAttrs.length > 0) rawAttrs = rawAttrs[0];

                            const attributesStr = (rawAttrs && typeof rawAttrs === 'object')
                              ? Object.entries(rawAttrs)
                                  .filter(([k, v]) => v !== undefined && v !== null && v !== '' && !['id', 'sku', 'price', 'stock'].includes(k))
                                  .map(([k, v]) => (k.toLowerCase() === 'variant' ? String(v) : `${k}: ${v}`))
                                  .join(' · ')
                              : (typeof rawAttrs === 'string' && rawAttrs !== '{}' ? rawAttrs : '');

                            const mrpNum = Number(variant.mrp || 0);
                            const priceNum = Number(variant.price || 0);
                            const discountPct = mrpNum > priceNum && mrpNum > 0
                              ? Math.round(((mrpNum - priceNum) / mrpNum) * 100)
                              : null;

                            return (
                              <tr key={variant.id} className="hover:bg-brand-light/20 transition-colors">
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
                                    {(() => {
                                      const colorEntry = Object.entries(variant.attributes || {}).find(([k]) => isColorAttributeKey(k));
                                      if (!variant.colorHex && !colorEntry) return null;
                                      const swatch = resolveColorSwatch(colorEntry?.[1] || '', variant.colorHex, colorEntry?.[0] || '');
                                      return (
                                        <span
                                          className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                                          style={{ background: swatch.background }}
                                        />
                                      );
                                    })()}
                                    <span>{attributesStr ? formatColorDisplayLabel(attributesStr) : <span className="italic text-neutral-400">Default Variant</span>}</span>
                                  </div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <span className="font-medium text-neutral-500">
                                    {variant.mrp ? fmt(variant.mrp) : '—'}
                                  </span>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-semibold text-neutral-900">{fmt(variant.price)}</span>
                                    {discountPct !== null && (
                                      <span className="text-[10px] font-semibold text-green-600 bg-green-50 px-1.5 py-0.5 rounded">
                                        -{discountPct}%
                                      </span>
                                    )}
                                  </div>
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <span className={`text-xs font-semibold ${variant.stock <= 5 ? 'text-red-500' : 'text-green-600'}`}>
                                    {variant.stock}
                                  </span>
                                </td>
                                {canShowActions && (
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <div className="flex items-center gap-1.5">
                                      {canEditVariant && (
                                        <button
                                          onClick={() => { setEditing(variant); setModalOpen(true); }}
                                          className="p-1.5 rounded border border-brand-light text-brand-grey hover:text-brand-gold hover:border-brand-gold transition-colors focus-visible:outline-brand-gold"
                                          aria-label="Edit variant"
                                          title="Edit Variant"
                                        >
                                          <Edit2 size={14} />
                                        </button>
                                      )}
                                      {canDeleteVariant && (
                                        <button
                                          onClick={() => handleDelete(variant.id)}
                                          title={isLastVariant ? 'Delete Variant (will also delete product)' : 'Delete Variant'}
                                          className={`p-1.5 rounded border border-brand-light transition-colors focus-visible:outline-brand-gold ${
                                            isLastVariant
                                              ? 'text-red-400 hover:text-red-600 hover:border-red-300 cursor-pointer'
                                              : 'text-brand-grey hover:text-red-500 hover:border-red-300 cursor-pointer'
                                          }`}
                                          aria-label="Delete variant"
                                        >
                                          <Trash2 size={14} />
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                )}
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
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

      <AnimatePresence>
        {modalOpen && (
          <VariantModal 
            variant={editing} 
            variants={variants}
            products={products} 
            onClose={() => { if (!saving) { setModalOpen(false); setEditing(null); } }} 
            onSave={handleSave} 
            saving={saving}
            uploadProgress={uploadProgress}
          />
        )}
      </AnimatePresence>
    </AdminLayout>
  );
};

export default VariantsAdminPage;
