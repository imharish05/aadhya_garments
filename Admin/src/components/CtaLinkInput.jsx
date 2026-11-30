import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Link2, Check, X } from 'lucide-react';
import api from '../services/api';

const PRESET_ROUTES = [
  { group: 'Storefront Pages', label: 'All Products', value: '/products' },
  { group: 'Storefront Pages', label: 'New Arrivals', value: '/products?newArrival=true' },
  { group: 'Storefront Pages', label: 'Best Sellers', value: '/products?bestSeller=true' },
  { group: 'Storefront Pages', label: 'About Us', value: '/about' },
  { group: 'Storefront Pages', label: 'Contact Us', value: '/contact' },
  { group: 'Storefront Pages', label: 'Shopping Cart', value: '/cart' },
  { group: 'Storefront Pages', label: 'My Account', value: '/account' },
  { group: 'Storefront Pages', label: 'My Orders', value: '/account/orders' },
  { group: 'Storefront Pages', label: 'Wishlist', value: '/account/wishlist' },
  { group: 'Collections & Sort', label: 'Price: Low to High', value: '/products?sort=price-ASC' },
  { group: 'Collections & Sort', label: 'Highest Rated', value: '/products?sort=rating-DESC' },
];

/**
 * Editable CTA Link combobox: lets admins either pick a storefront route / live category
 * (including subcategories) from a portal-rendered dropdown OR type any custom URL.
 */
const CtaLinkInput = ({
  id,
  value = '',
  onChange,
  placeholder = 'e.g. /products or select a page',
  maxLength,
  required = false,
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const containerRef = useRef(null);
  const menuRef = useRef(null);
  const [menuStyle, setMenuStyle] = useState(null);

  useEffect(() => {
    let alive = true;
    api
      .get('/categories/tree')
      .then((res) => {
        if (!alive) return;
        const tree = res.data?.tree || res.data?.categories || res.data || [];
        const opts = [];
        (Array.isArray(tree) ? tree : []).forEach((cat) => {
          if (!cat || !cat.slug || cat.isActive === false) return;
          opts.push({
            group: 'Categories',
            label: cat.name || cat.slug,
            value: `/category/${cat.slug}`,
          });
          const subs = cat.subcategories || cat.children || [];
          subs.forEach((sub) => {
            if (!sub || !sub.slug || sub.isActive === false) return;
            opts.push({
              group: 'Subcategories',
              label: `${cat.name} → ${sub.name || sub.slug}`,
              value: `/category/${cat.slug}/${sub.slug}`,
            });
          });
        });
        setCategoryOptions(opts);
      })
      .catch(() => {
        /* keep preset routes if categories fail to load */
      });
    return () => {
      alive = false;
    };
  }, [open]);

  const updatePosition = useCallback(() => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const margin = 12;
    const spaceBelow = window.innerHeight - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const openUpward = spaceBelow < 220 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(180, Math.min(320, openUpward ? spaceAbove : spaceBelow));
    const width = Math.max(rect.width, 300);
    const left = Math.min(Math.max(margin, rect.left), window.innerWidth - width - margin);

    setMenuStyle({
      position: 'fixed',
      left,
      width,
      maxHeight,
      ...(openUpward
        ? { bottom: window.innerHeight - rect.top + 6 }
        : { top: rect.bottom + 6 }),
    });
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    updatePosition();

    const handleOutside = (e) => {
      if (
        containerRef.current?.contains(e.target) ||
        menuRef.current?.contains(e.target)
      ) {
        return;
      }
      setOpen(false);
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [open, updatePosition]);

  const allOptions = useMemo(() => [...PRESET_ROUTES, ...categoryOptions], [categoryOptions]);

  const filteredOptions = useMemo(() => {
    const q = String(value || '').trim().toLowerCase();
    if (!q) return allOptions;
    const exactMatch = allOptions.some((o) => o.value.toLowerCase() === q);
    if (exactMatch) return allOptions;
    const matches = allOptions.filter(
      (o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
    );
    return matches.length > 0 ? matches : allOptions;
  }, [allOptions, value]);

  const grouped = useMemo(() => {
    const map = new Map();
    filteredOptions.forEach((opt) => {
      if (!map.has(opt.group)) map.set(opt.group, []);
      map.get(opt.group).push(opt);
    });
    return Array.from(map.entries());
  }, [filteredOptions]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative flex items-center">
        <input
          id={id}
          type="text"
          maxLength={maxLength}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (!open) setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          required={required}
          placeholder={placeholder}
          autoComplete="off"
          className="w-full border border-brand-light pl-3 pr-14 py-2 text-sm rounded-lg focus:outline-none focus:border-brand-gold bg-white"
        />
        <div className="absolute right-1.5 flex items-center gap-0.5">
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                setOpen(true);
              }}
              aria-label="Clear CTA link"
              tabIndex={-1}
              className="flex h-6 w-6 items-center justify-center rounded text-brand-grey hover:text-brand-text hover:bg-neutral-100 transition-colors"
            >
              <X size={13} />
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label="Toggle CTA link options"
            tabIndex={-1}
            className="flex h-7 w-7 items-center justify-center rounded text-brand-grey hover:text-brand-text hover:bg-neutral-100 transition-colors"
          >
            <ChevronDown size={15} className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {open && menuStyle && createPortal(
        <div
          ref={menuRef}
          style={menuStyle}
          className="z-[9999] overflow-y-auto rounded-xl border border-brand-light bg-white shadow-2xl py-1.5"
        >
          {grouped.map(([groupName, items]) => (
            <div key={groupName}>
              <div className="sticky top-0 z-10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-grey bg-neutral-50 border-y border-neutral-100 first:border-t-0">
                {groupName}
              </div>
              {items.map((item) => {
                const selected = item.value === value;
                return (
                  <button
                    key={`${groupName}-${item.value}`}
                    type="button"
                    onClick={() => {
                      onChange(item.value);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-left text-xs transition-colors hover:bg-brand-gold/10 ${
                      selected ? 'bg-brand-gold/15 font-semibold text-brand-text' : 'text-brand-text'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {selected ? (
                        <Check size={13} className="shrink-0 text-brand-gold" />
                      ) : (
                        <Link2 size={13} className="shrink-0 text-brand-grey/70" />
                      )}
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="shrink-0 rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[11px] text-brand-grey">
                      {item.value}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>,
        document.body
      )}
    </div>
  );
};

export default CtaLinkInput;
