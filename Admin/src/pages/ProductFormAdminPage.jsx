import { getImageUrl } from '../utils/imageUrl';
import { useEffect, useState, useRef, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, X, Upload, ChevronDown, ChevronLeft, ChevronRight, Check, Eye, RefreshCw, Box, Tag, Camera,
  Palette, Ruler, ArrowLeft, Trash2, AlertTriangle, ShieldCheck
} from 'lucide-react';
import AdminLayout from '../components/AdminLayout';
import Switch from '../components/Switch';
import { createProduct, updateProduct, fetchAdminProducts } from '../redux/slices/productsSlice';
import toast from 'react-hot-toast';
import api from '../services/api';
import { validateImageFile, validateImageDimensionsAndSize } from '../utils/fileValidation';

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

const PRESET_OPTION_NAMES = ['Size', 'Color', 'Age', 'Pieces'];

const PRESET_VALUES_BY_OPTION = {
  Size: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', 'FREE SIZE'],
  Color: ['Black', 'White', 'Red', 'Blue', 'Green', 'Gray', 'Navy', 'Pink', 'Gold', 'Brown'],
  Age: ['0-1 Yrs', '1-2 Yrs', '2-3 Yrs', '3-4 Yrs', '4-5 Yrs', '5-6 Yrs', '7-8 Yrs', '9-10 Yrs'],
  Pieces: ['1 Pc', '2 Pcs', '3 Pcs', '4 Pcs', '5 Pcs', '6 Pcs', '10 Pcs', '12 Pcs'],
};

const resolvePresetValues = (optName = '') => {
  if (!optName || !String(optName).trim()) return [];
  const raw = String(optName).trim();
  if (PRESET_VALUES_BY_OPTION[raw]) return PRESET_VALUES_BY_OPTION[raw].slice(0, 8);
  const lower = raw.toLowerCase();
  for (const [key, val] of Object.entries(PRESET_VALUES_BY_OPTION)) {
    if (key.toLowerCase() === lower) return val.slice(0, 8);
  }
  const norm = lower.replace(/s$/, '');
  for (const [key, val] of Object.entries(PRESET_VALUES_BY_OPTION)) {
    if (key.toLowerCase().replace(/s$/, '') === norm) return val.slice(0, 8);
  }
  for (const [key, val] of Object.entries(PRESET_VALUES_BY_OPTION)) {
    if (lower.includes(key.toLowerCase()) || key.toLowerCase().includes(lower)) return val.slice(0, 8);
  }
  return [];
};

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
      <div
        onClick={() => setIsOpen(prev => !prev)}
        className="w-full border border-neutral-300 px-3 py-2 text-xs rounded-lg bg-white flex items-center justify-between cursor-pointer hover:border-brand-gold focus:border-brand-gold transition-colors font-medium text-neutral-800 shadow-xs"
      >
        <span className={value ? 'text-neutral-900 font-semibold' : 'text-neutral-400'}>
          {value || 'Select type...'}
        </span>
        <ChevronDown size={14} className={`text-neutral-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      {isOpen && (
        <div data-no-enter-submit="true" className="absolute left-0 top-full mt-1.5 w-full min-w-[220px] bg-white border border-neutral-200 shadow-2xl rounded-xl z-50 p-2.5 space-y-2 animate-in fade-in slide-in-from-top-1 duration-150">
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
  name: '',
  sku: '',
  slug: '',
  shortDescription: '',
  description: '',
  price: '',
  comparePrice: '',
  stock: '0',
  categoryId: '',
  subCategoryId: '',
  gstRate: '0%',
  isNewArrival: false,
  isBestSeller: false,
  isActive: true,
  defaultProductImage: null,
  shippingWeight: '',
  shippingLength: '',
  shippingWidth: '',
  shippingBreadth: '',
};

const parseBool = (val, defaultVal = false) => {
  if (val === undefined || val === null) return defaultVal;
  return val === true || val === 1 || val === '1' || val === 'true';
};

const ProductFormAdminPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isNew = !id || id === 'new';

  const [initialLoading, setInitialLoading] = useState(!isNew);
  const [product, setProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);

  // Form State
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [categories, setCategories] = useState([]);
  const [subCategories, setSubCategories] = useState([]);

  // Option Rows
  const [optionRows, setOptionRows] = useState([
    { id: Date.now(), optionName: 'Size', optionValue: '', colorHex: '#8B0000' }
  ]);

  // Variant Matrix
  const [productVariants, setProductVariants] = useState([]);
  const [globalThreshold, setGlobalThreshold] = useState(10);

  useEffect(() => {
    const fetchThreshold = () => {
      api.get('/settings/inventory')
        .then(res => {
          if (res?.data?.success && res?.data?.data?.globalLowStockThreshold !== undefined) {
            setGlobalThreshold(Number(res.data.data.globalLowStockThreshold));
          }
        })
        .catch(() => {});
    };
    fetchThreshold();
    window.addEventListener('adminInventoryThresholdChanged', fetchThreshold);
    return () => window.removeEventListener('adminInventoryThresholdChanged', fetchThreshold);
  }, []);

  // Images State
  const [defaultProductImageFile, setDefaultProductImageFile] = useState(null);
  const [defaultProductImagePreview, setDefaultProductImagePreview] = useState(null);
  const [isDraggingDefault, setIsDraggingDefault] = useState(false);

  const richEditorRef = useRef(null);
  const isInitialMountRef = useRef(true);

  // Fetch initial product if editing
  useEffect(() => {
    let isMounted = true;
    if (!isNew && id) {
      setInitialLoading(true);
      api.get(`/products/${id}`)
        .then(res => {
          if (isMounted && res.data?.success && res.data.product) {
            const p = res.data.product;
            setProduct(p);
            setForm({
              name: p.name || '',
              sku: p.sku || '',
              slug: p.slug || '',
              shortDescription: p.shortDescription || '',
              description: p.description || '',
              price: p.price || '',
              comparePrice: p.comparePrice || '',
              stock: p.stock !== undefined ? p.stock : '0',
              categoryId: p.categoryId || '',
              subCategoryId: p.subCategoryId || '',
              gstRate: p.gstRate || '0%',
              isNewArrival: parseBool(p.isNewArrival),
              isBestSeller: parseBool(p.isBestSeller),
              isActive: parseBool(p.isActive, true),
              defaultProductImage: p.defaultProductImage || p.images?.[0] || null,
              shippingWeight: p.shippingWeight ?? p.weight ?? '',
              shippingLength: p.shippingLength ?? p.length ?? '',
              shippingWidth: p.shippingWidth ?? p.width ?? '',
              shippingBreadth: p.shippingBreadth ?? p.breadth ?? '',
            });

            if (p.defaultProductImage || p.images?.[0]) {
              setDefaultProductImagePreview(p.defaultProductImage || p.images[0]);
            }

            // On Edit Product, load only the default (first) variant; additional variants are managed in the Variants page
            if (Array.isArray(p.variants) && p.variants.length > 0) {
              const defaultOnly = p.variants.slice(0, 1);
              const attrValueMap = new Map();
              let firstColorHex = null;

              defaultOnly.forEach(v => {
                const rawAttrs = typeof v.attributes === 'string'
                  ? (JSON.parse(v.attributes) || {})
                  : (v.attributes || {});
                if (!firstColorHex && v.colorHex) firstColorHex = v.colorHex;
                Object.entries(rawAttrs).forEach(([k, val]) => {
                  const keyStr = String(k || '').trim();
                  if (!keyStr) return;
                  if (!attrValueMap.has(keyStr)) attrValueMap.set(keyStr, new Set());
                  const vals = Array.isArray(val) ? val : String(val ?? '').split(',');
                  vals.forEach(item => {
                    const trimmed = String(item || '').trim();
                    if (trimmed) attrValueMap.get(keyStr).add(trimmed);
                  });
                });
              });

              if (attrValueMap.size > 0) {
                setOptionRows(Array.from(attrValueMap.entries()).map(([keyStr, valSet], i) => {
                  const valStr = Array.from(valSet).join(', ');
                  const isSingleColor = keyStr.toLowerCase() === 'color' && valSet.size === 1;
                  return {
                    id: Date.now() + i,
                    optionName: keyStr,
                    optionValue: valStr,
                    colorHex: isSingleColor ? (firstColorHex || '#8B0000') : (valStr.startsWith('#') ? valStr : '#8B0000'),
                    savedColorHex: isSingleColor ? (firstColorHex || null) : null,
                  };
                }));
              }

              // Map only the default (first) variant
              setProductVariants(defaultOnly.map((v, i) => {
                const attrs = typeof v.attributes === 'string' ? JSON.parse(v.attributes) : (v.attributes || {});
                const galleryArr = Array.isArray(v.images) ? v.images : [];
                const mergedExisting = [
                  ...(v.image ? [v.image] : []),
                  ...galleryArr.filter(img => img && img !== v.image),
                ];
                return {
                  id: v.id || `v-${i}`,
                  sku: v.sku || '',
                  price: v.price !== undefined ? v.price : '',
                  mrp: v.mrp !== undefined ? v.mrp : '',
                  stock: v.stock !== undefined ? v.stock : '0',
                  colorHex: v.colorHex || '#8B0000',
                  lowStockThreshold: v.lowStockThreshold || globalThreshold,
                  attributes: attrs,
                  existingImage: v.image || null,
                  imageFile: null,
                  imagePreview: v.image || null,
                  existingImages: mergedExisting,
                  newFiles: [],
                };
              }));
            }
          }
        })
        .catch(err => {
          toast.error('Failed to load product details');
          navigate('/products');
        })
        .finally(() => {
          if (isMounted) setInitialLoading(false);
        });
    } else {
      setInitialLoading(false);
    }
    return () => { isMounted = false; };
  }, [id, isNew, navigate]);

  // Load Categories & SubCategories
  useEffect(() => {
    api.get('/categories?limit=100').then(res => {
      setCategories(res.data?.categories || res.data || []);
    }).catch(() => {});
    api.get('/subcategories?all=true').then(res => {
      setSubCategories(res.data?.subCategories || res.data || []);
    }).catch(() => {});
  }, []);

  // Update rich text editor content on mount or product load
  useEffect(() => {
    if (richEditorRef.current && form.description) {
      if (richEditorRef.current.innerHTML !== form.description) {
        richEditorRef.current.innerHTML = form.description;
      }
    }
  }, [form.description]);

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleNameChange = (name) => {
    setForm(f => ({
      ...f,
      name,
      slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    }));
  };

  const handleCategoryChange = (catId) => {
    setForm(f => ({ ...f, categoryId: catId, subCategoryId: '' }));
  };

  const handleSubCategoryChange = (subCatId) => {
    setForm(f => ({ ...f, subCategoryId: subCatId }));
  };

  const filteredSubCategories = subCategories.filter(s =>
    String(s.categoryId) === String(form.categoryId)
  );

  // Sync Rich Text
  const applyRichTextCommand = (command, value = null) => {
    document.execCommand(command, false, value);
    if (richEditorRef.current) {
      set('description', richEditorRef.current.innerHTML);
    }
  };

  const handleEditorKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      setTimeout(() => {
        if (richEditorRef.current) set('description', richEditorRef.current.innerHTML);
      }, 0);
    }
  };

  // Option Rows operations
  const updateOptionRow = (rowId, field, value) => {
    setOptionRows(prev => prev.map(r => (r.id === rowId ? { ...r, [field]: value } : r)));
  };

  const addOptionRow = () => {
    setOptionRows(prev => [
      ...prev,
      { id: Date.now(), optionName: '', optionValue: '', colorHex: '#8B0000', savedColorHex: null }
    ]);
  };

  const removeOptionRow = (rowId) => {
    setOptionRows(prev => prev.filter(r => r.id !== rowId));
  };

  // Real-time auto-sync variant combinations
  useEffect(() => {
    if (isInitialMountRef.current) {
      isInitialMountRef.current = false;
      if (product && Array.isArray(product.variants) && product.variants.length > 0) return;
    }

    const validRows = optionRows.filter(r => r.optionName && String(r.optionName).trim());
    if (validRows.length === 0) {
      setProductVariants(prev => prev.length > 0 ? [] : prev);
      return;
    }

    const optionPacks = validRows.map(r => {
      const vals = Array.isArray(r.optionValue)
        ? r.optionValue.map(v => String(v).trim()).filter(Boolean)
        : String(r.optionValue || '')
            .split(',')
            .map(v => v.trim())
            .filter(Boolean);
      const isColorRow = String(r.optionName).trim().toLowerCase() === 'color';
      return {
        name: String(r.optionName).trim(),
        values: vals.length > 0 ? vals : ['Default'],
        colorHex: isColorRow && vals.length === 1 ? (r.savedColorHex || null) : null,
        hasExplicitSingleHex: Boolean(isColorRow && vals.length === 1 && r.savedColorHex),
      };
    });

    const cartesian = (arrays) => {
      return arrays.reduce((acc, curr) => {
        return acc.flatMap(c => curr.values.map(val => [...c, { name: curr.name, value: val, colorHex: curr.colorHex, hasExplicitSingleHex: curr.hasExplicitSingleHex }]));
      }, [[]]);
    };

    const combinations = cartesian(optionPacks);

    setProductVariants(prevVariants => {
      return combinations.map((combo, idx) => {
        const attributes = {};
        let resolvedComboColorHex = null;
        let hasExplicitHex = false;
        combo.forEach(c => {
          attributes[c.name] = c.value;
          if (c.name.toLowerCase() === 'color') {
            hasExplicitHex = Boolean(c.hasExplicitSingleHex);
            resolvedComboColorHex = c.colorHex || resolveColor(c.value);
          }
        });

        const comboKey = Object.entries(attributes).sort().map(([k, v]) => `${k}:${v}`).join('|');
        const existing = prevVariants.find(p => {
          const pKey = Object.entries(p.attributes || {}).sort().map(([k, v]) => `${k}:${v}`).join('|');
          return pKey === comboKey;
        });

        if (existing) {
          return {
            ...existing,
            colorHex: hasExplicitHex ? resolvedComboColorHex : (existing.colorHex || resolvedComboColorHex || '#8B0000'),
          };
        }

        const autoSku = form.sku
          ? `${form.sku.trim().toUpperCase()}-V${idx + 1}`
          : (product?.id ? `SKU-P${product.id}-V${idx + 1}` : `SKU-V${idx + 1}`);

        return {
          id: `new-${Date.now()}-${idx}`,
          sku: autoSku,
          price: form.price || '',
          mrp: form.comparePrice || '',
          stock: form.stock || '0',
          colorHex: resolvedComboColorHex || '#8B0000',
          lowStockThreshold: 5,
          attributes,
          existingImage: null,
          imageFile: null,
          imagePreview: null,
          existingImages: [],
          newFiles: [],
        };
      });
    });
  }, [optionRows, form.sku, form.price, form.comparePrice, form.stock, product]);

  const updateVariant = (variantId, field, val) => {
    setProductVariants(prev => prev.map(v => (v.id === variantId ? { ...v, [field]: val } : v)));
  };

  // Image Upload Handlers
  const handleDefaultImageDrop = (e) => {
    e.preventDefault();
    setIsDraggingDefault(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    const v = validateImageFile(file, { maxSizeMB: 3 });
    if (!v.isValid) {
      toast.error(v.error || 'Invalid image file');
      return;
    }
    setDefaultProductImageFile(file);
    setDefaultProductImagePreview(URL.createObjectURL(file));
  };

  const handleDefaultImageSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const v = validateImageFile(file, { maxSizeMB: 3 });
    if (!v.isValid) {
      toast.error(v.error || 'Invalid image file');
      e.target.value = '';
      return;
    }
    setDefaultProductImageFile(file);
    setDefaultProductImagePreview(URL.createObjectURL(file));
  };

  const processVariantGalleryFiles = async (variantId, files) => {
    const target = productVariants.find(v => v.id === variantId);
    if (!target) return;
    const currentTotal = (target.existingImages?.length || 0) + (target.newFiles?.length || 0);
    const remainingSlots = 5 - currentTotal;
    if (remainingSlots <= 0) {
      toast.error('Maximum 5 images allowed per variant');
      return;
    }
    const filesToProcess = Array.from(files).slice(0, remainingSlots);
    const validatedNewFiles = [];
    for (const file of filesToProcess) {
      const v = await validateImageDimensionsAndSize(file);
      if (v.isValid) {
        validatedNewFiles.push({ file, preview: URL.createObjectURL(file) });
      } else {
        toast.error(`${file.name}: ${v.error || 'Invalid image'}`);
      }
    }
    if (validatedNewFiles.length > 0) {
      setProductVariants(prev => prev.map(v => {
        if (v.id !== variantId) return v;
        const updatedNewFiles = [...(v.newFiles || []), ...validatedNewFiles];
        const nextImagePreview = v.imagePreview || v.existingImage || updatedNewFiles[0]?.preview || null;
        return {
          ...v,
          newFiles: updatedNewFiles,
          imagePreview: nextImagePreview,
        };
      }));
    }
  };

  const handleVariantRowFilesSelect = async (variantId, e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      await processVariantGalleryFiles(variantId, files);
    }
    e.target.value = '';
  };

  const [draggedVariantImg, setDraggedVariantImg] = useState(null);

  const moveVariantRowImage = (variantId, isNewFile, fromIndex, toIndex) => {
    if (fromIndex === toIndex || toIndex < 0) return;
    setProductVariants(prev => prev.map(v => {
      if (v.id !== variantId) return v;
      if (isNewFile) {
        const next = [...(v.newFiles || [])];
        if (toIndex >= next.length) return v;
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return { ...v, newFiles: next };
      } else {
        const next = [...(v.existingImages || [])];
        if (toIndex >= next.length) return v;
        const [moved] = next.splice(fromIndex, 1);
        next.splice(toIndex, 0, moved);
        return { ...v, existingImages: next };
      }
    }));
  };

  const removeVariantRowImage = (variantId, isNewFile, index) => {
    setProductVariants(prev => prev.map(v => {
      if (v.id !== variantId) return v;
      if (isNewFile) {
        const next = [...(v.newFiles || [])];
        next.splice(index, 1);
        return { ...v, newFiles: next };
      } else {
        const next = [...(v.existingImages || [])];
        next.splice(index, 1);
        return { ...v, existingImages: next };
      }
    }));
  };

  // Submit Handler
  const handleSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!form.name.trim()) return toast.error('Product Name is required');
    if (!form.categoryId) return toast.error('Category is required');
    if (filteredSubCategories.length > 0 && !form.subCategoryId) {
      return toast.error('Sub-Category is required');
    }

    if (!form.shortDescription || !form.shortDescription.trim()) {
      return toast.error('Short Description is required');
    }

    const sanitizedLongDesc = (form.description || '').replace(/<img[^>]*>/gi, '');
    const plainLongDesc = sanitizedLongDesc
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .trim();
    if (!plainLongDesc) {
      return toast.error('Long Description is required');
    }

    if (!defaultProductImageFile && !defaultProductImagePreview) {
      return toast.error('Default Listing Image is required');
    }

    // Strict Shipping Package Dimensions validation
    const sWeight = parseFloat(form.shippingWeight);
    const sLength = parseFloat(form.shippingLength);
    const sWidth = parseFloat(form.shippingWidth);
    const sBreadth = parseFloat(form.shippingBreadth);

    if (isNaN(sWeight) || sWeight <= 0) {
      return toast.error('Shipping Weight is required and must be greater than 0 kg');
    }
    if (isNaN(sLength) || sLength <= 0) {
      return toast.error('Shipping Length is required and must be greater than 0 cm');
    }
    if (isNaN(sWidth) || sWidth <= 0) {
      return toast.error('Shipping Width is required and must be greater than 0 cm');
    }
    if (isNaN(sBreadth) || sBreadth <= 0) {
      return toast.error('Shipping Breadth/Height is required and must be greater than 0 cm');
    }

    if (productVariants.length === 0) {
      return toast.error('Please configure at least one variant for this product');
    }

    for (let i = 0; i < productVariants.length; i++) {
      const v = productVariants[i];
      const varLabel = Object.values(v.attributes || {}).filter(Boolean).join(' / ') || `Variant ${i + 1}`;
      const vPrice = parseFloat(v.price);
      if (v.price === '' || v.price === null || v.price === undefined || isNaN(vPrice) || vPrice <= 0) {
        return toast.error(`Selling Price must be greater than 0 for variant (${varLabel})`);
      }
      if (v.mrp !== '' && v.mrp !== null && v.mrp !== undefined) {
        const vMrp = parseFloat(v.mrp);
        if (isNaN(vMrp) || vMrp < 0) {
          return toast.error(`MRP must be a valid number for variant (${varLabel})`);
        }
        if (vMrp <= vPrice) {
          return toast.error(`MRP (₹${vMrp}) must be greater than Selling Price (₹${vPrice}) for variant (${varLabel})`);
        }
      }
      const vStock = parseInt(v.stock, 10);
      if (v.stock === '' || v.stock === null || v.stock === undefined || isNaN(vStock) || vStock < 0) {
        return toast.error(`Stock Units must be 0 or greater for variant (${varLabel})`);
      }
      const validExistingImgs = (v.existingImages || []).filter(img => typeof img === 'string' && img.trim() !== '');
      const validNewFiles = (v.newFiles || []).filter(f => f && (f.file || f.preview));
      if (validExistingImgs.length + validNewFiles.length === 0) {
        return toast.error(`Main image (#1 Main) is required for variant (${varLabel})`);
      }
    }

    const isLocalPreviewUrl = (url) => {
      if (!url || typeof url !== 'string') return true;
      const lower = url.trim().toLowerCase();
      return lower.startsWith('blob:') || lower.startsWith('data:');
    };

    const generatedSlug = form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const firstVar = productVariants[0];
    const topPrice = (firstVar && firstVar.price !== undefined && firstVar.price !== '')
      ? firstVar.price
      : (form.price || '0');
    const topComparePrice = (firstVar && firstVar.mrp !== undefined && firstVar.mrp !== '')
      ? firstVar.mrp
      : (form.comparePrice || '');
    const totalVariantStock = productVariants.reduce((sum, v) => sum + (parseInt(v.stock, 10) || 0), 0);

    const validOptions = optionRows
      .filter(r => r.optionName && String(r.optionName).trim())
      .map(r => {
        const vals = Array.isArray(r.optionValue)
          ? r.optionValue
          : String(r.optionValue || '').split(',').map(s => s.trim()).filter(Boolean);
        return {
          name: String(r.optionName).trim(),
          values: vals.length > 0 ? vals : ['Default'],
        };
      });

    const fd = new FormData();
    fd.append('name', form.name.trim());
    fd.append('slug', form.slug && form.slug.trim() !== '' ? form.slug.trim() : generatedSlug);
    if (form.sku && form.sku.trim() !== '') {
      fd.append('sku', form.sku.trim());
    }
    fd.append('price', String(topPrice));
    if (topComparePrice !== '' && topComparePrice !== null && topComparePrice !== undefined) {
      fd.append('comparePrice', String(topComparePrice));
    }
    fd.append('stock', String(totalVariantStock));
    fd.append('shortDescription', form.shortDescription.trim());
    fd.append('description', sanitizedLongDesc);
    fd.append('categoryId', form.categoryId || '');
    fd.append('subCategoryId', form.subCategoryId || '');
    fd.append('gstRate', form.gstRate || '0%');

    fd.append('shippingWeight', String(sWeight));
    fd.append('weight', String(sWeight));
    fd.append('shippingLength', String(sLength));
    fd.append('length', String(sLength));
    fd.append('shippingWidth', String(sWidth));
    fd.append('width', String(sWidth));
    fd.append('shippingBreadth', String(sBreadth));
    fd.append('breadth', String(sBreadth));

    fd.append('isFeatured', 'false');
    fd.append('isNewArrival', String(form.isNewArrival));
    fd.append('isBestSeller', String(form.isBestSeller));
    fd.append('isActive', String(form.isActive));
    fd.append('variantOptions', JSON.stringify(validOptions));

    if (defaultProductImageFile) {
      fd.append('defaultProductImage', defaultProductImageFile);
    } else if (defaultProductImagePreview && !isLocalPreviewUrl(defaultProductImagePreview)) {
      fd.append('defaultProductImage', defaultProductImagePreview);
    }

    const serializedVariants = productVariants.map((v, vIdx) => {
      const rawId = Number(v.id);
      const isValidDbId = Boolean(v.id && !isNaN(rawId) && rawId > 0 && rawId < 1000000000000);
      const validExisting = (v.existingImages || []).filter(img => img && !isLocalPreviewUrl(img));
      const mainImg = validExisting[0] || null;
      const galleryImgs = validExisting.slice(1);

      return {
        id: isValidDbId ? rawId : null,
        sku: v.sku && v.sku.trim() !== '' ? v.sku.trim() : '',
        price: v.price,
        mrp: v.mrp,
        stock: v.stock,
        lowStockThreshold: v.lowStockThreshold || '5',
        gstRate: form.gstRate || '0%',
        attributes: v.attributes || {},
        colorHex: v.colorHex || null,
        image: mainImg,
        existingImages: galleryImgs,
      };
    });

    fd.append('variants', JSON.stringify(serializedVariants));
    fd.append('isSingleVariantEdit', !isNew ? 'true' : (productVariants.length <= 1 ? 'true' : 'false'));

    productVariants.forEach((v, vIdx) => {
      const validExisting = (v.existingImages || []).filter(img => img && !isLocalPreviewUrl(img));
      const newFileObjs = (v.newFiles || []).map(item => (item instanceof File ? item : item?.file)).filter(Boolean);
      if (newFileObjs.length > 0) {
        if (validExisting.length === 0) {
          fd.append(`variantMain_${vIdx}`, newFileObjs[0]);
          newFileObjs.slice(1).forEach(f => fd.append(`variantFiles_${vIdx}`, f));
        } else {
          newFileObjs.forEach(f => fd.append(`variantFiles_${vIdx}`, f));
        }
      }
    });

    setSaving(true);
    setUploadProgress(0);

    try {
      const onUploadProgress = (pe) => {
        if (pe.total) {
          const pct = Math.round((pe.loaded / pe.total) * 100);
          setUploadProgress(pct);
        }
      };

      if (!isNew && product?.id) {
        await dispatch(updateProduct({ id: product.id, data: fd, onUploadProgress })).unwrap();
        toast.success('Product updated successfully');
      } else {
        await dispatch(createProduct({ data: fd, onUploadProgress })).unwrap();
        toast.success('Product created successfully');
      }

      dispatch(fetchAdminProducts({}));
      navigate('/products');
    } catch (err) {
      const errMsg = typeof err === 'string'
        ? err
        : (err?.response?.data?.message || err?.message || err?.error || 'Failed to save product');
      toast.error(errMsg);
    } finally {
      setSaving(false);
      setUploadProgress(null);
    }
  };

  const handleSubmitRef = useRef(handleSubmit);
  handleSubmitRef.current = handleSubmit;

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.defaultPrevented || saving) return;
      const active = document.activeElement;
      if (active) {
        const tag = active.tagName;
        if (tag === 'TEXTAREA' || tag === 'BUTTON' || tag === 'A' || active.isContentEditable) return;
        if (active.closest('[data-no-enter-submit]')) return;
      }
      e.preventDefault();
      handleSubmitRef.current?.(e);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [saving]);

  if (initialLoading) {
    return (
      <AdminLayout title="Loading Product...">
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
          <RefreshCw size={36} className="animate-spin text-brand-gold" />
          <p className="text-sm font-semibold text-neutral-600">Loading product details...</p>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={product ? (form.name || 'Edit Product') : 'Add Product'}>
      <div className="w-full max-w-7xl mx-auto space-y-6 pb-12">
        {/* Top Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-brand-light">
          <div>
            <button
              type="button"
              onClick={() => !saving && navigate('/products')}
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
              onClick={() => navigate('/products')}
              disabled={saving}
              className="px-4 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 border border-neutral-300 rounded-sm transition-colors uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed bg-white"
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

        {/* Main Form Body */}
        <form onSubmit={handleSubmit} noValidate className="space-y-6 text-neutral-800">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

            {/* Left 2 Columns: Details, Description, Images, Shipping, Variant Options */}
            <div className="lg:col-span-2 space-y-6">

              {/* 1. DETAILS BOX (PROPER WHITE BG) */}
              <div className="bg-white p-6 rounded-xl border border-neutral-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">1. Details</h3>
                  <span className="text-[10px] text-neutral-400 font-semibold">* Required Fields</span>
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

              {/* 2. DESCRIPTION BOX (PROPER WHITE BG) */}
              <div className="bg-white p-6 rounded-xl border border-neutral-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">2. Description</h3>
                </div>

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

                      <button
                        type="button"
                        title="Bullet List"
                        onClick={() => applyRichTextCommand('insertUnorderedList')}
                        className="px-2.5 py-1 bg-white border border-neutral-300 rounded hover:bg-brand-gold hover:text-white hover:border-brand-gold transition-colors"
                      >• List</button>

                      <span className="w-px h-4 bg-neutral-300 mx-0.5" />

                      <button
                        type="button"
                        title="Normal Paragraph"
                        onClick={() => applyRichTextCommand('formatBlock', 'P')}
                        className="px-2.5 py-1 bg-white border border-neutral-300 rounded text-[11px] hover:bg-neutral-200 transition-colors"
                      >¶ Normal</button>
                    </div>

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

              {/* 3. PRODUCT IMAGE & GALLERY BOX (PROPER WHITE BG) */}
              <div className="bg-white p-6 rounded-xl border border-neutral-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">3. Product Image & Gallery</h3>
                </div>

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

              {/* 4. SHIPPING DIMENSIONS (SHIPROCKET) * BOX (PROPER WHITE BG) */}
              <div className="bg-white p-6 rounded-xl border border-neutral-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">4. Shipping Dimensions (Shiprocket) *</h3>
                    <p className="text-[11px] text-neutral-500 mt-0.5">Required for Shiprocket logistics. Enter dimensions of the packed product.</p>
                  </div>
                  <span className="text-[10px] text-red-600 font-bold uppercase tracking-wider bg-red-50 border border-red-200 px-2 py-0.5 rounded">* Required</span>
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

              {/* 5. VARIANT OPTIONS & COLOR PICKER BOX (PROPER WHITE BG) */}
              <div className="bg-white p-6 rounded-xl border border-neutral-200/90 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">5. Variant Options & Color Picker</h3>
                    <p className="text-[11px] text-neutral-500">Select pre-determined options (Color, Size) or type custom specs.</p>
                  </div>
                  <span className="text-xs font-bold text-neutral-600 bg-neutral-100 px-2.5 py-1 rounded-full">{optionRows.length} Options</span>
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
                      <div key={row.id} className="bg-white p-4 sm:p-5 rounded-2xl border border-neutral-200 shadow-xs space-y-3 hover:border-neutral-300 transition-all">
                        {/* Header: Icon + Option Name + Red Remove Option */}
                        <div className="flex items-center justify-between border-b border-neutral-100 pb-2.5">
                          <div className="flex items-center gap-2">
                            {isColor ? (
                              <Palette size={16} className="text-amber-600 shrink-0" />
                            ) : (
                              <Tag size={16} className="text-neutral-500 shrink-0" />
                            )}
                            <span className="text-xs font-bold text-neutral-900 tracking-wide uppercase">
                              {optName ? `${optName} Option` : 'Select Option Type'}
                            </span>
                          </div>
                          {optionRows.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeOptionRow(row.id)}
                              className="text-neutral-400 hover:text-red-600 p-1 rounded-md hover:bg-red-50 transition-colors flex items-center gap-1 text-[11px] font-semibold"
                              title="Delete option"
                            >
                              <Trash2 size={13} />
                              <span className="hidden sm:inline">Remove</span>
                            </button>
                          )}
                        </div>

                        {/* Top Config Row: Searchable Option Type dropdown */}
                        <div>
                          <label className="block text-[11px] font-semibold text-neutral-700 mb-1">
                            Option Type <span className="text-neutral-400 font-normal">(Select standard or type custom)</span>
                          </label>
                          <OptionTypeSelect
                            value={row.optionName}
                            onChange={(val) => {
                              const wasColor = String(row.optionName || '').toLowerCase() === 'color';
                              const willBeColor = String(val || '').toLowerCase() === 'color';
                              updateOptionRow(row.id, 'optionName', val);
                              if (wasColor && !willBeColor) {
                                updateOptionRow(row.id, 'savedColorHex', null);
                              }
                            }}
                            usedOptions={optionRows.map(r => r.optionName)}
                          />
                        </div>

                        {/* Presets & Values */}
                        <div className="pt-2 border-t border-neutral-100">
                          {isColor ? (
                            <div className="space-y-3">
                              <div className="flex items-center justify-between">
                                <label className="text-[11px] font-semibold text-neutral-700">Select Garment Color</label>
                                {selectedValue && (
                                  <span className="text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1.5">
                                    <span
                                      className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                                      style={{ background: row.savedColorHex || resolveColor(selectedValue) }}
                                    />
                                    {selectedValue} ({row.savedColorHex || resolveColor(selectedValue)})
                                  </span>
                                )}
                              </div>

                              {/* Visual Color Swatches */}
                              <div className="flex flex-wrap gap-2 pt-1">
                                {presets.map((val) => {
                                  const hex = resolveColor(val);
                                  const isSelected = selectedValue.toLowerCase() === val.toLowerCase();
                                  return (
                                    <button
                                      key={val}
                                      type="button"
                                      onClick={() => toggleValue(val, hex)}
                                      className={`group relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                                        isSelected
                                          ? 'border-brand-gold bg-amber-50/60 shadow-sm ring-1 ring-brand-gold'
                                          : 'border-neutral-200 hover:border-neutral-300 bg-white hover:bg-neutral-50'
                                      }`}
                                    >
                                      <span
                                        className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0 shadow-xs"
                                        style={{ background: hex }}
                                      />
                                      <span className={isSelected ? 'text-amber-950 font-bold' : 'text-neutral-700'}>{val}</span>
                                      {isSelected && <Check size={12} className="text-amber-700 ml-0.5" />}
                                    </button>
                                  );
                                })}
                              </div>

                              {/* Custom Hex Code Picker */}
                              <div className="flex items-center gap-2 pt-2 border-t border-neutral-100">
                                <label className="text-[11px] font-semibold text-neutral-600 shrink-0">Custom Hex:</label>
                                <div className="flex items-center gap-2 flex-1">
                                  <input
                                    type="color"
                                    value={row.savedColorHex || (selectedValue ? resolveColor(selectedValue) : '#8B0000')}
                                    onChange={(e) => {
                                      const hex = e.target.value;
                                      updateOptionRow(row.id, 'savedColorHex', hex);
                                      if (!selectedValue) {
                                        updateOptionRow(row.id, 'optionValue', 'Custom');
                                      }
                                    }}
                                    className="w-8 h-8 rounded border border-neutral-300 cursor-pointer p-0.5 bg-white"
                                  />
                                  <input
                                    type="text"
                                    value={row.savedColorHex || ''}
                                    onChange={(e) => updateOptionRow(row.id, 'savedColorHex', e.target.value)}
                                    placeholder="#8B0000"
                                    className="border border-neutral-300 px-2.5 py-1 text-xs rounded-md font-mono text-neutral-800 uppercase max-w-[100px] bg-white"
                                  />
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <label className="block text-[11px] font-semibold text-neutral-700">
                                Standard {optName || 'Option'} Sizes
                              </label>

                              {presets.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                  {presets.map((val) => {
                                    const isSelected = selectedValue.toLowerCase() === val.toLowerCase();
                                    return (
                                      <button
                                        key={val}
                                        type="button"
                                        onClick={() => toggleValue(val)}
                                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                                          isSelected
                                            ? 'border-brand-gold bg-amber-50/70 text-amber-950 font-bold shadow-sm ring-1 ring-brand-gold'
                                            : 'border-neutral-200 hover:border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50'
                                        }`}
                                      >
                                        {val}
                                      </button>
                                    );
                                  })}
                                </div>
                              )}

                              <div className="pt-1">
                                <input
                                  type="text"
                                  value={row.optionValue}
                                  onChange={(e) => updateOptionRow(row.id, 'optionValue', e.target.value)}
                                  placeholder={presets.length > 0 ? "Or type custom values comma separated..." : "e.g. Cotton, Silk, Rayon"}
                                  className="w-full border border-neutral-300 px-3 py-1.5 text-xs rounded-lg focus:outline-none focus:border-brand-gold bg-white"
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={addOptionRow}
                    className="w-full py-2 border border-dashed border-neutral-300 hover:border-brand-gold text-xs font-semibold text-neutral-600 hover:text-brand-gold rounded-lg flex items-center justify-center gap-1.5 bg-neutral-50 hover:bg-amber-50/30 transition-colors"
                  >
                    <Plus size={14} /> Add Another Option Row
                  </button>
                </div>

                {/* Variant Combinations List */}
                {productVariants.length > 0 && (
                  <div className="mt-6 space-y-3 pt-4 border-t border-neutral-200">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                        Generated Variant Combinations ({productVariants.length})
                      </h4>
                    </div>

                    <div className="space-y-3">
                      {productVariants.map((v) => {
                        const variantStock = parseInt(v.stock, 10) || 0;
                        const lowThreshold = globalThreshold;
                        const isLowStock = variantStock > 0 && variantStock <= lowThreshold;
                        const isOutStock = variantStock === 0;
                        const galleryCount = (v.existingImages?.length || 0) + (v.newFiles?.length || 0);

                        return (
                          <div
                            key={v.id}
                            className={`p-4 rounded-xl border transition-all ${
                              isOutStock
                                ? 'bg-red-50/40 border-red-200'
                                : isLowStock
                                ? 'bg-amber-50/40 border-amber-200'
                                : 'bg-neutral-50/60 border-neutral-200'
                            }`}
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                              <div className="flex items-center gap-2">
                                <span
                                  className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                                  style={{ background: v.colorHex || '#8B0000' }}
                                />
                                <span className="font-bold text-xs text-neutral-900">
                                  {Object.entries(v.attributes || {}).map(([k, val]) => `${k}: ${val}`).join(' / ') || 'Default Variant'}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                {isOutStock && (
                                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-red-100 text-red-700 rounded-full">
                                    Out of Stock
                                  </span>
                                )}
                                {isLowStock && (
                                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 bg-amber-100 text-amber-700 rounded-full flex items-center gap-1">
                                    <AlertTriangle size={11} /> Low Stock (≤{lowThreshold})
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs mb-3">
                              <div>
                                <label className="block text-[10px] font-semibold text-neutral-600 mb-1">SKU</label>
                                <input
                                  type="text"
                                  value={v.sku}
                                  onChange={e => updateVariant(v.id, 'sku', e.target.value)}
                                  className="w-full border border-neutral-300 px-2.5 py-1.5 rounded text-xs bg-white font-mono uppercase"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-semibold text-neutral-600 mb-1">Price (₹) *</label>
                                <input
                                  type="number"
                                  min="0"
                                  value={v.price}
                                  onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                                  onChange={e => {
                                    const val = e.target.value;
                                    if (val === '' || Number(val) >= 0) updateVariant(v.id, 'price', val);
                                  }}
                                  placeholder="e.g. 1499"
                                  className="w-full border border-neutral-300 px-2.5 py-1.5 rounded text-xs bg-white"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-semibold text-neutral-600 mb-1">MRP (₹)</label>
                                <input
                                  type="number"
                                  min="0"
                                  value={v.mrp}
                                  onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                                  onChange={e => {
                                    const val = e.target.value;
                                    if (val === '' || Number(val) >= 0) updateVariant(v.id, 'mrp', val);
                                  }}
                                  placeholder="e.g. 2499"
                                  className="w-full border border-neutral-300 px-2.5 py-1.5 rounded text-xs bg-white"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-semibold text-neutral-600 mb-1">Stock Units *</label>
                                <input
                                  type="number"
                                  min="0"
                                  value={v.stock}
                                  onKeyDown={e => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                                  onChange={e => {
                                    const val = e.target.value;
                                    if (val === '' || Number(val) >= 0) updateVariant(v.id, 'stock', val);
                                  }}
                                  className="w-full border border-neutral-300 px-2.5 py-1.5 rounded text-xs bg-white font-bold"
                                />
                              </div>
                            </div>

                            {/* Variant Gallery Upload */}
                            <div className="pt-2 border-t border-neutral-200/60">
                              <div className="flex items-center justify-between mb-2">
                                <span className="text-[11px] font-semibold text-neutral-700">
                                  Variant Gallery Images * ({galleryCount}/5)
                                  <span className="ml-2 font-normal text-neutral-400">Drag or use arrows to set #1 Main</span>
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-3 items-center">
                                {v.existingImages?.map((url, iIdx) => {
                                  const isMain = iIdx === 0;
                                  const totalExist = v.existingImages?.length || 0;
                                  return (
                                    <div
                                      key={`exist-${iIdx}`}
                                      draggable
                                      onDragStart={() => setDraggedVariantImg({ variantId: v.id, isNewFile: false, index: iIdx })}
                                      onDragOver={(e) => e.preventDefault()}
                                      onDrop={(e) => {
                                        e.preventDefault();
                                        if (draggedVariantImg && draggedVariantImg.variantId === v.id && !draggedVariantImg.isNewFile) {
                                          moveVariantRowImage(v.id, false, draggedVariantImg.index, iIdx);
                                        }
                                        setDraggedVariantImg(null);
                                      }}
                                      onDragEnd={() => setDraggedVariantImg(null)}
                                      className={`group relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden flex-shrink-0 bg-neutral-900 cursor-grab active:cursor-grabbing ${
                                        isMain ? 'border-2 border-brand-gold shadow-sm' : 'border border-neutral-300'
                                      }`}
                                    >
                                      <img src={getImageUrl(url)} alt={`Gallery ${iIdx + 1}`} className="w-full h-full object-cover pointer-events-none" />
                                      <span className={`absolute top-1 left-1 text-[9px] font-bold px-1.5 py-0.5 rounded shadow ${
                                        isMain ? 'bg-brand-gold text-white' : 'bg-black/70 text-white'
                                      }`}>
                                        {isMain ? '#1 Main' : `#${iIdx + 1}`}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); removeVariantRowImage(v.id, false, iIdx); }}
                                        className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/75 hover:bg-red-600 text-white rounded-full border border-white/25 backdrop-blur-xs flex items-center justify-center transition-colors shadow-md cursor-pointer"
                                        title="Remove image"
                                        aria-label="Remove image"
                                      >
                                        <X size={13} strokeWidth={2.5} />
                                      </button>
                                      {totalExist > 1 && (
                                        <div className="absolute inset-x-1 bottom-1 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                                          <button
                                            type="button"
                                            disabled={iIdx === 0}
                                            onClick={() => moveVariantRowImage(v.id, false, iIdx, iIdx - 1)}
                                            className="p-1 rounded bg-black/75 text-white hover:bg-brand-gold disabled:opacity-30"
                                            title="Move left"
                                          >
                                            <ChevronLeft size={12} />
                                          </button>
                                          <button
                                            type="button"
                                            disabled={iIdx === totalExist - 1}
                                            onClick={() => moveVariantRowImage(v.id, false, iIdx, iIdx + 1)}
                                            className="p-1 rounded bg-black/75 text-white hover:bg-brand-gold disabled:opacity-30"
                                            title="Move right"
                                          >
                                            <ChevronRight size={12} />
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                                {v.newFiles?.map((file, iIdx) => {
                                  const existCount = v.existingImages?.length || 0;
                                  const globalPos = existCount + iIdx + 1;
                                  const isMain = globalPos === 1;
                                  const totalNew = v.newFiles?.length || 0;
                                  return (
                                    <div
                                      key={`new-${iIdx}`}
                                      draggable
                                      onDragStart={() => setDraggedVariantImg({ variantId: v.id, isNewFile: true, index: iIdx })}
                                      onDragOver={(e) => e.preventDefault()}
                                      onDrop={(e) => {
                                        e.preventDefault();
                                        if (draggedVariantImg && draggedVariantImg.variantId === v.id && draggedVariantImg.isNewFile) {
                                          moveVariantRowImage(v.id, true, draggedVariantImg.index, iIdx);
                                        }
                                        setDraggedVariantImg(null);
                                      }}
                                      onDragEnd={() => setDraggedVariantImg(null)}
                                      className={`group relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden flex-shrink-0 bg-neutral-100 cursor-grab active:cursor-grabbing ${
                                        isMain ? 'border-2 border-brand-gold shadow-sm' : 'border-2 border-brand-gold/50'
                                      }`}
                                    >
                                      <img src={file.preview} alt={`Upload ${globalPos}`} className="w-full h-full object-cover pointer-events-none" />
                                      <span className={`absolute top-1 left-1 text-[9px] font-bold px-1.5 py-0.5 rounded shadow ${
                                        isMain ? 'bg-brand-gold text-white' : 'bg-black/70 text-white'
                                      }`}>
                                        {isMain ? '#1 Main' : `#${globalPos}`}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); removeVariantRowImage(v.id, true, iIdx); }}
                                        className="absolute top-1.5 right-1.5 w-6 h-6 bg-black/75 hover:bg-red-600 text-white rounded-full border border-white/25 backdrop-blur-xs flex items-center justify-center transition-colors shadow-md cursor-pointer"
                                        title="Remove image"
                                        aria-label="Remove image"
                                      >
                                        <X size={13} strokeWidth={2.5} />
                                      </button>
                                      {totalNew > 1 && (
                                        <div className="absolute inset-x-1 bottom-1 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                                          <button
                                            type="button"
                                            disabled={iIdx === 0}
                                            onClick={() => moveVariantRowImage(v.id, true, iIdx, iIdx - 1)}
                                            className="p-1 rounded bg-black/75 text-white hover:bg-brand-gold disabled:opacity-30"
                                            title="Move left"
                                          >
                                            <ChevronLeft size={12} />
                                          </button>
                                          <button
                                            type="button"
                                            disabled={iIdx === totalNew - 1}
                                            onClick={() => moveVariantRowImage(v.id, true, iIdx, iIdx + 1)}
                                            className="p-1 rounded bg-black/75 text-white hover:bg-brand-gold disabled:opacity-30"
                                            title="Move right"
                                          >
                                            <ChevronRight size={12} />
                                          </button>
                                        </div>
                                      )}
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
                                    className="w-24 h-24 sm:w-28 sm:h-28 border-2 border-dashed border-neutral-300 hover:border-brand-gold flex flex-col items-center justify-center text-neutral-400 hover:text-brand-gold cursor-pointer rounded-xl bg-white transition-colors gap-1"
                                    title="Click to browse or drop images here"
                                  >
                                    <Plus size={20} />
                                    <span className="text-[11px] font-semibold">Add Image</span>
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
                  </div>
                )}
              </div>

            </div>
            {/* END LEFT COLUMN */}

            {/* Right 1 Column: Organisation (TOP) & Visibility (BELOW) - STICKY */}
            <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-4 self-start">

              {/* 6. ORGANISATION BOX (ON TOP - PROPER WHITE BG) */}
              <div className="bg-white p-6 rounded-xl border border-neutral-200/90 shadow-sm space-y-4">
                <div className="border-b border-neutral-100 pb-3">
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

                {/* SKU Code */}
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

              {/* 7. VISIBILITY BOX (BELOW ORGANISATION - PROPER WHITE BG) */}
              <div className="bg-white p-6 rounded-xl border border-neutral-200/90 shadow-sm space-y-4">
                <div className="border-b border-neutral-100 pb-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-brand-gold">Visibility</h3>
                  <p className="text-[11px] text-neutral-500 mt-0.5">Control where and how this product appears</p>
                </div>

                <div className="space-y-4">
                  {/* Visible in store */}
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
                    <div>
                      <p className="text-xs font-semibold text-neutral-800">Visible in store</p>
                      <p className="text-[11px] text-neutral-500">Switch off to hide without deleting</p>
                    </div>
                    <Switch checked={form.isActive} onChange={val => set('isActive', typeof val === 'boolean' ? val : Boolean(val?.target?.checked))} />
                  </div>

                  {/* Best seller */}
                  <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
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
              onClick={() => navigate('/products')}
              disabled={saving}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-500 hover:text-neutral-900 transition-colors"
            >
              <ArrowLeft size={14} /> Back to Products
            </button>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => navigate('/products')}
                disabled={saving}
                className="px-5 py-2 text-xs font-semibold text-neutral-600 hover:text-neutral-900 border border-neutral-300 rounded-sm transition-colors uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed bg-white"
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
      </div>
    </AdminLayout>
  );
};

export default ProductFormAdminPage;
