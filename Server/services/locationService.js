'use strict';

const fs = require('fs');
const path = require('path');
const indiaPincode = require('@twin.techies/india-pincode');
const shiprocketService = require('./shiprocketService');

const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

// In-memory caches
let indexCache = null;
let statesApiCache = null; // { expiresAt, value }
const pincodeApiCache = new Map(); // pincode -> { expiresAt, value }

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
 * Normalizes minor state name variations between Shiprocket and local dataset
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
  const pincodeMap = new Map();
  const allPincodes = [];

  for (const s of states) {
    stateMap.set(normalizeStateForCompare(s), {
      name: s,
      districtsMap: new Map(),
      citiesMap: new Map(),
    });
  }

  const dataPath = path.join(path.dirname(require.resolve('@twin.techies/india-pincode')), '../data/pincodes.json');
  const raw = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  const rawStates = raw.states || [];
  const rawPincodes = raw.pincodes || {};

  for (const [pin, entry] of Object.entries(rawPincodes)) {
    const [stateIdx, rawDistrict, offices] = entry;
    const stateName = rawStates[stateIdx];
    if (!stateName) continue;

    const stateBucket = stateMap.get(normalizeStateForCompare(stateName));
    if (!stateBucket) continue;

    const districtName = normalizeText(rawDistrict);
    const officeList = Array.isArray(offices) ? offices : [];
    const primaryCity = normalizeText((officeList[0] && officeList[0][1]) || districtName || '');
    const officeNames = officeList.map((o) => normalizeText(o[0])).filter(Boolean);
    const areaSummary =
      officeNames.slice(0, 3).join(', ') + (officeNames.length > 3 ? ` (+${officeNames.length - 3})` : '');

    const pinRecord = {
      pincode: pin,
      state: stateName,
      district: districtName,
      city: primaryCity,
      area: areaSummary || districtName,
    };
    allPincodes.push(pinRecord);
    pincodeMap.set(pin, pinRecord);

    // Build district bucket -> cities & pincodes
    if (districtName) {
      const distKey = lowerText(districtName);
      if (!stateBucket.districtsMap.has(distKey)) {
        stateBucket.districtsMap.set(distKey, {
          name: districtName,
          citiesMap: new Map(),
          pincodes: new Map(),
        });
      }
      const distBucket = stateBucket.districtsMap.get(distKey);
      distBucket.pincodes.set(pin, pinRecord);

      const citySetForDist = new Set();
      for (const o of officeList) {
        const c = normalizeText(o[1]);
        if (c) citySetForDist.add(c);
        const officeName = normalizeText(o[0]);
        if (officeName) citySetForDist.add(officeName);
      }
      if (citySetForDist.size === 0) {
        citySetForDist.add(districtName);
      }

      for (const cityName of citySetForDist) {
        const cityKey = lowerText(cityName);
        if (!distBucket.citiesMap.has(cityKey)) {
          distBucket.citiesMap.set(cityKey, { name: cityName, pincodes: new Map() });
        }
        distBucket.citiesMap.get(cityKey).pincodes.set(pin, {
          ...pinRecord,
          city: cityName,
        });
      }
    }

    // Build state-level citiesMap as well
    const citySet = new Set();
    for (const o of officeList) {
      const c = normalizeText(o[1]);
      if (c) citySet.add(c);
    }
    if (citySet.size === 0 && districtName) {
      citySet.add(districtName);
    }

    for (const cityName of citySet) {
      const cityKey = lowerText(cityName);
      if (!stateBucket.citiesMap.has(cityKey)) {
        stateBucket.citiesMap.set(cityKey, { name: cityName, pincodes: new Map() });
      }
      stateBucket.citiesMap.get(cityKey).pincodes.set(pin, {
        ...pinRecord,
        city: cityName,
      });
    }
  }

  allPincodes.sort((a, b) => a.pincode.localeCompare(b.pincode));

  indexCache = { states, stateMap, pincodeMap, allPincodes };
  return indexCache;
}

/**
 * Returns all official Indian states & Union Territories from Shiprocket API (24h cached).
 * Falls back to local static dataset only if Shiprocket API is unreachable.
 */
async function listStates() {
  if (statesApiCache && Date.now() < statesApiCache.expiresAt) {
    return statesApiCache.value;
  }

  try {
    const srStates = await shiprocketService.getIndianStates();
    if (Array.isArray(srStates) && srStates.length > 0) {
      statesApiCache = { expiresAt: Date.now() + CACHE_TTL_MS, value: srStates };
      return srStates;
    }
  } catch (err) {
    console.warn('[locationService] Shiprocket states API unavailable, using local fallback:', err.message);
  }

  return buildIndex().states;
}

/**
 * Returns sorted list of districts for a given Indian state.
 */
function listDistrictsByState(state) {
  const { stateMap } = buildIndex();
  const bucket = stateMap.get(normalizeStateForCompare(state));
  if (!bucket) return [];
  return Array.from(bucket.districtsMap.values())
    .map((d) => d.name)
    .sort((a, b) => a.localeCompare(b));
}

const normalizeDistrictForCompare = (d) =>
  lowerText(d)
    .replace(/^the\s+/i, '')
    .replace(/\bdistrict\b/gi, '')
    .replace(/s$/i, '')
    .trim();

const findDistrictBucket = (stateBucket, district) => {
  if (!stateBucket || !district) return null;
  const exact = stateBucket.districtsMap.get(lowerText(district));
  if (exact) return exact;
  const target = normalizeDistrictForCompare(district);
  if (!target) return null;
  for (const distBucket of stateBucket.districtsMap.values()) {
    if (normalizeDistrictForCompare(distBucket.name) === target) {
      return distBucket;
    }
  }
  return null;
};

/**
 * Returns sorted list of cities/localities for a given Indian state (and optional district).
 */
function listCitiesByState(state, district = '') {
  const { stateMap } = buildIndex();
  const bucket = stateMap.get(normalizeStateForCompare(state));
  if (!bucket) return [];

  if (district) {
    const distBucket = findDistrictBucket(bucket, district);
    if (distBucket) {
      return Array.from(distBucket.citiesMap.values())
        .map((c) => c.name)
        .sort((a, b) => a.localeCompare(b));
    }
  }

  return Array.from(bucket.citiesMap.values())
    .map((c) => c.name)
    .sort((a, b) => a.localeCompare(b));
}

/**
 * Returns pincodes filtered by state, district, city, and/or pincode prefix query.
 */
async function listPincodes({ state = '', district = '', city = '', q = '', limit = 100 } = {}) {
  const { stateMap, allPincodes } = buildIndex();
  const cleanQ = String(q || '').replace(/\D/g, '').slice(0, 6);
  const maxLimit = Math.min(Math.max(Number(limit) || 100, 1), 500);

  const stateBucket = state ? stateMap.get(normalizeStateForCompare(state)) : null;

  if (stateBucket && district && city) {
    const distBucket = findDistrictBucket(stateBucket, district);
    const cityBucket = distBucket?.citiesMap.get(lowerText(city));
    if (cityBucket) {
      let results = Array.from(cityBucket.pincodes.values()).sort((a, b) => a.pincode.localeCompare(b.pincode));
      if (cleanQ) results = results.filter((r) => r.pincode.startsWith(cleanQ));
      return results.slice(0, maxLimit);
    }
  }

  if (stateBucket && city) {
    const cityBucket = stateBucket.citiesMap.get(lowerText(city));
    if (cityBucket) {
      let results = Array.from(cityBucket.pincodes.values()).sort((a, b) => a.pincode.localeCompare(b.pincode));
      if (cleanQ) results = results.filter((r) => r.pincode.startsWith(cleanQ));
      return results.slice(0, maxLimit);
    }
  }

  if (stateBucket && district) {
    const distBucket = findDistrictBucket(stateBucket, district);
    if (distBucket) {
      let results = Array.from(distBucket.pincodes.values()).sort((a, b) => a.pincode.localeCompare(b.pincode));
      if (cleanQ) results = results.filter((r) => r.pincode.startsWith(cleanQ));
      return results.slice(0, maxLimit);
    }
  }

  if (stateBucket) {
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
 * (used only if Shiprocket API is unreachable).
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
  const cities = Array.from(new Set(offices.map((o) => normalizeText(o.city || o.name)).filter(Boolean)));
  const district = normalizeText(record.district);
  const primaryCity = cities[0] || district;

  return {
    valid: true,
    source: 'offline-fallback',
    pincode: record.pincode,
    state: normalizeText(record.state),
    district,
    city: primaryCity,
    cities: cities.length > 0 ? cities : [primaryCity],
    localities: offices.map((o) => normalizeText(o.name)).filter(Boolean),
    offices: offices.map((o) => ({
      name: normalizeText(o.name),
      city: normalizeText(o.city),
    })),
  };
}

/**
 * Looks up a 6-digit Indian pincode using the Shiprocket Postcode Details API
 * (https://apiv2.shiprocket.in/v1/external/open/postcode/details) with 24h cache.
 */
async function lookupPincode(rawPincode) {
  const clean = String(rawPincode || '').replace(/\D/g, '').slice(0, 6);
  if (!/^\d{6}$/.test(clean)) {
    return { valid: false, pincode: clean };
  }

  const cached = getCached(pincodeApiCache, clean);
  if (cached) return cached;

  try {
    const details = await shiprocketService.getPostcodeDetails(clean);
    if (details && details.state) {
      const state = normalizeText(details.state);
      const srCity = normalizeText(details.city);
      const localities = Array.isArray(details.locality)
        ? details.locality.map(normalizeText).filter(Boolean)
        : [];

      // In Shiprocket, details.city is typically the district (e.g. "Nilgiris" for 643218, "Coimbatore" for 641104),
      // while details.locality is an unordered list of sub-post offices/villages (e.g. ["Marudur", "Karamadai", ...] for 641104).
      // Cross-check with local static index to get the exact district and primary city/head office name.
      const localRecord = buildIndex().pincodeMap.get(clean);
      const district = localRecord?.district || srCity;
      const localCity = localRecord?.city;
      const matchedLocality = localCity
        ? localities.find((loc) => lowerText(loc) === lowerText(localCity))
        : null;
      const primaryCity =
        matchedLocality ||
        (localCity && lowerText(localCity) === lowerText(srCity) ? srCity : null) ||
        localities[0] ||
        localCity ||
        srCity ||
        district;

      const orderedLocalities = matchedLocality
        ? [matchedLocality, ...localities.filter((loc) => lowerText(loc) !== lowerText(matchedLocality))]
        : localities;

      const citySet = new Set();
      if (primaryCity) citySet.add(primaryCity);
      for (const loc of orderedLocalities) citySet.add(loc);
      if (srCity) citySet.add(srCity);
      if (district) citySet.add(district);

      const result = {
        valid: true,
        source: 'shiprocket',
        pincode: clean,
        state,
        stateCode: normalizeText(details.state_code),
        district,
        city: primaryCity,
        cities: Array.from(citySet),
        localities: orderedLocalities,
        offices: orderedLocalities.map((loc) => ({
          name: loc,
          district,
          city: loc,
        })),
      };
      setCached(pincodeApiCache, clean, result);
      return result;
    }

    const invalid = { valid: false, source: 'shiprocket', pincode: clean };
    setCached(pincodeApiCache, clean, invalid);
    return invalid;
  } catch (err) {
    console.warn(`[locationService] Shiprocket postcode API unavailable for ${clean}, using offline fallback:`, err.message);
  }

  const fallback = lookupPincodeOffline(clean);
  if (fallback.valid) {
    setCached(pincodeApiCache, clean, fallback);
  }
  return fallback;
}

/**
 * Validates that pincode is a real Indian pincode (via Shiprocket API) and matches state, district & city.
 * Returns { valid, message, resolved }
 */
async function validateAddressLocation({ pincode, district, city, state, strictCity = true } = {}) {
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

  if (district) {
    const targetDist = normalizeDistrictForCompare(district);
    const allowedDists = new Set([
      normalizeDistrictForCompare(lookup.district),
      normalizeDistrictForCompare(lookup.city),
    ]);
    if (!allowedDists.has(targetDist)) {
      return {
        valid: false,
        message: `District "${normalizeText(district)}" does not match pincode ${lookup.pincode} (${lookup.district}, ${lookup.state}).`,
      };
    }
  }

  if (city && strictCity) {
    const targetCity = lowerText(city);
    const allowedCities = new Set([
      lowerText(lookup.district),
      lowerText(lookup.city),
      ...(lookup.cities || []).map(lowerText),
      ...(lookup.localities || []).map(lowerText),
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
  listDistrictsByState,
  listCitiesByState,
  listPincodes,
  lookupPincode,
  validateAddressLocation,
};
