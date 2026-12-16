'use strict';
const { Op } = require('sequelize');
const { Product, Category, SubCategory, ProductVariant } = require('../models');
const { syncProductVariants } = require('./variantController');
const fs = require('fs');
const path = require('path');
const { deleteLocalFile, deleteFile } = require('../utils/fileHelper');
const { getUploadedUrl } = require('../services/cloudinaryService');
const { deleteProductsCascade } = require('../services/productCascadeService');

// Helper to process FormData body & files
const processProductData = async (req) => {
  const data = { ...req.body };

  if (data.productName && !data.name) {
    data.name = data.productName.trim();
  }

  if (data.sku !== undefined) {
    data.sku = (typeof data.sku === 'string' && data.sku.trim() !== '') ? data.sku.trim() : null;
  }

  // Helper to safely parse JSON strings
  const parseJsonField = (field) => {
    if (typeof field === 'string') {
      try {
        return JSON.parse(field);
      } catch (e) {
        return field;
      }
    }
    return field;
  };

  if (data.tags) data.tags = parseJsonField(data.tags);
  if (data.attributes) data.attributes = parseJsonField(data.attributes);

  // Parse dynamic variant options [{ optionName, optionValue }] -> attributes object
  if (data.variantOptions) {
    const parsedOptions = parseJsonField(data.variantOptions);
    if (Array.isArray(parsedOptions)) {
      const attrsObj = {};
      parsedOptions.forEach(opt => {
        if (opt.optionName && opt.optionValue) {
          attrsObj[opt.optionName.trim()] = opt.optionValue.trim();
        }
      });
      data.attributes = attrsObj;
    }
  }

  // Cast values from FormData strings
  if (data.price !== undefined) data.price = data.price === '' ? null : parseFloat(data.price);
  if (data.comparePrice !== undefined) data.comparePrice = data.comparePrice === '' || data.comparePrice === 'null' ? null : parseFloat(data.comparePrice);
  if (data.stock !== undefined) data.stock = data.stock === '' ? 0 : parseInt(data.stock, 10);
  if (data.categoryId !== undefined) data.categoryId = data.categoryId === '' || data.categoryId === 'null' ? null : parseInt(data.categoryId, 10);
  if (data.subCategoryId !== undefined) data.subCategoryId = data.subCategoryId === '' || data.subCategoryId === 'null' ? null : parseInt(data.subCategoryId, 10);

  const rawWeight = data.shippingWeight !== undefined ? data.shippingWeight : data.weight;
  const rawLength = data.shippingLength !== undefined ? data.shippingLength : data.length;
  const rawWidth = data.shippingWidth !== undefined ? data.shippingWidth : data.width;
  const rawBreadth = data.shippingBreadth !== undefined ? data.shippingBreadth : data.breadth;

  if (rawWeight !== undefined) data.shippingWeight = rawWeight === '' || rawWeight === null ? null : parseFloat(rawWeight);
  if (rawLength !== undefined) data.shippingLength = rawLength === '' || rawLength === null ? null : parseFloat(rawLength);
  if (rawWidth !== undefined) data.shippingWidth = rawWidth === '' || rawWidth === null ? null : parseFloat(rawWidth);
  if (rawBreadth !== undefined) data.shippingBreadth = rawBreadth === '' || rawBreadth === null ? null : parseFloat(rawBreadth);

  if (data.isFeatured !== undefined) data.isFeatured = data.isFeatured === 'true' || data.isFeatured === true;
  if (data.isNewArrival !== undefined) data.isNewArrival = data.isNewArrival === 'true' || data.isNewArrival === true;
  if (data.isBestSeller !== undefined) data.isBestSeller = data.isBestSeller === 'true' || data.isBestSeller === true;
  if (data.isActive !== undefined) data.isActive = data.isActive === 'true' || data.isActive === true;

  // Handle uploaded images
  let existingImages = [];
  if (data.existingImages) {
    existingImages = parseJsonField(data.existingImages);
    if (!Array.isArray(existingImages)) {
      existingImages = typeof existingImages === 'string' ? [existingImages] : [];
    }
  }
  existingImages = existingImages.map(img => toRelativeUrl(img));

  const newImages = [];

  if (req.files && Array.isArray(req.files)) {
    for (const file of req.files) {
      const pathString = await getUploadedUrl(file, 'products');
      if (file.fieldname === 'images' || file.fieldname === 'variantImages') {
        if (pathString) newImages.push(pathString);
      } else if (file.fieldname === 'defaultProductImage') {
        data.defaultProductImage = pathString;
      }
    }
  }

  if (data.defaultProductImage) {
    data.defaultProductImage = toRelativeUrl(data.defaultProductImage);
  }

  data.images = [...existingImages, ...newImages];
  delete data.existingImages;

  // Sync defaultProductImage and images array
  if (data.defaultProductImage) {
    if (!data.images.includes(data.defaultProductImage)) {
      data.images = [data.defaultProductImage, ...data.images];
    }
  } else if (data.images && data.images.length > 0) {
    data.defaultProductImage = data.images[0];
  }

  return { data, existingImages };
};

const { toAbsoluteUrl, toRelativeUrl } = require('../utils/imageUrl');

const formatProduct = (product, req) => {
  if (!product) return product;
  const json = typeof product.toJSON === 'function' ? product.toJSON() : { ...product };

  // Shipping details for Shiprocket (supporting both shippingX and direct length/width/breadth/weight)
  const weight = json.shippingWeight !== null && json.shippingWeight !== undefined ? parseFloat(json.shippingWeight) : (json.weight !== null && json.weight !== undefined ? parseFloat(json.weight) : null);
  const length = json.shippingLength !== null && json.shippingLength !== undefined ? parseFloat(json.shippingLength) : (json.length !== null && json.length !== undefined ? parseFloat(json.length) : null);
  const width = json.shippingWidth !== null && json.shippingWidth !== undefined ? parseFloat(json.shippingWidth) : (json.width !== null && json.width !== undefined ? parseFloat(json.width) : null);
  const breadth = json.shippingBreadth !== null && json.shippingBreadth !== undefined ? parseFloat(json.shippingBreadth) : (json.breadth !== null && json.breadth !== undefined ? parseFloat(json.breadth) : null);

  json.shippingWeight = weight;
  json.shippingLength = length;
  json.shippingWidth = width;
  json.shippingBreadth = breadth;
  json.weight = weight;
  json.length = length;
  json.width = width;
  json.breadth = breadth;

  if (json.defaultProductImage) {
    json.defaultProductImage = toAbsoluteUrl(json.defaultProductImage, req);
  }

  if (Array.isArray(json.images)) {
    json.images = json.images.map(img => toAbsoluteUrl(img, req));
  }

  if (Array.isArray(json.variants)) {
    json.variants = json.variants.map(v => {
      const vJson = typeof v.toJSON === 'function' ? v.toJSON() : { ...v };
      if (vJson.image) {
        vJson.image = toAbsoluteUrl(vJson.image, req);
      }
      if (Array.isArray(vJson.images)) {
        vJson.images = vJson.images.map(img => toAbsoluteUrl(img, req));
      }
      return vJson;
    });
  }

  return json;
};

const getAll = async (req, res) => {
  try {
    const {
      page = 1, limit = 12,
      category, minPrice, maxPrice,
      sort = 'createdAt', order = 'DESC',
      search, featured, newArrival, bestSeller,
      minDiscount, maxDiscount
    } = req.query;

    const where = {};
    if (req.query.admin !== 'true') {
      where.isActive = true;
    }
    if (category) {
      if (isNaN(category)) {
        let found = await Category.findOne({ where: { slug: category, isActive: true } });
        if (found) {
          where.categoryId = found.id;
        } else {
          found = await SubCategory.findOne({ where: { slug: category, isActive: true } });
          if (found) {
            where.subCategoryId = found.id;
          } else {
            where.categoryId = -1;
          }
        }
      } else {
        where.categoryId = parseInt(category);
      }
    }
    if (minPrice || maxPrice) where.price = {};
    if (minPrice) where.price[Op.gte] = minPrice;
    if (maxPrice) where.price[Op.lte] = maxPrice;
    if (search) where.name = { [Op.like]: `%${search}%` };
    if (featured === 'true') where.isFeatured = true;
    if (newArrival === 'true') where.isNewArrival = true;
    if (bestSeller === 'true') where.isBestSeller = true;

    if (minDiscount || maxDiscount) {
      where[Op.and] = where[Op.and] || [];
      where[Op.and].push({
        comparePrice: { [Op.gt]: Product.sequelize.col('Product.price') }
      });

      const discountFormula = Product.sequelize.literal('ROUND(((`Product`.`comparePrice` - `Product`.`price`) / `Product`.`comparePrice`) * 100)');

      if (minDiscount) {
        where[Op.and].push(
          Product.sequelize.where(discountFormula, { [Op.gte]: parseInt(minDiscount, 10) })
        );
      }
      if (maxDiscount) {
        where[Op.and].push(
          Product.sequelize.where(discountFormula, { [Op.lte]: parseInt(maxDiscount, 10) })
        );
      }
    }

    const { count, rows } = await Product.findAndCountAll({
      where,
      distinct: true,
      limit: parseInt(limit), offset: (parseInt(page) - 1) * parseInt(limit),
      order: [[sort, order]],
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        { model: SubCategory, as: 'subcategory', attributes: ['id', 'name', 'slug'] },
        { model: ProductVariant, as: 'variants', attributes: ['id', 'sku', 'price', 'mrp', 'stock', 'attributes', 'colorHex', 'image', 'images', 'lowStockThreshold', 'gstRate'] }
      ],
    });

    const formattedProducts = rows.map(p => formatProduct(p, req));
    res.json({ success: true, products: formattedProducts, total: count, page: parseInt(page), totalPages: Math.ceil(count / parseInt(limit)) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getOne = async (req, res) => {
  try {
    const param = req.params.slug;
    const isNumeric = /^\d+$/.test(param);
    const where = isNumeric ? { id: param } : { slug: param, isActive: true };

    const product = await Product.findOne({
      where,
      include: [
        { model: Category, as: 'category' },
        { model: SubCategory, as: 'subcategory' },
        { model: ProductVariant, as: 'variants', attributes: ['id', 'sku', 'price', 'mrp', 'stock', 'attributes', 'colorHex', 'image', 'images', 'lowStockThreshold', 'gstRate'] }
      ],
    });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product: formatProduct(product, req) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const create = async (req, res) => {
  try {
    const { data } = await processProductData(req);

    // Validate shipping dimensions if updated
    if (data.shippingWeight !== undefined && (data.shippingWeight === null || isNaN(data.shippingWeight) || data.shippingWeight <= 0)) {
      return res.status(400).json({ success: false, message: 'Package Weight (kg) is required and must be greater than 0' });
    }
    if (data.shippingLength !== undefined && (data.shippingLength === null || isNaN(data.shippingLength) || data.shippingLength <= 0)) {
      return res.status(400).json({ success: false, message: 'Package Length (cm) is required and must be greater than 0' });
    }
    if (data.shippingWidth !== undefined && (data.shippingWidth === null || isNaN(data.shippingWidth) || data.shippingWidth <= 0)) {
      return res.status(400).json({ success: false, message: 'Package Width (cm) is required and must be greater than 0' });
    }
    if (data.shippingBreadth !== undefined && (data.shippingBreadth === null || isNaN(data.shippingBreadth) || data.shippingBreadth <= 0)) {
      return res.status(400).json({ success: false, message: 'Package Breadth/Height (cm) is required and must be greater than 0' });
    }

    // Required Shipping dimensions for Shiprocket
    if (data.shippingWeight === null || data.shippingWeight === undefined || isNaN(data.shippingWeight) || data.shippingWeight <= 0) {
      return res.status(400).json({ success: false, message: 'Package Weight (kg) is required and must be greater than 0 for Shiprocket' });
    }
    if (data.shippingLength === null || data.shippingLength === undefined || isNaN(data.shippingLength) || data.shippingLength <= 0) {
      return res.status(400).json({ success: false, message: 'Package Length (cm) is required and must be greater than 0 for Shiprocket' });
    }
    if (data.shippingWidth === null || data.shippingWidth === undefined || isNaN(data.shippingWidth) || data.shippingWidth <= 0) {
      return res.status(400).json({ success: false, message: 'Package Width (cm) is required and must be greater than 0 for Shiprocket' });
    }
    if (data.shippingBreadth === null || data.shippingBreadth === undefined || isNaN(data.shippingBreadth) || data.shippingBreadth <= 0) {
      return res.status(400).json({ success: false, message: 'Package Breadth/Height (cm) is required and must be greater than 0 for Shiprocket' });
    }

    const product = await Product.create(data);

    // Handle single default variant sync if req.body.variants is not supplied
    if (!req.body.variants || (Array.isArray(req.body.variants) && req.body.variants.length === 0)) {
      const [defaultVar, created] = await ProductVariant.findOrCreate({
        where: { productId: product.id },
        defaults: {
          sku: product.sku ? `${product.sku}-V1` : `SKU-P${product.id}-V1`,
          price: product.price,
          mrp: product.comparePrice,
          stock: product.stock,
          attributes: product.attributes || {},
          image: product.defaultProductImage || product.images?.[0] || null,
          images: product.images || [],
          gstRate: product.gstRate || '0%'
        }
      });
      if (!created) {
        await defaultVar.update({
          sku: product.sku || defaultVar.sku,
          price: product.price,
          mrp: product.comparePrice,
          stock: product.stock,
          attributes: product.attributes || {},
          image: product.defaultProductImage || product.images?.[0] || defaultVar.image,
          images: product.images || [],
          gstRate: product.gstRate || defaultVar.gstRate || '0%'
        });
      }
    } else {
      let parsedVariants = [];
      try {
        parsedVariants = typeof req.body.variants === 'string' ? JSON.parse(req.body.variants) : req.body.variants;
      } catch (e) {
        parsedVariants = [];
      }

      if (Array.isArray(parsedVariants)) {
        for (let i = 0; i < parsedVariants.length; i++) {
          const v = parsedVariants[i];

          const vMainFile = req.files ? req.files.find(f => f.fieldname === `variantMain_${i}`) : null;
          let vMainPath = null;
          if (vMainFile) {
            vMainPath = await getUploadedUrl(vMainFile, 'products');
          }

          const vGalleryFiles = req.files ? req.files.filter(f => f.fieldname === `variantGallery_${i}` || f.fieldname === `variantFiles_${i}`) : [];
          const newGalleryPaths = (await Promise.all(
            vGalleryFiles.map(file => getUploadedUrl(file, 'products'))
          )).filter(Boolean);

          const mainVarImg = vMainPath || v.image || newGalleryPaths[0] || product.defaultProductImage || product.images?.[0] || null;
          const fallbackSku = `SKU-P${product.id}-V${i + 1}`;

          await ProductVariant.create({
            productId: product.id,
            sku: (v.sku && v.sku.trim() !== '') ? v.sku.trim() : fallbackSku,
            price: (v.price !== undefined && v.price !== '') ? parseFloat(v.price) : parseFloat(product.price || 0),
            mrp: (v.mrp !== undefined && v.mrp !== '') ? parseFloat(v.mrp) : (product.comparePrice ? parseFloat(product.comparePrice) : null),
            stock: (v.stock !== undefined && v.stock !== '') ? parseInt(v.stock, 10) : parseInt(product.stock || 0, 10),
            lowStockThreshold: v.lowStockThreshold ? parseInt(v.lowStockThreshold, 10) : (product.lowStockThreshold || 10),
            gstRate: (v.gstRate !== undefined && v.gstRate !== null && v.gstRate !== '') ? v.gstRate : (product.gstRate || '0%'),
            attributes: v.attributes || {},
            ...(v.colorHex !== undefined && { colorHex: v.colorHex || null }),
            image: mainVarImg,
            images: (newGalleryPaths.length > 0 ? newGalleryPaths : (v.images || [])).filter(img => img && img !== mainVarImg).slice(0, 5),
          });
        }
        await syncProductVariants(product.id);
      }
    }

    const freshProduct = await Product.findByPk(product.id, {
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        { model: SubCategory, as: 'subcategory', attributes: ['id', 'name', 'slug'] },
        { model: ProductVariant, as: 'variants', attributes: ['id', 'sku', 'price', 'mrp', 'stock', 'attributes', 'colorHex', 'image', 'images', 'lowStockThreshold', 'gstRate'] }
      ]
    });

    res.status(201).json({ success: true, product: formatProduct(freshProduct, req) });
  } catch (err) {
    console.error('[Create Product Error]:', err);
    const detailMsg = err.errors && Array.isArray(err.errors) ? err.errors.map(e => e.message).join(', ') : err.message;
    res.status(500).json({ success: false, message: detailMsg || err.message });
  }
};

const update = async (req, res) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const { data } = await processProductData(req);

    // Validate shipping dimensions if updated
    if (data.shippingWeight !== undefined && (data.shippingWeight === null || isNaN(data.shippingWeight) || data.shippingWeight <= 0)) {
      return res.status(400).json({ success: false, message: 'Package Weight (kg) is required and must be greater than 0' });
    }
    if (data.shippingLength !== undefined && (data.shippingLength === null || isNaN(data.shippingLength) || data.shippingLength <= 0)) {
      return res.status(400).json({ success: false, message: 'Package Length (cm) is required and must be greater than 0' });
    }
    if (data.shippingWidth !== undefined && (data.shippingWidth === null || isNaN(data.shippingWidth) || data.shippingWidth <= 0)) {
      return res.status(400).json({ success: false, message: 'Package Width (cm) is required and must be greater than 0' });
    }
    if (data.shippingBreadth !== undefined && (data.shippingBreadth === null || isNaN(data.shippingBreadth) || data.shippingBreadth <= 0)) {
      return res.status(400).json({ success: false, message: 'Package Breadth/Height (cm) is required and must be greater than 0' });
    }

    // Identify and delete removed files safely
    const oldImages = product.images || [];
    const activeImages = new Set([
      ...(data?.images || []),
      ...(data.defaultProductImage ? [data.defaultProductImage] : []),
      ...(product.defaultProductImage ? [product.defaultProductImage] : [])
    ]);
    const removedImages = oldImages.filter(img => img && !activeImages.has(img));
    removedImages.forEach(img => deleteLocalFile(img));

    await product.update(data);

    // Update variants if supplied
    if (req.body.variants) {
      let parsedVariants = [];
      try {
        parsedVariants = typeof req.body.variants === 'string' ? JSON.parse(req.body.variants) : req.body.variants;
      } catch (e) {
        parsedVariants = [];
      }

      if (Array.isArray(parsedVariants)) {
        const oldVariants = await ProductVariant.findAll({ where: { productId: product.id } });
        const oldVariantMap = new Map(oldVariants.map(v => [v.id, v]));
        const activeVariantIds = new Set();

        for (let i = 0; i < parsedVariants.length; i++) {
          const v = parsedVariants[i];
          
          const vMainFile = req.files ? req.files.find(f => f.fieldname === `variantMain_${i}`) : null;
          let vMainPath = null;
          if (vMainFile) {
            vMainPath = await getUploadedUrl(vMainFile, 'products');
          }

          const vGalleryFiles = req.files ? req.files.filter(f => f.fieldname === `variantGallery_${i}` || f.fieldname === `variantFiles_${i}`) : [];
          const newGalleryPaths = (await Promise.all(
            vGalleryFiles.map(file => getUploadedUrl(file, 'products'))
          )).filter(Boolean);

          const existingGallery = v.images ? (typeof v.images === 'string' ? JSON.parse(v.images) : v.images) : (v.existingImages || []);
          const mainVarImg = vMainPath || v.image || newGalleryPaths[0] || product.defaultProductImage || null;
          const galleryFiltered = existingGallery.filter(img => img && img !== mainVarImg);
          const vImages = [...galleryFiltered, ...newGalleryPaths].slice(0, 5);

          let existingVariant = null;
          if (v.id && oldVariantMap.has(parseInt(v.id, 10))) {
            existingVariant = oldVariantMap.get(parseInt(v.id, 10));
          } else if ((req.body.isSingleVariantEdit === 'true' || req.body.isSingleVariantEdit === true) && oldVariants.length > 0) {
            existingVariant = oldVariants[0];
          }

          const varPrice = (v.price !== undefined && v.price !== '') ? parseFloat(v.price) : parseFloat(product.price || 0);
          const varMrp = (v.mrp !== undefined && v.mrp !== '') ? parseFloat(v.mrp) : (product.comparePrice ? parseFloat(product.comparePrice) : null);
          const varStock = (v.stock !== undefined && v.stock !== '') ? parseInt(v.stock, 10) : parseInt(product.stock || 0, 10);
          const varLowStock = v.lowStockThreshold ? parseInt(v.lowStockThreshold, 10) : (product.lowStockThreshold || 10);
          const varGst = (v.gstRate !== undefined && v.gstRate !== null && v.gstRate !== '') ? v.gstRate : (product.gstRate || '0%');
          const fallbackSku = `SKU-P${product.id}-V${i + 1}`;

          if (existingVariant) {
            await existingVariant.update({
              sku: (v.sku && v.sku.trim() !== '') ? v.sku.trim() : (existingVariant.sku || fallbackSku),
              price: varPrice,
              mrp: varMrp,
              stock: varStock,
              lowStockThreshold: varLowStock,
              gstRate: varGst,
              attributes: v.attributes || {},
              ...(v.colorHex !== undefined && { colorHex: v.colorHex || null }),
              image: mainVarImg,
              images: vImages,
            });
            activeVariantIds.add(existingVariant.id);
          } else {
            const newVar = await ProductVariant.create({
              productId: product.id,
              sku: (v.sku && v.sku.trim() !== '') ? v.sku.trim() : fallbackSku,
              price: varPrice,
              mrp: varMrp,
              stock: varStock,
              lowStockThreshold: varLowStock,
              gstRate: varGst,
              attributes: v.attributes || {},
              ...(v.colorHex !== undefined && { colorHex: v.colorHex || null }),
              image: mainVarImg,
              images: vImages,
            });
            activeVariantIds.add(newVar.id);
          }
        }

        let backfilledVariantCount = 0;
        if (req.body.isSingleVariantEdit !== 'true' && req.body.isSingleVariantEdit !== true) {
          const deletedVariants = oldVariants.filter(ov => !activeVariantIds.has(ov.id));
          for (const dv of deletedVariants) {
            await dv.destroy();
          }
        } else if (parsedVariants.length > 0) {
          // Shopify-style backfill: sync newly added option keys from default variant to other existing variants
          const defaultAttrs = parsedVariants[0]?.attributes && typeof parsedVariants[0].attributes === 'object'
            ? parsedVariants[0].attributes
            : {};
          const defaultKeys = Object.entries(defaultAttrs).filter(([k, val]) => String(k || '').trim() && val !== undefined && val !== null && String(val).trim() !== '');

          if (defaultKeys.length > 0) {
            const otherVariants = oldVariants.filter(ov => !activeVariantIds.has(ov.id));
            for (const ov of otherVariants) {
              const currentAttrs = ov.attributes && typeof ov.attributes === 'object' ? { ...ov.attributes } : {};
              const existingLowerKeys = new Set(Object.keys(currentAttrs).map(k => k.trim().toLowerCase()));
              let changed = false;

              for (const [optKey, defaultVal] of defaultKeys) {
                if (!existingLowerKeys.has(optKey.trim().toLowerCase())) {
                  currentAttrs[optKey] = defaultVal;
                  changed = true;
                }
              }

              if (changed) {
                await ov.update({ attributes: currentAttrs });
                backfilledVariantCount += 1;
              }
            }
          }
        }

        await syncProductVariants(product.id);
        req._backfilledVariantCount = backfilledVariantCount;
      }
    } else {
      const existingVariants = await ProductVariant.findAll({ where: { productId: product.id } });
      if (existingVariants.length === 1) {
        await existingVariants[0].update({
          stock: product.stock,
          price: product.price,
          mrp: product.comparePrice,
          gstRate: product.gstRate || existingVariants[0].gstRate || '0%'
        });
      }
    }

    const freshProduct = await Product.findByPk(product.id, {
      include: [
        { model: Category, as: 'category', attributes: ['id', 'name', 'slug'] },
        { model: SubCategory, as: 'subcategory', attributes: ['id', 'name', 'slug'] },
        { model: ProductVariant, as: 'variants', attributes: ['id', 'sku', 'price', 'mrp', 'stock', 'attributes', 'colorHex', 'image', 'images', 'lowStockThreshold', 'gstRate'] }
      ]
    });

    res.json({
      success: true,
      product: formatProduct(freshProduct, req),
      backfilledVariantCount: req._backfilledVariantCount || 0,
    });
  } catch (err) {
    console.error('[Update Product Error]:', err);
    const detailMsg = err.errors && Array.isArray(err.errors) ? err.errors.map(e => e.message).join(', ') : err.message;
    res.status(500).json({ success: false, message: detailMsg || err.message });
  }
};

const remove = async (req, res) => {
  const transaction = await Product.sequelize.transaction();
  try {
    const { id } = req.params;
    const product = await Product.findByPk(id, { transaction });
    if (!product) {
      await transaction.rollback();
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    await deleteProductsCascade(id, transaction);

    await transaction.commit();
    res.json({ success: true, message: 'Product and all its variants deleted successfully' });
  } catch (err) {
    await transaction.rollback();
    console.error(`[Delete Product Error]:`, err);
    res.status(500).json({ success: false, message: err.message });
  }
};

const getFeatured = async (req, res) => {
  try {
    const products = await Product.findAll({
      where: { isFeatured: true, isActive: true },
      limit: 12,
      include: [
        { model: Category, as: 'category', attributes: ['name', 'slug'] },
        { model: ProductVariant, as: 'variants', attributes: ['id', 'sku', 'price', 'mrp', 'stock', 'attributes', 'colorHex', 'image', 'images', 'lowStockThreshold', 'gstRate'] },
      ],
    });
    res.json({ success: true, products: products.map(product => formatProduct(product, req)) });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const search = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim().length < 1) return res.json({ success: true, products: [] });
    const products = await Product.findAll({
      where: {
        isActive: true,
        name: { [Op.like]: `%${q.trim()}%` },
      },
      limit: 8,
      attributes: ['id', 'name', 'slug', 'price', 'images', 'discountPercent'],
    });
    res.json({ success: true, products });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getPriceRange = async (req, res) => {
  try {
    const { sequelize } = require('../models');
    const [[result]] = await sequelize.query(
      'SELECT COALESCE(MIN(price), 0) AS minPrice, COALESCE(MAX(price), 50000) AS maxPrice FROM Products WHERE isActive = 1'
    );
    res.json({
      success: true,
      minPrice: Number(result.minPrice),
      maxPrice: Number(result.maxPrice),
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const escapeHtmlAttr = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const getProductOgHtml = async (req, res) => {
  try {
    const slugOrId = String(req.params.slug || '').trim();
    const where = /^\d+$/.test(slugOrId)
      ? { id: Number(slugOrId), isActive: true }
      : { slug: slugOrId, isActive: true };

    const product = await Product.findOne({ where });
    const clientBase = (process.env.CLIENT_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const serverBase = `${req.protocol}://${req.get('host')}`.replace(/\/$/, '');

    if (!product) {
      return res.redirect(302, `${clientBase}/products`);
    }

    const clientProductUrl = `${clientBase}/products/${encodeURIComponent(product.slug || product.id)}`;
    const title = escapeHtmlAttr(product.name || 'Twin A Apparels');
    const rawDesc = product.seoDescription || product.shortDescription || product.description || '';
    const cleanDesc = escapeHtmlAttr(
      String(rawDesc).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200) ||
      `Shop ${product.name} at Twin A Apparels.`
    );
    const keywords = escapeHtmlAttr(Array.isArray(product.tags) ? product.tags.join(', ') : '');

    const rawImg = product.defaultProductImage || (Array.isArray(product.images) ? product.images[0] : '') || '';
    let imageUrl = '';
    if (rawImg) {
      imageUrl = /^https?:\/\//i.test(rawImg)
        ? rawImg
        : `${serverBase}/${rawImg.replace(/^\/+/, '')}`;
    } else {
      imageUrl = `${clientBase}/logo.png`;
    }
    const safeImageUrl = escapeHtmlAttr(imageUrl);
    const safeUrl = escapeHtmlAttr(clientProductUrl);
    const price = escapeHtmlAttr(String(product.price || ''));
    const currency = escapeHtmlAttr(product.currency || 'INR');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${title} — Twin A Apparels</title>
  <meta name="description" content="${cleanDesc}" />
  ${keywords ? `<meta name="keywords" content="${keywords}" />` : ''}
  <meta property="og:site_name" content="Twin A Apparels" />
  <meta property="og:type" content="product" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${cleanDesc}" />
  <meta property="og:image" content="${safeImageUrl}" />
  <meta property="og:image:secure_url" content="${safeImageUrl}" />
  <meta property="og:url" content="${safeUrl}" />
  <meta property="product:price:amount" content="${price}" />
  <meta property="product:price:currency" content="${currency}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${cleanDesc}" />
  <meta name="twitter:image" content="${safeImageUrl}" />
  <meta http-equiv="refresh" content="0;url=${safeUrl}" />
</head>
<body>
  <p>Redirecting to <a href="${safeUrl}">${title}</a>...</p>
</body>
</html>`;

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    return res.status(200).send(html);
  } catch (err) {
    console.error('[getProductOgHtml] Error:', err.message);
    return res.status(500).send('Error generating product metadata');
  }
};

module.exports = { formatProduct, getAll, getOne, create, update, remove, getFeatured, search, getPriceRange, getProductOgHtml };
