'use strict';

const { getSubdivisions, getSubdivisionChildren } = require('../src/index');

describe('Sri Lanka Data Accuracy', () => {
  let provinces;

  beforeAll(() => {
    provinces = getSubdivisions('LK');
  });

  test('must have exactly 9 provinces', () => {
    expect(provinces.length).toBe(9);
  });

  test('must have exactly 25 districts total', () => {
    let totalDistricts = 0;
    provinces.forEach((province) => {
      totalDistricts += province.children.length;
    });
    expect(totalDistricts).toBe(25);
  });

  test('all provinces must have ISO 3166-2 codes', () => {
    provinces.forEach((province) => {
      expect(province.isoCode).toBeTruthy();
      expect(province.isoCode).toMatch(/^LK-\d$/);
    });
  });

  test('all provinces must have type "province"', () => {
    provinces.forEach((province) => {
      expect(province.type).toBe('province');
    });
  });

  test('all districts must have type "district"', () => {
    provinces.forEach((province) => {
      province.children.forEach((district) => {
        expect(district.type).toBe('district');
      });
    });
  });

  test('Western Province must have 3 districts', () => {
    const western = getSubdivisionChildren('LK', 'Western Province');
    expect(western.length).toBe(3);
    const names = western.map((d) => d.name).sort();
    expect(names).toEqual(['Colombo', 'Gampaha', 'Kalutara']);
  });

  test('Northern Province must have 5 districts', () => {
    const northern = getSubdivisionChildren('LK', 'Northern Province');
    expect(northern.length).toBe(5);
    const names = northern.map((d) => d.name).sort();
    expect(names).toEqual(['Jaffna', 'Kilinochchi', 'Mannar', 'Mullaitivu', 'Vavuniya']);
  });

  test('each province must have correct district counts', () => {
    const expectedCounts = {
      'Western Province': 3,
      'Central Province': 3,
      'Southern Province': 3,
      'Northern Province': 5,
      'Eastern Province': 3,
      'North Western Province': 2,
      'North Central Province': 2,
      'Uva Province': 2,
      'Sabaragamuwa Province': 2
    };

    provinces.forEach((province) => {
      expect(province.children.length).toBe(expectedCounts[province.name]);
    });
  });

  test('no duplicate district names', () => {
    const allDistricts = [];
    provinces.forEach((province) => {
      province.children.forEach((district) => {
        allDistricts.push(district.name);
      });
    });
    const uniqueDistricts = new Set(allDistricts);
    expect(uniqueDistricts.size).toBe(allDistricts.length);
  });
});
