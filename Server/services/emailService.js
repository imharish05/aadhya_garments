'use strict';
require('dotenv').config();
const path = require('path');
const fs = require('fs');
const nodemailer = require('nodemailer');

/**
 * Gmail SMTP transporter using app password from .env
 * EMAIL_USER = stsmail2025@gmail.com
 * EMAIL_PASS = Gmail App Password (16-char)
 */
let pooledTransporter = null;

const createTransporter = () => {
  if (!pooledTransporter) {
    pooledTransporter = nodemailer.createTransport({
      service: 'gmail',
      pool: true,
      maxConnections: 5,
      maxMessages: 100,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return pooledTransporter;
};

const SANS_SERIF_FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

/**
 * Resolves the Twin A Apparels brand logo file attachment for inline CID rendering.
 */
let cachedLogoData = undefined;

const getBrandLogoAttachment = () => {
  if (cachedLogoData === undefined) {
    const emailLogoPath = path.join(__dirname, '../assets/email-logo.jpg');
    const clientLogoPath = path.join(__dirname, '../../Client/public/logo.png');
    const adminLogoPath = path.join(__dirname, '../../Admin/public/logo.jpg');
    let chosenLogoPath = null;
    if (fs.existsSync(emailLogoPath)) {
      chosenLogoPath = emailLogoPath;
    } else if (fs.existsSync(clientLogoPath)) {
      chosenLogoPath = clientLogoPath;
    } else if (fs.existsSync(adminLogoPath)) {
      chosenLogoPath = adminLogoPath;
    }
    cachedLogoData = chosenLogoPath
      ? {
          filename: path.basename(chosenLogoPath),
          content: fs.readFileSync(chosenLogoPath),
          cid: 'twin-a-apparels-logo-v2'
        }
      : null;
  }
  return cachedLogoData ? { ...cachedLogoData } : null;
};

/**
 * Renders consistent Black & Gold Header with attached Brand Logo.
 */
const getBrandHeaderHtml = (subtitle = 'Twin A Apparels') => {
  const logoAtt = getBrandLogoAttachment();
  return `
    <tr>
      <td style="background-color:#000000;padding:24px 40px;text-align:center;">
        ${logoAtt ? `
          <img src="cid:twin-a-apparels-logo-v2" alt="Twin A Apparels" style="max-height:68px;max-width:200px;height:auto;display:inline-block;vertical-align:middle;" />
        ` : `
          <p style="margin:0;font-family:${SANS_SERIF_FONT};font-size:22px;font-weight:800;color:#ffffff;letter-spacing:0.12em;">
            TWIN A <span style="color:#C9A24B;">APPARELS</span>
          </p>
        `}
        <p style="margin:8px 0 0;font-size:10px;color:#A1A1A1;letter-spacing:0.18em;text-transform:uppercase;">
          ${subtitle}
        </p>
      </td>
    </tr>
    <tr><td style="background:#C9A24B;height:3px;font-size:0;line-height:0;">&nbsp;</td></tr>
  `;
};

/**
 * Helper to safely parse JSON object or return plain object.
 */
const parseAddressObj = (raw) => {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw);
      if (typeof parsed === 'object' && parsed !== null) return parsed;
    } catch (e) {
      return { plainAddress: raw };
    }
  }
  if (typeof raw === 'object' && raw !== null) return raw;
  return {};
};

/**
 * Formats full address string handling flatHouse, areaStreet, landmark, line1, line2, etc.
 */
const formatAddressString = (rawAddr) => {
  const addr = parseAddressObj(rawAddr);
  if (addr.plainAddress) return addr.plainAddress;

  const line1 = addr.flatHouse || addr.addressLine1 || addr.line1 || addr.address || addr.street || addr.streetAddress || '';
  const line2 = addr.areaStreet || addr.addressLine2 || addr.line2 || addr.street2 || '';
  const landmark = addr.landmark ? `(near ${addr.landmark})` : '';
  const city = addr.city || addr.town || '';
  const state = addr.state || addr.province || addr.region || '';
  const pincode = addr.pincode || addr.postalCode || addr.zip || addr.zipCode || '';
  const country = addr.country || '';

  const parts = [line1, line2, landmark, city, state, pincode, country].filter(Boolean);
  return parts.join(', ');
};

/**
 * Sends a 6-digit OTP email for password reset.
 */
const sendOtpEmail = async (toEmail, name, otp) => {
  const transporter = createTransporter();

  const attachments = [];
  const logoAtt = getBrandLogoAttachment();
  if (logoAtt) {
    attachments.push(logoAtt);
  }

  const mailOptions = {
    from: `"Twin A Apparels" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Twin A Apparels: Password Reset Code ${otp}`,
    text: `Hi ${name || 'Valued Member'},\n\nWe received a request to reset your Twin A Apparels account password.\nYour reset code is: ${otp}\n\nThis code expires in 10 minutes.\nIf you did not make this request, please ignore this email.`,
    attachments,
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>Password Reset OTP</title>
      </head>
      <body style="margin:0;padding:0;background:#F9F9F8;font-family:${SANS_SERIF_FONT};">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#F9F9F8;padding:40px 0;">
          <tr>
            <td align="center">
              <table width="540" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #EAEAEA;border-radius:10px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);">
                <!-- Header with Logo -->
                ${getBrandHeaderHtml('Password Reset')}

                <!-- Body -->
                <tr>
                  <td style="padding:36px 40px;">
                    <h1 style="margin:0 0 16px;font-size:20px;font-weight:bold;color:#1A1A1A;">
                      Password Reset Request
                    </h1>
                    <p style="margin:0 0 12px;font-size:14px;color:#4B5563;line-height:1.6;">
                      Hi <strong style="color:#1A1A1A;">${name}</strong>,
                    </p>
                    <p style="margin:0 0 28px;font-size:14px;color:#4B5563;line-height:1.6;">
                      We received a request to reset your Twin A Apparels account password. Use the OTP below to proceed. This code expires in <strong style="color:#1A1A1A;">10 minutes</strong>.
                    </p>

                    <!-- OTP Box -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                      <tr>
                        <td align="center">
                          <div style="background:#FFFDF8;border:2px dashed #C9A24B;border-radius:10px;padding:22px 36px;display:inline-block;">
                            <p style="margin:0 0 6px;font-size:11px;color:#8A6714;text-transform:uppercase;letter-spacing:0.1em;font-weight:600;">Your Reset OTP</p>
                            <p style="margin:0;font-size:38px;font-weight:bold;color:#1A1A1A;letter-spacing:0.3em;">${otp}</p>
                          </div>
                        </td>
                      </tr>
                    </table>

                    <p style="margin:0 0 12px;font-size:14px;color:#4B5563;line-height:1.6;">
                      Enter this OTP on the password reset screen. Do <strong>not</strong> share it with anyone.
                    </p>
                    <p style="margin:0;font-size:13px;color:#9CA3AF;line-height:1.6;">
                      If you didn't request a password reset, you can safely ignore this email &mdash; your account remains secure.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background:#FAF9F6;padding:20px 40px;border-top:1px solid #EAEAEA;text-align:center;">
                    <p style="margin:0 0 4px;color:#C9A24B;font-weight:700;letter-spacing:0.1em;font-size:12px;">Twin A Apparels</p>
                    <p style="margin:0;font-size:11px;color:#9CA3AF;line-height:1.6;">
                      &copy; ${new Date().getFullYear()} Twin A Apparels. All rights reserved.<br/>
                      This is an automated email &mdash; please do not reply directly.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(`âœ… Reset OTP email sent to ${toEmail} â€” MessageID: ${info.messageId}`);
  return info;
};

/**
 * Sends a 6-digit OTP email for Order Security Verification.
 */
const sendFraudOtpEmail = async (toEmail, name, otp) => {
  const transporter = createTransporter();

  const attachments = [];
  const logoAtt = getBrandLogoAttachment();
  if (logoAtt) {
    attachments.push(logoAtt);
  }

  const mailOptions = {
    from: `"Twin A Apparels" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Twin A Apparels: Order Verification Code ${otp}`,
    text: `Hi ${name || 'Valued Customer'},\n\nYour Twin A Apparels order verification code is: ${otp}\n\nThis code expires in 10 minutes.\nIf you did not initiate this order, please contact support.`,
    attachments,
    html: `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>Order Security Verification</title>
      </head>
      <body style="margin:0;padding:0;background:#F9F9F8;font-family:${SANS_SERIF_FONT};">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#F9F9F8;padding:40px 0;">
          <tr>
            <td align="center">
              <table width="540" cellpadding="0" cellspacing="0" style="background:#ffffff;border:1px solid #EAEAEA;border-radius:10px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);">
                <!-- Header with Logo -->
                ${getBrandHeaderHtml('Security Verification')}

                <!-- Body -->
                <tr>
                  <td style="padding:36px 40px;">
                    <h1 style="margin:0 0 16px;font-size:20px;font-weight:bold;color:#1A1A1A;">
                      ðŸ”’ Order Security Verification
                    </h1>
                    <p style="margin:0 0 12px;font-size:14px;color:#4B5563;line-height:1.6;">
                      Hi <strong style="color:#1A1A1A;">${name || 'Valued Customer'}</strong>,
                    </p>
                    <p style="margin:0 0 28px;font-size:14px;color:#4B5563;line-height:1.6;">
                      To confirm your Cash on Delivery (COD) order and verify your details, please enter the 6-digit verification code below on your checkout screen. This code expires in <strong style="color:#1A1A1A;">10 minutes</strong>.
                    </p>

                    <!-- OTP Box -->
                    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px;">
                      <tr>
                        <td align="center">
                          <div style="background:#FFFDF8;border:2px dashed #C9A24B;border-radius:10px;padding:22px 36px;display:inline-block;">
                            <p style="margin:0 0 6px;font-size:11px;color:#8A6714;text-transform:uppercase;letter-spacing:0.1em;font-weight:600;">Verification Code</p>
                            <p style="margin:0;font-size:38px;font-weight:bold;color:#1A1A1A;letter-spacing:0.3em;">${otp}</p>
                          </div>
                        </td>
                      </tr>
                    </table>

                    <p style="margin:0 0 12px;font-size:14px;color:#4B5563;line-height:1.6;">
                      Enter this code on your checkout screen. If you did not initiate this order, please contact our support team immediately.
                    </p>
                  </td>
                </tr>

                <!-- Footer -->
                <tr>
                  <td style="background:#FAF9F6;padding:20px 40px;border-top:1px solid #EAEAEA;text-align:center;">
                    <p style="margin:0 0 4px;color:#C9A24B;font-weight:700;letter-spacing:0.1em;font-size:12px;">Twin A Apparels</p>
                    <p style="margin:0;font-size:11px;color:#9CA3AF;line-height:1.6;">
                      &copy; ${new Date().getFullYear()} Twin A Apparels. All rights reserved.<br/>
                      This is an automated security email &mdash; please do not reply.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(`âœ… Order verification OTP email sent to ${toEmail} â€” MessageID: ${info.messageId}`);
  return info;
};

/**
 * Sends order status lifecycle emails (Placed, Confirmed, Packing, Dispatched, Out for Delivery, Delivered, Cancelled, Refunded).
 * Design structured strictly after Kamali Gifts reference layout, utilizing Twin A Apparels's Black & Gold brand palette.
/**
 * Returns configured admin email from environment variables without hardcoding personal addresses.
 */
const getAdminEmail = () => (process.env.ADMIN_EMAIL || process.env.EMAIL_USER || '').trim();

/**
 * Sends dynamic order status / confirmation emails to the customer
 * (and BCCs admin only when options.notifyAdmin is true, i.e. on new orders).
 */
const sendOrderStatusNotification = async (order, statusTypeOverride = null, options = {}) => {
  try {
    const transporter = createTransporter();

    // Ensure order items are populated if missing
    if ((!order.items || order.items.length === 0) && order.id) {
      try {
        const { OrderItem } = require('../models');
        const items = await OrderItem.findAll({ where: { orderId: order.id } });
        if (items && items.length > 0) {
          order.items = items;
        }
      } catch (err) {
        // non-blocking
      }
    }

    // Determine target recipient email & name
    let toEmail = (
      order.customer?.email ||
      order.shippingAddress?.email ||
      order.billingAddress?.email ||
      ''
    ).trim();

    if (!toEmail && (order.shippingAddress || order.billingAddress)) {
      const parsedShip = parseAddressObj(order.shippingAddress);
      const parsedBill = parseAddressObj(order.billingAddress);
      toEmail = (parsedShip.email || parsedBill.email || '').trim();
    }

    if (!toEmail && order.customerId) {
      try {
        const { Customer } = require('../models');
        const cust = await Customer.findByPk(order.customerId);
        if (cust?.email) {
          toEmail = cust.email.trim();
        }
      } catch (err) {
        // non-blocking
      }
    }

    if (!toEmail) {
      console.warn(`[emailService] Cannot send status email for Order ${order.orderNumber} - no recipient email found.`);
      return null;
    }

    const shipObj = parseAddressObj(order.shippingAddress);
    const billObj = parseAddressObj(order.billingAddress);
    const customerName = (
      order.customer?.name ||
      shipObj.fullName ||
      shipObj.name ||
      billObj.fullName ||
      billObj.name ||
      order.shippingAddress?.name ||
      order.shippingAddress?.fullName ||
      order.billingAddress?.name ||
      'Valued Customer'
    ).trim();

    const currentStatus = (statusTypeOverride || order.status || 'CONFIRMED').toUpperCase();

    // Configuration per order status (headings, titles, pill badges, messages)
    const statusConfig = {
      PAID: {
        heading: 'Your Order Has Been Confirmed',
        subject: `Your Twin A Apparels Order ${order.orderNumber} is Confirmed`,
        badgeText: 'Confirmed',
        icon: '',
        message: 'Thank you for your purchase! We have successfully received your payment and our team is preparing it for shipment.',
      },
      CONFIRMED: {
        heading: 'Your Order Has Been Confirmed',
        subject: `Your Twin A Apparels Order ${order.orderNumber} is Confirmed`,
        badgeText: 'Confirmed',
        icon: '',
        message: 'Thank you for your purchase! We have successfully received your order and our team is preparing it for shipment.',
      },
      PENDING: {
        heading: 'Your Order Has Been Received',
        subject: `Order Received ${order.orderNumber} - Twin A Apparels`,
        badgeText: 'Pending',
        icon: '',
        message: 'Thank you for your order! We have received your order details and are waiting for confirmation.',
      },
      PROCESSING: {
        heading: 'Your Order is Being Packed',
        subject: `Your Order ${order.orderNumber} is Being Packed`,
        badgeText: 'Packing',
        icon: '',
        message: 'Great news! Our warehouse team is currently packing your items with care.',
      },
      PACKING: {
        heading: 'Your Order is Being Packed',
        subject: `Your Order ${order.orderNumber} is Being Packed`,
        badgeText: 'Packing',
        icon: '',
        message: 'Great news! Our warehouse team is currently packing your items with care.',
      },
      SHIPPED: {
        heading: 'Your Order Has Been Dispatched',
        subject: `Your Order ${order.orderNumber} Has Been Dispatched`,
        badgeText: 'Dispatched',
        icon: '',
        message: 'Your package is on its way! You can track your shipment using the tracking details below.',
      },
      DISPATCHED: {
        heading: 'Your Order Has Been Dispatched',
        subject: `Your Order ${order.orderNumber} Has Been Dispatched`,
        badgeText: 'Dispatched',
        icon: '',
        message: 'Your package is on its way! You can track your shipment using the tracking details below.',
      },
      OUT_FOR_DELIVERY: {
        heading: 'Your Order is Out for Delivery',
        subject: `Your Order ${order.orderNumber} is Out for Delivery`,
        badgeText: 'Out for Delivery',
        icon: '',
        message: 'Get ready! Your package is out for delivery today and will reach your address soon.',
      },
      DELIVERED: {
        heading: 'Your Order Has Been Delivered',
        subject: `Your Order ${order.orderNumber} Has Been Delivered`,
        badgeText: 'Delivered',
        icon: '',
        message: 'Your order has been successfully delivered. We hope you love your purchase!',
      },

      REFUNDED: {
        heading: 'Refund Has Been Processed',
        subject: `Refund Processed for Order ${order.orderNumber} - Twin A Apparels`,
        badgeText: 'Refunded',
        icon: '',
        message: 'Your refund has been successfully processed to your original payment method.',
      },
    };

    const config = statusConfig[currentStatus] || {
      heading: `Order Status Updated: ${currentStatus}`,
      subject: `Update on your Twin A Apparels Order ${order.orderNumber}`,
      badgeText: currentStatus,
      icon: '',
      message: `Your order status has been updated to ${currentStatus}.`,
    };

    // Currency symbol formatting
    const currencySymbol = order.currency === 'AED' ? 'AED ' : '&#8377;';

    // Format items HTML table rows
    let itemsHtml = '';
    if (order.items && Array.isArray(order.items) && order.items.length > 0) {
      itemsHtml = order.items.map(item => {
        let parsedVariant = {};
        if (item.selectedVariant) {
          if (typeof item.selectedVariant === 'string') {
            try {
              parsedVariant = JSON.parse(item.selectedVariant);
              if (typeof parsedVariant === 'string') parsedVariant = JSON.parse(parsedVariant);
            } catch (e) {
              parsedVariant = {};
            }
          } else if (typeof item.selectedVariant === 'object') {
            parsedVariant = item.selectedVariant;
          }
        }

        const variantText = (parsedVariant && typeof parsedVariant === 'object')
          ? Object.entries(parsedVariant).map(([k, v]) => `${k}: ${v}`).join(' &middot; ')
          : '';

        const itemUnitPrice = parseFloat(item.unitPrice || item.totalPrice || 0);

        return `
          <tr>
            <td style="padding: 12px 16px; border-bottom: 1px solid #F3F4F6; vertical-align: top;">
              <p style="margin: 0 0 4px; font-weight: 600; font-size: 13px; color: #1F2937;">${item.productName}</p>
              ${variantText ? `<p style="margin: 0; font-size: 11px; color: #6B7280;">${variantText}</p>` : ''}
            </td>
            <td style="padding: 12px 16px; border-bottom: 1px solid #F3F4F6; text-align: center; font-size: 13px; color: #4B5563; vertical-align: top;">
              ${item.quantity}
            </td>
            <td style="padding: 12px 16px; border-bottom: 1px solid #F3F4F6; text-align: right; font-size: 13px; font-weight: 700; color: #1F2937; vertical-align: top;">
              ${currencySymbol}${itemUnitPrice.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </td>
          </tr>
        `;
      }).join('');
    } else {
      itemsHtml = `<tr><td colspan="3" style="padding: 16px; text-align: center; color: #6B7280; font-size: 13px;">Order item details attached</td></tr>`;
    }

    // Shipping address & recipient details
    const rawShipping = order.shippingAddress || order.billingAddress || {};
    const addrObj = parseAddressObj(rawShipping);
    const addrName = addrObj.fullName || addrObj.name || `${addrObj.firstName || ''} ${addrObj.lastName || ''}`.trim() || customerName;
    const addrPhone = addrObj.phone || addrObj.mobile || addrObj.phoneNumber || '';
    const addrString = formatAddressString(rawShipping);

    // Payment details
    const rawPaymentMethod = order.paymentMethod || 'Online Payment';
    const isCod = rawPaymentMethod === 'COD' || rawPaymentMethod?.includes('Cash on Delivery');
    const displayPaymentMethod = isCod ? 'Cash on Delivery (COD)' : (rawPaymentMethod.includes('Razorpay') ? 'Online Payment (Razorpay)' : rawPaymentMethod);
    const paymentStatusBadgeText = (order.paymentStatus === 'PAID' || currentStatus === 'PAID' || currentStatus === 'CONFIRMED' && !isCod) ? 'Paid' : (isCod ? 'Pay on Delivery' : (order.paymentStatus || 'Pending'));

    // Tracking info block
    let trackingHtml = '';
    if (order.trackingNumber || order.trackingUrl) {
      trackingHtml = `
        <div style="background: #FFFDF8; border: 1px solid #F3E8C9; border-radius: 8px; padding: 14px 16px; margin-bottom: 24px;">
          <p style="margin: 0 0 6px; font-size: 11px; text-transform: uppercase; color: #8A6714; letter-spacing: 0.08em; font-weight: 700;">Shipment Tracking</p>
          ${order.trackingNumber ? `<p style="margin: 0 0 4px; font-size: 13px; color: #1F2937;"><strong>Tracking ID:</strong> ${order.trackingNumber}</p>` : ''}
          ${order.trackingUrl ? `<p style="margin: 4px 0 0; font-size: 13px;"><a href="${order.trackingUrl}" target="_blank" style="color: #C9A24B; text-decoration: underline; font-weight: bold;">Track Package Live â†’</a></p>` : ''}
        </div>
      `;
    }

    // Totals calculations
    const subtotal = parseFloat(order.subtotal || 0);
    const shipping = parseFloat(order.shippingAmount || 0);
    const tax = parseFloat(order.taxAmount || 0);
    const totalDiscount = parseFloat(order.discountAmount || 0);
    const explicitCouponDisc = parseFloat(order.couponDiscount || 0);
    const couponAmount = explicitCouponDisc > 0 ? explicitCouponDisc : totalDiscount;

    const explicitGw = parseFloat(order.giftWrapFee || order.giftWrapPrice || 0);
    const calculatedGwDiff = Math.round(parseFloat(order.totalAmount || 0) - (subtotal + shipping - totalDiscount));
    const giftWrap = explicitGw > 0 ? explicitGw : (calculatedGwDiff > 0 ? calculatedGwDiff : 0);
    const grandTotal = parseFloat(order.totalAmount || (subtotal + shipping + giftWrap - totalDiscount));

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title>${config.heading}</title>
      </head>
      <body style="margin:0;padding:0;background-color:#F9F9F8;font-family:${SANS_SERIF_FONT};-webkit-font-smoothing:antialiased;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#F9F9F8;padding:30px 12px;">
          <tr>
            <td align="center">
              <table width="580" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.06);border:1px solid #E5E7EB;">
                
                <!-- Brand Header (Black & Gold with Logo) -->
                ${getBrandHeaderHtml('Order Update')}

                <!-- Hero Section (Title, Message, Pill Badges) -->
                <tr>
                  <td style="padding:32px 32px 24px;text-align:center;">
                    <h1 style="margin:0 0 10px;font-size:20px;font-weight:700;color:#111827;line-height:1.3;">
                      ${config.heading}
                    </h1>
                    <p style="margin:0 auto 20px;font-size:13px;color:#6B7280;line-height:1.6;max-width:440px;">
                      ${config.message}
                    </p>

                    <!-- Pill Badges Row -->
                    <table align="center" cellpadding="0" cellspacing="0" style="margin:0 auto;">
                      <tr>
                        <td style="padding-right:8px;">
                          <span style="background-color:#FFF8E7;color:#8A6714;border:1px solid #E6C265;padding:6px 16px;border-radius:20px;font-size:12px;font-weight:700;display:inline-block;letter-spacing:0.02em;">
                            ${config.badgeText}
                          </span>
                        </td>
                        <td>
                          <span style="background-color:#1A1A1A;color:#FFFFFF;padding:6px 16px;border-radius:20px;font-size:12px;font-weight:700;display:inline-block;letter-spacing:0.02em;">
                            Order ID: <span style="color:#C9A24B;">${order.orderNumber}</span>
                          </span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Optional Tracking Block -->
                <tr>
                  <td style="padding:0 32px;">
                    ${trackingHtml}
                  </td>
                </tr>

                <!-- Section 1: Items Ordered -->
                <tr>
                  <td style="padding:10px 32px 20px;">
                    <p style="margin:0 0 10px;font-size:13px;font-weight:700;color:#111827;">
                      Items Ordered
                    </p>
                    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #F3F4F6;border-radius:6px;overflow:hidden;">
                      <thead>
                        <tr style="background-color:#F9FAFB;border-bottom:1px solid #E5E7EB;">
                          <th style="padding:8px 16px;text-align:left;font-size:11px;font-weight:600;color:#6B7280;text-transform:uppercase;letter-spacing:0.05em;">Product</th>
                          <th style="padding:8px 16px;text-align:center;font-size:11px;font-weight:600;color:#6B7280;text-transform:uppercase;letter-spacing:0.05em;width:50px;">Qty</th>
                          <th style="padding:8px 16px;text-align:right;font-size:11px;font-weight:600;color:#6B7280;text-transform:uppercase;letter-spacing:0.05em;width:100px;">Price</th>
                        </tr>
                      </thead>
                      <tbody>
                        ${itemsHtml}
                      </tbody>
                    </table>
                  </td>
                </tr>

                <!-- Section 2: Price Breakdown -->
                <tr>
                  <td style="padding:10px 32px 20px;">
                    <p style="margin:0 0 10px;font-size:13px;font-weight:700;color:#111827;">
                      Price Breakdown
                    </p>
                    <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAFAFA;border:1px solid #F3F4F6;border-radius:6px;padding:12px 16px;">
                      <tr>
                        <td style="padding:4px 0;font-size:13px;color:#6B7280;">Subtotal</td>
                        <td style="padding:4px 0;font-size:13px;color:#1F2937;text-align:right;">${currencySymbol}${subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      </tr>
                      ${couponAmount > 0 ? `
                      <tr>
                        <td style="padding:4px 0;font-size:13px;color:#8A6714;">Coupon Discount${order.coupon?.code ? ` (${order.coupon.code})` : ''}</td>
                        <td style="padding:4px 0;font-size:13px;color:#8A6714;text-align:right;">-${currencySymbol}${couponAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      </tr>` : ''}
                      <tr>
                        <td style="padding:4px 0;font-size:13px;color:#6B7280;">Shipping Charges</td>
                        <td style="padding:4px 0;font-size:13px;color:#1F2937;text-align:right;">${shipping > 0 ? `${currencySymbol}${shipping.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : 'FREE'}</td>
                      </tr>
                      ${giftWrap > 0 ? `
                      <tr>
                        <td style="padding:4px 0;font-size:13px;color:#6B7280;">Gift Wrapping</td>
                        <td style="padding:4px 0;font-size:13px;color:#1F2937;text-align:right;">${currencySymbol}${giftWrap.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      </tr>` : ''}
                      ${tax > 0 ? `
                      <tr>
                        <td style="padding:4px 0;font-size:13px;color:#6B7280;">GST (${order.taxRate ? `${Number(order.taxRate)}% Included` : 'Included'})</td>
                        <td style="padding:4px 0;font-size:13px;color:#1F2937;text-align:right;">${currencySymbol}${tax.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      </tr>` : ''}
                      <tr>
                        <td colspan="2" style="padding:6px 0;">
                          <div style="border-top:1px dashed #D1D5DB;"></div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:4px 0 0;font-size:14px;font-weight:700;color:#111827;">Grand Total</td>
                        <td style="padding:4px 0 0;font-size:15px;font-weight:800;color:#C9A24B;text-align:right;">${currencySymbol}${grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Section 3: Delivery Details -->
                <tr>
                  <td style="padding:10px 32px 20px;">
                    <p style="margin:0 0 10px;font-size:13px;font-weight:700;color:#111827;">
                      Delivery Details
                    </p>
                    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #E5E7EB;border-radius:6px;overflow:hidden;">
                      <tr>
                        <td width="28%" style="padding:10px 14px;background-color:#FAFAFA;border-bottom:1px solid #E5E7EB;border-right:1px solid #E5E7EB;font-size:12px;color:#6B7280;font-weight:600;">Name</td>
                        <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;font-size:12px;color:#1F2937;">${addrName}</td>
                      </tr>
                      ${addrPhone ? `
                      <tr>
                        <td style="padding:10px 14px;background-color:#FAFAFA;border-bottom:1px solid #E5E7EB;border-right:1px solid #E5E7EB;font-size:12px;color:#6B7280;font-weight:600;">Phone</td>
                        <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;font-size:12px;color:#1F2937;">${addrPhone}</td>
                      </tr>` : ''}
                      <tr>
                        <td style="padding:10px 14px;background-color:#FAFAFA;border-right:1px solid #E5E7EB;font-size:12px;color:#6B7280;font-weight:600;vertical-align:top;">Address</td>
                        <td style="padding:10px 14px;font-size:12px;color:#1F2937;line-height:1.5;">${addrString || 'As provided at checkout'}</td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Section 4: Payment Details -->
                <tr>
                  <td style="padding:10px 32px 28px;">
                    <p style="margin:0 0 10px;font-size:13px;font-weight:700;color:#111827;">
                      Payment
                    </p>
                    <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #E5E7EB;border-radius:6px;overflow:hidden;">
                      <tr>
                        <td width="28%" style="padding:10px 14px;background-color:#FAFAFA;border-bottom:1px solid #E5E7EB;border-right:1px solid #E5E7EB;font-size:12px;color:#6B7280;font-weight:600;">Method</td>
                        <td style="padding:10px 14px;border-bottom:1px solid #E5E7EB;font-size:12px;color:#1F2937;">${displayPaymentMethod}</td>
                      </tr>
                      <tr>
                        <td style="padding:10px 14px;background-color:#FAFAFA;border-right:1px solid #E5E7EB;font-size:12px;color:#6B7280;font-weight:600;">Status</td>
                        <td style="padding:10px 14px;">
                          <span style="background-color:#FFF8E7;color:#8A6714;border:1px solid #E6C265;padding:3px 10px;border-radius:12px;font-size:11px;font-weight:700;display:inline-block;">
                            ${paymentStatusBadgeText}
                          </span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Footer Section -->
                <tr>
                  <td style="background-color:#FAF9F6;padding:20px 32px;border-top:1px solid #EAEAEA;text-align:center;">
                    <p style="margin:0 0 6px;font-size:12px;color:#6B7280;">
                      Need help? Contact us at <a href="mailto:${process.env.EMAIL_USER}" style="color:#C9A24B;text-decoration:underline;font-weight:600;">${process.env.EMAIL_USER}</a>
                    </p>
                    <p style="margin:0;font-size:11px;color:#9CA3AF;">
                      &copy; ${new Date().getFullYear()} Twin A Apparels. All rights reserved.
                    </p>
                  </td>
                </tr>

              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `;

    const adminEmail = getAdminEmail();
    const shouldNotifyAdmin = Boolean(options?.notifyAdmin) && Boolean(adminEmail) && adminEmail.toLowerCase() !== toEmail.toLowerCase();

    const attachments = [];
    const logoAtt = getBrandLogoAttachment();
    if (logoAtt) {
      attachments.push(logoAtt);
    }

    const mailOptions = {
      from: `"Twin A Apparels" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      ...(shouldNotifyAdmin ? { bcc: adminEmail } : {}),
      subject: `Twin A Apparels: Order ${order.orderNumber} - ${config.badgeText || currentStatus}`,
      text: `Dear ${customerName},\n\n` +
        `${config.heading}\n\n` +
        `Order Number: ${order.orderNumber}\n` +
        `Status: ${config.badgeText}\n` +
        `Total Amount: ${currencySymbol}${grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}\n` +
        `Payment Method: ${displayPaymentMethod} (${paymentStatusBadgeText})\n\n` +
        `Delivery Address:\n${addrName}\n${addrString}\n\n` +
        `Need help? Contact support at ${process.env.EMAIL_USER}.\n\n` +
        `Thank you for shopping with Twin A Apparels.`,
      html: htmlContent,
      attachments
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Order status email [${currentStatus}] sent to [${toEmail}${shouldNotifyAdmin ? `, bcc: ${adminEmail}` : ''}] for Order ${order.orderNumber} - MsgID: ${info.messageId}`);
    return info;
  } catch (err) {
    console.error(`Failed to send order status email for Order ${order.orderNumber}:`, err.message);
    return null;
  }
};

/**
 * Sends a Restock Alert notification email when an out-of-stock product is restocked or triggered by admin.
 */
const sendRestockAlertEmail = async (toEmail, productName, productSlug, image) => {
  try {
    const transporter = createTransporter();
    const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
    const productUrl = `${clientUrl}/products/${productSlug || ''}`;

    const attachments = [];

    // â”€â”€ 1. Resolve Brand Logo Attachment â”€â”€
    const logoAtt = getBrandLogoAttachment();
    const chosenLogoPath = Boolean(logoAtt);
    if (logoAtt) {
      attachments.push(logoAtt);
    }

    // â”€â”€ 2. Resolve Product Image Attachment / URL â”€â”€
    const serverBaseUrl = (process.env.SERVER_URL || process.env.API_URL || process.env.BACKEND_URL || process.env.VITE_API_URL || '').replace(/\/$/, '');
    let resolvedImageSrc = '';
    let rawImg = image;

    if (rawImg && typeof rawImg === 'string') {
      let trimmed = rawImg.trim();

      // Handle JSON array string e.g. ["uploads/products/..."]
      if (trimmed.startsWith('[')) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed) && parsed.length > 0) trimmed = String(parsed[0]).trim();
        } catch (e) {}
      }

      // Dynamically extract relative path from any domain/environment URL containing /uploads/
      let relativePath = trimmed;
      const uploadsIndex = trimmed.indexOf('/uploads/');
      if (uploadsIndex !== -1) {
        relativePath = trimmed.substring(uploadsIndex);
      } else if (trimmed.startsWith('uploads/')) {
        relativePath = `/${trimmed}`;
      } else if (serverBaseUrl && trimmed.startsWith(serverBaseUrl)) {
        relativePath = trimmed.substring(serverBaseUrl.length);
      }

      // Check if image exists locally in server uploads folder for 100% reliable CID embedding
      const cleanedRel = relativePath.replace(/^\/?(uploads\/)?/, '');
      const candidatePaths = [
        path.join(__dirname, '../uploads', cleanedRel),
        path.join(__dirname, '../uploads/products', cleanedRel.replace(/^products\/?/, '')),
        path.join(__dirname, '../uploads/categories', cleanedRel.replace(/^categories\/?/, '')),
        path.join(__dirname, '../uploads/others', cleanedRel.replace(/^others\/?/, '')),
        path.join(__dirname, '../uploads', relativePath.replace(/^\//, ''))
      ];

      const foundLocalImg = candidatePaths.find(p => fs.existsSync(p) && fs.statSync(p).isFile());
      if (foundLocalImg) {
        attachments.push({
          filename: path.basename(foundLocalImg),
          path: foundLocalImg,
          cid: 'restock-product-image'
        });
        resolvedImageSrc = 'cid:restock-product-image';
      } else if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
        // Remote CDN / S3 hosted image URL
        resolvedImageSrc = trimmed;
      } else if (trimmed.length > 0) {
        // Construct live environment URL from env
        const base = serverBaseUrl || clientUrl;
        const cleanPath = relativePath.startsWith('/') ? relativePath : `/${relativePath}`;
        resolvedImageSrc = `${base}${cleanPath}`;
      }
    }

    if (!resolvedImageSrc) {
      resolvedImageSrc = `https://placehold.co/300x300/111111/C9A24B/png?text=${encodeURIComponent((productName || 'Product').slice(0, 20))}`;
    }

    const mailOptions = {
      from: `"Twin A Apparels" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: `Great News: ${productName || 'Your Item'} is Back in Stock at Twin A Apparels`,
      text: `Hello,\n\nGreat news! The item you were waiting for, "${productName}", is now back in stock at Twin A Apparels.\n\nView and purchase it here:\n${productUrl}\n\nQuantities are limited, so secure yours before it sells out.\n\nWarm regards,\nTwin A Apparels Concierge`,
      attachments,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
          <title>Back in Stock Alert | Twin A Apparels</title>
        </head>
        <body style="margin:0;padding:0;background-color:#F9F9F8;font-family:${SANS_SERIF_FONT};color:#111111;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#F9F9F8;padding:40px 15px;">
            <tr>
              <td align="center">
                <!-- Main Email Container -->
                <table width="580" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.06);border:1px solid #E5E7EB;">
                  
                  <!-- Top Header with Logo -->
                  <tr>
                    <td style="background-color:#000000;padding:24px 40px;text-align:center;">
                      ${chosenLogoPath ? `
                        <img src="cid:twin-a-apparels-logo-v2" alt="Twin A Apparels" style="max-height:68px;max-width:200px;height:auto;display:inline-block;vertical-align:middle;" />
                      ` : `
                        <p style="margin:0;font-family:${SANS_SERIF_FONT};font-size:22px;font-weight:800;color:#ffffff;letter-spacing:0.12em;">
                          TWIN A <span style="color:#C9A24B;">APPARELS</span>
                        </p>
                      `}
                      <p style="margin:6px 0 0;font-size:10px;color:#A1A1A1;text-transform:uppercase;letter-spacing:0.2em;">
                        Shopping Concierge
                      </p>
                    </td>
                  </tr>

                  <!-- Gold Accent Bar -->
                  <tr>
                    <td style="background:#C9A24B;height:3px;font-size:0;line-height:0;">&nbsp;</td>
                  </tr>

                  <!-- Hero Greeting & Announcement -->
                  <tr>
                    <td style="padding:36px 40px 20px;text-align:center;">
                      <span style="background-color:#FFF8E7;color:#8A6714;border:1px solid #E6C265;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;padding:5px 14px;display:inline-block;border-radius:20px;margin-bottom:16px;">
                        Back In Stock Alert
                      </span>
                      <h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#111111;line-height:1.3;">
                        It's Back and Ready For You!
                      </h1>
                      <p style="margin:0 auto;font-size:14px;color:#666666;line-height:1.6;max-width:440px;">
                        Great news! The item you requested, <strong style="color:#111111;">${productName}</strong>, is back in stock. Quantities are limited, so secure yours before it sells out again.
                      </p>
                    </td>
                  </tr>

                  <!-- Product Card Section -->
                  <tr>
                    <td style="padding:10px 40px 30px;">
                      <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAFAFA;border:1px solid #EEEEEE;border-radius:10px;padding:24px 20px;text-align:center;">
                        ${resolvedImageSrc ? `
                        <tr>
                          <td align="center" style="padding-bottom:16px;">
                            <a href="${productUrl}" target="_blank">
                              <img src="${resolvedImageSrc}" alt="${productName}" style="max-width:220px;max-height:220px;width:auto;height:auto;object-fit:cover;border-radius:8px;border:1px solid #E5E7EB;box-shadow:0 4px 12px rgba(0,0,0,0.06);" />
                            </a>
                          </td>
                        </tr>
                        ` : ''}
                        <tr>
                          <td align="center">
                            <h2 style="margin:0 0 16px;font-size:18px;font-weight:700;color:#111111;">
                              ${productName}
                            </h2>
                            <div style="margin:8px 0 0;">
                              <a href="${productUrl}" target="_blank" style="background-color:#1A1A1A;color:#C9A24B;padding:14px 36px;text-decoration:none;font-weight:800;font-size:13px;border-radius:6px;display:inline-block;letter-spacing:0.1em;text-transform:uppercase;box-shadow:0 4px 12px rgba(0,0,0,0.15);">
                                Shop Now
                              </a>
                            </div>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Guarantees Bar -->
                  <tr>
                    <td style="padding:0 40px 30px;">
                      <table width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #EAEAEA;border-bottom:1px solid #EAEAEA;padding:14px 0;">
                        <tr>
                          <td width="33%" style="text-align:center;font-size:11px;color:#555555;font-weight:600;">
                            Express Delivery
                          </td>
                          <td width="33%" style="text-align:center;font-size:11px;color:#555555;font-weight:600;">
                            100% Authentic
                          </td>
                          <td width="33%" style="text-align:center;font-size:11px;color:#555555;font-weight:600;">
                            Secure Checkout
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background-color:#FAF9F6;padding:24px 40px;text-align:center;color:#888888;font-size:11px;line-height:1.6;border-top:1px solid #EAEAEA;">
                      <p style="margin:0 0 4px;color:#C9A24B;font-weight:700;letter-spacing:0.1em;font-size:12px;">Twin A Apparels</p>
                      <p style="margin:0 0 8px;color:#888888;">You received this email because you requested restock notifications for this item.</p>
                      <p style="margin:0;color:#9CA3AF;">&copy; ${new Date().getFullYear()} Twin A Apparels. All rights reserved.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Restock alert email sent to ${toEmail} - MessageID: ${info.messageId}`);
    return info;
  } catch (err) {
    console.error(`Failed to send restock alert email to ${toEmail}:`, err.message);
    throw err;
  }
};

/**
 * Sends HTML Email Notification to Admin when a customer submits a Contact Inquiry.
 * Dispatches directly to ADMIN_EMAIL defined in environment configuration.
 */
const sendContactEnquiryAdminNotification = async (enquiryData) => {
  try {
    const data = enquiryData && typeof enquiryData.get === 'function'
      ? enquiryData.get({ plain: true })
      : (enquiryData || {});

    const { name, email, phone, subject, message, createdAt, id } = data;
    const adminEmail = getAdminEmail();
    if (!adminEmail) return null;
    const transporter = createTransporter();

    const dateFormatted = new Date(createdAt || Date.now()).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short'
    });

    const mailOptions = {
      from: `"Twin A Apparels" <${process.env.EMAIL_USER}>`,
      to: adminEmail,
      ...(email && email.trim().toLowerCase() !== adminEmail.toLowerCase() ? { replyTo: email.trim() } : {}),
      subject: `New Contact Enquiry #${id || ''}: ${subject || 'General Inquiry'} - ${name}`,
      text: `New Contact Enquiry Alert\n\n` +
        `Customer: ${name}\n` +
        `Email: ${email}\n` +
        `Phone: ${phone || 'Not provided'}\n` +
        `Subject: ${subject || 'General Inquiry'}\n` +
        `Date: ${dateFormatted}\n\n` +
        `Message:\n${message}\n\n` +
        `--\nTwin A Apparels Admin Concierge`,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
          <title>New Contact Enquiry Alert</title>
        </head>
        <body style="margin:0;padding:0;background-color:#FAF9F6;font-family:${SANS_SERIF_FONT};-webkit-font-smoothing:antialiased;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF9F6;padding:40px 0;">
            <tr>
              <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border:1px solid #EAEAEA;border-radius:12px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,0.06);">
                  
                  <!-- Header -->
                  <tr>
                    <td style="background-color:#111111;padding:30px 40px;text-align:center;">
                      <p style="margin:0;font-size:24px;font-weight:700;color:#ffffff;letter-spacing:0.12em;">
                         TWIN A <span style="color:#C9A24B;">APPARELS</span>
                      </p>
                      <p style="margin:6px 0 0;font-size:11px;color:#A1A1A1;letter-spacing:0.18em;text-transform:uppercase;">
                        Concierge & Contact Enquiry Alert
                      </p>
                    </td>
                  </tr>

                  <!-- Alert Banner -->
                  <tr>
                    <td style="background-color:#FFFBEB;border-bottom:1px solid #FCD34D;padding:14px 40px;text-align:center;">
                      <p style="margin:0;font-size:13px;font-weight:600;color:#92400E;">
                        You received a new inquiry from your website contact form.
                      </p>
                    </td>
                  </tr>

                  <!-- Content Body -->
                  <tr>
                    <td style="padding:36px 40px;">
                      
                      <h2 style="margin:0 0 20px;font-size:18px;font-weight:700;color:#111111;border-bottom:2px solid #C9A24B;padding-bottom:10px;display:inline-block;">
                        Customer Details
                      </h2>

                      <table width="100%" cellpadding="8" cellspacing="0" style="border-collapse:collapse;font-size:14px;margin-bottom:24px;">
                        <tr style="border-bottom:1px solid #F3F4F6;">
                          <td width="35%" style="color:#6B7280;font-weight:600;">Customer Name:</td>
                          <td style="color:#111111;font-weight:700;">${name}</td>
                        </tr>
                        <tr style="border-bottom:1px solid #F3F4F6;">
                          <td style="color:#6B7280;font-weight:600;">Email Address:</td>
                          <td style="color:#111111;"><a href="mailto:${email}" style="color:#C9A24B;text-decoration:none;font-weight:600;">${email}</a></td>
                        </tr>
                        <tr style="border-bottom:1px solid #F3F4F6;">
                          <td style="color:#6B7280;font-weight:600;">Phone Number:</td>
                          <td style="color:#111111;">${phone ? `<a href="tel:${phone}" style="color:#111111;text-decoration:none;">${phone}</a>` : '<em style="color:#9CA3AF;">Not provided</em>'}</td>
                        </tr>
                        <tr style="border-bottom:1px solid #F3F4F6;">
                          <td style="color:#6B7280;font-weight:600;">Inquiry Subject:</td>
                          <td style="color:#111111;"><span style="background-color:#F3F4F6;padding:4px 10px;border-radius:20px;font-size:12px;font-weight:600;color:#374151;">${subject || 'General Inquiry'}</span></td>
                        </tr>
                        <tr>
                          <td style="color:#6B7280;font-weight:600;">Submitted At:</td>
                          <td style="color:#6B7280;font-size:13px;">${dateFormatted}</td>
                        </tr>
                      </table>

                      <h2 style="margin:20px 0 12px;font-size:16px;font-weight:700;color:#111111;">
                        Message Content:
                      </h2>

                      <div style="background-color:#F9FAFB;border-left:4px solid #C9A24B;padding:20px;border-radius:0 8px 8px 0;font-size:14px;color:#1F2937;line-height:1.7;white-space:pre-wrap;">${message}</div>

                      <!-- Action Button -->
                      <div style="margin-top:32px;text-align:center;">
                        <a href="mailto:${email}?subject=Re: ${encodeURIComponent(subject || 'Inquiry Response')}" style="background-color:#C9A24B;color:#ffffff;padding:12px 28px;text-decoration:none;border-radius:6px;font-size:13px;font-weight:700;display:inline-block;letter-spacing:0.05em;text-transform:uppercase;">
                          Reply via Email
                        </a>
                      </div>

                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background-color:#FAF9F6;padding:20px 40px;text-align:center;color:#888888;font-size:11px;border-top:1px solid #EAEAEA;">
                      <p style="margin:0 0 4px;color:#C9A24B;font-weight:700;letter-spacing:0.1em;font-size:12px;">Twin A Apparels ADMIN CONCIERGE</p>
                      <p style="margin:0;color:#9CA3AF;">&copy; ${new Date().getFullYear()} Twin A Apparels. All rights reserved.</p>
                    </td>
                  </tr>

                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`âœ… Contact enquiry admin notification email sent to [${adminEmail}] â€” MsgID: ${info.messageId}`);
    return info;
  } catch (err) {
    if (err.message && (err.message.includes('550-5.4.5') || err.message.includes('Daily user sending limit exceeded'))) {
      console.warn(`âš ï¸ [EMAIL SERVICE] Gmail daily sending quota exceeded (550-5.4.5) on sender account [${process.env.EMAIL_USER}]. Please wait for Google's quota reset or configure a fresh Gmail App Password / SMTP relay in Server/.env.`);
    } else {
      console.error(`âŒ Failed to send contact enquiry admin email:`, err.message);
    }
    throw err;
  }
};

/**
 * Sends luxury-branded acknowledgment receipt to the customer who submitted the contact form.
 */
const sendContactEnquiryCustomerAcknowledgment = async (enquiryData) => {
  try {
    const data = enquiryData && typeof enquiryData.get === 'function'
      ? enquiryData.get({ plain: true })
      : (enquiryData || {});

    const { name, email, subject, message } = data;
    if (!email) return null;

    const transporter = createTransporter();

    const mailOptions = {
      from: `"Twin A Apparels" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `We've received your inquiry â€” Twin A Apparels Concierge`,
      text: `Dear ${name},\n\n` +
        `Thank you for reaching out to Twin A Apparels Concierge.\n\n` +
        `We have received your message regarding "${subject || 'General Inquiry'}". Our concierge desk is reviewing your details and will respond within 24 business hours.\n\n` +
        `Your message summary:\n"${message}"\n\n` +
        `Warm regards,\nTwin A Apparels Luxury Concierge Desk\n${process.env.EMAIL_USER}`,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
          <title>Inquiry Received</title>
        </head>
        <body style="margin:0;padding:0;background-color:#FAF9F6;font-family:${SANS_SERIF_FONT};-webkit-font-smoothing:antialiased;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF9F6;padding:40px 0;">
            <tr>
              <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border:1px solid #EAEAEA;border-radius:12px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,0.06);">
                  
                  <!-- Header -->
                  <tr>
                    <td style="background-color:#111111;padding:32px 40px;text-align:center;">
                      <p style="margin:0;font-size:24px;font-weight:700;color:#ffffff;letter-spacing:0.12em;">
                        TWIN A <span style="color:#C9A24B;">APPARELS</span>
                      </p>
                      <p style="margin:6px 0 0;font-size:11px;color:#A1A1A1;letter-spacing:0.18em;text-transform:uppercase;">
                        Luxury Shopping Concierge
                      </p>
                    </td>
                  </tr>

                  <!-- Accent bar -->
                  <tr><td style="background-color:#C9A24B;height:3px;font-size:0;line-height:0;">&nbsp;</td></tr>

                  <!-- Content Body -->
                  <tr>
                    <td style="padding:40px;">
                      <h1 style="margin:0 0 16px;font-size:20px;font-weight:700;color:#111111;">
                        Thank You, ${name}.
                      </h1>
                      <p style="margin:0 0 20px;font-size:14px;color:#4B5563;line-height:1.7;">
                        We have received your message regarding <strong style="color:#111111;">${subject || 'General Inquiry'}</strong>. Our dedicated luxury concierge desk has logged your inquiry and is reviewing your request.
                      </p>

                      <div style="background-color:#F9FAFB;border-left:4px solid #C9A24B;padding:20px;border-radius:0 8px 8px 0;margin:24px 0;font-size:13px;color:#374151;line-height:1.6;">
                        <p style="margin:0 0 8px;font-weight:700;color:#111111;text-transform:uppercase;letter-spacing:0.05em;font-size:11px;">A copy of your inquiry:</p>
                        <p style="margin:0;font-style:italic;">"${message}"</p>
                      </div>

                      <p style="margin:0 0 24px;font-size:14px;color:#4B5563;line-height:1.7;">
                        You will receive a personalized response from one of our client specialists within <strong style="color:#111111;">24 business hours</strong>.
                      </p>

                      <table width="100%" cellpadding="12" cellspacing="0" style="background-color:#FAF9F6;border-radius:8px;font-size:12px;color:#6B7280;margin-top:20px;">
                        <tr>
                          <td><strong>Concierge Direct:</strong> <a href="mailto:${process.env.EMAIL_USER}" style="color:#C9A24B;text-decoration:none;">${process.env.EMAIL_USER}</a></td>
                        </tr>
                      </table>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background-color:#FAF9F6;padding:20px 40px;text-align:center;color:#888888;font-size:11px;border-top:1px solid #EAEAEA;">
                      <p style="margin:0 0 4px;color:#C9A24B;font-weight:700;letter-spacing:0.1em;font-size:12px;">Twin A Apparels</p>
                      <p style="margin:0;color:#9CA3AF;">&copy; ${new Date().getFullYear()} Twin A Apparels. All rights reserved.</p>
                    </td>
                  </tr>

                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`âœ… Contact inquiry customer acknowledgment sent to ${email} â€” MsgID: ${info.messageId}`);
    return info;
  } catch (err) {
    if (err.message && (err.message.includes('550-5.4.5') || err.message.includes('Daily user sending limit exceeded'))) {
      console.warn(`âš ï¸ [EMAIL SERVICE] Gmail daily sending quota exceeded (550-5.4.5) on sender account [${process.env.EMAIL_USER}]. Customer auto-reply temporarily deferred.`);
    } else {
      console.error(`âŒ Failed to send customer contact acknowledgment to ${enquiryData?.email}:`, err.message);
    }
    return null;
  }
};

/**
 * Sends a live Test Notification email to verify SMTP and recipient delivery.
 */
const sendTestNotificationEmail = async (targetEmail) => {
  const transporter = createTransporter();
  const recipient = (targetEmail || getAdminEmail()).trim();
  if (!recipient) return null;

  const mailOptions = {
    from: `"Twin A Apparels System" <${process.env.EMAIL_USER}>`,
    to: recipient,
    subject: `Test Email Alert â€” Twin A Apparels Notification System`,
    text: `This is a test notification email from Twin A Apparels.\n\nYour SMTP email delivery system is functioning properly.\nTimestamp: ${new Date().toISOString()}`,
    html: `
      <div style="font-family:${SANS_SERIF_FONT};max-width:550px;margin:0 auto;padding:30px;background:#ffffff;border:1px solid #EAEAEA;border-radius:10px;">
        <h2 style="color:#111111;margin-top:0;">SMTP Email Test Successful</h2>
        <p style="color:#4B5563;font-size:14px;line-height:1.6;">
          This is a confirmation test email dispatched from your Twin A Apparels server.
        </p>
        <div style="background:#F0FDF4;border:1px solid #BBF7D0;padding:14px;border-radius:6px;color:#166534;font-size:13px;font-weight:600;margin:20px 0;">
          Email configuration and Gmail SMTP connectivity are working properly.
        </div>
        <p style="font-size:12px;color:#9CA3AF;">
          Dispatched to: ${recipient}<br/>
          Timestamp: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
        </p>
      </div>
    `
  };

  const info = await transporter.sendMail(mailOptions);
  console.log(`Test email successfully dispatched to [${recipient}] â€” MsgID: ${info.messageId}`);
  return info;
};

/**
 * Sends Marketing Automation Report / Abandoned Cart Recovery Email
 */
const sendMarketingAutomationReport = async ({
  to,
  customerName = 'Valued Customer',
  items = [],
  cartTotal = 0,
  currency = 'INR',
  reportType = 'all',
  customNote = '',
  couponCode = 'RECOVER10'
}) => {
  try {
    const transporter = createTransporter();
    const currencySymbol = currency === 'AED' ? 'AED ' : '&#8377;';
    const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
    const supportEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
    const cartCheckoutUrl = couponCode ? `${clientUrl}/cart?discount=${couponCode}` : `${clientUrl}/cart`;
    const exploreUrl = `${clientUrl}/products`;

    // â”€â”€ Resolve Logo Attachment â”€â”€
    const logoAtt = getBrandLogoAttachment();
    const chosenLogoPath = Boolean(logoAtt);
    const attachments = [];
    if (logoAtt) {
      attachments.push(logoAtt);
    }

    // â”€â”€ Fetch Recent Collection Highlights from DB â”€â”€
    let recentProducts = [];
    try {
      const { Product } = require('../models');
      recentProducts = await Product.findAll({
        where: { isActive: true },
        order: [['createdAt', 'DESC']],
        limit: 3,
        attributes: ['id', 'name', 'price', 'images', 'slug', 'currency']
      });
    } catch (err) {
      console.warn('[emailService] Could not fetch recent collection products:', err.message);
    }

    // â”€â”€ Header Logo or Brand HTML Helper â”€â”€
    const getHeaderHtml = (subtitle = 'Customer Services') => `
      <tr>
        <td style="background-color:#000000;padding:24px 40px;text-align:center;">
          ${chosenLogoPath ? `
            <img src="cid:twin-a-apparels-logo-v2" alt="Twin A Apparels" style="max-height:68px;max-width:200px;height:auto;display:inline-block;vertical-align:middle;" />
          ` : `
            <p style="margin:0;font-size:22px;font-weight:800;color:#ffffff;letter-spacing:0.12em;">
              TWIN A <span style="color:#C9A24B;">APPARELS</span>
            </p>
          `}
          <p style="margin:6px 0 0;font-size:10px;color:#A1A1A1;text-transform:uppercase;letter-spacing:0.2em;">
            ${subtitle}
          </p>
        </td>
      </tr>
      <tr><td style="background:#C9A24B;height:3px;"></td></tr>
    `;

    // â”€â”€ Helper to build item rows â”€â”€
    const buildItemsTableHtml = () => {
      if (!Array.isArray(items) || items.length === 0) return '';
      const rows = items.map(item => {
        const prod = item.product || {};
        const variant = item.variant || {};
        const pName = prod.name || 'Selected Item';
        const price = parseFloat(variant.price || item.priceAtAdd || prod.price || 0);
        const qty = item.quantity || 1;

        return `
          <tr>
            <td style="padding: 12px 14px; border-bottom: 1px solid #F3F4F6; vertical-align: middle;">
              <p style="margin: 0 0 2px; font-weight: 600; font-size: 13px; color: #1F2937; line-height: 1.4;">${pName}</p>
              ${variant.sku ? `<p style="margin: 0; font-size: 10px; color: #6B7280; font-family: monospace;">SKU: ${variant.sku}</p>` : ''}
            </td>
            <td style="padding: 12px 14px; border-bottom: 1px solid #F3F4F6; text-align: center; font-size: 12px; color: #4B5563; vertical-align: middle;">
              ${qty}
            </td>
            <td style="padding: 12px 14px; border-bottom: 1px solid #F3F4F6; text-align: right; font-size: 13px; font-weight: 700; color: #1F2937; vertical-align: middle;">
              ${currencySymbol}${(price * qty).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </td>
          </tr>
        `;
      }).join('');

      return `
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #E5E7EB;border-radius:8px;overflow:hidden;margin-bottom:12px;background:#ffffff;">
          <thead>
            <tr style="background-color:#F9FAFB;border-bottom:1px solid #E5E7EB;">
              <th style="padding:9px 14px;text-align:left;font-size:10px;font-weight:700;color:#6B7280;text-transform:uppercase;letter-spacing:0.05em;">Product</th>
              <th style="padding:9px 14px;text-align:center;font-size:10px;font-weight:700;color:#6B7280;text-transform:uppercase;letter-spacing:0.05em;width:50px;">Qty</th>
              <th style="padding:9px 14px;text-align:right;font-size:10px;font-weight:700;color:#6B7280;text-transform:uppercase;letter-spacing:0.05em;width:110px;">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
          <tfoot>
            <tr style="background-color:#F9FAFB;border-top:1px solid #E5E7EB;">
              <td colspan="2" style="padding:10px 14px;font-weight:700;font-size:12px;color:#1F2937;text-transform:uppercase;">Subtotal</td>
              <td style="padding:10px 14px;text-align:right;font-weight:800;font-size:14px;color:#C9A24B;">
                ${currencySymbol}${cartTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </td>
            </tr>
          </tfoot>
        </table>
      `;
    };

    const itemsHtml = buildItemsTableHtml();

    // â”€â”€ Helper to build Recent Collection Highlights HTML â”€â”€
    const buildRecentCollectionsHtml = () => {
      if (!Array.isArray(recentProducts) || recentProducts.length === 0) {
        return `
          <p style="margin:0 0 12px;font-size:13px;color:#6B7280;">
            Explore our latest arrivals directly on the store catalog.
          </p>
        `;
      }

      const productRows = recentProducts.map(p => {
        const pCurrency = p.currency === 'AED' ? 'AED ' : '&#8377;';
        const pPrice = parseFloat(p.price || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 });
        return `
          <tr>
            <td style="padding:10px 14px;border-bottom:1px solid #F3F4F6;vertical-align:middle;">
              <a href="${clientUrl}/product/${p.slug || p.id}" target="_blank" style="text-decoration:none;color:#111827;font-weight:600;font-size:13px;line-height:1.4;">
                ${p.name}
              </a>
            </td>
            <td style="padding:10px 14px;border-bottom:1px solid #F3F4F6;text-align:right;vertical-align:middle;font-weight:700;font-size:13px;color:#C9A24B;white-space:nowrap;">
              ${pCurrency}${pPrice}
            </td>
          </tr>
        `;
      }).join('');

      return `
        <p style="margin:0 0 8px;font-size:11px;font-weight:700;color:#6B7280;text-transform:uppercase;letter-spacing:0.05em;">
          Featured New Arrivals in Store:
        </p>
        <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #E5E7EB;border-radius:8px;overflow:hidden;background:#ffffff;margin-bottom:12px;">
          <tbody>
            ${productRows}
          </tbody>
        </table>
      `;
    };

    let subject = '';
    let htmlContent = '';

    // =========================================================================
    // 1. ABANDONED CART RECOVERY ONLY
    // =========================================================================
    if (reportType === 'abandoned_cart') {
      subject = `${customerName}, your items are saved in your Twin A Apparels cart`;
      const personalSupportNote = customNote || `Hi ${customerName}, we've temporarily reserved these items for you. If you experienced any payment issues or have questions about sizing/delivery, simply reply to this email and our support team will be happy to help!`;

      htmlContent = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8"/>
          <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
          <title>Your Reserved Cart</title>
        </head>
        <body style="margin:0;padding:0;background-color:#FAF9F6;font-family:${SANS_SERIF_FONT};">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF9F6;padding:40px 15px;">
            <tr>
              <td align="center">
                <table width="580" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.06);border:1px solid #E5E7EB;">
                  <!-- Header with Logo -->
                  ${getHeaderHtml('Customer Support')}

                  <!-- Main Content -->
                  <tr>
                    <td style="padding:32px 40px 16px;">
                      <p style="margin:0 0 12px;font-size:16px;font-weight:700;color:#111827;">
                        Hi ${customerName},
                      </p>
                      <p style="margin:0 0 20px;font-size:14px;color:#4B5563;line-height:1.6;">
                        We noticed you didn't finish checking out! Don't worryâ€”weâ€™ve saved the items in your cart so you can pick up right where you left off.
                      </p>

                      <!-- Section: YOUR RESERVED CART -->
                      <div style="border-top:2px solid #F3F4F6;border-bottom:2px solid #F3F4F6;padding:16px 0;margin-bottom:24px;">
                        <p style="margin:0 0 10px;font-size:12px;font-weight:800;color:#111827;letter-spacing:0.08em;text-transform:uppercase;">
                          YOUR RESERVED CART
                        </p>
                        ${itemsHtml}
                      </div>

                      <!-- Special Incentive Box -->
                      ${couponCode ? `
                      <div style="background:#FFFDF8;border:2px dashed #C9A24B;border-radius:10px;padding:18px 20px;margin-bottom:24px;text-align:center;">
                        <p style="margin:0 0 4px;font-size:11px;font-weight:700;color:#8A6714;text-transform:uppercase;letter-spacing:0.08em;">
                          Special Incentive for You
                        </p>
                        <p style="margin:0 0 6px;font-size:22px;font-weight:900;color:#111827;letter-spacing:0.12em;">
                          ${couponCode}
                        </p>
                        <p style="margin:0;font-size:13px;color:#4B5563;">
                          Use code <strong style="color:#111827;">${couponCode}</strong> at checkout to get an extra discount on your purchase.
                        </p>
                      </div>
                      ` : ''}

                      <!-- Primary CTA Button -->
                      <div style="text-align:center;margin-bottom:28px;">
                        <a href="${cartCheckoutUrl}" target="_blank" style="background-color:#161616;color:#C9A24B;padding:15px 36px;text-decoration:none;font-weight:800;font-size:13px;border-radius:8px;display:inline-block;letter-spacing:0.08em;text-transform:uppercase;box-shadow:0 4px 12px rgba(0,0,0,0.15);">
                          COMPLETE YOUR ORDER NOW
                        </a>
                      </div>

                      <!-- Personal Note from Customer Support -->
                      <div style="background-color:#F9FAFB;border-left:4px solid #C9A24B;padding:16px;border-radius:0 8px 8px 0;margin-bottom:24px;">
                        <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#111827;text-transform:uppercase;letter-spacing:0.05em;">
                          Personal Note from Customer Support:
                        </p>
                        <p style="margin:0;font-size:13px;color:#4B5563;line-height:1.6;font-style:italic;">
                          "${personalSupportNote}"
                        </p>
                      </div>

                      <!-- Support Footer Note -->
                      <p style="margin:0 0 8px;font-size:13px;color:#6B7280;line-height:1.5;">
                        Need help? Contact us at <a href="mailto:${supportEmail}" style="color:#C9A24B;font-weight:600;text-decoration:underline;">${supportEmail}</a> or reply directly to this email.
                      </p>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background-color:#161616;padding:20px 40px;text-align:center;color:#888888;font-size:11px;line-height:1.6;">
                      <p style="margin:0 0 4px;color:#C9A24B;font-weight:700;letter-spacing:0.1em;font-size:12px;">Twin A Apparels</p>
                      <p style="margin:0;color:#888888;">&copy; ${new Date().getFullYear()} Twin A Apparels. All rights reserved.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `;

    // =========================================================================
    // 2. PUSH NOTIFICATIONS ONLY
    // =========================================================================
    } else if (reportType === 'push_notification') {
      subject = `Channel Activity Snapshot and Updates for ${customerName} - Twin A Apparels`;
      const personalSupportNote = customNote || `Hi ${customerName}, in case you missed our recent notifications, we compiled this summary so you don't miss out on time-sensitive deals and restock updates. Let us know if you'd like help updating your notification preferences!`;

      htmlContent = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8"/>
          <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
          <title>Recent Notifications and Alerts</title>
        </head>
        <body style="margin:0;padding:0;background-color:#F5F6FA;font-family:${SANS_SERIF_FONT};">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#F5F6FA;padding:40px 15px;">
            <tr>
              <td align="center">
                <table width="580" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.06);border:1px solid #E2E8F0;">
                  <!-- Header with Logo -->
                  ${getHeaderHtml('Channel & Notification Services')}

                  <!-- Main Content -->
                  <tr>
                    <td style="padding:32px 40px 16px;">
                      <p style="margin:0 0 12px;font-size:16px;font-weight:700;color:#0F172A;">
                        Hi ${customerName},
                      </p>
                      <p style="margin:0 0 20px;font-size:14px;color:#475569;line-height:1.6;">
                        Here is your recent updates in our products. Stay up to date with the latest price drops, back-in-stock alerts, and exclusive announcements.
                      </p>

                      <!-- Section: RECENT NOTIFICATIONS AND ALERTS -->
                      <div style="border-top:2px solid #F1F5F9;border-bottom:2px solid #F1F5F9;padding:16px 0;margin-bottom:24px;">
                        <p style="margin:0 0 10px;font-size:12px;font-weight:800;color:#0F172A;letter-spacing:0.08em;text-transform:uppercase;">
                          RECENT NOTIFICATIONS AND ALERTS
                        </p>
                        ${buildRecentCollectionsHtml()}
                      </div>

                      <!-- CTA Button -->
                      <div style="text-align:center;margin-bottom:28px;">
                        <a href="${exploreUrl}" target="_blank" style="background-color:#0F172A;color:#FFFFFF;padding:15px 36px;text-decoration:none;font-weight:800;font-size:13px;border-radius:8px;display:inline-block;letter-spacing:0.08em;text-transform:uppercase;box-shadow:0 4px 12px rgba(15,23,42,0.18);">
                          VIEW ACTIVE OFFERS AND ALERTS
                        </a>
                      </div>

                      <!-- Personal Note from Customer Support -->
                      <div style="background-color:#F8FAFC;border-left:4px solid #3B82F6;padding:16px;border-radius:0 8px 8px 0;margin-bottom:24px;">
                        <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#0F172A;text-transform:uppercase;letter-spacing:0.05em;">
                          Personal Note from Customer Support:
                        </p>
                        <p style="margin:0;font-size:13px;color:#475569;line-height:1.6;font-style:italic;">
                          "${personalSupportNote}"
                        </p>
                      </div>

                      <!-- Support Footer Note -->
                      <p style="margin:0 0 8px;font-size:13px;color:#64748B;line-height:1.5;">
                        Need help? Contact us at <a href="mailto:${supportEmail}" style="color:#3B82F6;font-weight:600;text-decoration:underline;">${supportEmail}</a> or reply directly to this email.
                      </p>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background-color:#0F172A;padding:20px 40px;text-align:center;color:#94A3B8;font-size:11px;line-height:1.6;">
                      <p style="margin:0 0 4px;color:#C9A24B;font-weight:700;letter-spacing:0.1em;font-size:12px;">Twin A Apparels</p>
                      <p style="margin:0;color:#64748B;">&copy; ${new Date().getFullYear()} Twin A Apparels. All rights reserved.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `;

    // =========================================================================
    // 3. FULL NOTIFICATION / 360Â° AUTOMATION SUMMARY
    // =========================================================================
    } else {
      subject = `Unified Shopping and Notification Summary for ${customerName} - Twin A Apparels`;
      const personalSupportNote = customNote || `Hi ${customerName}, here is your all-in-one automation digest. We've brought together your saved cart and active alerts with an exclusive discount code (${couponCode || 'RECOVER10'}). Feel free to reach out if our concierge team can assist you with your selection!`;

      htmlContent = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8"/>
          <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
          <title>Unified Summary Report</title>
        </head>
        <body style="margin:0;padding:0;background-color:#F7F7F7;font-family:${SANS_SERIF_FONT};">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#F7F7F7;padding:40px 15px;">
            <tr>
              <td align="center">
                <table width="580" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 22px rgba(0,0,0,0.06);border:1px solid #E5E7EB;">
                  <!-- Header with Logo -->
                  ${getHeaderHtml('Consolidated Account & Automation Digest')}

                  <!-- Main Content -->
                  <tr>
                    <td style="padding:32px 40px 16px;">
                      <p style="margin:0 0 12px;font-size:16px;font-weight:700;color:#111827;">
                        Hi ${customerName},
                      </p>
                      <p style="margin:0 0 24px;font-size:14px;color:#4B5563;line-height:1.6;">
                        Weâ€™ve consolidated your active cart, channel updates, and special incentives into one unified summary.
                      </p>

                      <!-- Section 1: 1. SAVED CART SUMMARY -->
                      <div style="border-top:2px solid #F3F4F6;padding-top:16px;margin-bottom:20px;">
                        <p style="margin:0 0 8px;font-size:12px;font-weight:800;color:#111827;letter-spacing:0.06em;text-transform:uppercase;">
                          1. SAVED CART SUMMARY
                        </p>
                        ${itemsHtml}
                        <div style="text-align:right;margin-top:6px;margin-bottom:12px;">
                          <a href="${cartCheckoutUrl}" target="_blank" style="background-color:#111827;color:#C9A24B;padding:10px 22px;text-decoration:none;font-weight:800;font-size:12px;border-radius:6px;display:inline-block;letter-spacing:0.05em;text-transform:uppercase;">
                            Complete Checkout
                          </a>
                        </div>
                      </div>

                      <!-- Section 2: 2. NOTIFICATION AND CHANNEL SYNC -->
                      <div style="border-top:2px solid #F3F4F6;padding-top:16px;margin-bottom:20px;">
                        <p style="margin:0 0 8px;font-size:12px;font-weight:800;color:#111827;letter-spacing:0.06em;text-transform:uppercase;">
                          2. NOTIFICATION AND CHANNEL SYNC
                        </p>
                        ${buildRecentCollectionsHtml()}
                      </div>

                      <!-- Section 3: 3. EXCLUSIVE INCENTIVE VOUCHER -->
                      <div style="border-top:2px solid #F3F4F6;padding-top:16px;margin-bottom:24px;">
                        <p style="margin:0 0 8px;font-size:12px;font-weight:800;color:#111827;letter-spacing:0.06em;text-transform:uppercase;">
                          3. EXCLUSIVE INCENTIVE VOUCHER
                        </p>
                        <div style="background:#FFFDF8;border:2px dashed #C9A24B;border-radius:8px;padding:14px 16px;margin-bottom:12px;">
                          <p style="margin:0 0 4px;font-size:13px;color:#111827;">
                            <strong>Coupon Code:</strong> <span style="font-family:monospace;font-size:15px;font-weight:900;color:#8A6714;">${couponCode || 'RECOVER10'}</span>
                          </p>
                          <p style="margin:0;font-size:13px;color:#4B5563;">
                            <strong>Benefit:</strong> Special courtesy discount on your purchase
                          </p>
                        </div>
                        <div style="text-align:right;">
                          <a href="${exploreUrl}" target="_blank" style="background-color:#F3F4F6;color:#374151;border:1px solid #D1D5DB;padding:10px 22px;text-decoration:none;font-weight:700;font-size:12px;border-radius:6px;display:inline-block;letter-spacing:0.05em;text-transform:uppercase;">
                            Explore Trending Products
                          </a>
                        </div>
                      </div>

                      <!-- Personal Note from Customer Support -->
                      <div style="background-color:#F9FAFB;border-left:4px solid #C9A24B;padding:16px;border-radius:0 8px 8px 0;margin-bottom:24px;">
                        <p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#111827;text-transform:uppercase;letter-spacing:0.05em;">
                          Personal Note from Customer Support:
                        </p>
                        <p style="margin:0;font-size:13px;color:#4B5563;line-height:1.6;font-style:italic;">
                          "${personalSupportNote}"
                        </p>
                      </div>

                      <!-- Sign-off -->
                      <div style="margin-top:20px;padding-top:16px;border-top:1px solid #E5E7EB;font-size:13px;color:#4B5563;line-height:1.6;">
                        <p style="margin:0 0 4px;">Best regards,</p>
                        <p style="margin:0 0 4px;font-weight:700;color:#111827;">Customer Support Team</p>
                        <p style="margin:0;"><a href="mailto:${supportEmail}" style="color:#C9A24B;font-weight:600;text-decoration:underline;">${supportEmail}</a></p>
                      </div>
                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td style="background-color:#111827;padding:20px 40px;text-align:center;color:#9CA3AF;font-size:11px;line-height:1.6;">
                      <p style="margin:0 0 4px;color:#C9A24B;font-weight:700;letter-spacing:0.1em;font-size:12px;">Twin A Apparels</p>
                      <p style="margin:0;color:#9CA3AF;">&copy; ${new Date().getFullYear()} Twin A Apparels. All rights reserved.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `;
    }

    const mailOptions = {
      from: `"Twin A Apparels Customer Support" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text: `Hello ${customerName},\n\nHere is your Twin A Apparels cart and store update summary.\n\nVisit your cart: ${cartCheckoutUrl}\nExplore the latest luxury collection: ${exploreUrl}\n\nWarm regards,\nTwin A Apparels Concierge Support`,
      html: htmlContent,
      attachments
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Marketing automation email (${reportType}) sent to ${to} - MsgID: ${info.messageId}`);
    return info;
  } catch (err) {
    console.error(`Failed to send marketing automation email to ${to}:`, err.message);
    throw err;
  }
};


/**
 * Sends a Welcome Registration Email to newly registered customers.
 */
const sendWelcomeEmail = async (toEmail, name) => {
  try {
    const transporter = createTransporter();
    const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
    const attachments = [];
    const logoAtt = getBrandLogoAttachment();
    if (logoAtt) attachments.push(logoAtt);

    const mailOptions = {
      from: `"Twin A Apparels" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: `Welcome to Twin A Apparels, ${name || 'Valued Member'}!`,
      text: `Dear ${name || 'Valued Member'},\n\nWelcome to Twin A Apparels! We are delighted to welcome you to our exclusive luxury collection.\n\nExplore our latest collections:\n${clientUrl}/products\n\nWarm regards,\nTwin A Apparels Concierge`,
      attachments,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8"/>
          <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
          <title>Welcome to Twin A Apparels</title>
        </head>
        <body style="margin:0;padding:0;background-color:#F9F9F8;font-family:${SANS_SERIF_FONT};">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#F9F9F8;padding:40px 15px;">
            <tr>
              <td align="center">
                <table width="580" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.06);border:1px solid #E5E7EB;">
                  ${getBrandHeaderHtml('Welcome to Exclusive Luxury')}
                  <tr>
                    <td style="padding:36px 40px 24px;text-align:center;">
                      <span style="background-color:#FFF8E7;color:#8A6714;border:1px solid #E6C265;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;padding:5px 16px;display:inline-block;border-radius:20px;margin-bottom:16px;">
                        Member Registration
                      </span>
                      <h1 style="margin:0 0 12px;font-size:24px;font-weight:700;color:#111111;">
                        Welcome to Twin A Apparels, ${name || 'Valued Member'}!
                      </h1>
                      <p style="margin:0 auto 24px;font-size:14px;color:#4B5563;line-height:1.7;max-width:440px;">
                        We are thrilled to welcome you to India's premier luxury fashion destination. Discover exclusive couture, fine jewelry, signature fragrances, and bespoke accessories.
                      </p>

                      <div style="margin:8px 0 24px;">
                        <a href="${clientUrl}/products" target="_blank" style="background-color:#161616;color:#C9A24B;padding:14px 36px;text-decoration:none;font-weight:800;font-size:13px;border-radius:6px;display:inline-block;letter-spacing:0.08em;text-transform:uppercase;box-shadow:0 4px 12px rgba(0,0,0,0.15);">
                          Explore Collections
                        </a>
                      </div>
                    </td>
                  </tr>

                  <tr>
                    <td style="background-color:#FAF9F6;padding:20px 40px;text-align:center;color:#888888;font-size:11px;line-height:1.6;border-top:1px solid #EAEAEA;">
                      <p style="margin:0 0 4px;color:#C9A24B;font-weight:700;letter-spacing:0.1em;font-size:12px;">Twin A Apparels</p>
                      <p style="margin:0;color:#9CA3AF;">&copy; ${new Date().getFullYear()} Twin A Apparels. All rights reserved.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Welcome email sent to ${toEmail} - MsgID: ${info.messageId}`);
    return info;
  } catch (err) {
    console.error(`Failed to send welcome email to ${toEmail}:`, err.message);
    return null;
  }
};

/**
 * Sends a Password Changed Security Alert.
 */
const sendPasswordChangedEmail = async (toEmail, name) => {
  try {
    const transporter = createTransporter();
    const attachments = [];
    const logoAtt = getBrandLogoAttachment();
    if (logoAtt) attachments.push(logoAtt);

    const mailOptions = {
      from: `"Twin A Apparels Security" <${process.env.EMAIL_USER}>`,
      to: toEmail,
      subject: `Security Alert: Your Twin A Apparels Password Was Changed`,
      text: `Dear ${name || 'Valued Customer'},\n\nThis is a confirmation that your Twin A Apparels account password was changed.\n\nIf you did not request this update, please reset your password immediately or contact our concierge support desk at ${process.env.EMAIL_USER}.\n\nTwin A Apparels Security`,
      attachments,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8"/>
          <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
          <title>Password Changed Notification</title>
        </head>
        <body style="margin:0;padding:0;background-color:#F9F9F8;font-family:${SANS_SERIF_FONT};">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#F9F9F8;padding:40px 15px;">
            <tr>
              <td align="center">
                <table width="540" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border-radius:10px;overflow:hidden;box-shadow:0 4px 16px rgba(0,0,0,0.06);border:1px solid #E5E7EB;">
                  ${getBrandHeaderHtml('Security Alert')}
                  <tr>
                    <td style="padding:36px 40px;">
                      <h1 style="margin:0 0 16px;font-size:20px;font-weight:bold;color:#1A1A1A;">
                        Password Changed Successfully
                      </h1>
                      <p style="margin:0 0 12px;font-size:14px;color:#4B5563;line-height:1.6;">
                        Hi <strong style="color:#1A1A1A;">${name || 'Valued Customer'}</strong>,
                      </p>
                      <p style="margin:0 0 20px;font-size:14px;color:#4B5563;line-height:1.6;">
                        This is a confirmation that the password for your Twin A Apparels account was recently changed on <strong>${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</strong>.
                      </p>

                      <div style="background-color:#FEF2F2;border:1px solid #FECACA;border-radius:8px;padding:16px;margin-bottom:20px;">
                        <p style="margin:0;font-size:13px;color:#991B1B;line-height:1.5;">
                          <strong>Didn't make this change?</strong> If you did not request this update, please reset your password immediately or contact our concierge support desk at <a href="mailto:${process.env.EMAIL_USER}" style="color:#B91C1C;font-weight:700;">${process.env.EMAIL_USER}</a>.
                        </p>
                      </div>
                    </td>
                  </tr>
                  <tr>
                    <td style="background:#FAF9F6;padding:20px 40px;border-top:1px solid #EAEAEA;text-align:center;">
                      <p style="margin:0 0 4px;color:#C9A24B;font-weight:700;letter-spacing:0.1em;font-size:12px;">Twin A Apparels SECURITY</p>
                      <p style="margin:0;font-size:11px;color:#9CA3AF;">&copy; ${new Date().getFullYear()} Twin A Apparels. All rights reserved.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`âœ… Password changed alert sent to ${toEmail} - MsgID: ${info.messageId}`);
    return info;
  } catch (err) {
    console.error(`âŒ Failed to send password changed alert to ${toEmail}:`, err.message);
    return null;
  }
};

const sendLowStockAdminAlert = async (lowStockItems = []) => {
  try {
    if (!Array.isArray(lowStockItems) || lowStockItems.length === 0) return null;
    const transporter = createTransporter();
    const adminEmail = getAdminEmail();
    if (!adminEmail) return null;
    const attachments = [];
    const logoAtt = getBrandLogoAttachment();
    if (logoAtt) attachments.push(logoAtt);

    const rows = lowStockItems.map(item => `
      <tr>
        <td style="padding:10px 14px;border-bottom:1px solid #F3F4F6;font-size:13px;font-weight:600;color:#111827;">${item.name}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #F3F4F6;font-size:12px;font-family:monospace;color:#4B5563;">${item.sku || 'N/A'}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #F3F4F6;font-size:12px;color:#6B7280;">${item.variant || 'Default'}</td>
        <td style="padding:10px 14px;border-bottom:1px solid #F3F4F6;font-size:13px;font-weight:800;text-align:center;color:${item.stock === 0 ? '#DC2626' : '#D97706'};">
          ${item.stock === 0 ? 'OUT OF STOCK' : `${item.stock} left`}
        </td>
      </tr>
    `).join('');

    const mailOptions = {
      from: `"Twin A Apparels Inventory Desk" <${process.env.EMAIL_USER}>`,
      to: adminEmail,
      subject: `Inventory Alert: ${lowStockItems.length} Products Low or Out of Stock`,
      text: `Twin A Apparels Inventory Alert\n\nThe following ${lowStockItems.length} product(s) have fallen below the stock threshold:\n\n` +
        lowStockItems.map(item => `- ${item.name} (${item.variant || 'Default'}): ${item.stock === 0 ? 'OUT OF STOCK' : item.stock + ' remaining'}`).join('\n') +
        `\n\nPlease log in to the admin panel to restock.\n\nTwin A Apparels Inventory Desk`,
      attachments,
      html: `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8"/>
          <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
          <title>Low Stock Alert</title>
        </head>
        <body style="margin:0;padding:0;background-color:#FAF9F6;font-family:${SANS_SERIF_FONT};">
          <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#FAF9F6;padding:40px 0;">
            <tr>
              <td align="center">
                <table width="600" cellpadding="0" cellspacing="0" style="background-color:#ffffff;border:1px solid #EAEAEA;border-radius:12px;overflow:hidden;box-shadow:0 8px 30px rgba(0,0,0,0.06);">
                  ${getBrandHeaderHtml('Inventory Management')}
                  <tr>
                    <td style="padding:36px 40px;">
                      <h2 style="margin:0 0 12px;font-size:18px;font-weight:700;color:#111111;">
                        Low Stock Inventory Alert
                      </h2>
                      <p style="margin:0 0 20px;font-size:14px;color:#4B5563;line-height:1.6;">
                        The following products have reached critical inventory thresholds (â‰¤ 10 units remaining) and require reordering:
                      </p>

                      <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #E5E7EB;border-radius:8px;overflow:hidden;margin-bottom:24px;">
                        <thead>
                          <tr style="background-color:#F9FAFB;border-bottom:1px solid #E5E7EB;">
                            <th style="padding:10px 14px;text-align:left;font-size:11px;font-weight:700;color:#6B7280;text-transform:uppercase;">Product</th>
                            <th style="padding:10px 14px;text-align:left;font-size:11px;font-weight:700;color:#6B7280;text-transform:uppercase;">SKU</th>
                            <th style="padding:10px 14px;text-align:left;font-size:11px;font-weight:700;color:#6B7280;text-transform:uppercase;">Variant</th>
                            <th style="padding:10px 14px;text-align:center;font-size:11px;font-weight:700;color:#6B7280;text-transform:uppercase;">Stock</th>
                          </tr>
                        </thead>
                        <tbody>
                          ${rows}
                        </tbody>
                      </table>
                    </td>
                  </tr>
                  <tr>
                    <td style="background-color:#FAF9F6;padding:20px 40px;text-align:center;color:#888888;font-size:11px;border-top:1px solid #EAEAEA;">
                      <p style="margin:0 0 4px;color:#C9A24B;font-weight:700;font-size:12px;">Twin A Apparels INVENTORY</p>
                      <p style="margin:0;color:#9CA3AF;">&copy; ${new Date().getFullYear()} Twin A Apparels. All rights reserved.</p>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
        </html>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`âœ… Low stock alert email sent to ${adminEmail} - MsgID: ${info.messageId}`);
    return info;
  } catch (err) {
    console.error(`âŒ Failed to send low stock alert to admin:`, err.message);
    return null;
  }
};

let promoTransporter = null;

const createPromoTransporter = () => {
  if (!promoTransporter) {
    const user = process.env.PROMO_EMAIL_USER || process.env.EMAIL_USER;
    const pass = process.env.PROMO_EMAIL_PASS || process.env.EMAIL_PASS;
    promoTransporter = nodemailer.createTransport({
      service: 'gmail',
      pool: true,
      maxConnections: 1,
      maxMessages: 50,
      rateDelta: 1000,
      rateLimit: 2,
      auth: { user, pass },
    });
  }
  return promoTransporter;
};

const escapeHtml = (str = '') => String(str)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

/**
 * Send Promotional Showcase Email (Best Sellers / New Arrivals) via dedicated rate-limited transporter.
 */
const sendPromoShowcaseEmail = async ({
  to,
  customerName = 'Valued Customer',
  type = 'best_sellers',
  subject,
  introMessage = '',
  products = [],
  coupon = null,
  unsubscribeUrl = '',
}) => {
  const transporter = createPromoTransporter();
  const logoAtt = getBrandLogoAttachment();
  const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/$/, '');
  const badgeLabel = type === 'new_arrivals'
    ? 'NEW ARRIVALS'
    : type === 'coupon'
    ? 'EXCLUSIVE OFFER'
    : 'BEST SELLERS';
  const defaultTitle = type === 'new_arrivals'
    ? 'Just Dropped For You'
    : type === 'coupon'
    ? 'A Special Gift Just For You'
    : 'Customer Favorites & Best Sellers';
  const fromEmail = process.env.PROMO_EMAIL_USER || process.env.EMAIL_USER;

  let couponCardHtml = '';
  if (type === 'coupon' && coupon) {
    const offerText = coupon.type === 'PERCENT'
      ? `${Number(coupon.value || 0)}% OFF`
      : coupon.type === 'FREE_SHIPPING'
      ? 'FREE SHIPPING'
      : `₹${Number(coupon.value || 0).toLocaleString('en-IN')} OFF`;
    const minOrder = Number(coupon.minOrderValue || 0);
    const expiryStr = coupon.validUntil
      ? new Date(coupon.validUntil).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
      : '';
    couponCardHtml = `
      <div style="margin:0 0 24px;padding:22px 20px;background-color:#FAF7F0;border:2px dashed #C9A24B;border-radius:12px;text-align:center;">
        <p style="margin:0 0 6px;font-size:11px;font-weight:700;letter-spacing:0.16em;color:#996822;text-transform:uppercase;">
          Use Promo Code At Checkout
        </p>
        <p style="margin:0 0 10px;font-size:26px;font-weight:800;letter-spacing:0.14em;color:#111827;font-family:monospace;">
          ${escapeHtml(coupon.code)}
        </p>
        <p style="margin:0 0 6px;font-size:18px;font-weight:700;color:#996822;">
          ${escapeHtml(offerText)}
        </p>
        ${coupon.description ? `<p style="margin:0 0 8px;font-size:13px;color:#4B5563;">${escapeHtml(coupon.description)}</p>` : ''}
        <p style="margin:0;font-size:11px;color:#6B7280;">
          ${minOrder > 0 ? `Min. order &#8377;${minOrder.toLocaleString('en-IN')} &bull; ` : ''}
          ${expiryStr ? `Valid until ${escapeHtml(expiryStr)}` : ''}
        </p>
      </div>
    `;
  }

  const attachments = logoAtt ? [logoAtt] : [];

  const productCardsHtml = (products || []).slice(0, 6).map((p, idx) => {
    const price = Number(p.price || 0);
    const comparePrice = p.comparePrice ? Number(p.comparePrice) : null;
    const productUrl = `${clientUrl}/products/${encodeURIComponent(p.slug || p.id)}`;
    const rawImg = p.imagePath || p.imageUrl || '';
    let imgSrc = '';

    if (rawImg) {
      if (/^https?:\/\//i.test(rawImg) && !rawImg.includes('localhost') && !rawImg.includes('127.0.0.1')) {
        imgSrc = rawImg;
      } else {
        // Resolve local file in Server/uploads or Client/public so Gmail renders it via CID even from localhost
        const relPath = rawImg.replace(/^https?:\/\/[^/]+/i, '').replace(/^\/+/, '');
        const candidatePaths = [
          path.join(__dirname, '..', relPath),
          path.join(__dirname, '../../Client/public', relPath),
        ];
        const localFile = candidatePaths.find(fp => fs.existsSync(fp));
        if (localFile) {
          const cid = `promo-prod-${p.id || idx}-${Date.now()}`;
          attachments.push({
            filename: path.basename(localFile),
            content: fs.readFileSync(localFile),
            cid,
          });
          imgSrc = `cid:${cid}`;
        } else if (/^https?:\/\//i.test(rawImg)) {
          imgSrc = rawImg;
        }
      }
    }

    return `
      <tr>
        <td style="padding:12px 0;border-bottom:1px solid #E5E7EB;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FFFFFF;border-radius:10px;">
            <tr>
              ${imgSrc ? `
                <td width="92" style="vertical-align:top;padding-right:14px;">
                  <a href="${productUrl}" style="text-decoration:none;">
                    <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(p.name)}" width="88" height="104" style="width:88px;height:104px;object-fit:cover;border-radius:8px;border:1px solid #E5E7EB;display:block;" />
                  </a>
                </td>
              ` : ''}
              <td style="vertical-align:middle;">
                <p style="margin:0 0 4px;font-family:${SANS_SERIF_FONT};font-size:15px;font-weight:700;color:#111827;">
                  <a href="${productUrl}" style="color:#111827;text-decoration:none;">${escapeHtml(p.name)}</a>
                </p>
                <p style="margin:0 0 10px;font-family:${SANS_SERIF_FONT};font-size:14px;font-weight:700;color:#996822;">
                  &#8377;${price.toLocaleString('en-IN')}
                  ${comparePrice && comparePrice > price ? `<span style="margin-left:8px;font-size:12px;color:#9CA3AF;text-decoration:line-through;font-weight:400;">&#8377;${comparePrice.toLocaleString('en-IN')}</span>` : ''}
                </p>
                <a href="${productUrl}" style="display:inline-block;padding:7px 16px;background-color:#111827;color:#DFC481;font-family:${SANS_SERIF_FONT};font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;border-radius:999px;">
                  Shop Now &rarr;
                </a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    `;
  }).join('');

  const mailOptions = {
    from: `"Twin A Apparels" <${fromEmail}>`,
    to,
    subject: subject || defaultTitle,
    attachments,
    html: `
      <!DOCTYPE html>
      <html>
      <body style="margin:0;padding:0;background-color:#F8F7F4;font-family:${SANS_SERIF_FONT};">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F8F7F4;padding:24px 12px;">
          <tr>
            <td align="center">
              <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;background-color:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #E5E7EB;">
                ${getBrandHeaderHtml(badgeLabel)}
                <tr>
                  <td style="padding:32px 32px 24px;">
                    <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.16em;color:#996822;text-transform:uppercase;">
                      ${badgeLabel}
                    </p>
                    <h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#111827;line-height:1.3;">
                      Hi ${escapeHtml(customerName)},
                    </h1>
                    <p style="margin:0 0 20px;font-size:14px;color:#4B5563;line-height:1.6;">
                      ${introMessage ? escapeHtml(introMessage) : `Explore our curated ${badgeLabel.toLowerCase()} handpicked for your wardrobe.`}
                    </p>

                    ${couponCardHtml}

                    <table width="100%" cellpadding="0" cellspacing="0" border="0">
                      ${productCardsHtml}
                    </table>

                    <div style="text-align:center;margin-top:28px;">
                      <a href="${clientUrl}/products" style="display:inline-block;padding:12px 28px;background-color:#C9A24B;color:#000000;font-size:12px;font-weight:800;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none;border-radius:999px;">
                        Explore Full Collection
                      </a>
                    </div>
                  </td>
                </tr>
                <tr>
                  <td style="background-color:#FAFAFA;padding:18px 32px;border-top:1px solid #E5E7EB;text-align:center;font-size:11px;color:#9CA3AF;">
                    <p style="margin:0 0 6px;">&copy; ${new Date().getFullYear()} Twin A Apparels. All rights reserved.</p>
                    ${unsubscribeUrl ? `<p style="margin:0;"><a href="${escapeHtml(unsubscribeUrl)}" style="color:#6B7280;text-decoration:underline;">Unsubscribe from promotional emails</a></p>` : ''}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
      </html>
    `,
  };

  return transporter.sendMail(mailOptions);
};

module.exports = {
  sendOtpEmail,
  sendFraudOtpEmail,
  sendOrderStatusNotification,

  sendRestockAlertEmail,
  sendContactEnquiryAdminNotification,
  sendContactEnquiryCustomerAcknowledgment,
  sendTestNotificationEmail,
  sendMarketingAutomationReport,
  sendWelcomeEmail,
  sendPasswordChangedEmail,
  sendLowStockAdminAlert,
  sendPromoShowcaseEmail,
};


