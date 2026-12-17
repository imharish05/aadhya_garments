'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const EmailCampaign = sequelize.define('EmailCampaign', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  type: { type: DataTypes.STRING(40), allowNull: false }, // 'best_sellers' | 'new_arrivals' | 'coupon' | 'festival'
  subject: { type: DataTypes.STRING(255), allowNull: false },
  message: { type: DataTypes.TEXT, allowNull: true },
  productIds: {
    type: DataTypes.JSON,
    defaultValue: [],
    get() {
      const raw = this.getDataValue('productIds');
      if (Array.isArray(raw)) return raw;
      if (typeof raw === 'string') {
        try {
          const parsed = JSON.parse(raw);
          return Array.isArray(parsed) ? parsed : [];
        } catch {
          return [];
        }
      }
      return [];
    }
  },
  couponId: { type: DataTypes.INTEGER, allowNull: true },
  status: {
    type: DataTypes.ENUM('queued', 'processing', 'completed', 'failed'),
    defaultValue: 'queued',
    allowNull: false
  },
  totalRecipients: { type: DataTypes.INTEGER, defaultValue: 0, allowNull: false },
  sentCount: { type: DataTypes.INTEGER, defaultValue: 0, allowNull: false },
  failedCount: { type: DataTypes.INTEGER, defaultValue: 0, allowNull: false },
  createdBy: { type: DataTypes.INTEGER, allowNull: true }
}, {
  tableName: 'emailcampaigns',
  timestamps: true
});

module.exports = EmailCampaign;
