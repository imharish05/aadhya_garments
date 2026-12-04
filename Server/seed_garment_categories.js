'use strict';
require('dotenv').config();
const sequelize = require('./config/db');
const { Category, SubCategory } = require('./models');

const slugify = (text, prefix = '') => {
  const str = (prefix ? `${prefix}-` : '') + text;
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
};

const CATEGORIES = [
  {
    name: "Men's Wear",
    subCategories: [
      'Track Pants',
      'Cargo Shorts',
      '3/4th Shorts',
      'Round Neck T-Shirts',
      'Polo T-Shirts',
      'Casual Shirts',
    ],
  },
  {
    name: "Women's Wear",
    subCategories: [
      'Kurtis & Tops',
      'Leggings & Dupattas',
      'Night Pants',
      'Track Pants',
      'Western Tops',
    ],
  },
  {
    name: 'Kids Wear',
    subCategories: [
      'Boys T-Shirts',
      'Boys Shorts',
      'Girls Frocks',
      'Kids Night Suits',
      'Innerwear Sets',
    ],
  },
  {
    name: 'Active & Gym Wear',
    subCategories: [
      'Lycra Active Shorts',
      'NS Fabric Track Pants',
      'Dri-Fit Sports Tees',
      'Gym Vests',
    ],
  },
  {
    name: 'Fabrics & Materials',
    subCategories: [
      '2-Way Lycra',
      'NS Fabrics',
      'Loopknit Fabric',
      '100% Cotton',
    ],
  },
];

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('Database connected.');

    for (let i = 0; i < CATEGORIES.length; i++) {
      const { name, subCategories } = CATEGORIES[i];
      const catSlug = slugify(name);

      const [category, catCreated] = await Category.findOrCreate({
        where: { slug: catSlug },
        defaults: {
          name,
          slug: catSlug,
          isActive: true,
          sortOrder: i + 1,
        },
      });

      console.log(`${catCreated ? 'Created' : 'Exists'} Category: ${category.name}`);

      for (let j = 0; j < subCategories.length; j++) {
        const subName = subCategories[j];
        const subSlug = slugify(subName, catSlug);

        const [sub, subCreated] = await SubCategory.findOrCreate({
          where: { slug: subSlug },
          defaults: {
            name: subName,
            slug: subSlug,
            categoryId: category.id,
            isActive: true,
            sortOrder: j + 1,
          },
        });

        console.log(`  ${subCreated ? 'Created' : 'Exists'} SubCategory: ${sub.name}`);
      }
    }

    console.log('Seeding completed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
}

seed();
