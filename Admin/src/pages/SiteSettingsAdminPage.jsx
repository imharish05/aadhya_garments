import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Save,
  Upload,
  Sparkles,
  Info,
  Layers,
  Target,
  MapPin,
  RefreshCw,
  Plus,
  Trash2,
  ExternalLink,
  X,
  CheckCircle2,
  Image as ImageIcon,
  Globe,
  Pencil,
  XCircle,
  Instagram,
  Facebook,
  Youtube,
  Linkedin,
} from 'lucide-react';

const WhatsAppLogo = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.328-1.766-.641-3.094-1.328-5.109-4.453-5.266-4.656-.156-.203-1.266-1.688-1.266-3.219 0-1.531.797-2.281 1.078-2.594.281-.313.609-.391.813-.391.203 0 .406 0 .578.016.188.016.438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.031.547-.094.203-.141.328-.297.5-.156.172-.313.391-.453.516-.156.141-.313.297-.141.594.172.297.781 1.281 1.672 2.078 1.156 1.016 2.125 1.328 2.422 1.484.297.156.469.125.641-.078.172-.203.75-.875.953-1.172.203-.297.406-.25.672-.156.266.094 1.719.813 2.016.953.297.156.5.219.578.344.078.125.078.734-.172 1.438z" />
  </svg>
);

const XLogo = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);
import AdminLayout from '../components/AdminLayout';
import AboutSectionManager from '../components/AboutSectionManager';
import CtaLinkInput from '../components/CtaLinkInput';
import api from '../services/api';
import toast from 'react-hot-toast';
import { validateImageFile } from '../utils/fileValidation';
import { getImageUrl } from '../utils/imageUrl';

const SOCIAL_PLATFORM_CONFIG = {
  whatsapp: { Icon: WhatsAppLogo, bgClass: 'bg-[#25D366] text-white' },
  instagram: { Icon: Instagram, bgClass: 'bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] text-white' },
  facebook: { Icon: Facebook, bgClass: 'bg-[#1877F2] text-white' },
  youtube: { Icon: Youtube, bgClass: 'bg-[#FF0000] text-white' },
  twitter: { Icon: XLogo, bgClass: 'bg-neutral-900 text-white' },
  linkedin: { Icon: Linkedin, bgClass: 'bg-[#0A66C2] text-white' },
  custom: { Icon: Globe, bgClass: 'bg-neutral-800 text-white' },
};

const getSocialPlatformConfig = (platform) =>
  SOCIAL_PLATFORM_CONFIG[platform?.toLowerCase()] || SOCIAL_PLATFORM_CONFIG.custom;

const TABS = [
  { id: 'about_section', label: 'Homepage About', icon: ImageIcon },
  { id: 'hero', label: 'Hero & Hang Tags', icon: Sparkles },
  { id: 'who', label: 'Who We Are & Media', icon: Info },
  { id: 'fabrics', label: 'Superior Fabrics', icon: Layers },
  { id: 'mission', label: 'Mission & Values', icon: Target },
  { id: 'contact', label: 'Contact & Office', icon: MapPin },
  { id: 'social', label: 'Social Media', icon: Globe },
];

const DEFAULT_SETTINGS = {
  hero: {
    eyebrow: 'About Twin A Apparels',
    title: 'Founded with a passion for style and comfort',
    text: "We are manufacturers and wholesale distributors of high-quality men's wear, kid's wear, shorts, cargo pants, 3/4ths and stylish T-shirts, based in Coimbatore.",
    tags: [
      { kicker: 'We are', title: 'Manufacturers', foot: 'High-quality clothing' },
      { kicker: 'We are', title: 'Wholesale distributors', foot: "Men's, kid's & more" },
      { kicker: 'Based in', title: 'Coimbatore', foot: 'Style · Comfort' },
    ],
  },
  who: {
    eyebrow: 'Who We Are',
    title: 'Manufacturers and wholesale distributors',
    text: "High-quality men's wear, kid's wear, shorts, cargo pants, 3/4ths and stylish T-shirts, made and supplied from Coimbatore.",
    imageUrl: '',
  },
  fabrics: {
    eyebrow: 'Superior Materials',
    title: 'Superior fabrics, chosen with care',
    text: 'We use superior fabrics to ensure durability, comfort, and the latest trends for our customers.',
    list: ['2-way Lycra', 'NS Fabric', 'Loopknit', 'Pure Cotton', 'Muslin'],
    images: {},
  },
  mission:
    'To deliver exceptional clothing that combines **modern fashion** with **unmatched comfort**, while maintaining the **highest standards** of quality and affordability.',
  missionTitle: 'Our mission',
  valuesTitle: 'What we stand for',
  values: ['Style', 'Comfort', 'Quality', 'Affordability', 'Durability', 'Modern fashion', 'Latest trends'],
  missionImages: {
    main: '',
    accent: '',
  },
  contact: {
    eyebrow: 'Wholesale & Retail Inquiries',
    title: 'Get in touch',
    text: "Men's wear, kid's wear and ladies' wear, all in one place. We welcome wholesale partners, distributors, and bulk custom inquiries.",
    button: 'Contact us',
    to: '/contact',
  },
  office: {
    label: 'Manufacturing & Office',
    address: [
      '6/154, 2nd Street, Radhithya Avenue,',
      'Checkpost, Kinathukadavu - Pollachi Main Road,',
      'Coimbatore - 642109',
    ],
    phone: '+91 98765 43210',
    email: 'info@twinaapparels.com',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=6%2F154%2C+2nd+Street%2C+Radhithya+Avenue%2C+Checkpost%2C+Kinathukadavu+-+Pollachi+Main+Road%2C+Coimbatore+-+642109',
  },
  socialMedia: {
    whatsapp: 'https://wa.me/919080706278',
    instagram: '',
    facebook: '',
    youtube: '',
    twitter: '',
  },
};

const SiteSettingsAdminPage = () => {
  const [activeTab, setActiveTab] = useState('about_section');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  // New item inputs
  const [newFabric, setNewFabric] = useState('');
  const [newValue, setNewValue] = useState('');

  // Who We Are image states
  const [whoImageFile, setWhoImageFile] = useState(null);
  const [fabricImageFiles, setFabricImageFiles] = useState({});
  const [fabricImagePreviews, setFabricImagePreviews] = useState({});
  const [socialLogoFiles, setSocialLogoFiles] = useState({});
  const [socialLogoPreviews, setSocialLogoPreviews] = useState({});
  const [socialModalOpen, setSocialModalOpen] = useState(false);
  const [editingSocialIdx, setEditingSocialIdx] = useState(null);
  const [socialForm, setSocialForm] = useState({
    platform: 'whatsapp',
    label: '',
    url: '',
    logoUrl: '',
    isActive: true,
    file: null,
    preview: '',
  });
  const [whoImagePreview, setWhoImagePreview] = useState('');
  const [whoDragging, setWhoDragging] = useState(false);
  const whoFileRef = useRef(null);

  // Mission Main image states
  const [missionMainFile, setMissionMainFile] = useState(null);
  const [missionMainPreview, setMissionMainPreview] = useState('');
  const [missionMainDragging, setMissionMainDragging] = useState(false);
  const missionMainRef = useRef(null);

  // Mission Accent image states
  const [missionAccentFile, setMissionAccentFile] = useState(null);
  const [missionAccentPreview, setMissionAccentPreview] = useState('');
  const [missionAccentDragging, setMissionAccentDragging] = useState(false);
  const missionAccentRef = useRef(null);

  // Fetch Site Settings from backend
  const loadSettings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/site-settings/about');
      if (res.data && res.data.success) {
        const d = res.data.data;
        setSettings({
          hero: {
            eyebrow: d.hero?.eyebrow || DEFAULT_SETTINGS.hero.eyebrow,
            title: d.hero?.title || DEFAULT_SETTINGS.hero.title,
            text: d.hero?.text || DEFAULT_SETTINGS.hero.text,
            tags: d.hero?.tags?.length ? d.hero.tags : DEFAULT_SETTINGS.hero.tags,
          },
          who: {
            eyebrow: d.who?.eyebrow || DEFAULT_SETTINGS.who.eyebrow,
            title: d.who?.title || DEFAULT_SETTINGS.who.title,
            text: d.who?.text || DEFAULT_SETTINGS.who.text,
            imageUrl: d.who?.imageUrl || '',
          },
          fabrics: {
            eyebrow: d.fabrics?.eyebrow || DEFAULT_SETTINGS.fabrics.eyebrow,
            title: d.fabrics?.title || DEFAULT_SETTINGS.fabrics.title,
            text: d.fabrics?.text || DEFAULT_SETTINGS.fabrics.text,
            list: d.fabrics?.list?.length ? d.fabrics.list : DEFAULT_SETTINGS.fabrics.list,
            images: d.fabrics?.images || {},
          },
          mission: d.mission || DEFAULT_SETTINGS.mission,
          missionTitle: d.missionTitle || DEFAULT_SETTINGS.missionTitle,
          valuesTitle: d.valuesTitle || DEFAULT_SETTINGS.valuesTitle,
          values: d.values?.length ? d.values : DEFAULT_SETTINGS.values,
          missionImages: {
            main: d.missionImages?.main || '',
            accent: d.missionImages?.accent || '',
          },
          contact: {
            eyebrow: d.contact?.eyebrow || DEFAULT_SETTINGS.contact.eyebrow,
            title: d.contact?.title || DEFAULT_SETTINGS.contact.title,
            text: d.contact?.text || DEFAULT_SETTINGS.contact.text,
            button: d.contact?.button || DEFAULT_SETTINGS.contact.button,
            to: d.contact?.to || DEFAULT_SETTINGS.contact.to,
          },
          socialMedia: {
            whatsapp: d.socialMedia?.whatsapp ?? DEFAULT_SETTINGS.socialMedia.whatsapp,
            instagram: d.socialMedia?.instagram || '',
            facebook: d.socialMedia?.facebook || '',
            youtube: d.socialMedia?.youtube || '',
            twitter: d.socialMedia?.twitter || '',
            custom: Array.isArray(d.socialMedia?.custom) ? d.socialMedia.custom : [],
            links: Array.isArray(d.socialMedia?.links)
              ? d.socialMedia.links
              : DEFAULT_SETTINGS.socialMedia.links,
          },
          office: {
            label: d.office?.label || DEFAULT_SETTINGS.office.label,
            phone: d.office?.phone || DEFAULT_SETTINGS.office.phone,
            email: d.office?.email || DEFAULT_SETTINGS.office.email,
            mapsUrl: d.office?.mapsUrl || DEFAULT_SETTINGS.office.mapsUrl,
            address: Array.isArray(d.office?.address)
              ? d.office.address
              : (typeof d.office?.address === 'string'
                  ? d.office.address.split('\n').filter(Boolean)
                  : DEFAULT_SETTINGS.office.address),
          },
        });
        setWhoImagePreview(d.who?.imageUrl || '');
        setMissionMainPreview(d.missionImages?.main || '');
        setMissionAccentPreview(d.missionImages?.accent || '');
      }
    } catch (err) {
      toast.error('Failed to load site settings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  // Generic image picker handler
  const processImagePicker = (eOrFile, setFile, setPreview, ref, options = {}) => {
    const file = eOrFile instanceof File ? eOrFile : eOrFile.target?.files?.[0];
    if (file) {
      const val = validateImageFile(file, { maxSizeMB: 5 });
      if (!val.isValid) {
        toast.error(val.error);
        if (ref?.current) ref.current.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        if (options.requireSquare) {
          const img = new Image();
          img.onload = () => {
            const ratio = img.width / img.height;
            if (Math.abs(ratio - 1) > 0.05) {
              toast.error(`Image must have a 1:1 square aspect ratio (uploaded: ${img.width}×${img.height}px).`);
              if (ref?.current) ref.current.value = '';
              return;
            }
            setFile(file);
            setPreview(reader.result);
          };
          img.onerror = () => {
            toast.error('Unable to read image dimensions.');
            if (ref?.current) ref.current.value = '';
          };
          img.src = reader.result;
        } else {
          setFile(file);
          setPreview(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Fabric list management
  const handleAddFabric = (e) => {
    e.preventDefault();
    const trimmed = newFabric.trim();
    if (!trimmed) return;
    if (settings.fabrics.list.includes(trimmed)) {
      toast.error('Fabric already exists in list');
      return;
    }
    setSettings((prev) => ({
      ...prev,
      fabrics: { ...prev.fabrics, list: [...prev.fabrics.list, trimmed] },
    }));
    setNewFabric('');
  };

  const handleRemoveFabric = (fabricToRemove) => {
    if (settings.fabrics.list.length <= 1) {
      toast.error('Keep at least one fabric in the list');
      return;
    }
    setSettings((prev) => ({
      ...prev,
      fabrics: {
        ...prev.fabrics,
        list: prev.fabrics.list.filter((f) => f !== fabricToRemove),
      },
    }));
  };

  // Values list management
  const handleAddValue = (e) => {
    e.preventDefault();
    const trimmed = newValue.trim();
    if (!trimmed) return;
    if (settings.values.includes(trimmed)) {
      toast.error('Value already exists in list');
      return;
    }
    setSettings((prev) => ({
      ...prev,
      values: [...prev.values, trimmed],
    }));
    setNewValue('');
  };

  const handleRemoveValue = (valueToRemove) => {
    if (settings.values.length <= 1) {
      toast.error('Keep at least one core value');
      return;
    }
    setSettings((prev) => ({
      ...prev,
      values: prev.values.filter((v) => v !== valueToRemove),
    }));
  };

  // Hang tag updates
  const handleTagChange = (index, field, value) => {
    const nextTags = [...settings.hero.tags];
    nextTags[index] = { ...nextTags[index], [field]: value };
    setSettings((prev) => ({
      ...prev,
      hero: { ...prev.hero, tags: nextTags },
    }));
  };

  const handleAddTag = () => {
    if (settings.hero.tags.length >= 8) {
      toast.error('Maximum 8 hang tags recommended');
      return;
    }
    setSettings((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        tags: [
          ...prev.hero.tags,
          { kicker: '', title: '', foot: '' },
        ],
      },
    }));
  };

  const handleRemoveTag = (index) => {
    if (settings.hero.tags.length <= 1) {
      toast.error('Keep at least 1 hang tag');
      return;
    }
    setSettings((prev) => ({
      ...prev,
      hero: {
        ...prev.hero,
        tags: prev.hero.tags.filter((_, i) => i !== index),
      },
    }));
  };

  // Validation
  const validateForm = () => {
    if (!settings.hero.title?.trim()) {
      toast.error('Hero title is required');
      setActiveTab('hero');
      return false;
    }
    if (!settings.hero.text?.trim()) {
      toast.error('Hero introductory text is required');
      setActiveTab('hero');
      return false;
    }
    if (!settings.who.title?.trim()) {
      toast.error('Who We Are section title is required');
      setActiveTab('who');
      return false;
    }
    if (!settings.who.text?.trim()) {
      toast.error('Who We Are narrative is required');
      setActiveTab('who');
      return false;
    }
    if (!settings.fabrics.list?.length) {
      toast.error('Add at least one fabric to the list');
      setActiveTab('fabrics');
      return false;
    }
    if (!settings.mission?.trim()) {
      toast.error('Mission statement is required');
      setActiveTab('mission');
      return false;
    }
    if (!settings.values?.length) {
      toast.error('Add at least one core value');
      setActiveTab('mission');
      return false;
    }
    return true;
  };

  // Save Settings
  const handleSave = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSaving(true);
    setUploadProgress(0);
    try {
      const fd = new FormData();
      fd.append('data', JSON.stringify(settings));

      if (whoImageFile) fd.append('whoImage', whoImageFile);
      Object.entries(fabricImageFiles).forEach(([fabricName, file]) => {
        if (file) fd.append(`fabricImage_${fabricName}`, file);
      });
      Object.entries(socialLogoFiles).forEach(([idx, file]) => {
        if (file) fd.append(`socialLinkLogo_${idx}`, file);
      });
      if (missionMainFile) fd.append('missionMain', missionMainFile);
      if (missionAccentFile) fd.append('missionAccent', missionAccentFile);

      const res = await api.post('/site-settings/about', fd, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (pe) => {
          if (pe.total) {
            setUploadProgress(Math.round((pe.loaded / pe.total) * 100));
          }
        },
      });

      if (res.data && res.data.success) {
        toast.success('Site settings saved successfully!');
        const savedData = res.data.data;
        setSettings(savedData);
        setWhoImagePreview(savedData.who?.imageUrl || '');
        setMissionMainPreview(savedData.missionImages?.main || '');
        setMissionAccentPreview(savedData.missionImages?.accent || '');
        setWhoImageFile(null);
        setFabricImageFiles({});
        setFabricImagePreviews({});
        setSocialLogoFiles({});
        setSocialLogoPreviews({});
        setMissionMainFile(null);
        setMissionAccentFile(null);
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to save settings';
      toast.error(errMsg);
      console.error(err);
    } finally {
      setSaving(false);
      setUploadProgress(null);
    }
  };

  if (loading) {
    return (
      <AdminLayout title="Site Settings">
        <div className="flex h-[60vh] items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <RefreshCw className="animate-spin text-brand-gold" size={32} />
            <span className="text-sm text-brand-grey">Loading site settings...</span>
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Site Settings">
      <div className="space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-brand-light shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-brand-gold" />
              <span className="text-xs font-semibold uppercase tracking-widest text-brand-gold">
                Brand Content Management
              </span>
            </div>
            <h2 className="text-2xl font-playfair font-bold text-brand-text mt-1">
              About Page & Website Content
            </h2>
            <p className="text-xs text-brand-grey mt-1">
              Configure every heading, text, badge, fabric, value, image, and office detail on the About page.
            </p>
          </div>

          <a
            href="http://localhost:5173/about"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-brand-gold/30 text-brand-gold hover:bg-amber-50/50 transition-colors w-fit"
          >
            <span>Preview About Page</span>
            <ExternalLink size={14} />
          </a>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-brand-light overflow-x-auto scrollbar-none" role="tablist">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-5 py-3.5 text-sm font-medium border-b-2 whitespace-nowrap transition-all ${
                activeTab === id
                  ? 'border-brand-gold text-brand-gold bg-amber-50/30'
                  : 'border-transparent text-brand-grey hover:text-brand-text hover:bg-neutral-50/50'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'about_section' ? (
          <AboutSectionManager />
        ) : (
        <form onSubmit={handleSave} className="space-y-6">
          <AnimatePresence mode="wait">
            {/* ── TAB 1: HERO & HANG TAGS ────────────────────────────────── */}
            {activeTab === 'hero' && (
              <motion.div
                key="hero"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="bg-white rounded-2xl border border-brand-light shadow-sm p-6 space-y-4">
                  <div className="border-b border-brand-light pb-3">
                    <h3 className="text-base font-semibold text-brand-text">Hero Section Copy</h3>
                    <p className="text-xs text-brand-grey mt-0.5">
                      Top banner introductory text and branding eyebrow.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Eyebrow Label
                      </label>
                      <input
                        type="text"
                        value={settings.hero.eyebrow}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            hero: { ...settings.hero, eyebrow: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="About Twin A Apparels"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Hero Main Title <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={settings.hero.title}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            hero: { ...settings.hero, title: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="Founded with a passion for style and comfort"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Hero Introductory Description <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={settings.hero.text}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            hero: { ...settings.hero, text: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold leading-relaxed"
                        placeholder="We are manufacturers and wholesale distributors of high-quality..."
                      />
                    </div>
                  </div>
                </div>

                {/* Hang Tags Editor */}
                <div className="bg-white rounded-2xl border border-brand-light shadow-sm p-6 space-y-4">
                  <div className="flex items-center justify-between border-b border-brand-light pb-3">
                    <div>
                      <h3 className="text-base font-semibold text-brand-text">Hero Hang Tags (Badges)</h3>
                      <p className="text-xs text-brand-grey mt-0.5">
                        Clothing label hang tags dangling from the stitched gold thread.
                      </p>
                    </div>
                    {settings.hero.tags.length < 8 && (
                      <button
                        type="button"
                        onClick={handleAddTag}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 bg-amber-50 text-brand-gold rounded-lg hover:bg-amber-100/70 transition-colors"
                      >
                        <Plus size={14} /> Add Tag
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {settings.hero.tags.map((tag, idx) => (
                      <div
                        key={idx}
                        className="border border-brand-light rounded-xl p-4 bg-neutral-50/50 space-y-3 relative group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-brand-gold uppercase tracking-wider">
                            Hang Tag #{idx + 1}
                          </span>
                          {settings.hero.tags.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveTag(idx)}
                              className="text-neutral-400 hover:text-rose-500 p-1 transition-colors"
                              title="Delete tag"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-brand-grey mb-1">
                            Kicker (e.g. We are / Based in)
                          </label>
                          <input
                            type="text"
                            value={tag.kicker}
                            onChange={(e) => handleTagChange(idx, 'kicker', e.target.value)}
                            className="w-full border border-brand-light bg-white px-2.5 py-1.5 rounded-lg text-xs focus:outline-none focus:border-brand-gold"
                            placeholder="We are"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-brand-grey mb-1">
                            Tag Title (Main)
                          </label>
                          <input
                            type="text"
                            value={tag.title}
                            onChange={(e) => handleTagChange(idx, 'title', e.target.value)}
                            className="w-full border border-brand-light bg-white px-2.5 py-1.5 rounded-lg text-xs font-medium focus:outline-none focus:border-brand-gold"
                            placeholder="Manufacturers"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-brand-grey mb-1">
                            Footer Note
                          </label>
                          <input
                            type="text"
                            value={tag.foot}
                            onChange={(e) => handleTagChange(idx, 'foot', e.target.value)}
                            className="w-full border border-brand-light bg-white px-2.5 py-1.5 rounded-lg text-xs focus:outline-none focus:border-brand-gold"
                            placeholder="High-quality clothing"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── TAB 2: WHO WE ARE & MEDIA ──────────────────────────────── */}
            {activeTab === 'who' && (
              <motion.div
                key="who"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="bg-white rounded-2xl border border-brand-light shadow-sm p-6 space-y-6">
                  <div className="border-b border-brand-light pb-3">
                    <h3 className="text-base font-semibold text-brand-text">Company Story & Profile</h3>
                    <p className="text-xs text-brand-grey mt-0.5">
                      Section highlighting who Twin A Apparels is, where we manufacture, and what we distribute.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Section Eyebrow Badge
                      </label>
                      <input
                        type="text"
                        value={settings.who.eyebrow}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            who: { ...settings.who, eyebrow: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="Who We Are"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Section Heading <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={settings.who.title}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            who: { ...settings.who, title: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="Manufacturers and wholesale distributors"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Story & Manufacturing Narrative <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={settings.who.text}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            who: { ...settings.who, text: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold leading-relaxed"
                        placeholder="High-quality men's wear, kid's wear, shorts, cargo pants, 3/4ths and stylish T-shirts, made and supplied from Coimbatore."
                      />
                    </div>
                  </div>

                  {/* Who We Are Photo Upload */}
                  <div className="border-t border-brand-light pt-6 space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-0.5">
                        Company Banner / Profile Photo (Optional)
                      </label>
                      <p className="text-[11px] text-brand-grey">
                        Displayed in a curved arch frame next to the company story. PNG, JPG, or WebP up to 5MB.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
                      <div
                        onClick={() => whoFileRef.current?.click()}
                        onDragEnter={(e) => { e.preventDefault(); setWhoDragging(true); }}
                        onDragOver={(e) => { e.preventDefault(); setWhoDragging(true); }}
                        onDragLeave={(e) => { e.preventDefault(); setWhoDragging(false); }}
                        onDrop={(e) => {
                          e.preventDefault();
                          setWhoDragging(false);
                          if (e.dataTransfer.files?.[0]) {
                            processImagePicker(e.dataTransfer.files[0], setWhoImageFile, setWhoImagePreview, whoFileRef);
                          }
                        }}
                        className={`border-2 border-dashed rounded-2xl p-6 transition-all flex flex-col items-center justify-center text-center h-48 cursor-pointer ${
                          whoDragging
                            ? 'border-brand-gold bg-amber-50/20 scale-98'
                            : 'border-brand-light hover:border-brand-gold hover:bg-amber-50/10'
                        }`}
                      >
                        <Upload className="w-8 h-8 text-brand-grey mb-2" />
                        <span className="text-xs font-medium text-brand-text">
                          Upload Company Photo
                        </span>
                        <span className="text-[10px] text-brand-grey mt-1">
                          PNG, JPG or WebP (Max 5MB)
                        </span>
                        <input
                          type="file"
                          ref={whoFileRef}
                          onChange={(e) => processImagePicker(e, setWhoImageFile, setWhoImagePreview, whoFileRef)}
                          accept="image/*"
                          className="hidden"
                        />
                      </div>

                      <div className="md:col-span-2">
                        <div className="border border-brand-light rounded-2xl h-48 overflow-hidden bg-neutral-50 flex items-center justify-center relative">
                          {whoImagePreview ? (
                            <>
                              <img
                                src={whoImagePreview.startsWith('data:') ? whoImagePreview : getImageUrl(whoImagePreview)}
                                alt="Company Story Banner Preview"
                                className="w-full h-full object-cover"
                              />
                              <div className="absolute top-3 right-3 flex items-center gap-2">
                                {whoImageFile && (
                                  <span className="bg-brand-gold text-white text-[10px] font-semibold px-2 py-0.5 rounded-full shadow">
                                    New File Ready
                                  </span>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setWhoImageFile(null);
        setFabricImageFiles({});
        setFabricImagePreviews({});
        setSocialLogoFiles({});
        setSocialLogoPreviews({});
                                    setWhoImagePreview('');
                                    setSettings(prev => ({ ...prev, who: { ...prev.who, imageUrl: '' } }));
                                    if (whoFileRef.current) whoFileRef.current.value = '';
                                  }}
                                  className="bg-black/70 hover:bg-rose-600 text-white p-1.5 rounded-full transition-colors"
                                  title="Remove image"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </>
                          ) : (
                            <div className="text-center p-4">
                              <ImageIcon className="mx-auto text-neutral-300 mb-1" size={24} />
                              <span className="text-xs text-brand-grey block">
                                No custom photo uploaded.
                              </span>
                              <span className="text-[10px] text-brand-grey/80">
                                Section displays clean text-only layout when empty.
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── TAB 3: SUPERIOR FABRICS ───────────────────────────────── */}
            {activeTab === 'fabrics' && (
              <motion.div
                key="fabrics"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="bg-white rounded-2xl border border-brand-light shadow-sm p-6 space-y-6">
                  <div className="border-b border-brand-light pb-3">
                    <h3 className="text-base font-semibold text-brand-text">Our Fabrics Showcase</h3>
                    <p className="text-xs text-brand-grey mt-0.5">
                      Highlight the superior fabrics crafted into garments for durability, comfort, and trends.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Section Eyebrow Badge
                      </label>
                      <input
                        type="text"
                        value={settings.fabrics.eyebrow}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            fabrics: { ...settings.fabrics, eyebrow: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="Superior Materials"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Section Title
                      </label>
                      <input
                        type="text"
                        value={settings.fabrics.title}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            fabrics: { ...settings.fabrics, title: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="Superior fabrics, chosen with care"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Section Subtitle / Description
                      </label>
                      <input
                        type="text"
                        value={settings.fabrics.text}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            fabrics: { ...settings.fabrics, text: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="We use superior fabrics to ensure durability, comfort, and the latest trends..."
                      />
                    </div>
                  </div>

                  {/* Fabrics Tag Manager */}
                  <div className="border-t border-brand-light pt-6 space-y-3">
                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1">
                        Active Fabrics ({settings.fabrics.list.length})
                      </label>
                      <p className="text-[11px] text-brand-grey mb-3">
                        Fabric photos in the client directory automatically map by name (e.g. 2-way Lycra, Loopknit, NS Fabric, Pure Cotton).
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4 rounded-xl bg-neutral-50/70 border border-brand-light min-h-[70px]">
                      {settings.fabrics.list.map((fabric) => {
                        const previewSrc = fabricImagePreviews[fabric] || (settings.fabrics.images?.[fabric] ? getImageUrl(settings.fabrics.images[fabric]) : '');
                        return (
                          <div
                            key={fabric}
                            className="flex items-center gap-3 bg-white border border-brand-gold/40 text-brand-text p-2.5 rounded-xl shadow-xs"
                          >
                            <div className="h-12 w-12 rounded-lg overflow-hidden bg-neutral-100 border border-brand-light shrink-0 flex items-center justify-center">
                              {previewSrc ? (
                                <img src={previewSrc} alt={fabric} className="h-full w-full object-cover" />
                              ) : (
                                <ImageIcon size={16} className="text-neutral-300" />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold truncate">{fabric}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <label className="text-[10px] font-medium text-brand-gold hover:underline cursor-pointer">
                                  {previewSrc ? 'Change Image' : 'Upload Image'}
                                  <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => {
                                      const file = e.target.files?.[0];
                                      if (!file) return;
                                      setFabricImageFiles((prev) => ({ ...prev, [fabric]: file }));
                                      const reader = new FileReader();
                                      reader.onload = () => {
                                        setFabricImagePreviews((prev) => ({ ...prev, [fabric]: reader.result }));
                                      };
                                      reader.readAsDataURL(file);
                                    }}
                                  />
                                </label>
                                {previewSrc && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setFabricImageFiles((prev) => {
                                        const next = { ...prev };
                                        delete next[fabric];
                                        return next;
                                      });
                                      setFabricImagePreviews((prev) => {
                                        const next = { ...prev };
                                        delete next[fabric];
                                        return next;
                                      });
                                      setSettings((prev) => {
                                        const nextImages = { ...(prev.fabrics.images || {}) };
                                        delete nextImages[fabric];
                                        return { ...prev, fabrics: { ...prev.fabrics, images: nextImages } };
                                      });
                                    }}
                                    className="text-[10px] text-rose-500 hover:underline"
                                  >
                                    Remove
                                  </button>
                                )}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveFabric(fabric)}
                              className="text-neutral-400 hover:text-rose-500 p-1 shrink-0"
                              title={`Remove ${fabric}`}
                            >
                              <X size={14} />
                            </button>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex gap-2 max-w-md pt-1">
                      <input
                        type="text"
                        value={newFabric}
                        onChange={(e) => setNewFabric(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddFabric(e);
                          }
                        }}
                        className="flex-1 border border-brand-light px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-brand-gold"
                        placeholder="Add new fabric name (e.g. Linen Blend)..."
                      />
                      <button
                        type="button"
                        onClick={handleAddFabric}
                        className="px-4 py-2 bg-brand-gold text-black rounded-lg text-xs font-semibold hover:bg-amber-400 transition-colors inline-flex items-center gap-1"
                      >
                        <Plus size={14} /> Add
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── TAB 4: MISSION & CORE VALUES ──────────────────────────── */}
            {activeTab === 'mission' && (
              <motion.div
                key="mission"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Mission Text & Title */}
                <div className="bg-white rounded-2xl border border-brand-light shadow-sm p-6 space-y-4">
                  <div className="border-b border-brand-light pb-3">
                    <h3 className="text-base font-semibold text-brand-text">Mission Statement</h3>
                    <p className="text-xs text-brand-grey mt-0.5">
                      Core brand philosophy. Wrap phrases in <code className="bg-neutral-100 px-1 py-0.5 rounded text-amber-700 font-mono">**double asterisks**</code> to emphasize them with a gold italic style.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Mission Heading Title
                      </label>
                      <input
                        type="text"
                        value={settings.missionTitle}
                        onChange={(e) => setSettings({ ...settings, missionTitle: e.target.value })}
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="Our mission"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Values Subheading Title
                      </label>
                      <input
                        type="text"
                        value={settings.valuesTitle}
                        onChange={(e) => setSettings({ ...settings, valuesTitle: e.target.value })}
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="What we stand for"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Mission Statement Text <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={settings.mission}
                        onChange={(e) =>
                          setSettings({ ...settings, mission: e.target.value })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold leading-relaxed"
                        placeholder="To deliver exceptional clothing that combines **modern fashion** with **unmatched comfort**..."
                      />
                    </div>
                  </div>

                  {/* Live Highlight Preview */}
                  <div className="p-4 bg-[#FBF7EE] rounded-xl border border-[#BEA266]/40">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A5F28] block mb-1.5">
                      Live Accent Preview
                    </span>
                    <p className="font-playfair text-base sm:text-lg text-black leading-relaxed">
                      {settings.mission.split('**').map((part, i) =>
                        i % 2 === 1 ? (
                          <span
                            key={i}
                            className="font-medium text-[#7A5F28] italic px-1"
                          >
                            {part}
                          </span>
                        ) : (
                          <span key={i}>{part}</span>
                        )
                      )}
                    </p>
                  </div>
                </div>

                {/* Mission Collage Images */}
                <div className="bg-white rounded-2xl border border-brand-light shadow-sm p-6 space-y-4">
                  <div className="border-b border-brand-light pb-3">
                    <h3 className="text-base font-semibold text-brand-text">Mission Section Collage Images</h3>
                    <p className="text-xs text-brand-grey mt-0.5">
                      The large craftsmanship photo and smaller overlapping framed detail photo on the About page.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Main Craftsmanship Image */}
                    <div className="border border-brand-light rounded-xl p-4 bg-neutral-50/50 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-brand-text">
                          Main Collage Photo (Large)
                        </span>
                        <span className="text-[10px] font-semibold text-brand-gold bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full">
                          1:1 Square
                        </span>
                      </div>
                      <div
                        onClick={() => missionMainRef.current?.click()}
                        onDragEnter={(e) => { e.preventDefault(); setMissionMainDragging(true); }}
                        onDragOver={(e) => { e.preventDefault(); setMissionMainDragging(true); }}
                        onDragLeave={(e) => { e.preventDefault(); setMissionMainDragging(false); }}
                        onDrop={(e) => {
                          e.preventDefault();
                          setMissionMainDragging(false);
                          if (e.dataTransfer.files?.[0]) {
                            processImagePicker(e.dataTransfer.files[0], setMissionMainFile, setMissionMainPreview, missionMainRef, { requireSquare: true });
                          }
                        }}
                        className={`border-2 border-dashed rounded-xl w-48 aspect-square mx-auto flex flex-col items-center justify-center cursor-pointer transition-all ${
                          missionMainDragging
                            ? 'border-brand-gold bg-amber-50/20'
                            : 'border-brand-light hover:border-brand-gold'
                        }`}
                      >
                        {missionMainPreview ? (
                          <div className="relative h-full w-full overflow-hidden rounded-lg group">
                            <img
                              src={missionMainPreview.startsWith('data:') ? missionMainPreview : getImageUrl(missionMainPreview)}
                              alt="Mission Main Preview"
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setMissionMainFile(null);
                                setMissionMainPreview('');
                                setSettings(prev => ({
                                  ...prev,
                                  missionImages: { ...prev.missionImages, main: '' },
                                }));
                                if (missionMainRef.current) missionMainRef.current.value = '';
                              }}
                              className="absolute top-2 right-2 bg-black/70 hover:bg-rose-600 text-white p-1 rounded-full"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ) : (
                          <div className="text-center p-2">
                            <Upload className="mx-auto text-brand-grey mb-1" size={20} />
                            <span className="text-[11px] font-medium text-brand-text block">Click or Drop Main Photo</span>
                            <span className="text-[9px] text-brand-grey">1:1 square required • Falls back to Loopknit</span>
                          </div>
                        )}
                        <input
                          type="file"
                          ref={missionMainRef}
                          onChange={(e) => processImagePicker(e, setMissionMainFile, setMissionMainPreview, missionMainRef, { requireSquare: true })}
                          accept="image/*"
                          className="hidden"
                        />
                      </div>
                    </div>

                    {/* Accent Detail Image */}
                    <div className="border border-brand-light rounded-xl p-4 bg-neutral-50/50 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-brand-text">
                          Accent Detail Photo (Overlapping)
                        </span>
                        <span className="text-[10px] font-semibold text-brand-gold bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-full">
                          1:1 Square
                        </span>
                      </div>
                      <div
                        onClick={() => missionAccentRef.current?.click()}
                        onDragEnter={(e) => { e.preventDefault(); setMissionAccentDragging(true); }}
                        onDragOver={(e) => { e.preventDefault(); setMissionAccentDragging(true); }}
                        onDragLeave={(e) => { e.preventDefault(); setMissionAccentDragging(false); }}
                        onDrop={(e) => {
                          e.preventDefault();
                          setMissionAccentDragging(false);
                          if (e.dataTransfer.files?.[0]) {
                            processImagePicker(e.dataTransfer.files[0], setMissionAccentFile, setMissionAccentPreview, missionAccentRef, { requireSquare: true });
                          }
                        }}
                        className={`border-2 border-dashed rounded-xl w-48 aspect-square mx-auto flex flex-col items-center justify-center cursor-pointer transition-all ${
                          missionAccentDragging
                            ? 'border-brand-gold bg-amber-50/20'
                            : 'border-brand-light hover:border-brand-gold'
                        }`}
                      >
                        {missionAccentPreview ? (
                          <div className="relative h-full w-full overflow-hidden rounded-lg group">
                            <img
                              src={missionAccentPreview.startsWith('data:') ? missionAccentPreview : getImageUrl(missionAccentPreview)}
                              alt="Mission Accent Preview"
                              className="h-full w-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setMissionAccentFile(null);
                                setMissionAccentPreview('');
                                setSettings(prev => ({
                                  ...prev,
                                  missionImages: { ...prev.missionImages, accent: '' },
                                }));
                                if (missionAccentRef.current) missionAccentRef.current.value = '';
                              }}
                              className="absolute top-2 right-2 bg-black/70 hover:bg-rose-600 text-white p-1 rounded-full"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ) : (
                          <div className="text-center p-2">
                            <Upload className="mx-auto text-brand-grey mb-1" size={20} />
                            <span className="text-[11px] font-medium text-brand-text block">Click or Drop Accent Photo</span>
                            <span className="text-[9px] text-brand-grey">1:1 square required • Falls back to Pure Cotton</span>
                          </div>
                        )}
                        <input
                          type="file"
                          ref={missionAccentRef}
                          onChange={(e) => processImagePicker(e, setMissionAccentFile, setMissionAccentPreview, missionAccentRef, { requireSquare: true })}
                          accept="image/*"
                          className="hidden"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Core Values */}
                <div className="bg-white rounded-2xl border border-brand-light shadow-sm p-6 space-y-4">
                  <div className="border-b border-brand-light pb-3">
                    <h3 className="text-base font-semibold text-brand-text">What We Stand For (Core Values Pills)</h3>
                    <p className="text-xs text-brand-grey mt-0.5">
                      Pill badges displayed in the mission section.
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2.5 p-4 rounded-xl bg-neutral-50/70 border border-brand-light min-h-[70px]">
                    {settings.values.map((val) => (
                      <span
                        key={val}
                        className="inline-flex items-center gap-1.5 bg-white border border-brand-gold/40 text-brand-text px-3 py-1.5 rounded-full text-xs font-medium shadow-xs"
                      >
                        <CheckCircle2 size={13} className="text-brand-gold" />
                        {val}
                        <button
                          type="button"
                          onClick={() => handleRemoveValue(val)}
                          className="text-neutral-400 hover:text-rose-500 ml-1"
                          title={`Remove ${val}`}
                        >
                          <X size={13} />
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="flex gap-2 max-w-md pt-1">
                    <input
                      type="text"
                      value={newValue}
                      onChange={(e) => setNewValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddValue(e);
                        }
                      }}
                      className="flex-1 border border-brand-light px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-brand-gold"
                      placeholder="Add value (e.g. Ethical Sourcing)..."
                    />
                    <button
                      type="button"
                      onClick={handleAddValue}
                      className="px-4 py-2 bg-brand-gold text-black rounded-lg text-xs font-semibold hover:bg-amber-400 transition-colors inline-flex items-center gap-1"
                    >
                      <Plus size={14} /> Add
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* ── TAB 5: CONTACT & OFFICE ────────────────────────────────── */}
            {activeTab === 'contact' && (
              <motion.div
                key="contact"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* CTA Ticket Box */}
                <div className="bg-white rounded-2xl border border-brand-light shadow-sm p-6 space-y-4">
                  <div className="border-b border-brand-light pb-3">
                    <h3 className="text-base font-semibold text-brand-text">Contact CTA Banner</h3>
                    <p className="text-xs text-brand-grey mt-0.5">
                      The bottom banner inviting wholesale and retail customers to get in touch.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Banner Eyebrow Badge
                      </label>
                      <input
                        type="text"
                        value={settings.contact.eyebrow}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            contact: { ...settings.contact, eyebrow: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="Wholesale & Retail Inquiries"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Banner Heading Title
                      </label>
                      <input
                        type="text"
                        value={settings.contact.title}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            contact: { ...settings.contact, title: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="Get in touch"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Button Label
                      </label>
                      <input
                        type="text"
                        value={settings.contact.button}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            contact: { ...settings.contact, button: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="Contact us"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5" htmlFor="contact-cta-to">
                        Button Link Target
                      </label>
                      <CtaLinkInput
                        id="contact-cta-to"
                        value={settings.contact.to}
                        onChange={(val) =>
                          setSettings({
                            ...settings,
                            contact: { ...settings.contact, to: val },
                          })
                        }
                        placeholder="e.g. /contact or select a page"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Subtext / Description
                      </label>
                      <textarea
                        rows={2}
                        value={settings.contact.text}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            contact: { ...settings.contact, text: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold leading-relaxed"
                        placeholder="Men's wear, kid's wear and ladies' wear, all in one place."
                      />
                    </div>
                  </div>
                </div>

                {/* Office & Location Details */}
                <div className="bg-white rounded-2xl border border-brand-light shadow-sm p-6 space-y-4">
                  <div className="border-b border-brand-light pb-3">
                    <h3 className="text-base font-semibold text-brand-text">Office Address & Contacts</h3>
                    <p className="text-xs text-brand-grey mt-0.5">
                      Physical manufacturing and distribution office location and contact lines.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Office Card Label / Header
                      </label>
                      <input
                        type="text"
                        value={settings.office.label}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            office: { ...settings.office, label: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="Manufacturing & Office"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Address Lines (One line per row)
                      </label>
                      <textarea
                        rows={3}
                        value={
                          Array.isArray(settings.office.address)
                            ? settings.office.address.join('\n')
                            : settings.office.address
                        }
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            office: {
                              ...settings.office,
                              address: e.target.value.split('\n').filter(Boolean),
                            },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold font-mono text-xs leading-relaxed"
                        placeholder="6/154, 2nd Street, Radhithya Avenue,&#10;Checkpost, Kinathukadavu - Pollachi Main Road,&#10;Coimbatore - 642109"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Official Direct Phone Line
                      </label>
                      <input
                        type="text"
                        value={settings.office.phone}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            office: { ...settings.office, phone: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="+91 98765 43210"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Official Inquiries Email
                      </label>
                      <input
                        type="email"
                        value={settings.office.email}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            office: { ...settings.office, email: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="info@twinaapparels.com"
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-brand-grey mb-1.5">
                        Google Maps Location Link
                      </label>
                      <input
                        type="text"
                        value={settings.office.mapsUrl}
                        onChange={(e) =>
                          setSettings({
                            ...settings,
                            office: { ...settings.office, mapsUrl: e.target.value },
                          })
                        }
                        className="w-full border border-brand-light px-3.5 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                        placeholder="https://www.google.com/maps/..."
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            {/* ── TAB 6: SOCIAL MEDIA ──────────────────────────────────── */}
            {activeTab === 'social' && (
              <motion.div
                key="social"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="bg-white rounded-2xl border border-brand-light shadow-sm p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-light pb-4">
                    <div>
                      <h3 className="text-base font-semibold text-brand-text">Social Links & Floating Icons</h3>
                      <p className="text-xs text-brand-grey mt-0.5">
                        Manage WhatsApp number, Instagram, Facebook, YouTube, Twitter, and custom links with optional logos. Syncs to Floating Bar, Footer & Contact Page.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSocialIdx(null);
                        setSocialForm({
                          platform: 'whatsapp',
                          label: '',
                          url: '',
                          logoUrl: '',
                          isActive: true,
                          file: null,
                          preview: '',
                        });
                        setSocialModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2.5 bg-brand-gold text-black rounded-xl hover:bg-amber-400 transition-colors shrink-0"
                    >
                      <Plus size={15} /> Add Social Link
                    </button>
                  </div>

                  <div className="space-y-3">
                    {(settings.socialMedia?.links || []).length === 0 ? (
                      <div className="text-center py-10 border border-dashed border-brand-light rounded-xl text-xs text-brand-grey">
                        No social links added yet. Click <strong>+ Add Social Link</strong> to add WhatsApp, Instagram, Facebook, etc.
                      </div>
                    ) : (
                      (settings.socialMedia?.links || []).map((item, idx) => {
                        const logoSrc = socialLogoPreviews[idx] || (item.logoUrl ? getImageUrl(item.logoUrl) : '');
                        const isActive = item.isActive !== false;
                        const { Icon: PlatformIcon, bgClass } = getSocialPlatformConfig(item.platform);
                        return (
                          <div
                            key={item.id || idx}
                            className="flex items-center justify-between gap-4 p-3.5 rounded-xl border border-brand-light bg-neutral-50/50 hover:bg-white transition-colors"
                          >
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div
                                className={`h-10 w-10 rounded-full flex items-center justify-center overflow-hidden shrink-0 ${
                                  logoSrc ? 'bg-white border border-brand-light' : bgClass
                                }`}
                              >
                                {logoSrc ? (
                                  <img src={logoSrc} alt={item.label || item.platform} className="h-full w-full object-cover" />
                                ) : (
                                  <PlatformIcon size={18} />
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-semibold text-brand-text truncate">
                                    {item.label || item.platform}
                                  </span>
                                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-amber-50 text-[#7A5F28] border border-brand-gold/30">
                                    {item.platform}
                                  </span>
                                </div>
                                <a
                                  href={item.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-brand-grey hover:text-brand-gold truncate block mt-0.5"
                                >
                                  {item.url}
                                </a>
                              </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  const next = [...(settings.socialMedia?.links || [])];
                                  next[idx] = { ...next[idx], isActive: !isActive };
                                  setSettings((prev) => ({
                                    ...prev,
                                    socialMedia: { ...(prev.socialMedia || {}), links: next },
                                  }));
                                }}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                                  isActive
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                                    : 'bg-neutral-100 text-neutral-500 border-neutral-200 hover:bg-neutral-200'
                                }`}
                                title={isActive ? 'Click to hide' : 'Click to activate'}
                              >
                                {isActive ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                                {isActive ? 'Active' : 'Hidden'}
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setEditingSocialIdx(idx);
                                  setSocialForm({
                                    platform: item.platform || 'custom',
                                    label: item.label || '',
                                    url: item.url || '',
                                    logoUrl: item.logoUrl || '',
                                    isActive,
                                    file: socialLogoFiles[idx] || null,
                                    preview: logoSrc,
                                  });
                                  setSocialModalOpen(true);
                                }}
                                className="p-2 rounded-lg border border-brand-light bg-white text-neutral-600 hover:text-brand-gold hover:border-brand-gold transition-colors"
                                title="Edit link"
                              >
                                <Pencil size={14} />
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  const next = (settings.socialMedia?.links || []).filter((_, i) => i !== idx);
                                  setSettings((prev) => ({
                                    ...prev,
                                    socialMedia: { ...(prev.socialMedia || {}), links: next },
                                  }));
                                }}
                                className="p-2 rounded-lg border border-brand-light bg-white text-neutral-500 hover:text-rose-600 hover:border-rose-300 transition-colors"
                                title="Delete link"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Add / Edit Social Link Modal */}
                {socialModalOpen && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-2xl border border-brand-light shadow-2xl w-full max-w-md p-6 space-y-4">
                      <div className="flex items-center justify-between border-b border-brand-light pb-3">
                        <h4 className="text-base font-semibold text-brand-text">
                          {editingSocialIdx !== null ? 'Edit Social Link' : 'Add Social Link'}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setSocialModalOpen(false)}
                          className="text-neutral-400 hover:text-black p-1"
                        >
                          <X size={18} />
                        </button>
                      </div>

                      <div className="space-y-3.5">
                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-wider text-brand-grey mb-1">
                            Platform
                          </label>
                          <select
                            value={socialForm.platform}
                            onChange={(e) => setSocialForm((prev) => ({ ...prev, platform: e.target.value }))}
                            className="w-full border border-brand-light px-3 py-2.5 rounded-lg text-sm bg-white focus:outline-none focus:border-brand-gold"
                          >
                            <option value="whatsapp">WhatsApp</option>
                            <option value="instagram">Instagram</option>
                            <option value="facebook">Facebook</option>
                            <option value="youtube">YouTube</option>
                            <option value="twitter">Twitter / X</option>
                            <option value="linkedin">LinkedIn</option>
                            <option value="custom">Other / Custom Link</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-wider text-brand-grey mb-1">
                            Label / Tooltip Title <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="text"
                            value={socialForm.label}
                            onChange={(e) => setSocialForm((prev) => ({ ...prev, label: e.target.value }))}
                            className="w-full border border-brand-light px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                            placeholder="e.g. Chat on WhatsApp, Follow on Instagram"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-wider text-brand-grey mb-1">
                            {socialForm.platform === 'whatsapp' ? 'WhatsApp Number' : 'Profile / Link URL'} <span className="text-rose-500">*</span>
                          </label>
                          {socialForm.platform === 'whatsapp' ? (
                            <>
                              <input
                                type="text"
                                value={socialForm.url.replace(/^https?:\/\/wa\.me\//i, '')}
                                onChange={(e) => {
                                  const digits = e.target.value.replace(/\D/g, '');
                                  setSocialForm((prev) => ({
                                    ...prev,
                                    url: digits ? `https://wa.me/${digits}` : '',
                                  }));
                                }}
                                className="w-full border border-brand-light px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                                placeholder="919080706278"
                              />
                              {socialForm.url && (
                                <p className="text-[11px] text-brand-grey mt-1">
                                  Auto-generated: <span className="text-brand-gold">{socialForm.url}</span>
                                </p>
                              )}
                            </>
                          ) : (
                            <input
                              type="url"
                              value={socialForm.url}
                              onChange={(e) => setSocialForm((prev) => ({ ...prev, url: e.target.value }))}
                              className="w-full border border-brand-light px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:border-brand-gold"
                              placeholder="https://www.instagram.com/twinaapparels"
                            />
                          )}
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold uppercase tracking-wider text-brand-grey mb-1">
                            Custom Icon Image (Optional)
                          </label>
                          <label className="flex items-center gap-3 border border-dashed border-brand-light rounded-xl p-3 cursor-pointer hover:border-brand-gold transition-colors">
                            <div
                              className={`h-11 w-11 rounded-full flex items-center justify-center overflow-hidden shrink-0 ${
                                socialForm.preview
                                  ? 'bg-neutral-100 border border-brand-light'
                                  : getSocialPlatformConfig(socialForm.platform).bgClass
                              }`}
                            >
                              {socialForm.preview ? (
                                <img src={socialForm.preview} alt="Preview" className="h-full w-full object-cover" />
                              ) : (
                                (() => {
                                  const PreviewIcon = getSocialPlatformConfig(socialForm.platform).Icon;
                                  return <PreviewIcon size={18} />;
                                })()
                              )}
                            </div>
                            <div className="text-xs">
                              <p className="font-semibold text-brand-text">Click to upload image</p>
                              <p className="text-[11px] text-brand-grey">PNG, SVG, JPG, WebP • Leave empty to use default icon</p>
                            </div>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                const reader = new FileReader();
                                reader.onload = () => {
                                  setSocialForm((prev) => ({ ...prev, file, preview: reader.result }));
                                };
                                reader.readAsDataURL(file);
                              }}
                            />
                          </label>
                        </div>

                        <label className="flex items-center gap-2 text-xs font-medium text-brand-text cursor-pointer pt-1">
                          <input
                            type="checkbox"
                            checked={socialForm.isActive}
                            onChange={(e) => setSocialForm((prev) => ({ ...prev, isActive: e.target.checked }))}
                            className="rounded border-brand-light text-brand-gold focus:ring-brand-gold"
                          />
                          Active (Show in Floating Social Bar & Footer)
                        </label>
                      </div>

                      <div className="flex justify-end gap-2 pt-3 border-t border-brand-light">
                        <button
                          type="button"
                          onClick={() => setSocialModalOpen(false)}
                          className="px-4 py-2 rounded-lg text-xs font-semibold border border-brand-light text-brand-grey hover:text-black"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (!socialForm.label.trim()) {
                              toast.error('Please enter a Label / Tooltip Title');
                              return;
                            }
                            if (!socialForm.url.trim()) {
                              toast.error('Please enter a valid URL or WhatsApp number');
                              return;
                            }
                            const currentLinks = [...(settings.socialMedia?.links || [])];
                            const targetIdx = editingSocialIdx !== null ? editingSocialIdx : currentLinks.length;
                            const entry = {
                              id: editingSocialIdx !== null ? (currentLinks[editingSocialIdx]?.id || String(Date.now())) : String(Date.now()),
                              platform: socialForm.platform,
                              label: socialForm.label.trim() || socialForm.platform,
                              url: socialForm.url.trim(),
                              logoUrl: socialForm.logoUrl || '',
                              isActive: socialForm.isActive,
                            };
                            if (editingSocialIdx !== null) {
                              currentLinks[editingSocialIdx] = entry;
                            } else {
                              currentLinks.push(entry);
                            }
                            setSettings((prev) => ({
                              ...prev,
                              socialMedia: { ...(prev.socialMedia || {}), links: currentLinks },
                            }));
                            if (socialForm.file) {
                              setSocialLogoFiles((prev) => ({ ...prev, [targetIdx]: socialForm.file }));
                            }
                            if (socialForm.preview) {
                              setSocialLogoPreviews((prev) => ({ ...prev, [targetIdx]: socialForm.preview }));
                            }
                            setSocialModalOpen(false);
                          }}
                          className="px-4 py-2 rounded-lg text-xs font-semibold bg-brand-gold text-black hover:bg-amber-400"
                        >
                          {editingSocialIdx !== null ? 'Save Link' : 'Add Link'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Sticky Save Bar */}
          <div className="bg-white rounded-2xl border border-brand-light p-4 shadow-sm flex items-center justify-between sticky bottom-4 z-10">
            <div className="text-xs text-brand-grey flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span>All changes reflect immediately on the website upon saving.</span>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex items-center gap-2 px-6 py-2.5 font-semibold text-sm shadow-md disabled:opacity-50"
              id="site-settings-save-btn"
            >
              {saving ? (
                <>
                  <RefreshCw className="animate-spin" size={16} />
                  {uploadProgress !== null && uploadProgress > 0 ? `Uploading ${uploadProgress}%` : 'Saving Site Settings...'}
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save Site Settings
                </>
              )}
            </button>
          </div>
        </form>
        )}
      </div>
    </AdminLayout>
  );
};

export default SiteSettingsAdminPage;
