import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  Edit3, Save, X, Lock, Key, Eye, EyeOff, User, CheckCircle2,
  Mail, Phone, Calendar, Package, Heart, MapPin, ArrowRight, Sparkles, Shield, LogOut
} from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { updateProfile, logout } from '../../redux/slices/authSlice';
import { fetchMyOrders } from '../../redux/slices/ordersSlice';
import { fetchWishlist } from '../../redux/slices/wishlistSlice';
import api from '../../services/api';
import { validatePassword, validatePhoneNumber, validatePersonName } from '../../utils/validation';
import PhoneInput from '../../components/PhoneInput';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { customer, profileLoading } = useSelector(s => s.auth);
  const { items: orders } = useSelector(s => s.orders);
  const { items: wishlist } = useSelector(s => s.wishlist);

  const [addressCount, setAddressCount] = useState(0);

  // Fetch counts on mount
  useEffect(() => {
    dispatch(fetchMyOrders());
    dispatch(fetchWishlist());

    api.get('/customers/addresses')
      .then(res => {
        if (res.data?.addresses) {
          setAddressCount(res.data.addresses.length);
        }
      })
      .catch(() => {});
  }, [dispatch]);

  // Count valid orders
  const validOrdersCount = (orders || []).filter(order => {
    const isCod = order.paymentMethod === 'COD' || (order.paymentMethod || '').includes('Cash on Delivery');
    const isPaid = order.paymentStatus === 'PAID' || ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'REFUNDED'].includes(order.status);
    return isPaid || isCod;
  }).length;

  const wishlistCount = (wishlist || []).length;

  // ── Profile Edit State ───────────────────────────────────────────────────────
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: customer?.name || '',
    phone: customer?.phone || '',
  });

  const startEdit = () => {
    setForm({
      name: customer?.name || '',
      phone: customer?.phone || '',
    });
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setForm({
      name: customer?.name || '',
      phone: customer?.phone || '',
    });
  };

  const handleSave = async () => {
    const nameVal = validatePersonName(form.name, 'Name');
    if (!nameVal.isValid) {
      toast.error(nameVal.message);
      return;
    }
    if (form.phone && form.phone.trim()) {
      const phoneVal = validatePhoneNumber(form.phone, { required: false });
      if (!phoneVal.isValid) {
        toast.error(phoneVal.message);
        return;
      }
    }
    const result = await dispatch(updateProfile({ name: form.name.trim(), phone: form.phone ? form.phone.trim() : '' }));
    if (updateProfile.fulfilled.match(result)) {
      toast.success('Profile updated successfully.');
      setEditing(false);
    } else {
      toast.error(result.payload || 'Failed to update profile.');
    }
  };

  // ── Password Change State ───────────────────────────────────────────────────
  const [showChangePw, setShowChangePw]       = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword]         = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw]     = useState(false);
  const [showNewPw, setShowNewPw]             = useState(false);
  const [showConfirmPw, setShowConfirmPw]     = useState(false);
  const [changePwLoading, setChangePwLoading] = useState(false);
  const [changeErrors, setChangeErrors]       = useState({});

  const resetPasswordForm = () => {
    setShowChangePw(false);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrentPw(false);
    setShowNewPw(false);
    setShowConfirmPw(false);
    setChangeErrors({});
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    const errors = {};

    if (!currentPassword) {
      errors.currentPassword = 'Current password is required.';
    }

    const pv = validatePassword(newPassword);
    if (!pv.isValid) {
      errors.newPassword = pv.message;
    }

    if (!confirmPassword) {
      errors.confirmPassword = 'Please confirm your new password.';
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(errors).length > 0) {
      setChangeErrors(errors);
      return;
    }

    setChangeErrors({});
    setChangePwLoading(true);

    try {
      const res = await api.put('/auth/change-password', {
        currentPassword,
        newPassword,
      });

      if (res.data.success) {
        toast.success('Password updated successfully!');
        resetPasswordForm();
      } else {
        toast.error(res.data.message || 'Failed to update password.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to change password. Please check your current password.';
      toast.error(msg);
      if (msg.toLowerCase().includes('current password')) {
        setChangeErrors({ currentPassword: msg });
      }
    } finally {
      setChangePwLoading(false);
    }
  };

  const handleSignOut = () => {
    dispatch(logout());
    navigate('/');
  };

  // Display fallback values safely
  const display = {
    name: customer?.name || '—',
    email: customer?.email || '—',
    phone: customer?.phone || 'Not added',
    memberSince: customer?.createdAt
      ? new Date(customer.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      : '—',
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="w-full space-y-4 sm:space-y-6">
      {/* ══════════════════════════════════════════════════════════════
          1. Luxury Hero Header & Account Status Card
      ══════════════════════════════════════════════════════════════ */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#16130E] via-[#211B13] to-[#120F0B] text-white p-4 sm:p-6 lg:p-8 shadow-md border border-[#C9A24B]/30">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-[#C9A24B]/10 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-20 w-48 h-48 rounded-full bg-[#E5C778]/5 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
          <div className="flex items-center gap-3.5 sm:gap-5 min-w-0">
            {/* Avatar Crest */}
            <div className="relative shrink-0">
              <div className="w-14 h-14 sm:w-18 sm:h-18 lg:w-20 lg:h-20 rounded-full bg-gradient-to-tr from-[#2C2418] to-[#3D3321] border-2 border-[#C9A24B]/60 flex items-center justify-center shadow-lg ring-4 ring-[#C9A24B]/15">
                <span className="font-playfair text-xl sm:text-2xl lg:text-3xl font-bold text-[#EEDAA2]">
                  {customer?.name?.[0]?.toUpperCase() || 'A'}
                </span>
              </div>
            </div>

            {/* User Greeting & Member Info */}
            <div className="min-w-0 flex-1">
              <h1 className="font-playfair text-lg sm:text-2xl lg:text-3xl font-bold tracking-tight text-white leading-tight break-words">
                {customer?.name ? `Hello, ${customer.name}` : 'Welcome back'}
              </h1>
              <p className="text-xs sm:text-sm text-neutral-300/90 mt-0.5 truncate max-w-[200px] xs:max-w-xs sm:max-w-none">
                {customer?.email}
              </p>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FAF5E8]/10 border border-[#C9A24B]/30 text-[10px] sm:text-xs font-medium text-[#EEDAA2]">
                  <Sparkles size={11} className="text-[#C9A24B] shrink-0" />
                  <span>Member since {display.memberSince}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Quick Metrics Strip */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full md:w-auto pt-1 md:pt-0 shrink-0">
            <Link
              to="/account/orders"
              className="bg-white/5 hover:bg-white/10 active:bg-white/15 border border-white/10 hover:border-[#C9A24B]/50 transition-all rounded-xl p-2.5 sm:p-3 text-center min-w-0 group"
              id="stat-orders"
            >
              <Package size={16} className="mx-auto text-[#D4B366] mb-1 group-hover:scale-110 transition-transform" />
              <div className="font-bold text-base sm:text-lg text-white tabular-nums leading-tight">{validOrdersCount}</div>
              <div className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">Orders</div>
            </Link>

            <Link
              to="/account/wishlist"
              className="bg-white/5 hover:bg-white/10 active:bg-white/15 border border-white/10 hover:border-[#C9A24B]/50 transition-all rounded-xl p-2.5 sm:p-3 text-center min-w-0 group"
              id="stat-wishlist"
            >
              <Heart size={16} className="mx-auto text-[#D4B366] mb-1 group-hover:scale-110 transition-transform" />
              <div className="font-bold text-base sm:text-lg text-white tabular-nums leading-tight">{wishlistCount}</div>
              <div className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">Wishlist</div>
            </Link>

            <Link
              to="/account/addresses"
              className="bg-white/5 hover:bg-white/10 active:bg-white/15 border border-white/10 hover:border-[#C9A24B]/50 transition-all rounded-xl p-2.5 sm:p-3 text-center min-w-0 group"
              id="stat-addresses"
            >
              <MapPin size={16} className="mx-auto text-[#D4B366] mb-1 group-hover:scale-110 transition-transform" />
              <div className="font-bold text-base sm:text-lg text-white tabular-nums leading-tight">{addressCount}</div>
              <div className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">Addresses</div>
            </Link>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          2. Personal Information Card
      ══════════════════════════════════════════════════════════════ */}
      <div className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-6 lg:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-100 pb-4 mb-5">
          <div className="min-w-0">
            <h2 className="font-playfair text-base sm:text-lg font-bold text-neutral-900 tracking-tight flex items-center gap-2">
              <User size={18} className="text-[#C9A24B] shrink-0" /> Personal Information
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">
              Your contact details used for account notifications and delivery orders.
            </p>
          </div>

          {editing ? (
            <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0 pt-1 sm:pt-0">
              <button
                type="button"
                onClick={cancelEdit}
                disabled={profileLoading}
                className="flex-1 sm:flex-none justify-center px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-xl border border-neutral-300 text-neutral-700 hover:bg-neutral-100 active:bg-neutral-200 transition-all flex items-center gap-1.5"
                id="cancel-profile-btn"
              >
                <X size={13} /> Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={profileLoading}
                className="flex-1 sm:flex-none justify-center px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-xl bg-[#17130B] text-[#F3E7C6] hover:bg-black active:scale-[0.99] transition-all flex items-center gap-1.5 shadow-xs"
                id="save-profile-btn"
              >
                {profileLoading
                  ? <div className="h-3.5 w-3.5 border-2 border-[#F3E7C6] border-t-transparent rounded-full animate-spin" />
                  : <Save size={13} />}
                {profileLoading ? 'Saving…' : 'Save'}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={startEdit}
              className="w-full sm:w-auto justify-center px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-xl border border-neutral-800 text-neutral-900 hover:bg-[#17130B] hover:text-[#F3E7C6] active:bg-[#17130B] active:text-[#F3E7C6] transition-all flex items-center gap-1.5 shrink-0 shadow-2xs"
              id="edit-profile-btn"
            >
              <Edit3 size={13} /> Edit Profile
            </button>
          )}
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          {/* Full Name */}
          <div className="bg-neutral-50/70 rounded-xl p-3.5 sm:p-4 border border-neutral-200/60">
            <div className="flex items-center gap-2 text-neutral-500 text-xs font-medium mb-1.5">
              <User size={14} className="text-[#C9A24B] shrink-0" />
              <span>Full Name</span>
            </div>
            {editing ? (
              <input
                value={form.name}
                onChange={e => setForm(f => ({ ...f, name: e.target.value.replace(/\d/g, '') }))}
                className="w-full h-11 border border-neutral-300 px-3.5 text-sm focus:outline-none focus:border-[#C9A24B] focus:ring-1 focus:ring-[#C9A24B] rounded-lg bg-white transition-all"
                id="profile-name"
                aria-label="Full Name"
              />
            ) : (
              <p className="font-semibold text-sm text-neutral-900 break-words">{display.name}</p>
            )}
          </div>

          {/* Email */}
          <div className="bg-neutral-50/70 rounded-xl p-3.5 sm:p-4 border border-neutral-200/60">
            <div className="flex items-center justify-between gap-2 text-neutral-500 text-xs font-medium mb-1.5 flex-wrap">
              <div className="flex items-center gap-1.5">
                <Mail size={14} className="text-[#C9A24B] shrink-0" />
                <span>Email Address</span>
              </div>
              <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full flex items-center gap-1">
                <CheckCircle2 size={10} /> Verified
              </span>
            </div>
            <p className="font-semibold text-sm text-neutral-900 break-all">{display.email}</p>
            {/* <p className="text-[11px] text-neutral-400 mt-1">Primary communication email</p> */}
          </div>

          {/* Phone Number */}
          <div className="bg-neutral-50/70 rounded-xl p-3.5 sm:p-4 border border-neutral-200/60">
            <div className="flex items-center gap-2 text-neutral-500 text-xs font-medium mb-1.5">
              <Phone size={14} className="text-[#C9A24B] shrink-0" />
              <span>Phone Number</span>
            </div>
            {editing ? (
              <PhoneInput
                id="profile-phone"
                name="phone"
                value={form.phone}
                onChange={(val) => setForm(f => ({ ...f, phone: val }))}
                className="w-full"
                inputClassName="h-11 py-2 text-sm rounded-lg"
              />
            ) : (
              <p className="font-semibold text-sm text-neutral-900 break-words">{display.phone}</p>
            )}
          </div>

          {/* Member Since */}
          <div className="bg-neutral-50/70 rounded-xl p-3.5 sm:p-4 border border-neutral-200/60">
            <div className="flex items-center gap-2 text-neutral-500 text-xs font-medium mb-1.5">
              <Calendar size={14} className="text-[#C9A24B] shrink-0" />
              <span>Joined Date</span>
            </div>
            <p className="font-semibold text-sm text-neutral-900">{display.memberSince}</p>
            {/* <p className="text-[11px] text-neutral-400 mt-1">Twin A Apparels client registry</p> */}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          3. Security & Password Card
      ══════════════════════════════════════════════════════════════ */}
      <div className="bg-white border border-neutral-200/80 rounded-2xl p-4 sm:p-6 lg:p-7 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-100 pb-4 mb-5">
          <div className="min-w-0">
            <h2 className="font-playfair text-base sm:text-lg font-bold text-neutral-900 tracking-tight flex items-center gap-2">
              <Lock size={18} className="text-[#C9A24B] shrink-0" /> Security & Authentication
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5 leading-relaxed">
              Manage your password and keep your credentials secure.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setShowChangePw(!showChangePw);
              if (showChangePw) resetPasswordForm();
            }}
            className="inline-flex items-center justify-center gap-2 self-start sm:self-auto px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F3E7C6] bg-[#17130B] hover:bg-black rounded-full shadow-sm transition-all active:scale-[0.98] shrink-0"
            id="profile-change-password-trigger"
          >
            <Key size={13} /> {showChangePw ? 'Close' : 'Change Password'}
          </button>
        </div>

        {!showChangePw ? (
          <div className="bg-neutral-50/70 rounded-xl p-3.5 sm:p-4 border border-neutral-200/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-xs font-medium text-neutral-500 block mb-0.5">Account Password</span>
              <span className="text-sm font-semibold tracking-widest text-neutral-800">••••••••••••</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-3 py-1 rounded-full font-medium flex items-center gap-1.5">
                <CheckCircle2 size={13} /> Secure & Protected
              </span>
            </div>
          </div>
        ) : (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleChangePassword}
            className="space-y-4 pt-1"
            noValidate
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
              {/* Current Password */}
              <div>
                <label className="block text-xs text-neutral-700 mb-1.5 font-medium" htmlFor="profile-current-password">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    id="profile-current-password"
                    type={showCurrentPw ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={e => {
                      setCurrentPassword(e.target.value);
                      if (changeErrors.currentPassword) setChangeErrors(p => ({ ...p, currentPassword: '' }));
                    }}
                    placeholder="••••••••"
                    className={`w-full h-11 border ${changeErrors.currentPassword ? 'border-red-400 focus:border-red-500' : 'border-neutral-300 focus:border-[#C9A24B]'} px-3.5 pr-10 text-sm rounded-xl focus:outline-none bg-white`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw(!showCurrentPw)}
                    className="absolute right-0 inset-y-0 w-10 flex items-center justify-center text-neutral-400 hover:text-neutral-600"
                    aria-label={showCurrentPw ? 'Hide password' : 'Show password'}
                  >
                    {showCurrentPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {changeErrors.currentPassword && (
                  <p className="text-xs text-red-500 mt-1">{changeErrors.currentPassword}</p>
                )}
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs text-neutral-700 mb-1.5 font-medium" htmlFor="profile-new-password">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="profile-new-password"
                    type={showNewPw ? 'text' : 'password'}
                    value={newPassword}
                    onChange={e => {
                      setNewPassword(e.target.value);
                      if (changeErrors.newPassword) {
                        const v = validatePassword(e.target.value);
                        setChangeErrors(p => ({ ...p, newPassword: v.isValid ? '' : v.message }));
                      }
                    }}
                    placeholder="Min. 6 characters"
                    className={`w-full h-11 border ${changeErrors.newPassword ? 'border-red-400 focus:border-red-500' : 'border-neutral-300 focus:border-[#C9A24B]'} px-3.5 pr-10 text-sm rounded-xl focus:outline-none bg-white`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw(!showNewPw)}
                    className="absolute right-0 inset-y-0 w-10 flex items-center justify-center text-neutral-400 hover:text-neutral-600"
                    aria-label={showNewPw ? 'Hide password' : 'Show password'}
                  >
                    {showNewPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {changeErrors.newPassword && (
                  <p className="text-xs text-red-500 mt-1">{changeErrors.newPassword}</p>
                )}
              </div>

              {/* Confirm New Password */}
              <div>
                <label className="block text-xs text-neutral-700 mb-1.5 font-medium" htmlFor="profile-confirm-password">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    id="profile-confirm-password"
                    type={showConfirmPw ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => {
                      setConfirmPassword(e.target.value);
                      if (changeErrors.confirmPassword) {
                        setChangeErrors(p => ({ ...p, confirmPassword: e.target.value === newPassword ? '' : 'Passwords do not match.' }));
                      }
                    }}
                    placeholder="Repeat new password"
                    className={`w-full h-11 border ${changeErrors.confirmPassword ? 'border-red-400 focus:border-red-500' : 'border-neutral-300 focus:border-[#C9A24B]'} px-3.5 pr-10 text-sm rounded-xl focus:outline-none bg-white`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw(!showConfirmPw)}
                    className="absolute right-0 inset-y-0 w-10 flex items-center justify-center text-neutral-400 hover:text-neutral-600"
                    aria-label={showConfirmPw ? 'Hide password' : 'Show password'}
                  >
                    {showConfirmPw ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
                {changeErrors.confirmPassword && (
                  <p className="text-xs text-red-500 mt-1">{changeErrors.confirmPassword}</p>
                )}
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-3">
              <button
                type="button"
                onClick={resetPasswordForm}
                disabled={changePwLoading}
                className="w-full sm:w-auto h-11 sm:h-9 px-4 text-xs font-semibold uppercase tracking-wider rounded-xl border border-neutral-300 text-neutral-700 hover:bg-neutral-100 transition-all flex items-center justify-center gap-1.5"
                id="cancel-change-pw-btn"
              >
                <X size={13} /> Cancel
              </button>
              <button
                type="submit"
                disabled={changePwLoading}
                className="w-full sm:w-auto h-11 sm:h-9 px-4 text-xs font-semibold uppercase tracking-wider rounded-xl bg-[#17130B] text-[#F3E7C6] hover:bg-black transition-all flex items-center justify-center gap-1.5 shadow-xs"
                id="save-change-pw-btn"
              >
                {changePwLoading ? (
                  <div className="h-3.5 w-3.5 border-2 border-[#F3E7C6] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save size={13} />
                )}
                {changePwLoading ? 'Updating…' : 'Update Password'}
              </button>
            </div>
          </motion.form>
        )}

        <div className="mt-4 pt-3.5 border-t border-neutral-100 flex items-start sm:items-center gap-2 text-[11px] text-neutral-400 leading-relaxed">
          <Shield size={13} className="text-[#C9A24B] shrink-0 mt-0.5 sm:mt-0" />
          <span>Encrypted with industry-standard 256-Bit SSL protocols. Your personal credentials are never shared.</span>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          4. Quick Shortcuts & Portal Highlights
      ══════════════════════════════════════════════════════════════ */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <Link
          to="/account/orders"
          className="group p-4 sm:p-5 rounded-2xl bg-white border border-neutral-200/80 hover:border-[#C9A24B] active:bg-neutral-50 shadow-xs hover:shadow-md transition-all flex items-center sm:flex-col sm:items-start justify-between sm:justify-between gap-3.5"
          id="quick-link-orders"
        >
          <div className="flex items-center sm:flex-col sm:items-start gap-3.5 sm:gap-0 min-w-0 flex-1">
            <div className="w-11 h-11 sm:w-10 sm:h-10 rounded-xl bg-[#FAF5E8] text-[#8B6E22] border border-[#E9D8A6]/60 flex items-center justify-center shrink-0 sm:mb-3 group-hover:scale-105 transition-transform shadow-2xs">
              <Package size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-playfair font-bold text-neutral-900 text-sm sm:text-base">My Orders</h3>
              <p className="text-xs text-neutral-500 mt-0.5 sm:mt-1 leading-relaxed line-clamp-1 sm:line-clamp-2">
                Track live shipments, download invoices, and initiate returns.
              </p>
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-1 text-xs font-semibold text-[#8B6E22] sm:mt-4 group-hover:translate-x-1 transition-transform">
            <span className="hidden sm:inline">View Orders</span>
            <div className="w-8 h-8 sm:w-auto sm:h-auto rounded-full bg-neutral-100 sm:bg-transparent flex items-center justify-center text-neutral-600 sm:text-[#8B6E22]">
              <ArrowRight size={14} />
            </div>
          </div>
        </Link>

        <Link
          to="/account/wishlist"
          className="group p-4 sm:p-5 rounded-2xl bg-white border border-neutral-200/80 hover:border-[#C9A24B] active:bg-neutral-50 shadow-xs hover:shadow-md transition-all flex items-center sm:flex-col sm:items-start justify-between sm:justify-between gap-3.5"
          id="quick-link-wishlist"
        >
          <div className="flex items-center sm:flex-col sm:items-start gap-3.5 sm:gap-0 min-w-0 flex-1">
            <div className="w-11 h-11 sm:w-10 sm:h-10 rounded-xl bg-[#FAF5E8] text-[#8B6E22] border border-[#E9D8A6]/60 flex items-center justify-center shrink-0 sm:mb-3 group-hover:scale-105 transition-transform shadow-2xs">
              <Heart size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-playfair font-bold text-neutral-900 text-sm sm:text-base">Saved Wishlist</h3>
              <p className="text-xs text-neutral-500 mt-0.5 sm:mt-1 leading-relaxed line-clamp-1 sm:line-clamp-2">
                Revisit your favorite designs and receive instant stock alerts.
              </p>
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-1 text-xs font-semibold text-[#8B6E22] sm:mt-4 group-hover:translate-x-1 transition-transform">
            <span className="hidden sm:inline">View Wishlist</span>
            <div className="w-8 h-8 sm:w-auto sm:h-auto rounded-full bg-neutral-100 sm:bg-transparent flex items-center justify-center text-neutral-600 sm:text-[#8B6E22]">
              <ArrowRight size={14} />
            </div>
          </div>
        </Link>

        <Link
          to="/account/addresses"
          className="group p-4 sm:p-5 rounded-2xl bg-white border border-neutral-200/80 hover:border-[#C9A24B] active:bg-neutral-50 shadow-xs hover:shadow-md transition-all flex items-center sm:flex-col sm:items-start justify-between sm:justify-between gap-3.5"
          id="quick-link-addresses"
        >
          <div className="flex items-center sm:flex-col sm:items-start gap-3.5 sm:gap-0 min-w-0 flex-1">
            <div className="w-11 h-11 sm:w-10 sm:h-10 rounded-xl bg-[#FAF5E8] text-[#8B6E22] border border-[#E9D8A6]/60 flex items-center justify-center shrink-0 sm:mb-3 group-hover:scale-105 transition-transform shadow-2xs">
              <MapPin size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-playfair font-bold text-neutral-900 text-sm sm:text-base">Saved Addresses</h3>
              <p className="text-xs text-neutral-500 mt-0.5 sm:mt-1 leading-relaxed line-clamp-1 sm:line-clamp-2">
                Maintain delivery destinations for seamless fast checkout.
              </p>
            </div>
          </div>
          <div className="shrink-0 flex items-center gap-1 text-xs font-semibold text-[#8B6E22] sm:mt-4 group-hover:translate-x-1 transition-transform">
            <span className="hidden sm:inline">Manage Addresses</span>
            <div className="w-8 h-8 sm:w-auto sm:h-auto rounded-full bg-neutral-100 sm:bg-transparent flex items-center justify-center text-neutral-600 sm:text-[#8B6E22]">
              <ArrowRight size={14} />
            </div>
          </div>
        </Link>
      </div>

      {/* ══════════════════════════════════════════════════════════════
          5. Mobile Sign Out Shortcut (Bottom Action)
      ══════════════════════════════════════════════════════════════ */}
      <div className="block md:hidden pt-2 pb-6">
        <button
          type="button"
          onClick={handleSignOut}
          className="w-full py-3.5 px-4 rounded-xl border border-red-200 bg-red-50/70 hover:bg-red-50 active:bg-red-100 text-red-600 font-semibold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors shadow-2xs active:scale-[0.99]"
          id="profile-mobile-signout"
        >
          <LogOut size={15} /> Sign Out of Account
        </button>
      </div>
    </motion.div>
  );
};

export default ProfilePage;
