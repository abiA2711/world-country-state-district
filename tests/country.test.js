'use strict';

const {
  getCountries,
  getCountryByCode,
  getCountryByIso3,
  getCountryByName
} = require('../src/index');

describe('Country Functions', () => {
  describe('getCountries()', () => {
    test('should return an array of countries', () => {
      const countries = getCountries();
      expect(Array.isArray(countries)).toBe(true);
      expect(countries.length).toBeGreaterThan(190);
    });

    test('every country should have required fields', () => {
      const countries = getCountries();
      const requiredFields = ['name', 'isoCode', 'iso3Code', 'phoneCode', 'currency', 'flag', 'continent'];

      countries.forEach((country) => {
        requiredFields.forEach((field) => {
          expect(country).toHaveProperty(field);
          expect(country[field]).toBeTruthy();
        });
      });
    });

    test('all ISO codes should be unique', () => {
      const countries = getCountries();
      const isoCodes = countries.map((c) => c.isoCode);
      const uniqueCodes = new Set(isoCodes);
      expect(uniqueCodes.size).toBe(isoCodes.length);
    });

    test('all ISO3 codes should be unique', () => {
      const countries = getCountries();
      const iso3Codes = countries.map((c) => c.iso3Code);
      const uniqueCodes = new Set(iso3Codes);
      expect(uniqueCodes.size).toBe(iso3Codes.length);
    });
  });

  describe('getCountryByCode()', () => {
    test('should find India by code "IN"', () => {
      const india = getCountryByCode('IN');
      expect(india).not.toBeNull();
      expect(india.name).toBe('India');
      expect(india.iso3Code).toBe('IND');
    });

    test('should be case-insensitive', () => {
      const lk = getCountryByCode('lk');
      expect(lk).not.toBeNull();
      expect(lk.name).toBe('Sri Lanka');
    });

    test('should return null for invalid code', () => {
      expect(getCountryByCode('XX')).toBeNull();
      expect(getCountryByCode('')).toBeNull();
      expect(getCountryByCode(null)).toBeNull();
    });
  });

  describe('getCountryByIso3()', () => {
    test('should find USA by ISO3 code', () => {
      const usa = getCountryByIso3('USA');
      expect(usa).not.toBeNull();
      expect(usa.name).toBe('United States');
    });

    test('should be case-insensitive', () => {
      const gbr = getCountryByIso3('gbr');
      expect(gbr).not.toBeNull();
      expect(gbr.name).toBe('United Kingdom');
    });
  });

  describe('getCountryByName()', () => {
    test('should find by exact name', () => {
      const india = getCountryByName('India');
      expect(india).not.toBeNull();
      expect(india.isoCode).toBe('IN');
    });

    test('should find by partial name', () => {
      const sri = getCountryByName('sri');
      expect(sri).not.toBeNull();
      expect(sri.isoCode).toBe('LK');
    });

    test('should be case-insensitive', () => {
      const pak = getCountryByName('PAKISTAN');
      expect(pak).not.toBeNull();
      expect(pak.isoCode).toBe('PK');
    });
  });
});
