const { getUploadedUrl } = require('../services/cloudinaryService');
'use strict';
const { SiteSetting } = require('../models');

const defaultAboutSettings = {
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
    links: [
      {
        id: 'default-whatsapp',
        platform: 'whatsapp',
        label: 'WhatsApp',
        url: 'https://wa.me/919080706278',
        logoUrl: '',
        isActive: true,
      },
    ],
  },
};

const defaultOtpSettings = {
  inrThreshold: 20000,
  aedThreshold: 800,
  requireCodOtp: true,
  codOnly: true,
};

const defaultInventorySettings = {
  globalLowStockThreshold: 10,
};

const defaultTaxSettings = {
  taxRate: 5,
};

const defaultShippingSettings = {
  freeShippingThreshold: 1499,
};

/**
 * Validates and sanitizes the about page site settings.
 * Removes all legacy/unused fields so only valid website data is stored in DB.
 */
const validateAboutSettings = (input) => {
  if (!input || typeof input !== 'object') {
    return { valid: false, message: 'Settings payload must be a valid JSON object' };
  }

  // 1. Hero validation
  if (!input.hero || typeof input.hero !== 'object') {
    return { valid: false, message: 'Hero section data is required' };
  }
  const heroTitle = String(input.hero.title || '').trim();
  const heroText = String(input.hero.text || '').trim();
  if (!heroTitle) {
    return { valid: false, message: 'Hero title is required' };
  }
  if (!heroText) {
    return { valid: false, message: 'Hero description text is required' };
  }

  // Hang tags validation
  let tags = [];
  if (Array.isArray(input.hero.tags)) {
    tags = input.hero.tags.map(t => ({
      kicker: String(t.kicker || '').trim(),
      title: String(t.title || '').trim(),
      foot: String(t.foot || '').trim(),
    })).filter(t => t.title || t.kicker);
  }

  // 2. Who We Are validation
  if (!input.who || typeof input.who !== 'object') {
    return { valid: false, message: 'Who We Are section data is required' };
  }
  const whoTitle = String(input.who.title || '').trim();
  const whoText = String(input.who.text || '').trim();
  if (!whoTitle) {
    return { valid: false, message: 'Who We Are section title is required' };
  }
  if (!whoText) {
    return { valid: false, message: 'Who We Are description text is required' };
  }

  // 3. Fabrics validation
  const fabricsEyebrow = String(input.fabrics?.eyebrow || '').trim() || defaultAboutSettings.fabrics.eyebrow;
  const fabricsTitle = String(input.fabrics?.title || '').trim() || defaultAboutSettings.fabrics.title;
  const fabricsText = String(input.fabrics?.text || '').trim();
  const fabricList = Array.isArray(input.fabrics?.list)
    ? input.fabrics.list.map(f => String(f || '').trim()).filter(Boolean)
    : defaultAboutSettings.fabrics.list;

  // 4. Mission validation
  const mission = String(input.mission || '').trim();
  if (!mission) {
    return { valid: false, message: 'Mission statement is required' };
  }
  const missionTitle = String(input.missionTitle || '').trim() || defaultAboutSettings.missionTitle;
  const valuesTitle = String(input.valuesTitle || '').trim() || defaultAboutSettings.valuesTitle;
  const values = Array.isArray(input.values)
    ? input.values.map(v => String(v || '').trim()).filter(Boolean)
    : defaultAboutSettings.values;

  const missionImages = {
    main: String(input.missionImages?.main || '').trim(),
    accent: String(input.missionImages?.accent || '').trim(),
  };

  // 5. Contact validation
  const contactEyebrow = String(input.contact?.eyebrow || '').trim() || defaultAboutSettings.contact.eyebrow;
  const contactTitle = String(input.contact?.title || '').trim() || defaultAboutSettings.contact.title;
  const contactText = String(input.contact?.text || '').trim() || defaultAboutSettings.contact.text;
  const contactButton = String(input.contact?.button || '').trim() || defaultAboutSettings.contact.button;
  const contactTo = String(input.contact?.to || '').trim() || defaultAboutSettings.contact.to;

  // 6. Office validation
  const officeLabel = String(input.office?.label || '').trim() || defaultAboutSettings.office.label;
  let address = Array.isArray(input.office?.address)
    ? input.office.address.map(a => String(a || '').trim()).filter(Boolean)
    : (typeof input.office?.address === 'string'
      ? input.office.address.split('\n').map(a => a.trim()).filter(Boolean)
      : defaultAboutSettings.office.address);

  const phone = String(input.office?.phone || '').trim();
  const email = String(input.office?.email || '').trim();
  const mapsUrl = String(input.office?.mapsUrl || '').trim();

  // Construct cleansed payload — exactly matches website contents
  const cleanData = {
    hero: {
      eyebrow: String(input.hero.eyebrow || '').trim() || defaultAboutSettings.hero.eyebrow,
      title: heroTitle,
      text: heroText,
      tags: tags.length ? tags : defaultAboutSettings.hero.tags,
    },
    who: {
      eyebrow: String(input.who.eyebrow || '').trim() || defaultAboutSettings.who.eyebrow,
      title: whoTitle,
      text: whoText,
      imageUrl: input.who.imageUrl ? String(input.who.imageUrl).trim() : '',
    },
    fabrics: {
      eyebrow: fabricsEyebrow,
      title: fabricsTitle,
      text: fabricsText,
      list: fabricList,
      images: (input.fabrics?.images && typeof input.fabrics.images === 'object' && !Array.isArray(input.fabrics.images))
        ? input.fabrics.images
        : {},
    },
    mission,
    missionTitle,
    valuesTitle,
    values,
    missionImages,
    contact: {
      eyebrow: contactEyebrow,
      title: contactTitle,
      text: contactText,
      button: contactButton,
      to: contactTo,
    },
    office: {
      label: officeLabel,
      address,
      phone,
      email,
      mapsUrl,
    },
    socialMedia: {
      whatsapp: String(input.socialMedia?.whatsapp || '').trim(),
      instagram: String(input.socialMedia?.instagram || '').trim(),
      facebook: String(input.socialMedia?.facebook || '').trim(),
      youtube: String(input.socialMedia?.youtube || '').trim(),
      twitter: String(input.socialMedia?.twitter || '').trim(),
      custom: Array.isArray(input.socialMedia?.custom)
        ? input.socialMedia.custom
            .map((c) => ({
              name: String(c?.name || '').trim(),
              url: String(c?.url || '').trim(),
              logoUrl: String(c?.logoUrl || '').trim(),
            }))
            .filter((c) => c.name && c.url)
        : [],
      links: Array.isArray(input.socialMedia?.links)
        ? input.socialMedia.links
            .map((l) => ({
              id: String(l?.id || Date.now()),
              platform: String(l?.platform || 'custom').trim().toLowerCase(),
              label: String(l?.label || '').trim(),
              url: String(l?.url || '').trim(),
              logoUrl: String(l?.logoUrl || '').trim(),
              isActive: l?.isActive !== false,
            }))
            .filter((l) => l.url)
        : [],
    },
  };

  return { valid: true, cleanData };
};

const getSetting = async (req, res) => {
  try {
    const { key } = req.params;
    const setting = await SiteSetting.findOne({ where: { key } });
    if (!setting) {
      if (key === 'about') {
        try {
          await SiteSetting.create({ key: 'about', value: JSON.stringify(defaultAboutSettings) });
        } catch (seedErr) {
          console.warn('Auto-seed SiteSetting[about] failed:', seedErr.message);
        }
        return res.json({ success: true, key, data: defaultAboutSettings });
      }
      if (key === 'otp_threshold' || key === 'security') {
        return res.json({ success: true, key, data: defaultOtpSettings });
      }
      if (key === 'inventory') {
        return res.json({ success: true, key, data: defaultInventorySettings });
      }
      if (key === 'tax' || key === 'gst') {
        return res.json({ success: true, key, data: defaultTaxSettings });
      }
      if (key === 'shipping' || key === 'shipping_settings') {
        return res.json({ success: true, key, data: defaultShippingSettings });
      }
      return res.json({ success: true, key, data: {} });
    }

    let parsed = {};
    try {
      parsed = JSON.parse(setting.value);
    } catch {
      parsed = {};
    }

    if (key === 'about') {
      const merged = {
        hero: { ...defaultAboutSettings.hero, ...(parsed.hero || {}) },
        who: { ...defaultAboutSettings.who, ...(parsed.who || {}) },
        fabrics: { ...defaultAboutSettings.fabrics, ...(parsed.fabrics || {}) },
        mission: parsed.mission || defaultAboutSettings.mission,
        missionTitle: parsed.missionTitle || defaultAboutSettings.missionTitle,
        valuesTitle: parsed.valuesTitle || defaultAboutSettings.valuesTitle,
        values: parsed.values?.length ? parsed.values : defaultAboutSettings.values,
        missionImages: { ...defaultAboutSettings.missionImages, ...(parsed.missionImages || {}) },
        contact: { ...defaultAboutSettings.contact, ...(parsed.contact || {}) },
        office: { ...defaultAboutSettings.office, ...(parsed.office || {}) },
        socialMedia: { ...defaultAboutSettings.socialMedia, ...(parsed.socialMedia || {}) },
      };
      return res.json({ success: true, key, data: merged });
    }

    if (key === 'otp_threshold' || key === 'security') {
      return res.json({ success: true, key, data: { ...defaultOtpSettings, ...parsed } });
    }
    if (key === 'tax' || key === 'gst') {
      return res.json({ success: true, key, data: { ...defaultTaxSettings, ...parsed } });
    }
    if (key === 'shipping' || key === 'shipping_settings') {
      return res.json({ success: true, key, data: { ...defaultShippingSettings, ...parsed } });
    }
    return res.json({ success: true, key, data: parsed });
  } catch (err) {
    console.error('getSetting error:', err);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateSetting = async (req, res) => {
  try {
    const { key } = req.params;
    let data = {};
    
    if (req.body.data) {
      try {
        data = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body.data;
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Invalid JSON payload in data field' });
      }
    } else {
      data = req.body;
    }

    let toSave = data;

    if (key === 'about') {
      const valResult = validateAboutSettings(data);
      if (!valResult.valid) {
        return res.status(400).json({ success: false, message: valResult.message });
      }
      toSave = valResult.cleanData;

      // Handle multi-image file uploads
      if (req.files && Array.isArray(req.files)) {
        const whoFile = req.files.find(f => f.fieldname === 'whoImage' || f.fieldname === 'image');
        if (whoFile) {
          toSave.who.imageUrl = `/uploads/settings/${whoFile.filename}`;
        }
        const mainFile = req.files.find(f => f.fieldname === 'missionMain');
        if (mainFile) {
          if (!toSave.missionImages) toSave.missionImages = {};
          toSave.missionImages.main = `/uploads/settings/${mainFile.filename}`;
        }
        const accentFile = req.files.find(f => f.fieldname === 'missionAccent');
        if (accentFile) {
          if (!toSave.missionImages) toSave.missionImages = {};
          toSave.missionImages.accent = `/uploads/settings/${accentFile.filename}`;
        }
        req.files.forEach((f) => {
          if (f.fieldname.startsWith('fabricImage_')) {
            const fabricName = f.fieldname.slice('fabricImage_'.length);
            if (!toSave.fabrics.images) toSave.fabrics.images = {};
            toSave.fabrics.images[fabricName] = `/uploads/settings/${f.filename}`;
          } else if (f.fieldname.startsWith('socialLinkLogo_')) {
            const idx = Number(f.fieldname.slice('socialLinkLogo_'.length));
            if (Array.isArray(toSave.socialMedia?.links) && toSave.socialMedia.links[idx]) {
              toSave.socialMedia.links[idx].logoUrl = `/uploads/settings/${f.filename}`;
            }
          }
        });
      } else {
        const singleFile = req.file || (Array.isArray(req.files) ? req.files[0] : null);
        if (singleFile) {
          toSave.who.imageUrl = `/uploads/settings/${singleFile.filename}`;
        }
      }
    }

    const valueStr = JSON.stringify(toSave);
    let setting = await SiteSetting.findOne({ where: { key } });
    if (setting) {
      await setting.update({ value: valueStr });
    } else {
      setting = await SiteSetting.create({ key, value: valueStr });
    }

    return res.json({ success: true, key, data: toSave });
  } catch (err) {
    console.error('updateSetting error:', err);
    return res.status(500).json({ success: false, message: 'Server error: ' + err.message });
  }
};

const subscribeNewsletter = async (req, res) => {
  return res.json({ success: true, message: 'Thank you!' });
};

module.exports = { getSetting, updateSetting, subscribeNewsletter };
