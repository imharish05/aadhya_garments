'use strict';
const crypto = require('crypto');
const { Op } = require('sequelize');
const { Customer, Product, ProductVariant, Coupon, EmailCampaign, EmailQueue } = require('../models');
const { sendPromoShowcaseEmail } = require('./emailService');

let isProcessing = false;
const DELAY_BETWEEN_EMAILS_MS = 350;
const BATCH_SIZE = 20;

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const resolveProductImageRaw = (product) => {
  const fromProd = product.defaultProductImage || (Array.isArray(product.images) ? product.images[0] : null);
  if (fromProd) return fromProd;
  const firstVar = Array.isArray(product.variants) ? product.variants[0] : null;
  if (firstVar?.image) return firstVar.image;
  if (Array.isArray(firstVar?.images) && firstVar.images[0]) return firstVar.images[0];
  return '';
};

const parseProductIds = (raw) => {
  if (Array.isArray(raw)) return raw.map(Number).filter(Boolean);
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.map(Number).filter(Boolean) : [];
    } catch {
      return [];
    }
  }
  return [];
};

const enqueueCustomerCampaign = async ({
  type,
  subject,
  message = '',
  customerIds = [],
  sendToAll = false,
  productIds = [],
  couponId = null,
  adminId = null,
  baseUrl = '',
}) => {
  const cleanType = ['best_sellers', 'new_arrivals', 'coupon'].includes(type) ? type : 'best_sellers';

  // Build customer query (always respect emailOptIn !== false)
  const customerWhere = {
    isActive: true,
    emailOptIn: true,
    email: { [Op.ne]: null },
  };
  if (!sendToAll && Array.isArray(customerIds) && customerIds.length > 0) {
    customerWhere.id = { [Op.in]: customerIds.map(id => Number(id)).filter(Boolean) };
  } else if (!sendToAll) {
    throw new Error('Please select at least one customer or choose "All Opted-In Customers".');
  }

  const customers = await Customer.findAll({
    where: customerWhere,
    attributes: ['id', 'name', 'email', 'unsubscribeToken'],
  });

  if (customers.length === 0) {
    throw new Error('No active, email-opted-in customers found for the selection.');
  }

  // Ensure every target customer has an unsubscribeToken
  for (const c of customers) {
    if (!c.unsubscribeToken) {
      const token = crypto.randomBytes(24).toString('hex');
      await c.update({ unsubscribeToken: token });
      c.unsubscribeToken = token;
    }
  }

  let targetCoupon = null;
  let cleanProductIds = Array.isArray(productIds)
    ? productIds.map(id => Number(id)).filter(Boolean)
    : [];

  if (cleanType === 'coupon') {
    if (!couponId) {
      throw new Error('Please select a coupon to send.');
    }
    targetCoupon = await Coupon.findByPk(Number(couponId));
    if (!targetCoupon) {
      throw new Error('Selected coupon was not found.');
    }
  } else {
    if (cleanProductIds.length === 0) {
      const autoProducts = await Product.findAll({
        where: {
          isActive: true,
          ...(cleanType === 'new_arrivals' ? { isNewArrival: true } : { isBestSeller: true }),
        },
        order: [['createdAt', 'DESC']],
        limit: 6,
        attributes: ['id'],
      });
      cleanProductIds = autoProducts.map(p => p.id);
    }

    if (cleanProductIds.length === 0) {
      throw new Error(`No active ${cleanType === 'new_arrivals' ? 'New Arrival' : 'Best Seller'} products found to include.`);
    }
  }

  const defaultSubject = cleanType === 'new_arrivals'
    ? 'Just Dropped: New Arrivals at Twin A Apparels'
    : cleanType === 'coupon'
    ? `Special Offer: Use Code ${targetCoupon.code} — Twin A Apparels`
    : 'Customer Favorites: Best Sellers at Twin A Apparels';

  const campaign = await EmailCampaign.create({
    type: cleanType,
    subject: String(subject || '').trim() || defaultSubject,
    message: String(message || '').trim() || null,
    productIds: cleanProductIds,
    couponId: targetCoupon ? targetCoupon.id : null,
    status: 'queued',
    totalRecipients: customers.length,
    sentCount: 0,
    failedCount: 0,
    createdBy: adminId || null,
  });

  const queueRows = customers.map(c => ({
    campaignId: campaign.id,
    customerId: c.id,
    email: c.email,
    customerName: c.name,
    status: 'pending',
    attempts: 0,
  }));

  await EmailQueue.bulkCreate(queueRows, { ignoreDuplicates: true });

  // Fire-and-forget async processing (never blocks HTTP response)
  setImmediate(() => {
    processEmailQueue(baseUrl).catch(err => {
      console.error('[EmailCampaign] Background worker error:', err.message);
    });
  });

  return campaign;
};

const processEmailQueue = async (baseUrl = '') => {
  if (isProcessing) return;
  isProcessing = true;

  const campaignCache = new Map();
  const touchedCampaignIds = new Set();

  try {
    while (true) {
      const pendingItems = await EmailQueue.findAll({
        where: { status: 'pending' },
        order: [['id', 'ASC']],
        limit: BATCH_SIZE,
      });

      if (pendingItems.length === 0) break;

      for (const item of pendingItems) {
        touchedCampaignIds.add(item.campaignId);

        try {
          let cached = campaignCache.get(item.campaignId);
          if (!cached) {
            const campaign = await EmailCampaign.findByPk(item.campaignId);
            if (!campaign) {
              await item.update({ status: 'failed', lastError: 'Campaign not found' });
              continue;
            }
            if (campaign.status === 'queued') {
              await campaign.update({ status: 'processing' });
            }

            const prodIds = parseProductIds(campaign.productIds);
            const rawProducts = prodIds.length > 0
              ? await Product.findAll({
                  where: { id: { [Op.in]: prodIds } },
                  attributes: ['id', 'name', 'slug', 'price', 'comparePrice', 'defaultProductImage', 'images'],
                  include: [{ model: ProductVariant, as: 'variants', attributes: ['image', 'images'], required: false }],
                })
              : [];

            const formattedProducts = rawProducts.map(p => ({
              id: p.id,
              name: p.name,
              slug: p.slug,
              price: p.price,
              comparePrice: p.comparePrice,
              imagePath: resolveProductImageRaw(p),
              baseUrl,
            }));

            const couponObj = (campaign.type === 'coupon' && campaign.couponId)
              ? await Coupon.findByPk(campaign.couponId)
              : null;

            cached = { campaign, products: formattedProducts, coupon: couponObj };
            campaignCache.set(item.campaignId, cached);
          }

          const customer = await Customer.findByPk(item.customerId, {
            attributes: ['id', 'emailOptIn', 'unsubscribeToken'],
          });

          if (customer && customer.emailOptIn === false) {
            await item.update({ status: 'failed', lastError: 'Customer unsubscribed' });
            await cached.campaign.increment('failedCount');
            continue;
          }

          const serverBase = String(baseUrl || process.env.SERVER_URL || 'http://localhost:5000').replace(/\/$/, '');
          const unsubscribeUrl = customer?.unsubscribeToken
            ? `${serverBase}/api/customers/unsubscribe?token=${encodeURIComponent(customer.unsubscribeToken)}`
            : '';

          await sendPromoShowcaseEmail({
            to: item.email,
            customerName: item.customerName || 'Valued Customer',
            type: cached.campaign.type,
            subject: cached.campaign.subject,
            introMessage: cached.campaign.message || '',
            products: cached.products,
            coupon: cached.coupon || null,
            unsubscribeUrl,
          });

          await item.update({
            status: 'sent',
            attempts: (item.attempts || 0) + 1,
            sentAt: new Date(),
            lastError: null,
          });
          await cached.campaign.increment('sentCount');
        } catch (sendErr) {
          console.error(`[EmailCampaign] Failed to send to ${item.email}:`, sendErr.message);
          await item.update({
            status: 'failed',
            attempts: (item.attempts || 0) + 1,
            lastError: String(sendErr.message || 'Send error').slice(0, 480),
          });
          const cached = campaignCache.get(item.campaignId);
          if (cached?.campaign) {
            await cached.campaign.increment('failedCount');
          }
        }

        // Yield back to Node event loop so website & API requests are never blocked
        await sleep(DELAY_BETWEEN_EMAILS_MS);
      }
    }

    // Finalize statuses of any campaigns we processed
    for (const cId of touchedCampaignIds) {
      const remaining = await EmailQueue.count({ where: { campaignId: cId, status: 'pending' } });
      if (remaining === 0) {
        const campaign = await EmailCampaign.findByPk(cId);
        if (campaign) {
          const finalStatus = campaign.sentCount === 0 && campaign.failedCount > 0 ? 'failed' : 'completed';
          await campaign.update({ status: finalStatus });
        }
      }
    }
  } finally {
    isProcessing = false;
  }
};

const resumePendingEmailCampaigns = async () => {
  try {
    const pendingCount = await EmailQueue.count({ where: { status: 'pending' } });
    if (pendingCount > 0) {
      console.log(`[EmailCampaign] Resuming ${pendingCount} pending email(s) in background...`);
      setImmediate(() => {
        processEmailQueue().catch(err => console.error('[EmailCampaign] Resume error:', err.message));
      });
    }
  } catch (err) {
    // Table may not exist on first boot before sync
  }
};

module.exports = {
  enqueueCustomerCampaign,
  processEmailQueue,
  resumePendingEmailCampaigns,
};
