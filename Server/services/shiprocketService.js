'use strict';
const https = require('https');
const { URL } = require('url');

let cachedToken = null;
let tokenExpiresAt = null;

const makeRequest = (urlStr, method = 'GET', data = null, token = null) => {
  return new Promise((resolve, reject) => {
    const u = new URL(urlStr);
    const body = data ? JSON.stringify(data) : null;
    const options = {
      hostname: u.hostname,
      port: u.port || 443,
      path: u.pathname + u.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(body ? { 'Content-Length': Buffer.byteLength(body) } : {})
      }
    };

    const req = https.request(options, (res) => {
      let responseBody = '';
      res.on('data', chunk => responseBody += chunk);
      res.on('end', () => {
        let parsed = null;
        try {
          parsed = JSON.parse(responseBody);
        } catch (e) {
          parsed = { raw: responseBody };
        }
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(parsed);
        } else {
          const err = new Error(parsed?.message || `Shiprocket API error (${res.statusCode})`);
          err.statusCode = res.statusCode;
          err.response = parsed;
          reject(err);
        }
      });
    });

    req.on('error', reject);
    req.setTimeout(25000, () => {
      req.destroy(new Error('Shiprocket API timeout'));
    });

    if (body) req.write(body);
    req.end();
  });
};

const getToken = async (forceRefresh = false) => {
  const email = process.env.SHIPROCKET_EMAIL;
  const password = process.env.SHIPROCKET_PASSWORD;

  if (!email || !password) {
    throw new Error('Shiprocket credentials (SHIPROCKET_EMAIL, SHIPROCKET_PASSWORD) not configured in .env');
  }

  const now = Date.now();
  if (!forceRefresh && cachedToken && tokenExpiresAt && now < tokenExpiresAt) {
    return cachedToken;
  }

  const res = await makeRequest('https://apiv2.shiprocket.in/v1/external/auth/login', 'POST', {
    email,
    password
  });

  if (!res?.token) {
    throw new Error('Failed to obtain token from Shiprocket: ' + (res?.message || 'Unknown error'));
  }

  cachedToken = res.token;
  // Token is valid for 10 days; refresh 12 hours before expiration
  tokenExpiresAt = now + (9.5 * 24 * 60 * 60 * 1000);
  return cachedToken;
};

const apiCall = async (urlStr, method = 'GET', data = null, retryOn401 = true) => {
  const token = await getToken();
  try {
    return await makeRequest(urlStr, method, data, token);
  } catch (err) {
    if (err.statusCode === 401 && retryOn401) {
      const refreshedToken = await getToken(true);
      return await makeRequest(urlStr, method, data, refreshedToken);
    }
    throw err;
  }
};

const getPickupLocations = async () => {
  const res = await apiCall('https://apiv2.shiprocket.in/v1/external/settings/company/pickup', 'GET');
  return res?.data?.shipping_address || [];
};

const checkCourierServiceability = async ({ pickupPincode, deliveryPincode, weight = 0.5, cod = 0, declaredValue = 498 }) => {
  const pickup = pickupPincode || process.env.SHIPROCKET_PICKUP_PINCODE || '641104';
  const delivery = deliveryPincode;
  if (!delivery) {
    throw new Error('Delivery pincode is required to check courier serviceability');
  }

  const url = `https://apiv2.shiprocket.in/v1/external/courier/serviceability/?pickup_postcode=${pickup}&delivery_postcode=${delivery}&weight=${weight}&cod=${cod ? 1 : 0}&declared_value=${declaredValue}`;
  const res = await apiCall(url, 'GET');

  const rawList = res?.data?.available_courier_companies || [];
  // Calculate total charge including coverage and add-on charges (matching Shiprocket dashboard exactly)
  const sorted = rawList.map(c => {
    const baseRate = Number(c.rate) || 0;
    const coverage = Number(c.coverage_charges) || 0;
    const whatsapp = Number(c.whatsapp_charges) || 0;
    const other = Number(c.other_charges) || 0;
    const totalRate = Math.round((baseRate + coverage + whatsapp + other) * 100) / 100;

    return {
      courierCompanyId: c.courier_company_id,
      courierName: c.courier_name,
      baseRate,
      rate: totalRate, // Exact price matching Shiprocket dashboard Charges (i)
      coverageCharges: coverage,
      etd: c.etd || `${c.estimated_delivery_days || 3} Days`,
      rating: c.rating ? Number(c.rating).toFixed(1) : '4.5',
      callBeforeDelivery: c.call_before_delivery || 'Available',
      cod: c.cod === 1,
      minWeight: c.min_weight,
      isLowestPrice: false
    };
  }).sort((a, b) => a.rate - b.rate);

  if (sorted.length > 0) {
    sorted[0].isLowestPrice = true;
  }

  return {
    success: true,
    pickupPincode: pickup,
    deliveryPincode: delivery,
    weight,
    recommendedCourier: sorted[0] || null,
    couriers: sorted
  };
};

const createShiprocketOrder = async (order) => {
  const pickupLocation = process.env.SHIPROCKET_PICKUP_LOCATION || 'warehouse-1';

  let addr = order.shippingAddress;
  if (typeof addr === 'string') {
    try { addr = JSON.parse(addr); } catch (e) { addr = {}; }
  }
  let billAddr = order.billingAddress || addr;
  if (typeof billAddr === 'string') {
    try { billAddr = JSON.parse(billAddr); } catch (e) { billAddr = {}; }
  }

  const customerName = addr.fullName || addr.name || `${addr.firstName || ''} ${addr.lastName || ''}`.trim() || 'Customer';
  const nameParts = customerName.split(' ');
  const firstName = nameParts[0] || 'Customer';
  const lastName = nameParts.slice(1).join(' ') || 'User';

  const orderDate = new Date(order.createdAt || Date.now());
  const formattedDate = `${orderDate.getFullYear()}-${String(orderDate.getMonth() + 1).padStart(2, '0')}-${String(orderDate.getDate()).padStart(2, '0')} ${String(orderDate.getHours()).padStart(2, '0')}:${String(orderDate.getMinutes()).padStart(2, '0')}`;

  const items = Array.isArray(order.items) ? order.items : [];
  const orderItems = items.map((it, idx) => {
    return {
      name: (it.productName || it.name || `Item ${idx + 1}`).substring(0, 50),
      sku: it.sku || `SKU-${it.id || idx + 1}`,
      units: Number(it.quantity) || 1,
      selling_price: Number(it.unitPrice || it.price) || 0,
      discount: 0,
      tax: 0
    };
  });

  if (orderItems.length === 0) {
    orderItems.push({
      name: `Order ${order.orderNumber || order.id}`,
      sku: `SKU-${order.id}`,
      units: 1,
      selling_price: Number(order.totalAmount) || 100,
      discount: 0,
      tax: 0
    });
  }

  const isCod = String(order.paymentMethod || '').toUpperCase().includes('COD');

  let totalWeight = 0;
  let maxLength = 0;
  let maxBreadth = 0;
  let totalHeight = 0;

  items.forEach((it) => {
    const qty = Number(it.quantity) || 1;
    const p = it.product || {};
    const w = Number(it.weight || p.shippingWeight || p.weight || 0.5);
    const l = Number(it.length || p.shippingLength || p.length || 10);
    const b = Number(it.width || it.breadth || p.shippingWidth || p.width || p.shippingBreadth || p.breadth || 10);
    const h = Number(it.height || p.height || p.shippingBreadth || p.breadth || 5);

    totalWeight += w * qty;
    if (l > maxLength) maxLength = l;
    if (b > maxBreadth) maxBreadth = b;
    totalHeight += h * qty;
  });

  // If COD order already had shipping paid online (PARTIAL / razorpay_payment_id),
  // send shipping_charges: 0 to Shiprocket so only the product amount is collected on delivery.
  const isShippingPrepaidForCod = isCod && (order.paymentStatus === 'PARTIAL' || order.paymentStatus === 'PAID' || Boolean(order.razorpay_payment_id));

  const payload = {
    order_id: String(order.orderNumber || order.id),
    order_date: formattedDate,
    pickup_location: pickupLocation,
    billing_customer_name: firstName,
    billing_last_name: lastName,
    billing_address: addr.flatHouse || addr.addressLine1 || addr.line1 || 'Address Line 1',
    billing_address_2: addr.areaStreet || addr.addressLine2 || addr.line2 || '',
    billing_city: addr.city || 'Coimbatore',
    billing_pincode: String(addr.pincode || addr.postalCode || '641104'),
    billing_state: addr.state || 'Tamil Nadu',
    billing_country: addr.country || 'India',
    billing_email: addr.email || order.customer?.email || 'customer@aadhaya.com',
    billing_phone: String(addr.phone || addr.mobile || order.customer?.phone || '9999999999').replace(/[^0-9]/g, '').slice(-10),
    shipping_is_billing: true,
    order_items: orderItems,
    payment_method: isCod ? 'COD' : 'Prepaid',
    shipping_charges: isShippingPrepaidForCod ? 0 : (Number(order.shippingAmount) || 0),
    giftwrap_charges: 0,
    transaction_charges: 0,
    total_discount: Number(order.discountAmount || order.couponDiscount) || 0,
    sub_total: Number(order.subtotal ?? (Number(order.totalAmount || 0) - Number(order.shippingAmount || 0))) || 100,
    length: maxLength > 0 ? maxLength : 10,
    breadth: maxBreadth > 0 ? maxBreadth : 10,
    height: totalHeight > 0 ? totalHeight : 5,
    weight: totalWeight > 0 ? Number(totalWeight.toFixed(2)) : 0.5
  };

  const res = await apiCall('https://apiv2.shiprocket.in/v1/external/orders/create/adhoc', 'POST', payload);
  return {
    success: true,
    orderId: res.order_id,
    shipmentId: res.shipment_id,
    raw: res
  };
};

const assignAwbAndCourier = async ({ shipmentId, courierId }) => {
  if (!shipmentId) throw new Error('Shipment ID is required to assign AWB');

  const payload = {
    shipment_id: shipmentId,
    ...(courierId ? { courier_id: courierId } : {})
  };

  const res = await apiCall('https://apiv2.shiprocket.in/v1/external/courier/assign/awb', 'POST', payload);
  const data = res?.response?.data;
  const awbCode = data?.awb_code || res?.awb_code;
  if (!awbCode) {
    const srMsg =
      data?.awb_assign_error ||
      res?.message ||
      res?.response?.message ||
      'Failed to assign AWB from Shiprocket (check wallet balance or courier availability)';
    throw new Error(srMsg);
  }
  return {
    success: true,
    awbCode,
    courierCompanyId: data?.courier_company_id || courierId,
    courierName: data?.courier_name,
    shipmentId: data?.shipment_id || shipmentId,
    raw: res
  };
};

const requestPickup = async ({ shipmentId }) => {
  if (!shipmentId) throw new Error('Shipment ID is required to request pickup');
  const res = await apiCall('https://apiv2.shiprocket.in/v1/external/courier/generate/pickup', 'POST', {
    shipment_id: [shipmentId]
  });
  return {
    success: true,
    pickupScheduled: true,
    raw: res
  };
};

const generateLabel = async ({ shipmentId }) => {
  if (!shipmentId) throw new Error('Shipment ID is required to generate label');
  const res = await apiCall('https://apiv2.shiprocket.in/v1/external/courier/generate/label', 'POST', {
    shipment_id: [shipmentId]
  });
  return {
    success: true,
    labelUrl: res?.label_url || res?.label_created || null,
    raw: res
  };
};

const trackByAwb = async (awbCode) => {
  if (!awbCode) throw new Error('AWB code is required to track shipment');
  const res = await apiCall(`https://apiv2.shiprocket.in/v1/external/courier/track/awb/${awbCode}`, 'GET');
  const trackingData = res?.tracking_data || {};
  return {
    success: true,
    awbCode,
    currentStatus: trackingData.track_status === 1 ? trackingData.shipment_status : 'Status Unavailable',
    courierName: trackingData.courier_name,
    activities: trackingData.shipment_track_activities || [],
    expectedDelivery: trackingData.etd || null,
    raw: res
  };
};

const cancelShipmentByAwb = async (awbCode) => {
  if (!awbCode) throw new Error('AWB code is required to cancel shipment');
  const res = await apiCall('https://apiv2.shiprocket.in/v1/external/orders/cancel/shipment/awbs', 'POST', {
    awbs: [awbCode]
  });
  return {
    success: true,
    raw: res
  };
};

const pushOrder = async (orderId) => {
  const { Order, OrderItem, Customer, Product } = require('../models');
  const order = await Order.findByPk(orderId, {
    include: [
      {
        model: OrderItem,
        as: 'items',
        include: [{ model: Product, as: 'product' }]
      },
      { model: Customer, as: 'customer', attributes: ['id', 'name', 'email', 'phone'] }
    ]
  });
  if (!order) throw new Error(`Order #${orderId} not found`);
  if (order.shiprocketOrderId) {
    return {
      success: true,
      message: 'Order already pushed to Shiprocket',
      orderId: order.shiprocketOrderId,
      shipmentId: order.shiprocketShipmentId
    };
  }

  const result = await createShiprocketOrder(order);
  await order.update({
    shiprocketOrderId: String(result.orderId),
    shiprocketShipmentId: String(result.shipmentId)
  });
  return result;
};

const cancelShiprocketOrder = async ({ orderId, awbCode }) => {
  const results = {};
  if (awbCode) {
    try {
      const res = await apiCall('https://apiv2.shiprocket.in/v1/external/orders/cancel/shipment/awbs', 'POST', {
        awbs: [String(awbCode)]
      });
      results.awbCancel = res;
    } catch (e) {
      console.warn('[Shiprocket] AWB cancel note:', e.message);
    }
  }
  if (orderId) {
    try {
      const res = await apiCall('https://apiv2.shiprocket.in/v1/external/orders/cancel', 'POST', {
        ids: [orderId]
      });
      results.orderCancel = res;
    } catch (e) {
      console.warn('[Shiprocket] Order cancel note:', e.message);
    }
  }
  return { success: true, results };
};

/**
 * Fetches official list of Indian states from Shiprocket Countries & Locality API (India country_id = 99).
 */
const getIndianStates = async () => {
  const res = await apiCall('https://apiv2.shiprocket.in/v1/external/countries/show/99', 'GET');
  const rows = Array.isArray(res?.data) ? res.data : [];
  return rows
    .filter((s) => s && s.name && (s.status === undefined || Number(s.status) === 1))
    .map((s) => String(s.name).trim())
    .sort((a, b) => a.localeCompare(b));
};

/**
 * Fetches postcode/pincode details (state, city/district, locality) from Shiprocket API.
 */
const getPostcodeDetails = async (postcode) => {
  const clean = String(postcode || '').replace(/\D/g, '').slice(0, 6);
  if (!/^\d{6}$/.test(clean)) return null;
  const res = await apiCall(
    `https://apiv2.shiprocket.in/v1/external/open/postcode/details?postcode=${encodeURIComponent(clean)}`,
    'GET'
  );
  if (res?.success && res?.postcode_details) {
    return res.postcode_details;
  }
  return null;
};

module.exports = {
  getToken,
  getPickupLocations,
  checkCourierServiceability,
  createShiprocketOrder,
  pushOrder,
  assignAwbAndCourier,
  requestPickup,
  generateLabel,
  trackByAwb,
  cancelShipmentByAwb,
  cancelShiprocketOrder,
  getIndianStates,
  getPostcodeDetails
};
