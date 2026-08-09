'use strict';

const path = require('path');
const fs = require('fs');

const DATA_DIR = path.join(__dirname, '..', 'data');

/** @type {Map<string, Object>} Cache for loaded country data */
const cache = new Map();

/**
 * Load country subdivision data from its JSON file.
 * Uses in-memory caching so each file is read only once.
 * @param {string} countryCode - ISO 3166-1 alpha-2 code.
 * @returns {Object|null} Country data object or null if unavailable.
 */
function loadCountryData(countryCode) {
  const code = countryCode.toUpperCase().trim();

  if (cache.has(code)) {
    return cache.get(code);
  }

  const filePath = path.join(DATA_DIR, `${code}.json`);

  if (!fs.existsSync(filePath)) {
    return null;
  }

  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const data = JSON.parse(raw);
    cache.set(code, data);
    return data;
  } catch (err) {
    return null;
  }
}

/**
 * Get all top-level subdivisions for a country.
 * @param {string} countryCode - ISO 3166-1 alpha-2 code (e.g., "LK", "IN").
 * @returns {Array<Object>} Array of subdivision objects. Empty array if no data.
 * @example
 * getSubdivisions('LK')
 * // Returns: [{ isoCode: "LK-1", name: "Western Province", type: "province", children: [...] }, ...]
 */
function getSubdivisions(countryCode) {
  if (!countryCode || typeof countryCode !== 'string') return [];
  const data = loadCountryData(countryCode);
  if (!data || !data.subdivisions) return [];
  return data.subdivisions;
}

/**
 * Get children of a specific subdivision.
 * @param {string} countryCode - ISO 3166-1 alpha-2 code.
 * @param {string} subdivisionName - Name of the parent subdivision (case-insensitive).
 * @returns {Array<Object>} Array of child subdivision objects. Empty array if not found.
 * @example
 * getSubdivisionChildren('LK', 'Western Province')
 * // Returns: [{ name: "Colombo", type: "district" }, { name: "Gampaha", type: "district" }, ...]
 */
function getSubdivisionChildren(countryCode, subdivisionName) {
  if (!countryCode || !subdivisionName) return [];

  const subdivisions = getSubdivisions(countryCode);
  const query = subdivisionName.toLowerCase().trim();

  const found = subdivisions.find(
    (s) => s.name.toLowerCase() === query
  );

  if (!found) return [];
  return found.children || [];
}

/**
 * Find a subdivision by name within a country's hierarchy.
 * Searches all levels of the hierarchy.
 * @param {string} countryCode - ISO 3166-1 alpha-2 code.
 * @param {string} name - Name to search for (case-insensitive).
 * @returns {Object|null} Subdivision object or null if not found.
 */
function getSubdivisionByName(countryCode, name) {
  if (!countryCode || !name) return null;

  const subdivisions = getSubdivisions(countryCode);
  const query = name.toLowerCase().trim();

  // Search recursively through the hierarchy
  function searchTree(nodes) {
    for (const node of nodes) {
      if (node.name.toLowerCase() === query) {
        return node;
      }
      if (node.children && node.children.length > 0) {
        const found = searchTree(node.children);
        if (found) return found;
      }
    }
    return null;
  }

  return searchTree(subdivisions);
}

/**
 * Get the administrative level names for a country.
 * @param {string} countryCode - ISO 3166-1 alpha-2 code.
 * @returns {Array<string>} Array of admin level names (e.g., ["province", "district"]).
 */
function getAdminLevels(countryCode) {
  if (!countryCode || typeof countryCode !== 'string') return [];
  const data = loadCountryData(countryCode);
  if (!data || !data.adminLevels) return [];
  return data.adminLevels;
}

/**
 * Get list of country codes that have detailed subdivision data available.
 * @returns {Array<string>} Array of ISO 3166-1 alpha-2 codes.
 */
function getAvailableCountries() {
  const files = fs.readdirSync(DATA_DIR);
  return files
    .filter((f) => {
      // Match 2-letter country code JSON files (e.g., LK.json, IN.json)
      return /^[A-Z]{2}\.json$/.test(f);
    })
    .map((f) => f.replace('.json', ''));
}

module.exports = {
  getSubdivisions,
  getSubdivisionChildren,
  getSubdivisionByName,
  getAdminLevels,
  getAvailableCountries
};
