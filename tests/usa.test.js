'use strict';

const { getSubdivisions } = require('../src/index');

describe('USA Data Accuracy', () => {
  let subdivisions;

  beforeAll(() => {
    subdivisions = getSubdivisions('US');
  });

  test('must have exactly 56 entries (50 states + DC + 5 territories)', () => {
    expect(subdivisions.length).toBe(56);
  });

  test('must have exactly 50 states', () => {
    const states = subdivisions.filter((s) => s.type === 'state');
    expect(states.length).toBe(50);
  });

  test('must have DC as federal district', () => {
    const dc = subdivisions.find((s) => s.name === 'District of Columbia');
    expect(dc).toBeDefined();
    expect(dc.type).toBe('federal district');
  });

  test('must have 5 territories', () => {
    const territories = subdivisions.filter((s) => s.type === 'territory');
    expect(territories.length).toBe(5);
  });

  test('all entries must have ISO 3166-2 codes', () => {
    subdivisions.forEach((sub) => {
      expect(sub.isoCode).toBeTruthy();
      expect(sub.isoCode).toMatch(/^US-[A-Z]{2}$/);
    });
  });

  test('no duplicate names', () => {
    const names = subdivisions.map((s) => s.name);
    const uniqueNames = new Set(names);
    expect(uniqueNames.size).toBe(names.length);
  });
});
