'use strict';

const { search, searchCountries, searchSubdivisions } = require('../src/index');

describe('Search Functions', () => {
  describe('searchCountries()', () => {
    test('should find countries by name', () => {
      const results = searchCountries('india');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].isoCode).toBe('IN');
    });

    test('should find by ISO code', () => {
      const results = searchCountries('LK');
      expect(results.length).toBe(1);
      expect(results[0].name).toBe('Sri Lanka');
    });

    test('should return empty for garbage input', () => {
      expect(searchCountries('xyzabc123')).toEqual([]);
      expect(searchCountries('')).toEqual([]);
      expect(searchCountries(null)).toEqual([]);
    });
  });

  describe('searchSubdivisions()', () => {
    test('should find subdivisions by name', () => {
      const results = searchSubdivisions('LK', 'Colombo');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].name).toBe('Colombo');
      expect(results[0].path).toBeDefined();
    });

    test('should include path information', () => {
      const results = searchSubdivisions('LK', 'Colombo');
      expect(results[0].path).toEqual(['Western Province', 'Colombo']);
    });

    test('should find partial matches', () => {
      const results = searchSubdivisions('IN', 'chennai');
      expect(results.length).toBeGreaterThan(0);
    });
  });

  describe('search() global', () => {
    test('should search countries by default', () => {
      const results = search('Sri Lanka');
      expect(results.countries.length).toBeGreaterThan(0);
      expect(results.subdivisions).toEqual([]);
    });

    test('should search subdivisions when enabled', () => {
      const results = search('Colombo', {
        includeSubdivisions: true,
        countryCode: 'LK'
      });
      expect(results.subdivisions.length).toBeGreaterThan(0);
    });
  });
});
