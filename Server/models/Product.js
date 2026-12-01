'use strict';
const { DataTypes, Op } = require('sequelize');
const sequelize = require('../config/db');

const Product = sequelize.define('Product', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(200), allowNull: false },
  slug: { type: DataTypes.STRING(220), allowNull: false, unique: true },
  description: { type: DataTypes.TEXT },
  shortDescription: { type: DataTypes.STRING(300) },
  price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  comparePrice: { type: DataTypes.DECIMAL(10, 2) },
  currency: { type: DataTypes.STRING(5), defaultValue: 'INR' },
  sku: { type: DataTypes.STRING(80), unique: true },
  stock: { type: DataTypes.INTEGER, defaultValue: 0 },
  categoryId: { type: DataTypes.INTEGER, allowNull: false },
  subCategoryId: { type: DataTypes.INTEGER, allowNull: true },
  lowStockThreshold: { type: DataTypes.INTEGER, defaultValue: 10, allowNull: true },
  gstRate: { type: DataTypes.STRING(20), defaultValue: '0%', allowNull: true },
  defaultProductImage: {
    type: DataTypes.STRING(500),
    allowNull: true,
    get() {
      const val = this.getDataValue('defaultProductImage');
      if (val) return val;
      const rawImgs = this.getDataValue('images');
      let imgs = [];
      if (typeof rawImgs === 'string') {
        try { imgs = JSON.parse(rawImgs); } catch (e) { imgs = []; }
      } else if (Array.isArray(rawImgs)) {
        imgs = rawImgs;
      }
      return (imgs && imgs.length > 0) ? imgs[0] : null;
    }
  },
  images: {
    type: DataTypes.JSON,
    defaultValue: [],
    get() {
      const rawValue = this.getDataValue('images');
      let imgs = [];
      if (typeof rawValue === 'string') {
        try { imgs = JSON.parse(rawValue); } catch (e) { imgs = []; }
      } else if (Array.isArray(rawValue)) {
        imgs = rawValue;
      }
      const defaultImg = this.getDataValue('defaultProductImage');
      if (defaultImg && (!imgs || imgs.length === 0)) {
        return [defaultImg];
      }
      if (defaultImg && imgs.length > 0 && !imgs.includes(defaultImg)) {
        return [defaultImg, ...imgs];
      }
      return imgs || [];
    }
  },
  tags: {
    type: DataTypes.JSON,
    defaultValue: [],
    get() {
      const rawValue = this.getDataValue('tags');
      if (typeof rawValue === 'string') {
        try { return JSON.parse(rawValue); } catch (e) { return []; }
      }
      return rawValue || [];
    }
  },
  attributes: {
    type: DataTypes.JSON,
    defaultValue: {},
    get() {
      const rawValue = this.getDataValue('attributes');
      if (typeof rawValue === 'string') {
        try { return JSON.parse(rawValue); } catch (e) { return {}; }
      }
      return rawValue || {};
    }
  },
  isFeatured: { type: DataTypes.BOOLEAN, defaultValue: false },
  isNewArrival: { type: DataTypes.BOOLEAN, defaultValue: false },
  isBestSeller: { type: DataTypes.BOOLEAN, defaultValue: false },
  rating: { type: DataTypes.DECIMAL(3, 2), defaultValue: 0.00 },
  reviewCount: { type: DataTypes.INTEGER, defaultValue: 0 },
  isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  seoDescription: { type: DataTypes.STRING(300) },
  discountPercent: {
    type: DataTypes.VIRTUAL,
    get() {
      const price = parseFloat(this.getDataValue('price'));
      const comparePrice = parseFloat(this.getDataValue('comparePrice'));
      if (comparePrice && comparePrice > price) {
        return Math.round(((comparePrice - price) / comparePrice) * 100);
      }
      return 0;
    }
  },
  shippingWeight: { type: DataTypes.DECIMAL(8, 2), allowNull: true, comment: 'Weight in kg for Shiprocket' },
  shippingLength: { type: DataTypes.DECIMAL(8, 2), allowNull: true, comment: 'Length in cm' },
  shippingWidth:  { type: DataTypes.DECIMAL(8, 2), allowNull: true, comment: 'Width in cm' },
  shippingBreadth: { type: DataTypes.DECIMAL(8, 2), allowNull: true, comment: 'Breadth/Height in cm' },
  weight: {
    type: DataTypes.VIRTUAL,
    get() { return this.getDataValue('shippingWeight') !== null && this.getDataValue('shippingWeight') !== undefined ? parseFloat(this.getDataValue('shippingWeight')) : null; },
    set(val) { this.setDataValue('shippingWeight', val); }
  },
  length: {
    type: DataTypes.VIRTUAL,
    get() { return this.getDataValue('shippingLength') !== null && this.getDataValue('shippingLength') !== undefined ? parseFloat(this.getDataValue('shippingLength')) : null; },
    set(val) { this.setDataValue('shippingLength', val); }
  },
  width: {
    type: DataTypes.VIRTUAL,
    get() { return this.getDataValue('shippingWidth') !== null && this.getDataValue('shippingWidth') !== undefined ? parseFloat(this.getDataValue('shippingWidth')) : null; },
    set(val) { this.setDataValue('shippingWidth', val); }
  },
  breadth: {
    type: DataTypes.VIRTUAL,
    get() { return this.getDataValue('shippingBreadth') !== null && this.getDataValue('shippingBreadth') !== undefined ? parseFloat(this.getDataValue('shippingBreadth')) : null; },
    set(val) { this.setDataValue('shippingBreadth', val); }
  },
});

Product.beforeValidate(async (product) => {
  const { Op } = require('sequelize');

  if (product.name && (!product.slug || product.slug.trim() === '')) {
    product.slug = product.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  }

  if (product.slug) {
    let finalSlug = product.slug;
    let count = 1;
    while (true) {
      const whereClause = { slug: finalSlug };
      if (product.id) {
        whereClause.id = { [Op.ne]: product.id };
      }
      const existing = await Product.findOne({ where: whereClause });
      if (!existing) break;
      finalSlug = `${product.slug}-${count}`;
      count++;
    }
    product.slug = finalSlug;
  }

  if (!product.sku || product.sku.trim() === '') {
    if (product.id) {
      product.sku = `SKU-P${product.id}`;
    } else {
      product.sku = `TEMP-SKU-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    }
  }

  if (product.sku && !product.sku.startsWith('TEMP-SKU-')) {
    let finalSku = product.sku.trim().toUpperCase();
    let count = 1;
    const baseSku = finalSku;
    while (true) {
      const whereClause = { sku: finalSku };
      if (product.id) {
        whereClause.id = { [Op.ne]: product.id };
      }
      const existing = await Product.findOne({ where: whereClause });
      if (!existing) break;
      finalSku = `${baseSku}-${count}`;
      count++;
    }
    product.sku = finalSku;
  }
});

Product.afterCreate(async (product, options) => {
  try {
    if (!product.sku || product.sku.startsWith('TEMP-SKU-') || product.sku.startsWith('SKU-PROD-')) {
      let finalSku = `SKU-P${product.id}`;
      let count = 1;
      while (true) {
        const existing = await Product.findOne({
          where: { sku: finalSku, id: { [Op.ne]: product.id } },
          transaction: options?.transaction
        });
        if (!existing) break;
        finalSku = `SKU-P${product.id}-${count}`;
        count++;
      }
      await product.update({ sku: finalSku }, { transaction: options?.transaction, hooks: false });
      product.sku = finalSku;
    }
    const { syncProductKeywords } = require('../services/searchSyncService');
    await syncProductKeywords(product);
  } catch (err) {
    console.error('[ProductHook] Error in afterCreate hook:', err.message);
  }
});

Product.afterUpdate(async (product, options) => {
  try {
    const { syncProductKeywords } = require('../services/searchSyncService');
    await syncProductKeywords(product);
  } catch (err) {
    console.error('[ProductHook] Error in afterUpdate hook:', err.message);
  }
}, { tableName: 'products' });

module.exports = Product;
