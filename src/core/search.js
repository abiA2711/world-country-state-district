'use strict';

const { getCountries } = require('./country');
const { getSubdivisions } = require('./subdivision');

/**
 * Search for countries matching a query string.
 * Matches against name, isoCode, iso3Code, and phoneCode.
 * @param {string} query - Search term (case-insensitive).
 * @returns {Array<Object>} Matching country objects.
 */
function searchCountries(query) {
  if (!query || typeof query !== 'string') return [];
  const q = query.toLowerCase().trim();
  if (q.length === 0) return [];

  const countries = getCountries();

  return countries.filter((c) => {
    return (
      c.name.toLowerCase().includes(q) ||
      c.isoCode.toLowerCase() === q ||
      c.iso3Code.toLowerCase() === q ||
      (c.officialName && c.officialName.toLowerCase().includes(q)) ||
      (c.phoneCode && c.phoneCode.includes(q))
    );
  });
}

/**
 * Search for subdivisions within a country.
 * Searches all levels of the hierarchy (provinces, districts, etc.).
 * @param {string} countryCode - ISO 3166-1 alpha-2 code.
 * @param {string} query - Search term (case-insensitive).
 * @returns {Array<Object>} Array of matching subdivision objects with their path.
 * @example
 * searchSubdivisions('LK', 'col')
 * // Returns: [{ name: "Colombo", type: "district", path: ["Western Province", "Colombo"] }]
 */
function searchSubdivisions(countryCode, query) {
  if (!countryCode || !query || typeof query !== 'string') return [];
  const q = query.toLowerCase().trim();
  if (q.length === 0) return [];

  const subdivisions = getSubdivisions(countryCode);
  const results = [];

  function searchTree(nodes, parentPath) {
    for (const node of nodes) {
      const currentPath = [...parentPath, node.name];

      if (node.name.toLowerCase().includes(q)) {
        results.push({
          ...node,
          path: currentPath
        });
      }

      if (node.children && node.children.length > 0) {
        searchTree(node.children, currentPath);
      }
    }
  }

  searchTree(subdivisions, []);
  return results;
}

/**
 * Global search across countries and their subdivisions.
 * @param {string} query - Search term (case-insensitive).
 * @param {Object} [options] - Search options.
 * @param {boolean} [options.includeCountries=true] - Include country results.
 * @param {boolean} [options.includeSubdivisions=false] - Include subdivision results (slower, searches all country files).
 * @param {string} [options.countryCode] - Limit subdivision search to a specific country.
 * @returns {Object} Search results with `countries` and `subdivisions` arrays.
 */
function search(query, options = {}) {
  const {
    includeCountries = true,
    includeSubdivisions = false,
    countryCode = null
  } = options;

  const result = {
    countries: [],
    subdivisions: []
  };

  if (includeCountries) {
    result.countries = searchCountries(query);
  }

  if (includeSubdivisions) {
    if (countryCode) {
      result.subdivisions = searchSubdivisions(countryCode, query);
    } else {
      // Search across all available country data
      const { getAvailableCountries } = require('./subdivision');
      const availableCodes = getAvailableCountries();

      for (const code of availableCodes) {
        const matches = searchSubdivisions(code, query);
        if (matches.length > 0) {
          result.subdivisions.push(
            ...matches.map((m) => ({ ...m, countryCode: code }))
          );
        }
      }
    }
  }

  return result;
}

module.exports = {
  search,
  searchCountries,
  searchSubdivisions
};
