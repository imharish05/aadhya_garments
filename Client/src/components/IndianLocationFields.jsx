import { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, Check, Search, MapPin, AlertCircle, Loader2 } from 'lucide-react';
import api from '../services/api';

// Module-level caches so location lookups are instant across mounts
let cachedStates = null;
const cachedDistrictsByState = new Map();
const cachedCitiesByKey = new Map();
const cachedPincodeLookup = new Map();

/**
 * Reusable searchable dropdown for State, District & City selection.
 */
function SearchableDropdown({
  id,
  label,
  required = true,
  value,
  options,
  placeholder,
  disabled = false,
  loading = false,
  error,
  onSelect,
  labelClassName,
  inputClassName,
  renderOption,
  getOptionValue = (o) => o,
  getOptionLabel = (o) => o,
  getOptionSearchText = (o) => String(o),
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => searchInputRef.current?.focus(), 10);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => getOptionSearchText(opt).toLowerCase().includes(q));
  }, [options, query, getOptionSearchText]);

  return (
    <div ref={containerRef} className="relative">
      <label className={labelClassName} htmlFor={id}>
        {label} {required && <span className="text-rose-500">*</span>}
      </label>

      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`${inputClassName} flex items-center justify-between text-left ${
          disabled ? 'bg-neutral-100 text-neutral-400 cursor-not-allowed' : 'bg-white cursor-pointer'
        } ${error ? 'border-red-400 bg-red-50/20' : ''}`}
      >
        <span className={`truncate ${value ? 'text-neutral-900' : 'text-neutral-400'}`}>
          {loading ? 'Loading...' : value || placeholder}
        </span>
        {loading ? (
          <Loader2 size={15} className="text-neutral-400 animate-spin shrink-0 ml-2" />
        ) : (
          <ChevronDown
            size={15}
            className={`text-neutral-400 shrink-0 ml-2 transition-transform ${open ? 'rotate-180' : ''}`}
          />
        )}
      </button>

      {open && !disabled && (
        <div className="absolute z-40 mt-1 w-full rounded-lg border border-neutral-200 bg-white shadow-xl overflow-hidden">
          <div className="p-2 border-b border-neutral-100 bg-neutral-50/70 flex items-center gap-2">
            <Search size={14} className="text-neutral-400 shrink-0" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${label.toLowerCase()}...`}
              className="w-full bg-transparent text-xs sm:text-sm text-neutral-800 placeholder:text-neutral-400 focus:outline-none"
            />
          </div>

          <ul
            role="listbox"
            className="max-h-56 overflow-y-auto py-1 divide-y divide-neutral-50"
          >
            {filtered.length === 0 ? (
              <li className="px-3 py-2.5 text-xs text-neutral-500 text-center">
                No matching {label.toLowerCase()} found
              </li>
            ) : (
              filtered.map((opt) => {
                const optVal = getOptionValue(opt);
                const isSelected = value && value.toLowerCase() === String(optVal).toLowerCase();
                return (
                  <li
                    key={optVal}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      onSelect(opt);
                      setOpen(false);
                    }}
                    className={`px-3 py-2 text-xs sm:text-sm cursor-pointer flex items-center justify-between gap-2 transition-colors ${
                      isSelected
                        ? 'bg-amber-50 text-amber-900 font-medium'
                        : 'text-neutral-700 hover:bg-neutral-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      {renderOption ? renderOption(opt) : <span className="truncate block">{getOptionLabel(opt)}</span>}
                    </div>
                    {isSelected && <Check size={14} className="text-brand-gold shrink-0" />}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}

      {error && <p className="text-[11px] text-red-500 mt-1">{error}</p>}
    </div>
  );
}

/**
 * Indian State, District, City & Pincode cascading/auto-resolving dropdowns.
 * Powered by Shiprocket API for State list and Pincode lookup/verification.
 */
export default function IndianLocationFields({
  state = '',
  district = '',
  city = '',
  pincode = '',
  onChange,
  errors = {},
  onClearError,
  idPrefix = 'addr',
  showCountry = true,
  labelClassName = 'block text-xs font-medium text-neutral-700 mb-1.5',
  inputClassName = 'w-full h-11 border border-neutral-200 rounded-lg px-3.5 text-sm focus:border-brand-gold focus:outline-none transition-colors',
}) {
  const [states, setStates] = useState(cachedStates || []);
  const [districts, setDistricts] = useState([]);
  const [cities, setCities] = useState([]);

  const [loadingStates, setLoadingStates] = useState(!cachedStates);
  const [loadingDistricts, setLoadingDistricts] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const [pincodeLookupStatus, setPincodeLookupStatus] = useState(null); // { valid, city, district, state, area, localities } | { valid: false, message }

  // 1. Load Indian States (from Shiprocket API)
  useEffect(() => {
    if (cachedStates) {
      setStates(cachedStates);
      setLoadingStates(false);
      return;
    }
    let active = true;
    setLoadingStates(true);
    api.get('/locations/states')
      .then(({ data }) => {
        if (!active) return;
        const list = data.states || [];
        cachedStates = list;
        setStates(list);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingStates(false);
      });
    return () => { active = false; };
  }, []);

  // 2. Load Districts when State changes
  useEffect(() => {
    const cleanState = (state || '').trim();
    if (!cleanState) {
      setDistricts([]);
      return;
    }
    const key = cleanState.toLowerCase();
    if (cachedDistrictsByState.has(key)) {
      setDistricts(cachedDistrictsByState.get(key));
      return;
    }
    let active = true;
    setLoadingDistricts(true);
    api.get('/locations/districts', { params: { state: cleanState } })
      .then(({ data }) => {
        if (!active) return;
        const list = data.districts || [];
        cachedDistrictsByState.set(key, list);
        setDistricts(list);
      })
      .catch(() => {
        if (active) setDistricts([]);
      })
      .finally(() => {
        if (active) setLoadingDistricts(false);
      });
    return () => { active = false; };
  }, [state]);

  // 3. Load Cities when State or District changes
  useEffect(() => {
    const cleanState = (state || '').trim();
    const cleanDistrict = (district || '').trim();
    if (!cleanState) {
      setCities([]);
      return;
    }
    const key = `${cleanState.toLowerCase()}|${cleanDistrict.toLowerCase()}`;
    if (cachedCitiesByKey.has(key)) {
      setCities(cachedCitiesByKey.get(key));
      return;
    }
    let active = true;
    setLoadingCities(true);
    api.get('/locations/cities', {
      params: { state: cleanState, district: cleanDistrict || undefined },
    })
      .then(({ data }) => {
        if (!active) return;
        const list = data.cities || [];
        cachedCitiesByKey.set(key, list);
        setCities(list);
      })
      .catch(() => {
        if (active) setCities([]);
      })
      .finally(() => {
        if (active) setLoadingCities(false);
      });
    return () => { active = false; };
  }, [state, district]);

  // 4. Verify & auto-fill via Shiprocket API when a 6-digit pincode is entered/present
  useEffect(() => {
    const cleanPin = String(pincode || '').replace(/\D/g, '');
    if (cleanPin.length !== 6) {
      setPincodeLookupStatus(null);
      return;
    }

    const applyLookup = (info) => {
      if (!info || !info.valid) {
        setPincodeLookupStatus({ valid: false, message: 'Invalid Indian pincode' });
        return;
      }
      setPincodeLookupStatus({
        valid: true,
        city: info.city,
        district: info.district || info.city,
        state: info.state,
        area: info.city || info.localities?.[0] || info.offices?.[0]?.name,
        localities: info.localities || info.cities || [],
      });

      const normDist = (d) =>
        String(d || '')
          .trim()
          .toLowerCase()
          .replace(/^the\s+/i, '')
          .replace(/\bdistrict\b/gi, '')
          .replace(/s$/i, '')
          .trim();

      const stateMatches = (state || '').trim().toLowerCase() === info.state.toLowerCase();
      const distMatches =
        (district || '').trim() &&
        normDist(district) === normDist(info.district || info.city);
      const cityLower = (city || '').trim().toLowerCase();
      const cityMatches =
        cityLower &&
        (cityLower === (info.city || '').toLowerCase() ||
          cityLower === (info.district || '').toLowerCase() ||
          (info.localities || []).some((c) => c.toLowerCase() === cityLower) ||
          (info.cities || []).some((c) => c.toLowerCase() === cityLower));

      if (!stateMatches || !distMatches || !cityMatches) {
        onChange({
          state: info.state,
          district: distMatches ? district : (info.district || info.city || ''),
          city: cityMatches ? city : (info.city || info.district || ''),
          pincode: info.pincode,
        });
        onClearError?.('state');
        onClearError?.('district');
        onClearError?.('city');
        onClearError?.('pincode');
      }
    };

    if (cachedPincodeLookup.has(cleanPin)) {
      applyLookup(cachedPincodeLookup.get(cleanPin));
      return;
    }

    let active = true;
    api.get(`/locations/pincode/${cleanPin}`)
      .then(({ data }) => {
        if (!active) return;
        cachedPincodeLookup.set(cleanPin, data);
        applyLookup(data);
      })
      .catch(() => {
        if (!active) return;
        const invalid = { valid: false };
        cachedPincodeLookup.set(cleanPin, invalid);
        applyLookup(invalid);
      });

    return () => { active = false; };
  }, [pincode]);

  // Merge Shiprocket localities into City dropdown options if a valid pincode is active
  const cityOptions = useMemo(() => {
    const locs = pincodeLookupStatus?.valid ? (pincodeLookupStatus.localities || []) : [];
    if (!locs.length) return cities;
    const seen = new Set(cities.map((c) => c.toLowerCase()));
    const extra = locs.filter((l) => l && !seen.has(l.toLowerCase()));
    return extra.length ? [...extra, ...cities] : cities;
  }, [cities, pincodeLookupStatus]);

  const handleStateSelect = (selectedState) => {
    onClearError?.('state');
    onClearError?.('district');
    onClearError?.('city');
    onClearError?.('pincode');
    onChange({
      state: selectedState,
      district: '',
      city: '',
      pincode: '',
    });
  };

  const handleDistrictSelect = (selectedDistrict) => {
    onClearError?.('district');
    onClearError?.('city');
    onClearError?.('pincode');
    onChange({
      state,
      district: selectedDistrict,
      city: '',
      pincode: '',
    });
  };

  const handleCitySelect = (selectedCity) => {
    onClearError?.('city');
    onClearError?.('pincode');
    onChange({
      state,
      district,
      city: selectedCity,
      pincode: '',
    });
  };

  const handlePincodeInputChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6);
    onClearError?.('pincode');
    onChange({
      state,
      district,
      city,
      pincode: val,
    });
  };

  const pincodeError =
    errors.pincode || (pincodeLookupStatus && !pincodeLookupStatus.valid ? pincodeLookupStatus.message : '');

  return (
    <div className="space-y-4">
      {/* State & District Dropdowns */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
        <SearchableDropdown
          id={`${idPrefix}-state`}
          label="State"
          required
          value={state}
          options={states}
          placeholder="Select State"
          loading={loadingStates}
          error={errors.state}
          onSelect={handleStateSelect}
          labelClassName={labelClassName}
          inputClassName={inputClassName}
        />

        <SearchableDropdown
          id={`${idPrefix}-district`}
          label="District"
          required
          value={district}
          options={districts}
          placeholder={state ? 'Select District' : 'Select State first'}
          disabled={!state}
          loading={loadingDistricts}
          error={errors.district}
          onSelect={handleDistrictSelect}
          labelClassName={labelClassName}
          inputClassName={inputClassName}
        />
      </div>

      {/* City Dropdown & Pincode Input */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
        <SearchableDropdown
          id={`${idPrefix}-city`}
          label="City"
          required
          value={city}
          options={cityOptions}
          placeholder={state ? (district ? 'Select City' : 'Select District first') : 'Select State first'}
          disabled={!state}
          loading={loadingCities}
          error={errors.city}
          onSelect={handleCitySelect}
          labelClassName={labelClassName}
          inputClassName={inputClassName}
        />

        <div>
          <label className={labelClassName} htmlFor={`${idPrefix}-pincode`}>
            Pincode <span className="text-rose-500">*</span>
          </label>
          <input
            id={`${idPrefix}-pincode`}
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={handlePincodeInputChange}
            placeholder="Enter 6-digit pincode"
            autoComplete="postal-code"
            className={`${inputClassName} ${pincodeError ? 'border-red-400 bg-red-50/20' : ''}`}
            required
          />

          {pincodeError ? (
            <p className="text-[11px] text-red-500 mt-1 flex items-center gap-1">
              <AlertCircle size={12} className="shrink-0" />
              <span>{pincodeError}</span>
            </p>
          ) : pincodeLookupStatus?.valid ? (
            <p className="text-[11px] text-emerald-700 mt-1 flex items-center gap-1">
              <MapPin size={11} className="shrink-0 text-emerald-600" />
              <span className="truncate">
                Verified:{' '}
                {city && city.toLowerCase() !== (pincodeLookupStatus.district || '').toLowerCase()
                  ? city
                  : pincodeLookupStatus.area}
                , {pincodeLookupStatus.district}, {pincodeLookupStatus.state}
              </span>
            </p>
          ) : null}
        </div>
      </div>

      {/* Country */}
      {showCountry && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          <div>
            <label className={labelClassName} htmlFor={`${idPrefix}-country`}>
              Country
            </label>
            <input
              id={`${idPrefix}-country`}
              type="text"
              readOnly
              value="India"
              className="w-full h-11 border border-neutral-200 rounded-lg px-3.5 text-sm text-neutral-600 bg-neutral-100/70 cursor-not-allowed font-medium"
            />
          </div>
        </div>
      )}
    </div>
  );
}
