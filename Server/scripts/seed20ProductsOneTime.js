require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { sequelize, Category, SubCategory, Product, ProductVariant } = require('../models');

const SAMPLE_IMAGES = [
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600',
  'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600',
  'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=600',
  'https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=600',
  'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=600',
];

const COLORS = [
  { name: 'Black', hex: '#111111' },
  { name: 'White', hex: '#F8F8F8' },
  { name: 'Navy', hex: '#1B2A4A' },
  { name: 'Olive', hex: '#4B5320' },
  { name: 'Beige', hex: '#D6C6A5' },
];
const SIZES = ['M', 'L', 'XL'];

async function seed20Products(isCli = false) {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');

    const categories = await Category.findAll({ where: { isActive: true } });
    if (!categories.length) {
      console.error('No active categories found. Please seed categories first.');
      process.exit(1);
    }
    const subCategories = await SubCategory.findAll({ where: { isActive: true } });

    const existingProducts = await Product.findAll({ order: [['id', 'ASC']] });

    // Fill all required & recommended fields on existing seeded products
    for (let i = 0; i < existingProducts.length; i++) {
      const p = existingProducts[i];
      const price = Number(p.price) || (499 + (i % 5) * 150);
      const comparePrice = price + 200;
      const stock = p.stock > 0 ? p.stock : 25 + (i % 4) * 10;
      const color = COLORS[i % COLORS.length];
      const size = SIZES[i % SIZES.length];
      const img = p.defaultProductImage || SAMPLE_IMAGES[i % SAMPLE_IMAGES.length];

      await p.update({
        shortDescription: p.shortDescription || `Comfortable, durable ${p.name} for everyday wear.`,
        comparePrice: p.comparePrice || comparePrice,
        stock,
        gstRate: p.gstRate && p.gstRate !== '0%' ? p.gstRate : '5%',
        tags: p.tags?.length ? p.tags : ['twin-a', 'cotton', 'casual'],
        attributes: (p.attributes && Object.keys(p.attributes).length) ? p.attributes : { Size: ['S', 'M', 'L', 'XL'], Color: ['Black', 'White', 'Navy', 'Olive', 'Beige'] },
        seoDescription: p.seoDescription || `Shop ${p.name} at Twin A Apparels — Coimbatore's finest garment manufacturer.`,
        shippingWeight: p.shippingWeight || 0.35,
        shippingLength: p.shippingLength || 30,
        shippingWidth: p.shippingWidth || 24,
        shippingBreadth: p.shippingBreadth || 4,
        isNewArrival: i % 3 === 0,
        isBestSeller: i % 4 === 0,
      });

      const variants = await ProductVariant.findAll({ where: { productId: p.id } });
      for (const v of variants) {
        await v.update({
          mrp: v.mrp || comparePrice,
          attributes: (v.attributes && Object.keys(v.attributes).length) ? v.attributes : { Size: size, Color: color.name },
          colorHex: v.colorHex || color.hex,
          gstRate: v.gstRate && v.gstRate !== '0%' ? v.gstRate : '5%',
          images: v.images?.length ? v.images : [img],
        });
      }
    }

    const toCreate = Math.max(0, 20 - existingProducts.length);
    for (let i = 0; i < toCreate; i++) {
      const idx = existingProducts.length + i;
      const cat = categories[idx % categories.length];
      const matchingSubs = subCategories.filter((s) => s.categoryId === cat.id);
      const sub = matchingSubs.length ? matchingSubs[idx % matchingSubs.length] : null;
      const num = idx + 1;
      const name = `${cat.name} Classic Style ${num}`;
      const slug = `${cat.slug}-classic-style-${num}-${Date.now().toString().slice(-4)}`;
      const price = 499 + (idx % 5) * 150;
      const comparePrice = price + 200;
      const stock = 25 + (idx % 4) * 10;
      const color = COLORS[idx % COLORS.length];
      const size = SIZES[idx % SIZES.length];
      const img = SAMPLE_IMAGES[idx % SAMPLE_IMAGES.length];

      const product = await Product.create({
        name,
        slug,
        shortDescription: `Comfortable, durable ${name} for everyday wear.`,
        description: `High-quality ${cat.name} garment crafted for everyday comfort and durability.`,
        categoryId: cat.id,
        subCategoryId: sub ? sub.id : null,
        price,
        comparePrice,
        stock,
        gstRate: '5%',
        defaultProductImage: img,
        images: [img],
        tags: ['twin-a', 'cotton', 'casual'],
        attributes: { Size: ['S', 'M', 'L', 'XL'], Color: ['Black', 'White', 'Navy', 'Olive', 'Beige'] },
        seoDescription: `Shop ${name} at Twin A Apparels — Coimbatore's finest garment manufacturer.`,
        shippingWeight: 0.35,
        shippingLength: 30,
        shippingWidth: 24,
        shippingBreadth: 4,
        isActive: true,
        isFeatured: idx < 4,
        isNewArrival: idx % 3 === 0,
        isBestSeller: idx % 4 === 0,
      });

      await ProductVariant.create({
        productId: product.id,
        sku: `TA-${cat.id}-${num}-${Math.floor(100 + Math.random() * 900)}`,
        price,
        mrp: comparePrice,
        stock,
        attributes: { Size: size, Color: color.name },
        colorHex: color.hex,
        gstRate: '5%',
        image: img,
        images: [img],
      });
    }

    console.log(`Updated ${existingProducts.length} products and created ${toCreate} new products (all required & recommended fields filled).`);
    if (isCli) process.exit(0);
  } catch (err) {
    console.error('Error seeding 20 products:', err);
    if (isCli) process.exit(1);
  }
}

if (require.main === module) {
  seed20Products(true);
}

module.exports = seed20Products;
