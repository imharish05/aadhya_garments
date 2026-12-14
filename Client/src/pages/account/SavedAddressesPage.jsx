import { useCallback, useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { MapPin, Plus, Pencil, Trash2, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import PhoneInput from '../../components/PhoneInput';
import IndianLocationFields from '../../components/IndianLocationFields';
import { SavedAddressSkeleton } from '../../components/skeletons';
import { validatePersonName, validateCityOrState, validatePhoneNumber, validateEmail } from '../../utils/validation';

const blank = { label: 'Home', name: '', phone: '', email: '', address: '', addressLine2: '', landmark: '', district: '', city: '', state: '', pincode: '', country: 'India', isDefault: false };
const fields = [
  ['name', 'Full name', true, 120], ['email', 'Email address', false, 180],
  ['address', 'Street / house number', true, 255], ['addressLine2', 'Apartment / area', false, 255],
  ['landmark', 'Landmark', false, 120],
];
export default function SavedAddressesPage() {
  const { customer } = useSelector(state => state.auth);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const firstInput = useRef(null);
  const load = useCallback(async () => {
    setLoading(true);
    try { const { data } = await api.get('/customers/addresses'); setAddresses(data.addresses || []); }
    catch (err) { setError(err.response?.data?.message || 'Unable to load saved addresses. Please retry.'); }
    finally { setLoading(false); }
  }, [customer?.id]);
  useEffect(() => { setAddresses([]); setForm(null); setError(''); load(); }, [load]);
  useEffect(() => { if (form) firstInput.current?.focus(); }, [!!form, editing]);
  const open = row => {
    setEditing(row?.id || null); setError(''); setMessage('');
    setForm(row ? Object.fromEntries(Object.keys(blank).map(key => [key, row[key] ?? blank[key]])) : { ...blank, name: customer?.name || '', phone: customer?.phone || '', email: customer?.email || '' });
  };
  const perform = async (work, text) => {
    setBusy(true); setError(''); setMessage('');
    try { await work(); setForm(null); setMessage(text); toast.success(text); window.dispatchEvent(new Event('saved-addresses-changed')); await load(); }
    catch (err) { const msg = err.response?.data?.message || 'Unable to update this address. Please retry.'; setError(msg); toast.error(msg); }
    finally { setBusy(false); }
  };
  const confirmDelete = (row) => {
    toast((t) => (
      <div className="flex flex-col items-center text-center gap-2 p-1">
        <p className="text-sm font-semibold text-neutral-800">Confirm Deletion</p>
        <p className="text-xs text-neutral-600 max-w-xs">
          Delete this saved address? Past orders will keep their address details.
        </p>
        <div className="flex justify-center items-center gap-3 mt-2 w-full">
          <button
            type="button"
            onClick={() => {
              toast.dismiss(t.id);
              perform(() => api.delete(`/customers/addresses/${row.id}`), 'Address deleted.');
            }}
            className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors rounded shadow-sm"
          >
            Yes, Delete
          </button>
          <button
            type="button"
            onClick={() => toast.dismiss(t.id)}
            className="px-3.5 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-semibold uppercase tracking-wider transition-colors rounded border border-neutral-200"
          >
            Cancel
          </button>
        </div>
      </div>
    ), { id: `delete-addr-${row.id}`, duration: 6000, position: 'top-center', style: { minWidth: '350px' } });
  };
  const save = event => {
    event.preventDefault();
    const nameVal = validatePersonName(form.name, 'Full name');
    if (!nameVal.isValid) {
      setError(nameVal.message);
      toast.error(nameVal.message);
      return;
    }
    const phoneVal = validatePhoneNumber(form.phone);
    if (!phoneVal.isValid) {
      setError(phoneVal.message);
      toast.error(phoneVal.message);
      return;
    }
    if (form.email && form.email.trim()) {
      const emailVal = validateEmail(form.email);
      if (!emailVal.isValid) {
        setError(emailVal.message);
        toast.error(emailVal.message);
        return;
      }
    }
    const cityVal = validateCityOrState(form.city, 'City');
    if (!cityVal.isValid) {
      setError(cityVal.message);
      toast.error(cityVal.message);
      return;
    }
    const stateVal = validateCityOrState(form.state, 'State / region');
    if (!stateVal.isValid) {
      setError(stateVal.message);
      toast.error(stateVal.message);
      return;
    }
    if (!/^\d{6}$/.test((form.pincode || '').trim())) {
      const msg = 'Postal code must be exactly 6 numeric digits.';
      setError(msg);
      toast.error(msg);
      return;
    }
    perform(() => editing ? api.put(`/customers/addresses/${editing}`, form) : api.post('/customers/addresses', form), editing ? 'Address updated.' : 'Address saved.');
  };
  const isExistingDefault = addresses.some(row => row.id === editing && row.isDefault);
  return <section className="rounded-lg border border-neutral-200 bg-white p-3 sm:p-5 shadow-sm md:p-6">
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div><h1 className="font-playfair text-xl font-semibold text-brand-text">Saved Addresses</h1><p className="mt-1 text-sm text-brand-grey">Keep your delivery details ready for a faster checkout.</p></div>
      {!form && <button type="button" onClick={() => open()} disabled={busy} className="btn-primary flex items-center gap-2 px-4 py-2 text-xs"><Plus size={15} /> Add address</button>}
    </div>
    {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error} <button type="button" onClick={load} disabled={busy} className="underline">Reload</button></p>}
    {message && <p role="status" className="mb-4 flex items-center gap-2 text-sm text-green-700"><Check size={16} />{message}</p>}
    {form && <form onSubmit={save} className="mb-6 rounded-lg border border-brand-gold/40 bg-brand-light/30 p-3 sm:p-4 md:p-5">
      <h2 className="mb-4 font-playfair text-lg font-semibold">{editing ? 'Edit address' : 'New address'}</h2>
      <fieldset disabled={busy} className="grid min-w-0 gap-4 sm:grid-cols-2">
        <label className="block text-xs font-medium text-brand-text">Label<input ref={firstInput} value={form.label} required maxLength={40} onChange={e => setForm({ ...form, label: e.target.value })} placeholder="Home or Work" className="mt-1.5 w-full rounded border border-neutral-200 bg-white px-3 py-2.5 text-sm focus:border-brand-gold focus:outline-none" /></label>
        <PhoneInput id="saved-address-phone" label="Phone number" value={form.phone} onChange={phone => setForm(previous => ({ ...previous, phone }))} required />
        {fields.map(([key, label, required, maxLength]) => <label key={key} className={`block text-xs font-medium text-brand-text ${key === 'address' ? 'sm:col-span-2' : ''}`}>{label}{required ? ' *' : ''}
          <input
            type={key === 'email' ? 'email' : 'text'}
            value={form[key]}
            required={required}
            maxLength={maxLength}
            onChange={e => {
              let val = e.target.value;
              if (key === 'name') {
                val = val.replace(/\d/g, '');
              }
              setForm({ ...form, [key]: val });
            }}
            className="mt-1.5 w-full rounded border border-neutral-200 bg-white px-3 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
          />
        </label>)}
        <div className="sm:col-span-2">
          <IndianLocationFields
            idPrefix="saved-addr"
            state={form.state}
            district={form.district || ''}
            city={form.city}
            pincode={form.pincode}
            onChange={({ state, district, city, pincode }) => {
              setForm(prev => ({ ...prev, state, district, city, pincode, country: 'India' }));
            }}
            labelClassName="block text-xs font-medium text-brand-text mb-1.5"
            inputClassName="w-full rounded border border-neutral-200 bg-white px-3 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
            showCountry
          />
        </div>
        <label className="flex items-center gap-2 text-xs text-brand-grey sm:col-span-2"><input type="checkbox" checked={form.isDefault} disabled={isExistingDefault} onChange={e => setForm({ ...form, isDefault: e.target.checked })} className="accent-brand-gold" />{isExistingDefault ? 'This is your default address. Select another card to change it.' : 'Make this my default address'}</label>
        <div className="flex gap-3 sm:col-span-2"><button type="submit" className="btn-primary px-5 py-2.5 text-xs">{busy ? 'Saving...' : 'Save address'}</button><button type="button" onClick={() => setForm(null)} className="btn-outline px-5 py-2.5 text-xs">Cancel</button></div>
      </fieldset>
    </form>}
    {loading ? <SavedAddressSkeleton count={2} /> : addresses.length === 0 ? <div className="rounded-lg border border-dashed border-neutral-200 px-5 py-12 text-center"><MapPin className="mx-auto mb-3 text-brand-gold" size={32} strokeWidth={1.5} /><h2 className="font-playfair text-lg">Your addresses, all in one place</h2><p className="mt-2 text-sm text-brand-grey">Add a Home or Work address to select it at checkout.</p></div> : <div className="grid gap-4 lg:grid-cols-2">
      {addresses.map(row => <article key={row.id} className={`rounded-lg border p-4 ${row.isDefault ? 'border-brand-gold bg-brand-light/20' : 'border-neutral-200'}`}>
        <div className="mb-2 flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-sm font-semibold"><MapPin size={15} className="text-brand-gold" />{row.label}</h2>{row.isDefault && <span className="rounded bg-brand-gold/10 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-brand-gold">Default</span>}</div>
        <p className="text-sm font-medium">{row.name}</p><p className="mt-1 break-words text-sm leading-6 text-brand-grey">{[row.address, row.addressLine2, row.landmark, row.city, row.state, row.pincode, row.country].filter(Boolean).join(', ')}</p><p className="mt-2 text-xs text-brand-grey">{row.phone}</p>
        <div className="mt-4 flex flex-wrap gap-4 border-t border-neutral-200 pt-3">
          <button type="button" disabled={busy} onClick={() => open(row)} className="flex items-center gap-1 text-xs font-medium text-brand-text"><Pencil size={13} /> Edit</button>
          <button type="button" disabled={busy} onClick={() => confirmDelete(row)} className="flex items-center gap-1 text-xs text-red-600"><Trash2 size={13} /> Delete</button>
          {!row.isDefault && <button type="button" disabled={busy} onClick={() => perform(() => api.put(`/customers/addresses/${row.id}/default`), 'Default address updated.')} className="ml-auto text-xs font-semibold text-brand-gold">Set as default</button>}
        </div>
      </article>)}
    </div>}
  </section>;
}
