'use strict';

const fs = require('fs');
const path = require('path');
const axios = require('axios');
const indiaPincode = require('@twin.techies/india-pincode');

const POSTAL_API_BASE = 'https://api.postalpincode.in';
const POSTAL_TIMEOUT_MS = 4500;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// In-memory caches
let indexCache = null;
const pincodeApiCache = new Map(); // pincode -> { expiresAt, value }
const postOfficeApiCache = new Map(); // lowerCity -> { expiresAt, value }

const normalizeText = (val) => String(val || '').trim().replace(/\s+/g, ' ');
const lowerText = (val) => normalizeText(val).toLowerCase();

const getCached = (map, key) => {
  const hit = map.get(key);
  if (!hit) return null;
  if (Date.now() > hit.expiresAt) {
    map.delete(key);
    return null;
  }
  return hit.value;
};

const setCached = (map, key, value) => {
  map.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, value });
};

/**
 * Normalizes minor state name variations between India Post API and local dataset
 * (e.g. "Andaman Nicobar" vs "Andaman and Nicobar Islands").
 */
const normalizeStateForCompare = (s) =>
  lowerText(s)
    .replace(/&/g, 'and')
    .replace(/\bislands?\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();

function buildIndex() {
  if (indexCache) return indexCache;

  const states = [...indiaPincode.listStates()].sort((a, b) => a.localeCompare(b));
  const stateMap = new Map();
  const allPincodes = [];

  for (const s of states) {
    stateMap.set(lowerText(s), { name: s, citiesMap: new Map() });
  }

  const dataPath = path.join(path.dirname(require.resolve('@twin.techies/india-pincode')), '../data/pincodes.json');
  const raw = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const rawStates = raw.states || [];
  const rawPincodes = raw.pincodes || {};

  for (const [pin, entry] of Object.entries(rawPincodes)) {
    const [stateIdx, district, offices] = entry;
    const stateName = rawStates[stateIdx];
    if (!stateName) continue;

    const stateBucket = stateMap.get(lowerText(stateName));
    if (!stateBucket) continue;

    const officeList = Array.isArray(offices) ? offices : [];
    const primaryCity = normalizeText((officeList[0] && officeList[0][1]) || district || '');
    const officeNames = officeList.map((o) => normalizeText(o[0])).filter(Boolean);
    const areaSummary = officeNames.slice(0, 3).join(', ') + (officeNames.length > 3 ? ` (+${officeNames.length - 3})` : '');

    allPincodes.push({
      pincode: pin,
      state: stateName,
      district: normalizeText(district),
      city: primaryCity,
      area: areaSummary || normalizeText(district),
    });

    const citySet = new Set();
    for (const o of officeList) {
      const c = normalizeText(o[1]);
      if (c) citySet.add(c);
    }
    if (citySet.size === 0 && district) {
      citySet.add(normalizeText(district));
    }

    for (const cityName of citySet) {
      const cityKey = lowerText(cityName);
      if (!stateBucket.citiesMap.has(cityKey)) {
        stateBucket.citiesMap.set(cityKey, { name: cityName, pincodes: new Map() });
      }
      stateBucket.citiesMap.get(cityKey).pincodes.set(pin, {
        pincode: pin,
        city: cityName,
        district: normalizeText(district),
        state: stateName,
        area: areaSummary || cityName,
      });
    }
  }

  allPincodes.sort((a, b) => a.pincode.localeCompare(b.pincode));

  indexCache = { states, stateMap, allPincodes };
  return indexCache;
}

/**
 * Returns all official Indian states & Union Territories.
 */
function listStates() {
  return buildIndex().states;
}

/**
 * Returns sorted list of cities for a given Indian state.
 */
function listCitiesByState(state) {
  const { stateMap } = buildIndex();
  const bucket = stateMap.get(lowerText(state));
  if (!bucket) return [];
  return Array.from(bucket.citiesMap.values())
    .map((c) => c.name)
    .sort((a, b) => a.localeCompare(b));
}

/**
 * Fetches post offices for a city from official India Post API (cached).
 */
async function fetchPostOfficesByCity(city) {
  const cleanCity = normalizeText(city);
  if (!cleanCity || cleanCity.length < 2) return [];

  const cacheKey = lowerText(cleanCity);
  const cached = getCached(postOfficeApiCache, cacheKey);
  if (cached) return cached;

  try {
    const { data } = await axios.get(
      `${POSTAL_API_BASE}/postoffice/${encodeURIComponent(cleanCity)}`,
      { timeout: POSTAL_TIMEOUT_MS }
    );
    const first = Array.isArray(data) ? data[0] : null;
    if (first && first.Status === 'Success' && Array.isArray(first.PostOffice)) {
      setCached(postOfficeApiCache, cacheKey, first.PostOffice);
      return first.PostOffice;
    }
    return [];
  } catch (err) {
    return [];
  }
}

/**
 * Returns pincodes filtered by state + city, and/or pincode prefix query.
 * Combines live India Post API post office data with the local index.
 */
async function listPincodes({ state = '', city = '', q = '', limit = 100 } = {}) {
  const { stateMap, allPincodes } = buildIndex();
  const cleanQ = String(q || '').replace(/\D/g, '').slice(0, 6);
  const maxLimit = Math.min(Math.max(Number(limit) || 100, 1), 500);

  if (state && city) {
    const merged = new Map();

    // 1. Local index for instant coverage
    const stateBucket = stateMap.get(lowerText(state));
    const cityBucket = stateBucket?.citiesMap.get(lowerText(city));
    if (cityBucket) {
      for (const [pin, info] of cityBucket.pincodes.entries()) {
        merged.set(pin, info);
      }
    }

    // 2. Live Postal Pincode API enrichment for the selected city
    const postOffices = await fetchPostOfficesByCity(city);
    const normTargetState = normalizeStateForCompare(state);
    for (const po of postOffices) {
      const poPin = String(po.Pincode || '').trim();
      const poState = normalizeText(po.State);
      if (!/^\d{6}$/.test(poPin)) continue;
      if (normTargetState && normalizeStateForCompare(poState) !== normTargetState) continue;

      const poName = normalizeText(po.Name);
      const poDistrict = normalizeText(po.District);
      const existing = merged.get(poPin);
      if (existing) {
        if (poName && !existing.area.toLowerCase().includes(poName.toLowerCase())) {
          existing.area = `${poName}, ${existing.area}`;
        }
      } else {
        merged.set(poPin, {
          pincode: poPin,
          city: normalizeText(po.Block && po.Block !== 'NA' ? po.Block : poDistrict || city),
          district: poDistrict,
          state: poState,
          area: poName || poDistrict || city,
        });
      }
    }

    let results = Array.from(merged.values()).sort((a, b) => a.pincode.localeCompare(b.pincode));
    if (cleanQ) {
      results = results.filter((r) => r.pincode.startsWith(cleanQ));
    }
    return results.slice(0, maxLimit);
  }

  if (state) {
    const stateBucket = stateMap.get(lowerText(state));
    if (!stateBucket) return [];
    const seen = new Map();
    for (const cityBucket of stateBucket.citiesMap.values()) {
      for (const [pin, info] of cityBucket.pincodes.entries()) {
        if (!cleanQ || pin.startsWith(cleanQ)) {
          if (!seen.has(pin)) seen.set(pin, info);
        }
      }
    }
    return Array.from(seen.values())
      .sort((a, b) => a.pincode.localeCompare(b.pincode))
      .slice(0, maxLimit);
  }

  if (cleanQ.length >= 2) {
    return allPincodes
      .filter((r) => r.pincode.startsWith(cleanQ))
      .slice(0, maxLimit);
  }

  return [];
}

/**
 * Offline fallback lookup using @twin.techies/india-pincode
 * (used only if api.postalpincode.in is unreachable).
 */
function lookupPincodeOffline(clean) {
  if (!/^\d{6}$/.test(clean) || !indiaPincode.isValidPincode(clean)) {
    return { valid: false, pincode: clean };
  }
  const record = indiaPincode.getByPincode(clean);
  if (!record) {
    return { valid: false, pincode: clean };
  }
  const offices = Array.isArray(record.offices) ? record.offices : [];
  const cities = Array.from(new Set(offices.map((o) => normalizeText(o.city)).filter(Boolean)));
  const primaryCity = cities[0] || normalizeText(record.district);

  return {
    valid: true,
    source: 'offline-fallback',
    pincode: record.pincode,
    state: normalizeText(record.state),
    district: normalizeText(record.district),
    city: primaryCity,
    cities: cities.length > 0 ? cities : [primaryCity],
    offices: offices.map((o) => ({
      name: normalizeText(o.name),
      city: normalizeText(o.city),
    })),
  };
}

/**
 * Looks up a 6-digit Indian pincode using the official India Post Postal Pincode API
 * (https://api.postalpincode.in/pincode/:pincode) with 24h cache & offline fallback.
 */
async function lookupPincode(rawPincode) {
  const clean = String(rawPincode || '').replace(/\D/g, '').slice(0, 6);
  if (!/^\d{6}$/.test(clean)) {
    return { valid: false, pincode: clean };
  }

  const cached = getCached(pincodeApiCache, clean);
  if (cached) return cached;

  try {
    const { data } = await axios.get(`${POSTAL_API_BASE}/pincode/${clean}`, {
      timeout: POSTAL_TIMEOUT_MS,
    });
    const first = Array.isArray(data) ? data[0] : null;

    if (first && first.Status === 'Success' && Array.isArray(first.PostOffice) && first.PostOffice.length > 0) {
      const offices = first.PostOffice;
      const primary = offices[0];
      const state = normalizeText(primary.State);
      const district = normalizeText(primary.District);

      const cityCandidates = new Set();
      if (district) cityCandidates.add(district);
      for (const po of offices) {
        if (po.Block && po.Block !== 'NA') cityCandidates.add(normalizeText(po.Block));
        if (po.Division && po.Division !== 'NA') cityCandidates.add(normalizeText(po.Division));
        if (po.Name) cityCandidates.add(normalizeText(po.Name));
      }

      const result = {
        valid: true,
        source: 'india-post',
        pincode: clean,
        state,
        district,
        city: district || normalizeText(primary.Block) || normalizeText(primary.Name),
        cities: Array.from(cityCandidates),
        offices: offices.map((po) => ({
          name: normalizeText(po.Name),
          branchType: normalizeText(po.BranchType),
          deliveryStatus: normalizeText(po.DeliveryStatus),
          block: normalizeText(po.Block),
          district: normalizeText(po.District),
          city: normalizeText(po.District),
        })),
      };
      setCached(pincodeApiCache, clean, result);
      return result;
    }

    if (first && first.Status === 'Error') {
      const invalid = { valid: false, source: 'india-post', pincode: clean };
      setCached(pincodeApiCache, clean, invalid);
      return invalid;
    }
  } catch (err) {
    console.warn(`[locationService] Postal Pincode API unavailable for ${clean}, using offline fallback:`, err.message);
  }

  const fallback = lookupPincodeOffline(clean);
  if (fallback.valid) {
    setCached(pincodeApiCache, clean, fallback);
  }
  return fallback;
}

/**
 * Validates that pincode is a real Indian pincode and matches state & city.
 * Returns { valid, message, resolved }
 */
async function validateAddressLocation({ pincode, city, state, strictCity = true } = {}) {
  const lookup = await lookupPincode(pincode);
  if (!lookup.valid) {
    return {
      valid: false,
      message: 'Please enter or select a valid 6-digit Indian pincode.',
    };
  }

  if (state) {
    if (normalizeStateForCompare(state) !== normalizeStateForCompare(lookup.state)) {
      return {
        valid: false,
        message: `Pincode ${lookup.pincode} belongs to ${lookup.state}, not "${normalizeText(state)}".`,
      };
    }
  }

  if (city && strictCity) {
    const targetCity = lowerText(city);
    const allowedCities = new Set([
      lowerText(lookup.district),
      lowerText(lookup.city),
      ...(lookup.cities || []).map(lowerText),
      ...(lookup.offices || []).map((o) => lowerText(o.name)),
    ]);

    if (!allowedCities.has(targetCity)) {
      return {
        valid: false,
        message: `City "${normalizeText(city)}" does not match pincode ${lookup.pincode} (${lookup.city}, ${lookup.state}).`,
      };
    }
  }

  return {
    valid: true,
    resolved: lookup,
  };
}

module.exports = {
  listStates,
  listCitiesByState,
  listPincodes,
  lookupPincode,
  validateAddressLocation,
};
