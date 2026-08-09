'use strict';

const countries = require('../data/countries.json');

/**
 * Get all countries.
 * @returns {Array<Object>} Array of country objects with metadata.
 */
function getCountries() {
  return countries;
}

/**
 * Get a country by its ISO 3166-1 alpha-2 code.
 * @param {string} isoCode - Two-letter country code (e.g., "LK", "IN", "US").
 * @returns {Object|null} Country object or null if not found.
 */
function getCountryByCode(isoCode) {
  if (!isoCode || typeof isoCode !== 'string') return null;
  const code = isoCode.toUpperCase().trim();
  return countries.find((c) => c.isoCode === code) || null;
}

/**
 * Get a country by its ISO 3166-1 alpha-3 code.
 * @param {string} iso3Code - Three-letter country code (e.g., "LKA", "IND", "USA").
 * @returns {Object|null} Country object or null if not found.
 */
function getCountryByIso3(iso3Code) {
  if (!iso3Code || typeof iso3Code !== 'string') return null;
  const code = iso3Code.toUpperCase().trim();
  return countries.find((c) => c.iso3Code === code) || null;
}

/**
 * Get a country by its name (case-insensitive partial match).
 * @param {string} name - Country name or partial name (e.g., "sri lanka", "india").
 * @returns {Object|null} Country object or null if not found.
 */
function getCountryByName(name) {
  if (!name || typeof name !== 'string') return null;
  const query = name.toLowerCase().trim();

  // Try exact match first
  const exact = countries.find((c) => c.name.toLowerCase() === query);
  if (exact) return exact;

  // Try partial match
  return countries.find((c) => c.name.toLowerCase().includes(query)) || null;
}

module.exports = {
  getCountries,
  getCountryByCode,
  getCountryByIso3,
  getCountryByName
};
