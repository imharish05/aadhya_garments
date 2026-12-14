'use strict';

const locationService = require('../services/locationService');

const getStates = (req, res) => {
  try {
    const states = locationService.listStates();
    res.json({ success: true, states });
  } catch (err) {
    console.error('[locationController.getStates]', err);
    res.status(500).json({ success: false, message: 'Failed to load states' });
  }
};

const getCities = (req, res) => {
  try {
    const state = String(req.query.state || '').trim();
    if (!state) {
      return res.json({ success: true, cities: [] });
    }
    const cities = locationService.listCitiesByState(state);
    res.json({ success: true, state, cities });
  } catch (err) {
    console.error('[locationController.getCities]', err);
    res.status(500).json({ success: false, message: 'Failed to load cities' });
  }
};

const getPincodes = async (req, res) => {
  try {
    const state = String(req.query.state || '').trim();
    const city = String(req.query.city || '').trim();
    const q = String(req.query.q || '').trim();
    const limit = parseInt(req.query.limit, 10) || 100;

    const pincodes = await locationService.listPincodes({ state, city, q, limit });
    res.json({ success: true, pincodes });
  } catch (err) {
    console.error('[locationController.getPincodes]', err);
    res.status(500).json({ success: false, message: 'Failed to load pincodes' });
  }
};

const lookupPincode = async (req, res) => {
  try {
    const { pincode } = req.params;
    const result = await locationService.lookupPincode(pincode);
    if (!result.valid) {
      return res.status(404).json({
        success: false,
        valid: false,
        message: 'Invalid or unrecognized Indian pincode.',
      });
    }
    res.json({ success: true, ...result });
  } catch (err) {
    console.error('[locationController.lookupPincode]', err);
    res.status(500).json({ success: false, message: 'Failed to lookup pincode' });
  }
};

module.exports = {
  getStates,
  getCities,
  getPincodes,
  lookupPincode,
};
