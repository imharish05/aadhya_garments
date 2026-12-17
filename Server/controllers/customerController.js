'use strict';
const { Customer, Wishlist, Order, SupportTicket, Product, ProductVariant } = require('../models');

const getAll = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const { Op } = require('sequelize');
    const where = {};
    if (search) where[Op.or] = [{ name: { [Op.like]: `%${search}%` } }, { email: { [Op.like]: `%${search}%` } }];
    const { count, rows } = await Customer.findAndCountAll({
      where,
      distinct: true,
      limit: parseInt(limit),
      offset: (parseInt(page) - 1) * parseInt(limit),
      order: [['createdAt', 'DESC']],
      attributes: { exclude: ['password'] },
      include: [{ model: Order, as: 'orders', attributes: ['id', 'totalAmount', 'status', 'paymentStatus'] }]
    });
    const processedRows = rows.map(c => {
      const plain = c.get({ plain: true });
      const validOrders = (plain.orders || []).filter(o => o.paymentStatus === 'PAID');
      const totalSpent = validOrders.reduce((sum, o) => sum + (parseFloat(o.totalAmount) || 0), 0);
      return {
        ...plain,
        ordersCount: (plain.orders || []).length,
        totalSpent: Math.round(totalSpent * 10) / 10
      };
    });
    const p = Math.max(1, parseInt(page, 10));
    const l = Math.max(1, parseInt(limit, 10));
    res.json({ success: true, customers: processedRows, total: count, page: p, limit: l, totalPages: Math.ceil(count / l) });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getOne = async (req, res) => {
  try {
    const customer = await Customer.findByPk(req.params.id, { attributes: { exclude: ['password'] }, include: [{ model: Order, as: 'orders', limit: 5, order: [['createdAt', 'DESC']] }] });
    if (!customer) return res.status(404).json({ success: false, message: 'Customer not found' });
    res.json({ success: true, customer });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const areVariantsEqual = (varA, varB) => {
  // Some MySQL/MariaDB drivers return JSON columns as serialized strings.
  const normalize = value => {
    if (typeof value === 'string') {
      try { value = JSON.parse(value); } catch { return {}; }
    }
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  };
  const a = normalize(varA);
  const b = normalize(varB);
  const keysA = Object.keys(a).sort();
  const keysB = Object.keys(b).sort();
  if (keysA.length !== keysB.length) return false;
  return keysA.every(k => String(a[k]).toLowerCase() === String(b[k]).toLowerCase());
};

const getWishlist = async (req, res) => {
  try {
    const items = await Wishlist.findAll({
      where: { customerId: req.customer.id },
      include: [
        { model: Product, as: 'product' },
        { model: ProductVariant, as: 'variant' }
      ]
    });
    const parsedItems = items.map(item => {
      const json = item.toJSON ? item.toJSON() : { ...item };
      if (typeof json.selectedVariant === 'string') {
        try {
          json.selectedVariant = JSON.parse(json.selectedVariant);
        } catch {
          json.selectedVariant = {};
        }
      }
      if (typeof json.selectedVariant !== 'object' || json.selectedVariant === null) {
        json.selectedVariant = {};
      }
      return json;
    });
    res.json({ success: true, wishlist: parsedItems });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const toggleWishlist = async (req, res) => {
  try {
    const { productId, variantId, selectedVariant } = req.body;
    let safeVariant = selectedVariant || {};
    if (typeof safeVariant === 'string') {
      try {
        safeVariant = JSON.parse(safeVariant);
      } catch {
        safeVariant = {};
      }
    }
    if (typeof safeVariant !== 'object' || safeVariant === null) {
      safeVariant = {};
    }

    const items = await Wishlist.findAll({
      where: {
        customerId: req.customer.id,
        productId,
      }
    });

    const targetVariantId = variantId ? Number(variantId) : null;
    const existing = items.find(w => {
      if (targetVariantId || w.variantId) {
        return Number(w.variantId) === targetVariantId;
      }
      return areVariantsEqual(w.selectedVariant, safeVariant);
    });

    if (existing) {
      await existing.destroy();
      return res.json({ success: true, action: 'removed' });
    }
    await Wishlist.create({
      customerId: req.customer.id,
      productId,
      variantId: targetVariantId,
      selectedVariant: safeVariant
    });
    res.json({ success: true, action: 'added' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const syncWishlist = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return getWishlist(req, res);
    }

    const existingRows = await Wishlist.findAll({
      where: { customerId: req.customer.id }
    });

    for (const item of items) {
      const productId = parseInt(item.productId || item.id, 10);
      if (!productId || isNaN(productId)) continue;

      const targetVariantId = item.variantId ? parseInt(item.variantId, 10) : null;
      let safeVariant = item.selectedVariant || {};
      if (typeof safeVariant === 'string') {
        try { safeVariant = JSON.parse(safeVariant); } catch { safeVariant = {}; }
      }
      if (typeof safeVariant !== 'object' || safeVariant === null) {
        safeVariant = {};
      }

      const alreadyExists = existingRows.some(w => {
        if (Number(w.productId) !== productId) return false;
        if (targetVariantId || w.variantId) {
          return Number(w.variantId) === targetVariantId;
        }
        return areVariantsEqual(w.selectedVariant, safeVariant);
      });

      if (!alreadyExists) {
        const prod = await Product.findByPk(productId);
        if (prod && prod.isActive) {
          if (targetVariantId) {
            const variant = await ProductVariant.findOne({ where: { id: targetVariantId, productId } });
            if (!variant) continue;
          }
          const created = await Wishlist.create({
            customerId: req.customer.id,
            productId,
            variantId: targetVariantId,
            selectedVariant: safeVariant
          });
          existingRows.push(created);
        }
      }
    }

    return getWishlist(req, res);
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const getTickets = async (req, res) => {
  try {
    const tickets = await SupportTicket.findAll({ where: { customerId: req.customer.id }, order: [['createdAt', 'DESC']] });
    res.json({ success: true, tickets });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const createTicket = async (req, res) => {
  try {
    const { subject, description, orderId, category } = req.body;
    const ticket = await SupportTicket.create({ customerId: req.customer.id, subject, description, orderId, category });
    res.status(201).json({ success: true, ticket });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

const sendCampaignMail = async (req, res) => {
  try {
    const { enqueueCustomerCampaign } = require('../services/emailCampaignService');
    const { type, subject, message, customerIds, sendToAll, productIds, couponId } = req.body || {};

    if (!['best_sellers', 'new_arrivals', 'coupon'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Invalid campaign type. Choose best_sellers, new_arrivals, or coupon.' });
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const campaign = await enqueueCustomerCampaign({
      type,
      subject,
      message,
      customerIds,
      sendToAll: Boolean(sendToAll),
      productIds,
      couponId,
      adminId: req.admin?.id || null,
      baseUrl,
    });

    res.status(202).json({
      success: true,
      message: `Mail queued for ${campaign.totalRecipients} customer(s) and sending asynchronously.`,
      campaign,
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message || 'Failed to queue campaign email' });
  }
};

const getCampaigns = async (req, res) => {
  try {
    const { EmailCampaign } = require('../models');
    const campaigns = await EmailCampaign.findAll({
      order: [['createdAt', 'DESC']],
      limit: 10,
    });
    res.json({ success: true, campaigns });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const unsubscribeEmail = async (req, res) => {
  try {
    const token = String(req.query.token || '').trim();
    if (!token) {
      return res.status(400).send('<h3>Invalid unsubscribe link.</h3>');
    }
    const customer = await Customer.findOne({ where: { unsubscribeToken: token } });
    if (!customer) {
      return res.status(404).send('<h3>Unsubscribe link is invalid or expired.</h3>');
    }
    await customer.update({ emailOptIn: false });
    const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
    return res.send(`
      <!DOCTYPE html>
      <html>
      <body style="font-family:sans-serif;background:#f8f7f4;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;">
        <div style="background:#fff;padding:36px;border-radius:16px;max-width:440px;text-align:center;border:1px solid #e5e7eb;">
          <h2 style="margin:0 0 12px;color:#111827;">Unsubscribed</h2>
          <p style="color:#4b5563;font-size:14px;line-height:1.6;">
            You have been unsubscribed from Twin A Apparels promotional emails. You will still receive important order updates.
          </p>
          <a href="${clientUrl}" style="display:inline-block;margin-top:20px;padding:10px 24px;background:#111827;color:#DFC481;text-decoration:none;border-radius:999px;font-size:12px;font-weight:700;">
            Back to Store
          </a>
        </div>
      </body>
      </html>
    `);
  } catch (err) {
    return res.status(500).send('<h3>Something went wrong. Please try again later.</h3>');
  }
};

module.exports = {
  getAll,
  getOne,
  getWishlist,
  toggleWishlist,
  syncWishlist,
  getTickets,
  createTicket,
  sendCampaignMail,
  getCampaigns,
  unsubscribeEmail,
};

