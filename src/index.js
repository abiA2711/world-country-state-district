'use strict';

const { getCountries, getCountryByCode, getCountryByIso3, getCountryByName } = require('./core/country');
const {
  getSubdivisions,
  getSubdivisionChildren,
  getSubdivisionByName,
  getAdminLevels,
  getAvailableCountries
} = require('./core/subdivision');
const { search, searchCountries, searchSubdivisions } = require('./core/search');

module.exports = {
  // Country functions
  getCountries,
  getCountryByCode,
  getCountryByIso3,
  getCountryByName,

  // Subdivision functions
  getSubdivisions,
  getSubdivisionChildren,
  getSubdivisionByName,
  getAdminLevels,
  getAvailableCountries,

  // Search functions
  search,
  searchCountries,
  searchSubdivisions
};
