import { useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import adminAbstractBg from '../assets/admin-abstract-bg.jpg';
import { NavLink, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  LayoutDashboard, Package, Tag, ShoppingBag, Users, Image, Ticket,
  Warehouse, UserCheck, BarChart3, Settings, LogOut, Menu, X,
  Store, CreditCard, Gift, MessageSquare, Globe, Bell, ShoppingCart, Star, Trash2,
  ChevronDown, ChevronRight, Truck, XCircle, MapPin, Mail, ShieldCheck, RotateCcw,
  PanelLeftClose, PanelLeftOpen
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Logo from './Logo';
import { logout } from '../redux/slices/authSlice';
import api from '../services/api';
import { checkPermission, canAccessNav } from '../utils/rbac';

const playNewOrderChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    
    // First tone (E5 - 659.25Hz)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(659.25, now);
    gain1.gain.setValueAtTime(0.15, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.3);

    // Second tone (B5 - 987.77Hz)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(987.77, now + 0.15);
    gain2.gain.setValueAtTime(0.2, now + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.15);
    osc2.stop(now + 0.55);
  } catch (err) {
    console.warn('Audio chime error:', err);
  }
};

const ORDER_SUB_ITEMS = [
  {
    to: '/orders?status=PENDING',
    status: 'PENDING',
    label: 'New Orders',
    icon: ShoppingBag,
    badgeKey: 'PENDING',
    badgeClass: 'bg-rose-100 text-rose-900 font-semibold px-2 py-0.5 rounded-full text-[11px]',
    match: (pathname, statusParam) => pathname === '/orders' && statusParam === 'PENDING'
  },
  {
    to: '/orders?status=CONFIRMED',
    status: 'CONFIRMED',
    label: 'Confirmed',
    icon: Package,
    badgeKey: 'CONFIRMED',
    badgeClass: 'bg-blue-100 text-blue-900 font-semibold px-2 py-0.5 rounded-full text-[11px]',
    match: (pathname, statusParam) => pathname === '/orders' && statusParam === 'CONFIRMED'
  },
  {
    to: '/orders?status=PROCESSING',
    status: 'PROCESSING',
    label: 'Packing',
    icon: Package,
    badgeKey: 'PROCESSING',
    badgeClass: 'bg-yellow-100 text-yellow-900 font-semibold px-2 py-0.5 rounded-full text-[11px]',
    match: (pathname, statusParam) => pathname === '/orders' && statusParam === 'PROCESSING'
  },
  {
    to: '/orders?status=SHIPPED',
    status: 'SHIPPED',
    label: 'Dispatched',
    icon: Truck,
    badgeKey: 'SHIPPED',
    badgeClass: 'bg-purple-100 text-purple-900 font-semibold px-2 py-0.5 rounded-full text-[11px]',
    match: (pathname, statusParam) => pathname === '/orders' && statusParam === 'SHIPPED'
  },
  {
    to: '/orders?status=OUT_FOR_DELIVERY',
    status: 'OUT_FOR_DELIVERY',
    label: 'Out for Delivery',
    icon: Truck,
    badgeKey: 'OUT_FOR_DELIVERY',
    badgeClass: 'bg-sky-100 text-sky-900 font-semibold px-2 py-0.5 rounded-full text-[11px]',
    match: (pathname, statusParam) => pathname === '/orders' && statusParam === 'OUT_FOR_DELIVERY'
  },
  {
    to: '/orders?status=DELIVERED',
    status: 'DELIVERED',
    label: 'Delivered',
    icon: Truck,
    badgeKey: 'DELIVERED',
    badgeClass: 'bg-emerald-100 text-emerald-900 font-semibold px-2 py-0.5 rounded-full text-[11px]',
    match: (pathname, statusParam) => pathname === '/orders' && statusParam === 'DELIVERED'
  },
];

const NAV_SECTIONS = [
  {
    heading: null,
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    heading: 'Marketing',
    items: [
      { to: '/slider-messages', label: 'Slider Messages', icon: MessageSquare },
      { to: '/banners', label: 'Banners', icon: Image },
      { to: '/coupons', label: 'Coupons', icon: Ticket },
    ],
  },
  {
    heading: 'Products',
    items: [
      { to: '/categories', label: 'Categories', icon: Tag },
      { to: '/sub-categories', label: 'Sub-Categories', icon: Tag },
      { to: '/products', label: 'Products', icon: Package },
      { to: '/variants', label: 'Variants', icon: Package },
      { to: '/stock', label: 'Stock', icon: Warehouse },
      {
        to: '/reviews',
        label: 'Product Reviews',
        icon: Star,
        badgeKey: 'PENDING_REVIEWS',
        badgeClass: 'bg-rose-100 text-rose-900 font-semibold px-2 py-0.5 rounded-full text-[11px]',
      },
      { label: 'Orders', icon: ShoppingBag, isAccordion: true },
    ],
  },
  {
    heading: 'Customers',
    items: [
      { to: '/customers', label: 'Customers', icon: Users },
      {
        to: '/contact-enquiries',
        label: 'Contact Enquiries',
        icon: Mail,
        badgeKey: 'PENDING_ENQUIRIES',
        badgeClass: 'bg-rose-100 text-rose-900 font-semibold px-2 py-0.5 rounded-full text-[11px]',
      },
    ],
  },
  {
    heading: 'Finance',
    items: [
      { to: '/payments', label: 'Payments', icon: CreditCard },
      { to: '/reports', label: 'Reports', icon: BarChart3 },
    ],
  },
  {
    heading: 'SETTINGS',
    items: [
      { to: '/settings', label: 'Store Settings', icon: Settings },
      { to: '/site-settings', label: 'Site Settings', icon: Globe },
      { to: '/roles', label: 'Roles & Permissions', icon: ShieldCheck },
      { to: '/admin-users', label: 'Admin Users', icon: Users },
    ],
  },
];

let globalSidebarScrollTop = 0;

const Sidebar = ({
  admin,
  ordersOpen,
  setOrdersOpen,
  isOrdersSectionActive,
  location,
  currentStatusParam,
  orderCounts,
  setSidebarOpen,
  handleLogout,
  navigate,
  collapsed = false,
  onToggleCollapse,
}) => {
  const navRef = useRef(null);

  useLayoutEffect(() => {
    if (navRef.current) {
      const saved = sessionStorage.getItem('admin_sidebar_scroll');
      const targetScroll = saved !== null ? Number(saved) : globalSidebarScrollTop;
      navRef.current.scrollTop = targetScroll;
    }
  });

  const handleScroll = (e) => {
    const top = e.currentTarget.scrollTop;
    globalSidebarScrollTop = top;
    try {
      sessionStorage.setItem('admin_sidebar_scroll', String(top));
    } catch {}
  };

  return (
    <aside
      className={`flex flex-col h-full bg-white/95 backdrop-blur-md border border-brand-light/90 shadow-[0_8px_30px_rgba(26,26,26,0.05)] lg:rounded-3xl transition-all duration-300 ${
        collapsed ? 'w-[76px]' : 'w-64'
      }`}
    >
      {/* Logo */}
      <div className={`py-4 border-b border-brand-light flex items-center flex-shrink-0 ${collapsed ? 'px-3 justify-center' : 'px-5 justify-between'}`}>
        {collapsed ? (
          <button
            onClick={onToggleCollapse}
            className="p-2 rounded-xl text-brand-grey hover:text-brand-gold hover:bg-brand-light/70 transition-colors"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <PanelLeftOpen size={18} />
          </button>
        ) : (
          <>
            <div>
              <Logo size="md" showText={true} />
              <p className="text-[10px] text-brand-grey mt-1 tracking-widest uppercase">Admin Panel</p>
            </div>
            {onToggleCollapse && (
              <button
                onClick={onToggleCollapse}
                className="hidden lg:flex p-1.5 rounded-xl text-brand-grey hover:text-brand-gold hover:bg-brand-light/70 transition-colors"
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
              >
                <PanelLeftClose size={17} />
              </button>
            )}
          </>
        )}
      </div>

      {/* Nav */}
      <nav
        ref={navRef}
        onScroll={handleScroll}
        className={`flex-1 overflow-y-auto py-4 ${collapsed ? 'px-2' : 'px-3'}`}
        aria-label="Admin navigation"
      >
      {NAV_SECTIONS.map((section, si) => {
        const visibleItems = section.items.filter(item => item.isAccordion ? canAccessNav(admin, '/orders') : canAccessNav(admin, item.to));
        if (visibleItems.length === 0) return null;

        return (
          <div key={si} className={si > 0 ? 'mt-3' : ''}>
            {section.heading && !collapsed && (
              <p className="px-3 py-1.5 text-[10px] font-bold text-brand-grey/80 uppercase tracking-[0.15em]">
                {section.heading}
              </p>
            )}
            {visibleItems.map((item) => {
              if (item.isAccordion) {
              return (
                <div key={item.label} className="mb-1">
                  {/* Orders Parent Toggle */}
                  <button
                    onClick={() => {
                      if (collapsed) {
                        navigate('/orders');
                        return;
                      }
                      setOrdersOpen(prev => !prev);
                      if (!isOrdersSectionActive) {
                        navigate('/orders');
                      }
                    }}
                    title={collapsed ? item.label : undefined}
                    className={`w-full flex items-center ${collapsed ? 'justify-center px-2' : 'justify-between px-3.5'} py-2.5 rounded-2xl text-sm font-medium transition-all duration-200 ${
                      isOrdersSectionActive
                        ? 'bg-gradient-to-r from-brand-gold to-[#d89b48] text-white font-semibold shadow-md shadow-brand-gold/25'
                        : 'text-brand-grey hover:bg-brand-light/70 hover:text-brand-text'
                    }`}
                    id="nav-orders-toggle"
                  >
                    <div className="flex items-center gap-3">
                      <item.icon size={18} strokeWidth={1.7} />
                      {!collapsed && <span>{item.label}</span>}
                    </div>
                    {!collapsed && (ordersOpen ? (
                      <ChevronDown size={15} className={isOrdersSectionActive ? 'text-white/90' : 'text-neutral-400'} />
                    ) : (
                      <ChevronRight size={15} className={isOrdersSectionActive ? 'text-white/90' : 'text-neutral-400'} />
                    ))}
                  </button>

                  {/* Orders Sub-Items Collapsible List */}
                  <AnimatePresence initial={false}>
                    {ordersOpen && !collapsed && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden pl-4 pr-1 py-1 space-y-0.5"
                      >
                        {ORDER_SUB_ITEMS.map(subItem => {
                          const isActive = subItem.match(location.pathname, currentStatusParam);
                          const count = orderCounts[subItem.badgeKey];
                          const SubIcon = subItem.icon;

                          return (
                            <NavLink
                              key={subItem.to}
                              to={subItem.to}
                              onClick={() => setSidebarOpen(false)}
                              className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                                isActive
                                  ? 'bg-[#FFF4F4] text-[#711425] font-semibold'
                                  : 'text-neutral-600 hover:bg-neutral-100/70 hover:text-neutral-900'
                              }`}
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <SubIcon size={15} strokeWidth={1.5} className={isActive ? 'text-[#711425]' : 'text-neutral-500'} />
                                <span className="truncate">{subItem.label}</span>
                              </div>
                              {count !== undefined && count > 0 && (
                                <span className={`text-[11px] min-w-[20px] text-center ${subItem.badgeClass}`}>
                                  {count}
                                </span>
                              )}
                            </NavLink>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            const { to, label, icon: Icon, badgeKey, badgeClass } = item;
            const itemBadgeCount = badgeKey ? orderCounts[badgeKey] : 0;
            return (
              <NavLink
                key={to}
                to={to}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  `flex items-center ${collapsed ? 'justify-center px-2' : 'justify-between px-3.5'} py-2.5 rounded-2xl text-sm font-medium mb-1 transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-gold to-[#d89b48] text-white font-semibold shadow-md shadow-brand-gold/25'
                      : 'text-brand-grey hover:bg-brand-light/70 hover:text-brand-text'
                  }`
                }
                id={`nav-${label.toLowerCase().replace(/\s+/g, '-')}`}
                onClick={() => setSidebarOpen(false)}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon size={18} strokeWidth={1.7} className="flex-shrink-0" />
                  {!collapsed && <span className="truncate">{label}</span>}
                </div>
                {!collapsed && itemBadgeCount > 0 && (
                  <span className={`text-[11px] min-w-[20px] text-center flex-shrink-0 ${badgeClass}`}>
                    {itemBadgeCount}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>
      );
    })}
    </nav>

    {/* Bottom user section */}
    <div className={`border-t border-brand-light ${collapsed ? 'p-2.5' : 'p-3.5'}`}>
      {collapsed ? (
        <div className="flex flex-col items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-brand-gold flex items-center justify-center shadow-sm" title={admin?.name || 'Admin'}>
            <span className="text-white text-xs font-bold">{admin?.name?.[0] || 'A'}</span>
          </div>
          <button
            onClick={handleLogout}
            title="Sign Out"
            className="p-2 rounded-xl text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            id="admin-logout-btn"
          >
            <LogOut size={15} />
          </button>
        </div>
      ) : (
        <div className="rounded-xl bg-brand-bg border border-brand-light p-2.5">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-xl bg-brand-gold flex items-center justify-center flex-shrink-0 shadow-sm">
              <span className="text-white text-xs font-bold">{admin?.name?.[0] || 'A'}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-brand-text truncate">{admin?.name || 'Admin'}</p>
              <p className="text-[10px] text-brand-grey truncate uppercase tracking-wider">
                {admin?.name?.toLowerCase().includes('super admin') ? 'Super Admin' : (admin?.role || 'superadmin')}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 text-xs font-medium text-red-500 hover:text-red-600 hover:bg-red-50/80 rounded-lg transition-colors py-1.5 focus-visible:outline-brand-gold"
            id="admin-logout-btn"
          >
            <LogOut size={13} /> Sign Out
          </button>
        </div>
      )}
    </div>
  </aside>
);
};

const AdminLayout = ({ children, title = '' }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { admin } = useSelector(s => s.auth);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('admin_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const toggleSidebarCollapse = () => {
    setSidebarCollapsed(prev => {
      const next = !prev;
      try { localStorage.setItem('admin_sidebar_collapsed', String(next)); } catch {}
      return next;
    });
  };
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    if (!notificationsOpen) return;
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotificationsOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') setNotificationsOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [notificationsOpen]);
  const [notifications, setNotifications] = useState([]);
  const [dismissedIds, setDismissedIds] = useState(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem('admin_dismissed_notifs') || '[]'));
    } catch { return new Set(); }
  });
  const [orderCounts, setOrderCounts] = useState({});
  const [ordersOpen, setOrdersOpen] = useState(() => {
    return location.pathname === '/orders';
  });

  const currentStatusParam = searchParams.get('status');

  const lastMaxOrderIdRef = useRef(null);

  const [globalThreshold, setGlobalThreshold] = useState(10);
  const [thresholdInput, setThresholdInput] = useState('10');
  const [savingThreshold, setSavingThreshold] = useState(false);

  const loadNotifications = useCallback(async () => {
    try {
      let threshold = 10;
      try {
        const invRes = await api.get('/settings/inventory');
        if (invRes?.data?.success && invRes?.data?.data?.globalLowStockThreshold !== undefined) {
          threshold = Number(invRes.data.data.globalLowStockThreshold);
          setGlobalThreshold(threshold);
          setThresholdInput(String(threshold));
        }
      } catch {}

      const varRes = await api.get('/variants?limit=200');
      const variants = varRes?.data?.variants || varRes?.data?.data || [];
      let savedDismissed = new Set();
      try {
        savedDismissed = new Set(JSON.parse(localStorage.getItem('admin_dismissed_notifs') || '[]'));
      } catch {}

      const lowStockNotifs = variants
        .filter(v => {
          const st = Number(v.stock ?? 0);
          return st <= threshold && !savedDismissed.has(`lowstock-${v.id}`);
        })
        .slice(0, 30)
        .map(v => {
          const st = Number(v.stock ?? 0);
          const name = v.product?.name || v.productName || v.sku || `Variant #${v.id}`;
          return {
            id: `lowstock-${v.id}`,
            type: 'low_stock',
            variantId: v.id,
            sku: v.sku || '',
            productName: v.product?.name || v.productName || '',
            text: st <= 0 ? `Out of Stock: ${name} (${v.sku || 'No SKU'})` : `Low Stock: ${name} (${v.sku || 'No SKU'})`,
            time: `Stock: ${st} units · Alert ≤ ${threshold}`,
            read: false,
          };
        });

      setNotifications(prev => {
        const orderNotifs = prev.filter(n => n.type === 'order');
        return [...orderNotifs, ...lowStockNotifs];
      });
    } catch (err) {
      console.error('Failed to load low stock notifications:', err);
    }
  }, []);

  const handleSaveThreshold = async (e) => {
    e.preventDefault();
    const val = Math.max(0, Number(thresholdInput) || 0);
    setSavingThreshold(true);
    try {
      await api.put('/settings/inventory', { globalLowStockThreshold: val });
      setGlobalThreshold(val);
      setThresholdInput(String(val));
      toast.success(`Low stock alert threshold updated to ≤ ${val} units`);
      window.dispatchEvent(new Event('adminInventoryThresholdChanged'));
      await loadNotifications();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update threshold');
    } finally {
      setSavingThreshold(false);
    }
  };

  const loadOrderCounts = useCallback(async () => {
    const nextCounts = {};
    const tasks = [];

    if (checkPermission(admin, 'view_orders')) {
      tasks.push(
        api.get('/orders/status-counts')
          .then((res) => {
            if (res.data?.success && res.data.counts) {
              Object.assign(nextCounts, res.data.counts);
            }
          })
          .catch((err) => console.error('Failed to load order status counts:', err))
      );
    }

    tasks.push(
      api.get('/reviews/admin/all?status=pending&limit=1')
        .then((res) => {
          if (res.data?.success) {
            nextCounts.PENDING_REVIEWS = Number(res.data.total || 0);
          }
        })
        .catch(() => {})
    );

    tasks.push(
      api.get('/contact-enquiries?limit=1')
        .then((res) => {
          if (res.data?.success) {
            nextCounts.PENDING_ENQUIRIES = Number(res.data.counts?.pendingCount || 0);
          }
        })
        .catch(() => {})
    );

    await Promise.all(tasks);
    setOrderCounts((prev) => ({ ...prev, ...nextCounts }));
  }, [admin]);

  const checkNewOrders = useCallback(async () => {
    if (!checkPermission(admin, 'view_orders')) return;
    try {
      const res = await api.get('/orders?limit=10');
      if (res.data.success && Array.isArray(res.data.orders) && res.data.orders.length > 0) {
        const fetchedOrders = res.data.orders;
        const highestId = Math.max(...fetchedOrders.map(o => o.id));

        // Get live dismissed/read set from localStorage
        let savedDismissed = new Set();
        try {
          savedDismissed = new Set(JSON.parse(localStorage.getItem('admin_dismissed_notifs') || '[]'));
        } catch {}

        if (lastMaxOrderIdRef.current === null) {
          lastMaxOrderIdRef.current = highestId;
        } else if (highestId > lastMaxOrderIdRef.current) {
          const newOrders = fetchedOrders.filter(o => o.id > lastMaxOrderIdRef.current && !savedDismissed.has(`order-${o.id}`))
            .sort((a, b) => b.id - a.id);
          lastMaxOrderIdRef.current = highestId;

          newOrders.forEach(o => {
            playNewOrderChime();
            toast.success(`New Order ${o.orderNumber || o.id} Received! (${o.customer?.name || o.shippingAddress?.fullName || 'Customer'} - ${o.currency || 'INR'} ${o.totalAmount})`, {
              duration: 8000,
            });

            setNotifications(prev => {
              const newNotif = {
                id: `order-${o.id}`,
                type: 'order',
                orderId: o.id,
                text: `New Order ${o.orderNumber || o.id} (${o.customer?.name || o.shippingAddress?.fullName || 'Customer'})`,
                time: `${o.currency || 'INR'} ${o.totalAmount} · ${new Date(o.createdAt).toLocaleDateString()} ${new Date(o.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
                read: false,
              };
              const filtered = prev.filter(item => item.id !== `order-${o.id}` && !savedDismissed.has(item.id));
              const orders = [newNotif, ...filtered.filter(n => n.type === 'order')].sort((a, b) => Number(b.orderId || 0) - Number(a.orderId || 0));
              const others = filtered.filter(n => n.type !== 'order');
              return [...orders, ...others];
            });
          });

          loadOrderCounts();
        }
      }
    } catch (err) {
      console.warn('Check new orders error:', err);
    }
  }, [loadOrderCounts]);

  useEffect(() => {
    loadNotifications();
    loadOrderCounts();
    checkNewOrders();

    // Poll for new incoming orders every 10 seconds to play audio chime and update toasts/badges
    const interval = setInterval(() => {
      checkNewOrders();
      loadOrderCounts();
    }, 10000);

    const handleOrderStatusChange = () => {
      loadOrderCounts();
      checkNewOrders();
      loadNotifications();
    };

    window.addEventListener('adminOrderStatusChanged', handleOrderStatusChange);
    return () => {
      clearInterval(interval);
      window.removeEventListener('adminOrderStatusChanged', handleOrderStatusChange);
    };
  }, [loadNotifications, loadOrderCounts, checkNewOrders]);

  useEffect(() => {
    loadOrderCounts();
    if (location.pathname === '/orders') {
      setOrdersOpen(true);
    }
  }, [location.pathname, location.search, loadOrderCounts]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => {
      const allIds = prev.map(n => n.id);
      setDismissedIds(existing => {
        const updated = new Set([...existing, ...allIds]);
        try {
          localStorage.setItem('admin_dismissed_notifs', JSON.stringify([...updated]));
        } catch {}
        return updated;
      });
      return [];
    });
  };

  const clearAllNotifications = () => {
    setNotifications(prev => {
      const allIds = prev.map(n => n.id);
      setDismissedIds(existingDismissed => {
        const updated = new Set([...existingDismissed, ...allIds]);
        try {
          localStorage.setItem('admin_dismissed_notifs', JSON.stringify([...updated]));
        } catch {}
        return updated;
      });
      return [];
    });
  };

  const handleNotificationClick = (n) => {
    setNotificationsOpen(false);
    setDismissedIds(prev => {
      const updated = new Set([...prev, n.id]);
      try {
        localStorage.setItem('admin_dismissed_notifs', JSON.stringify([...updated]));
      } catch {}
      return updated;
    });
    setNotifications(prev => prev.filter(item => item.id !== n.id));
    if (n.type === 'order' || n.orderId) {
      navigate('/orders');
    } else if (n.type === 'low_stock') {
      const q = n.sku || n.productName || '';
      navigate(`/stock?search=${encodeURIComponent(q)}&highlight=${n.variantId || ''}`);
    }
  };

  const handleLogout = () => { dispatch(logout()); navigate('/login'); };

  const isOrdersSectionActive = location.pathname === '/orders';

  const sidebarProps = {
    admin,
    ordersOpen,
    setOrdersOpen,
    isOrdersSectionActive,
    location,
    currentStatusParam,
    orderCounts,
    setSidebarOpen,
    handleLogout,
    navigate,
    collapsed: sidebarCollapsed,
    onToggleCollapse: toggleSidebarCollapse,
  };


  return (
    <div
      className="relative flex h-screen bg-brand-bg bg-cover bg-center bg-no-repeat overflow-hidden"
      style={{ backgroundImage: `url(${adminAbstractBg})` }}
    >
      {/* Desktop floating sidebar */}
      <div className="hidden lg:flex flex-col flex-shrink-0 p-3 pr-0">
        <Sidebar {...sidebarProps} />
      </div>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/40 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.div
              key="mobile-sidebar"
              initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }}
              transition={{ type: 'tween', duration: 0.28 }}
              className="fixed left-0 top-0 bottom-0 z-50 lg:hidden"
            >
              <Sidebar {...sidebarProps} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main content area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Floating glass top navbar */}
        <header className="mx-3 sm:mx-4 md:mx-6 mt-3 px-4 md:px-5 h-16 flex-shrink-0 flex items-center justify-between rounded-2xl bg-white/90 backdrop-blur-md border border-brand-light/90 shadow-[0_4px_20px_rgba(26,26,26,0.04)] z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 rounded-xl hover:bg-brand-light/70 hover:text-brand-gold transition-colors focus-visible:outline-brand-gold"
              aria-label="Toggle sidebar"
              id="admin-mobile-menu"
            >
              <Menu size={20} strokeWidth={1.6} />
            </button>
            <div className="flex items-center gap-2 text-xs text-brand-grey">
              <span className="hidden sm:inline font-medium text-brand-grey/80">Admin</span>
              <ChevronRight size={13} className="hidden sm:inline text-brand-grey/50" />
              <h1 className="font-playfair text-lg sm:text-xl font-bold text-brand-text tracking-tight leading-none">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <a
              href={import.meta.env.VITE_CLIENT_URL || '/'}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-brand-grey bg-white/80 border border-brand-light hover:border-brand-gold/40 hover:text-brand-gold transition-all focus-visible:outline-brand-gold"
            >
              View Store ↗
            </a>

            {/* Notification Bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => {
                  const next = !notificationsOpen;
                  setNotificationsOpen(next);
                  if (next) loadNotifications();
                }}
                className="p-2 rounded-xl text-brand-grey bg-white/80 border border-brand-light hover:border-brand-gold/40 hover:text-brand-gold transition-all focus-visible:outline-brand-gold relative flex items-center justify-center"
                aria-label="Notifications"
                id="admin-notifications-bell"
              >
                <Bell size={18} strokeWidth={1.5} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full ring-2 ring-white shadow-sm animate-pulse">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notificationsOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-80 bg-white border border-brand-light shadow-xl z-50 rounded-lg overflow-hidden"
                    >
                      <div className="flex items-center justify-between px-4 py-3 border-b border-brand-light bg-neutral-50">
                        <span className="text-xs font-bold text-neutral-900 uppercase tracking-wider">
                          Notifications {notifications.length > 0 && `(${notifications.length})`}
                        </span>
                        <div className="flex items-center gap-2">
                          {unreadCount > 0 && (
                            <button
                              onClick={markAllRead}
                              className="text-[10px] font-semibold text-brand-gold hover:underline uppercase tracking-wider bg-transparent border-none cursor-pointer"
                            >
                              Mark read
                            </button>
                          )}
                          {notifications.length > 0 && (
                            <button
                              onClick={clearAllNotifications}
                              className="text-[10px] font-semibold text-red-500 hover:text-red-700 uppercase tracking-wider bg-transparent border-none cursor-pointer flex items-center gap-1"
                            >
                              <Trash2 size={10} /> Clear
                            </button>
                          )}
                        </div>
                      </div>
                      <form onSubmit={handleSaveThreshold} className="flex items-center justify-between gap-2 px-4 py-2 border-b border-brand-light bg-amber-50/40">
                        <span className="text-[10px] font-semibold text-neutral-700 uppercase tracking-wider">
                          Alert Threshold (≤):
                        </span>
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            value={thresholdInput}
                            onKeyDown={(e) => { if (['-', 'e', 'E', '+'].includes(e.key)) e.preventDefault(); }}
                            onChange={(e) => {
                              const val = e.target.value;
                              if (val === '' || Number(val) >= 0) setThresholdInput(val);
                            }}
                            className="w-16 px-2 py-0.5 text-xs font-semibold text-neutral-900 bg-white border border-neutral-300 rounded focus:border-brand-gold outline-none text-center"
                          />
                          <button
                            type="submit"
                            disabled={savingThreshold}
                            className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-brand-gold text-white rounded hover:opacity-90 disabled:opacity-50 cursor-pointer"
                          >
                            {savingThreshold ? '...' : 'Save'}
                          </button>
                        </div>
                      </form>
                      <div className="max-h-64 overflow-y-auto divide-y divide-brand-light">
                        {notifications.length === 0 ? (
                          <div className="p-4 text-center text-xs text-brand-grey">No active stock alerts</div>
                        ) : (
                          notifications.map(n => (
                            <div
                              key={n.id}
                              onClick={() => handleNotificationClick(n)}
                              className={`p-3 text-xs transition-colors hover:bg-neutral-50/80 cursor-pointer flex gap-2 ${
                                !n.read ? 'bg-amber-50/30' : ''
                              }`}
                            >
                              <div className="flex-1">
                                <p className={`text-neutral-800 text-left ${!n.read ? 'font-medium' : ''}`}>{n.text}</p>
                                <p className="text-[10px] text-brand-grey text-left mt-0.5">{n.time}</p>
                              </div>
                              {!n.read && (
                                <div className="w-1.5 h-1.5 bg-brand-gold rounded-full self-center" />
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="w-8 h-8 rounded-full bg-brand-gold flex items-center justify-center">
              <span className="text-white text-xs font-bold">{admin?.name?.[0] || 'A'}</span>
            </div>
          </div>
        </header>

        {/* Page content — scrollable */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
