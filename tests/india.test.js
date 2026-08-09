'use strict';

const { getSubdivisions } = require('../src/index');

describe('India Data Accuracy', () => {
  let subdivisions;

  beforeAll(() => {
    subdivisions = getSubdivisions('IN');
  });

  test('must have exactly 36 states/UTs (28 states + 8 union territories)', () => {
    expect(subdivisions.length).toBe(36);
  });

  test('must have exactly 28 states', () => {
    const states = subdivisions.filter((s) => s.type === 'state');
    expect(states.length).toBe(28);
  });

  test('must have exactly 8 union territories', () => {
    const uts = subdivisions.filter((s) => s.type === 'union territory');
    expect(uts.length).toBe(8);
  });

  test('all states/UTs must have ISO 3166-2 codes', () => {
    subdivisions.forEach((sub) => {
      expect(sub.isoCode).toBeTruthy();
      expect(sub.isoCode).toMatch(/^IN-[A-Z]{2}$/);
    });
  });

  test('all states/UTs must have children (districts)', () => {
    subdivisions.forEach((sub) => {
      expect(sub.children).toBeDefined();
      expect(sub.children.length).toBeGreaterThan(0);
    });
  });

  test('no duplicate state/UT names', () => {
    const names = subdivisions.map((s) => s.name);
    const uniqueNames = new Set(names);
    expect(uniqueNames.size).toBe(names.length);
  });

  test('no duplicate ISO codes', () => {
    const codes = subdivisions.map((s) => s.isoCode);
    const uniqueCodes = new Set(codes);
    expect(uniqueCodes.size).toBe(codes.length);
  });

  // Verify specific known counts
  test('Uttar Pradesh must have 75 districts', () => {
    const up = subdivisions.find((s) => s.name === 'Uttar Pradesh');
    expect(up).toBeDefined();
    expect(up.children.length).toBe(75);
  });

  test('Goa must have 2 districts', () => {
    const goa = subdivisions.find((s) => s.name === 'Goa');
    expect(goa).toBeDefined();
    expect(goa.children.length).toBe(2);
  });

  test('Kerala must have 14 districts', () => {
    const kerala = subdivisions.find((s) => s.name === 'Kerala');
    expect(kerala).toBeDefined();
    expect(kerala.children.length).toBe(14);
  });

  test('Tamil Nadu must have 38 districts', () => {
    const tn = subdivisions.find((s) => s.name === 'Tamil Nadu');
    expect(tn).toBeDefined();
    expect(tn.children.length).toBe(38);
  });

  test('Sikkim must have 6 districts', () => {
    const sikkim = subdivisions.find((s) => s.name === 'Sikkim');
    expect(sikkim).toBeDefined();
    expect(sikkim.children.length).toBe(6);
  });
});
