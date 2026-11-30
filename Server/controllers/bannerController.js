'use strict';
const { Banner } = require('../models');
const fs = require('fs');
const path = require('path');

const handleDBError = (err, res, type = 'item') => {
  console.error(`[Banner DB Error - ${type}]`, err);
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(400).json({ success: false, message: `A ${type} with this name or slug already exists.` });
  }
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return res.status(400).json({ success: false, message: 'Foreign key constraint fails. Please verify that all parent links are valid.' });
  }
  if (err.name === 'SequelizeValidationError') {
    const msg = err.errors ? err.errors.map(e => e.message).join(', ') : err.message;
    return res.status(400).json({ success: false, message: msg });
  }
  return res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
};

const { deleteLocalFile, deleteFile } = require('../utils/fileHelper');
const { getUploadedUrl } = require('../services/cloudinaryService');

// Word & Character limits for Banner content fields
const BANNER_LIMITS = {
  title: { maxChars: 60, maxWords: 10, label: 'Title' },
  subtitle: { maxChars: 95, maxWords: 14, label: 'Subtitle' },
  badgeText: { maxChars: 25, maxWords: 4, label: 'Badge text' },
  ctaText: { maxChars: 25, maxWords: 3, label: 'CTA button text' },
  ctaLink: { maxChars: 255, label: 'CTA link' },
};

const countWords = (text) => {
  if (!text || typeof text !== 'string') return 0;
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
};

const validateBannerWordings = (data) => {
  if (data.type === 'ABOUT') return null;
  if (data.title) {
    if (data.title.length > BANNER_LIMITS.title.maxChars) {
      return `Title exceeds maximum length of ${BANNER_LIMITS.title.maxChars} characters.`;
    }
    if (countWords(data.title) > BANNER_LIMITS.title.maxWords) {
      return `Title exceeds maximum limit of ${BANNER_LIMITS.title.maxWords} words.`;
    }
  }
  if (data.subtitle) {
    if (data.subtitle.length > BANNER_LIMITS.subtitle.maxChars) {
      return `Subtitle exceeds maximum length of ${BANNER_LIMITS.subtitle.maxChars} characters.`;
    }
    if (countWords(data.subtitle) > BANNER_LIMITS.subtitle.maxWords) {
      return `Subtitle exceeds maximum limit of ${BANNER_LIMITS.subtitle.maxWords} words.`;
    }
  }
  if (data.badgeText) {
    if (data.badgeText.length > BANNER_LIMITS.badgeText.maxChars) {
      return `Badge text exceeds maximum length of ${BANNER_LIMITS.badgeText.maxChars} characters.`;
    }
    if (countWords(data.badgeText) > BANNER_LIMITS.badgeText.maxWords) {
      return `Badge text exceeds maximum limit of ${BANNER_LIMITS.badgeText.maxWords} words.`;
    }
  }
  if (data.ctaText) {
    if (data.ctaText.length > BANNER_LIMITS.ctaText.maxChars) {
      return `CTA button text exceeds maximum length of ${BANNER_LIMITS.ctaText.maxChars} characters.`;
    }
    if (countWords(data.ctaText) > BANNER_LIMITS.ctaText.maxWords) {
      return `CTA button text exceeds maximum limit of ${BANNER_LIMITS.ctaText.maxWords} words.`;
    }
  }
  if (data.ctaLink && data.ctaLink.length > BANNER_LIMITS.ctaLink.maxChars) {
    return `CTA link exceeds maximum length of ${BANNER_LIMITS.ctaLink.maxChars} characters.`;
  }
  return null;
};

// Clean incoming payload data
const prepareBannerData = (rawData) => {
  const data = { ...rawData };
  if (data.isActive !== undefined) {
    data.isActive = (data.isActive === 'true' || data.isActive === true);
  }
  if (!data.countdown || typeof data.countdown !== 'string' || data.countdown.trim() === '') {
    data.countdown = null;
  }
  return data;
};

const { toAbsoluteUrl } = require('../utils/imageUrl');

const formatBanner = (banner, req) => {
  if (!banner) return banner;
  const json = typeof banner.toJSON === 'function' ? banner.toJSON() : { ...banner };
  json.image = toAbsoluteUrl(json.image, req);
  return json;
};

const getAll = async (req, res) => {
  try {
    const { type, all } = req.query;
    const showAll = (all === 'true' || all === true);

    // Only auto-deactivate expired countdown banners when serving public site requests (!showAll)
    if (!showAll) {
      const { Op } = require('sequelize');
      const now = new Date();
      const expiredBanners = await Banner.findAll({
        where: {
          isActive: true,
          type: 'COUNTDOWN',
          countdown: {
            [Op.ne]: null,
            [Op.gt]: new Date('2000-01-01'),
            [Op.lt]: now
          }
        }
      });

      if (expiredBanners && expiredBanners.length > 0) {
        for (const banner of expiredBanners) {
          banner.isActive = false;
          await banner.save();
          console.log(`[Banner Auto-deactivate] Deactivated expired banner ID ${banner.id} (type: ${banner.type}, countdown: ${banner.countdown})`);
        }
      }
    }

    const where = {};
    if (!showAll) where.isActive = true;
    if (type) where.type = type;
    const banners = await Banner.findAll({ where, order: [['position', 'ASC']] });
    const formattedBanners = banners.map(b => formatBanner(b, req));
    res.json({ success: true, banners: formattedBanners });
  } catch (err) {
    return handleDBError(err, res, 'banner');
  }
};

const resequenceBanners = async (type, targetBanner = null, desiredPos = null) => {
  const list = await Banner.findAll({
    where: { type },
    order: [['position', 'ASC'], ['id', 'ASC']],
  });

  const others = targetBanner ? list.filter(b => b.id !== targetBanner.id) : list;
  if (targetBanner) {
    const pos = Math.max(1, Math.min(others.length + 1, parseInt(desiredPos, 10) || (others.length + 1)));
    others.splice(pos - 1, 0, targetBanner);
  }

  for (let i = 0; i < others.length; i++) {
    const nextPos = i + 1;
    if (others[i].position !== nextPos) {
      await others[i].update({ position: nextPos });
    }
  }
};

const create = async (req, res) => {
  try {
    const data = prepareBannerData(req.body);
    const wordingError = validateBannerWordings(data);
    if (wordingError) {
      if (req.file) {
        try { fs.unlinkSync(req.file.path); } catch (e) {}
      }
      return res.status(400).json({ success: false, message: wordingError });
    }
    if (data.type === 'COUNTDOWN') {
      if (data.countdown && new Date(data.countdown).getTime() <= Date.now()) {
        if (req.file) {
          try { fs.unlinkSync(req.file.path); } catch (e) {}
        }
        return res.status(400).json({ success: false, message: 'Countdown date & time cannot be in the past.' });
      }
      // Multiple countdown banners supported for offer carousel
    }
    if (req.file) {
      if (req.file.size > 5 * 1024 * 1024) {
        try { fs.unlinkSync(req.file.path); } catch (e) {}
        return res.status(400).json({ success: false, message: 'Image file size exceeds 5MB limit.' });
      }
      data.image = await getUploadedUrl(req.file, 'banners');
    }
    const isOrderedCarousel = data.type === 'HERO' || data.type === 'COUNTDOWN';
    let requestedPos = req.body.position !== undefined && req.body.position !== ''
      ? parseInt(req.body.position, 10)
      : 1;

    if (isOrderedCarousel) {
      const existingCount = await Banner.count({ where: { type: data.type } });
      const maxPos = existingCount + 1;
      if (req.body.position === undefined || req.body.position === '') {
        requestedPos = maxPos;
      }
      if (isNaN(requestedPos) || requestedPos < 1 || requestedPos > maxPos) {
        if (req.file) {
          try { fs.unlinkSync(req.file.path); } catch (e) {}
        }
        return res.status(400).json({
          success: false,
          message: `Position must be between 1 and ${maxPos}.`,
        });
      }
      data.position = requestedPos;
    } else {
      data.position = isNaN(requestedPos) ? 0 : requestedPos;
    }

    const banner = await Banner.create(data);
    if (isOrderedCarousel) {
      await resequenceBanners(data.type, banner, requestedPos);
    }
    const fresh = await Banner.findByPk(banner.id);
    res.status(201).json({ success: true, banner: formatBanner(fresh || banner, req) });
  } catch (err) {
    return handleDBError(err, res, 'banner');
  }
};

const update = async (req, res) => {
  try {
    const banner = await Banner.findByPk(req.params.id);
    if (!banner) {
      if (req.file) {
        try { fs.unlinkSync(req.file.path); } catch (e) {}
      }
      return res.status(404).json({ success: false, message: 'Banner not found' });
    }
    const data = prepareBannerData(req.body);
    const wordingError = validateBannerWordings(data);
    if (wordingError) {
      if (req.file) {
        try { fs.unlinkSync(req.file.path); } catch (e) {}
      }
      return res.status(400).json({ success: false, message: wordingError });
    }
    if (data.type === 'COUNTDOWN') {
      if (data.countdown && new Date(data.countdown).getTime() <= Date.now()) {
        if (req.file) {
          try { fs.unlinkSync(req.file.path); } catch (e) {}
        }
        return res.status(400).json({ success: false, message: 'Countdown date & time cannot be in the past.' });
      }
      // Multiple countdown banners supported for offer carousel
    }
    if (req.file) {
      if (req.file.size > 5 * 1024 * 1024) {
        try { fs.unlinkSync(req.file.path); } catch (e) {}
        return res.status(400).json({ success: false, message: 'Image file size exceeds 5MB limit.' });
      }
      await deleteFile(banner.image);
      data.image = await getUploadedUrl(req.file, 'banners');
    }
    const oldType = banner.type;
    const isOrderedCarousel = data.type === 'HERO' || data.type === 'COUNTDOWN';
    let requestedPos = req.body.position !== undefined && req.body.position !== ''
      ? parseInt(req.body.position, 10)
      : banner.position;

    if (isOrderedCarousel) {
      const { Op } = require('sequelize');
      const targetTypeCount = await Banner.count({
        where: { type: data.type, id: { [Op.ne]: banner.id } },
      });
      const maxPos = targetTypeCount + 1;
      if (isNaN(requestedPos) || requestedPos < 1 || requestedPos > maxPos) {
        if (req.file) {
          try { fs.unlinkSync(req.file.path); } catch (e) {}
        }
        return res.status(400).json({
          success: false,
          message: `Position must be between 1 and ${maxPos}.`,
        });
      }
      data.position = requestedPos;
    } else {
      data.position = isNaN(requestedPos) ? 0 : requestedPos;
    }

    await banner.update(data);
    if (isOrderedCarousel) {
      await resequenceBanners(data.type, banner, requestedPos);
    }
    if (oldType !== data.type && (oldType === 'HERO' || oldType === 'COUNTDOWN')) {
      await resequenceBanners(oldType);
    }
    const fresh = await Banner.findByPk(banner.id);
    res.json({ success: true, banner: formatBanner(fresh || banner, req) });
  } catch (err) {
    return handleDBError(err, res, 'banner');
  }
};

const remove = async (req, res) => {
  try {
    const banner = await Banner.findByPk(req.params.id);
    if (!banner) return res.status(404).json({ success: false, message: 'Banner not found' });
    await deleteFile(banner.image);
    const oldType = banner.type;
    await banner.destroy();
    await resequenceBanners(oldType);
    res.json({ success: true, message: 'Banner deleted' });
  } catch (err) {
    return handleDBError(err, res, 'banner');
  }
};

module.exports = { getAll, create, update, remove };
