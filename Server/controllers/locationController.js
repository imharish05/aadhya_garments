'use strict';

const locationService = require('../services/locationService');

const getStates = async (req, res) => {
  try {
    const states = await locationService.listStates();
    res.json({ success: true, states });
  } catch (err) {
    console.error('[locationController.getStates]', err);
    res.status(500).json({ success: false, message: 'Failed to load states' });
  }
};

const getDistricts = (req, res) => {
  try {
    const state = String(req.query.state || '').trim();
    if (!state) {
      return res.json({ success: true, districts: [] });
    }
    const districts = locationService.listDistrictsByState(state);
    res.json({ success: true, state, districts });
  } catch (err) {
    console.error('[locationController.getDistricts]', err);
    res.status(500).json({ success: false, message: 'Failed to load districts' });
  }
};

const getCities = (req, res) => {
  try {
    const state = String(req.query.state || '').trim();
    const district = String(req.query.district || '').trim();
    if (!state) {
      return res.json({ success: true, cities: [] });
    }
    const cities = locationService.listCitiesByState(state, district);
    res.json({ success: true, state, district, cities });
  } catch (err) {
    console.error('[locationController.getCities]', err);
    res.status(500).json({ success: false, message: 'Failed to load cities' });
  }
};

const getPincodes = async (req, res) => {
  try {
    const state = String(req.query.state || '').trim();
    const district = String(req.query.district || '').trim();
    const city = String(req.query.city || '').trim();
    const q = String(req.query.q || '').trim();
    const limit = parseInt(req.query.limit, 10) || 100;

    const pincodes = await locationService.listPincodes({ state, district, city, q, limit });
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
  getDistricts,
  getCities,
  getPincodes,
  lookupPincode,
};
