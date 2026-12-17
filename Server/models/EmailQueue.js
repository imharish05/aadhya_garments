'use strict';
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const EmailQueue = sequelize.define('EmailQueue', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  campaignId: { type: DataTypes.INTEGER, allowNull: false },
  customerId: { type: DataTypes.INTEGER, allowNull: false },
  email: { type: DataTypes.STRING(180), allowNull: false },
  customerName: { type: DataTypes.STRING(120), allowNull: true },
  status: {
    type: DataTypes.ENUM('pending', 'sent', 'failed'),
    defaultValue: 'pending',
    allowNull: false
  },
  attempts: { type: DataTypes.INTEGER, defaultValue: 0, allowNull: false },
  lastError: { type: DataTypes.STRING(500), allowNull: true },
  sentAt: { type: DataTypes.DATE, allowNull: true }
}, {
  tableName: 'emailqueues',
  timestamps: true,
  indexes: [
    { unique: true, fields: ['campaignId', 'customerId'] },
    { fields: ['status', 'campaignId'] }
  ]
});

module.exports = EmailQueue;
