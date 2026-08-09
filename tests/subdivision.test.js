'use strict';

const {
  getSubdivisions,
  getSubdivisionChildren,
  getSubdivisionByName,
  getAdminLevels,
  getAvailableCountries
} = require('../src/index');

describe('Subdivision Functions', () => {
  describe('getAvailableCountries()', () => {
    test('should return array of country codes with data', () => {
      const available = getAvailableCountries();
      expect(Array.isArray(available)).toBe(true);
      expect(available.length).toBeGreaterThanOrEqual(7);
      expect(available).toContain('LK');
      expect(available).toContain('IN');
      expect(available).toContain('US');
      expect(available).toContain('GB');
      expect(available).toContain('AU');
      expect(available).toContain('CA');
      expect(available).toContain('PK');
    });
  });

  describe('getSubdivisions()', () => {
    test('should return subdivisions for a valid country', () => {
      const subdivisions = getSubdivisions('LK');
      expect(Array.isArray(subdivisions)).toBe(true);
      expect(subdivisions.length).toBeGreaterThan(0);
    });

    test('should return empty array for country without data', () => {
      const subdivisions = getSubdivisions('XX');
      expect(subdivisions).toEqual([]);
    });

    test('should return empty array for invalid input', () => {
      expect(getSubdivisions(null)).toEqual([]);
      expect(getSubdivisions('')).toEqual([]);
    });
  });

  describe('getSubdivisionChildren()', () => {
    test('should return children of a subdivision', () => {
      const children = getSubdivisionChildren('LK', 'Western Province');
      expect(children.length).toBe(3);
      const names = children.map((c) => c.name);
      expect(names).toContain('Colombo');
      expect(names).toContain('Gampaha');
      expect(names).toContain('Kalutara');
    });

    test('should be case-insensitive', () => {
      const children = getSubdivisionChildren('LK', 'western province');
      expect(children.length).toBe(3);
    });

    test('should return empty array for non-existent subdivision', () => {
      expect(getSubdivisionChildren('LK', 'Fake Province')).toEqual([]);
    });
  });

  describe('getSubdivisionByName()', () => {
    test('should find subdivision at any depth', () => {
      // Find a district (2nd level)
      const colombo = getSubdivisionByName('LK', 'Colombo');
      expect(colombo).not.toBeNull();
      expect(colombo.type).toBe('district');
    });

    test('should find top-level subdivision', () => {
      const western = getSubdivisionByName('LK', 'Western Province');
      expect(western).not.toBeNull();
      expect(western.type).toBe('province');
    });
  });

  describe('getAdminLevels()', () => {
    test('should return admin levels for Sri Lanka', () => {
      const levels = getAdminLevels('LK');
      expect(levels).toEqual(['province', 'district']);
    });

    test('should return admin levels for India', () => {
      const levels = getAdminLevels('IN');
      expect(levels).toEqual(['state', 'district']);
    });

    test('should return empty array for unknown country', () => {
      expect(getAdminLevels('XX')).toEqual([]);
    });
  });
});
