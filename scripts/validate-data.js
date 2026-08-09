'use strict';

/**
 * Data Validation Script
 * Run: node scripts/validate-data.js
 *
 * Validates all country data files for:
 * - Required fields
 * - Valid ISO codes
 * - No duplicate entries
 * - Consistent types
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'src', 'data');
const countries = require(path.join(DATA_DIR, 'countries.json'));

let errors = 0;
let warnings = 0;

function error(msg) {
  console.error(`  ❌ ERROR: ${msg}`);
  errors++;
}

function warn(msg) {
  console.warn(`  ⚠️  WARN: ${msg}`);
  warnings++;
}

function success(msg) {
  console.log(`  ✅ ${msg}`);
}

// 1. Validate countries.json
console.log('\n📋 Validating countries.json...');
console.log(`   Found ${countries.length} countries\n`);

const requiredCountryFields = ['name', 'isoCode', 'iso3Code', 'phoneCode', 'currency', 'flag', 'continent'];
const isoCodeSet = new Set();
const iso3CodeSet = new Set();

countries.forEach((country) => {
  requiredCountryFields.forEach((field) => {
    if (!country[field]) {
      error(`${country.name || 'UNKNOWN'}: missing field "${field}"`);
    }
  });

  if (country.isoCode) {
    if (isoCodeSet.has(country.isoCode)) {
      error(`Duplicate ISO code: ${country.isoCode}`);
    }
    isoCodeSet.add(country.isoCode);

    if (!/^[A-Z]{2}$/.test(country.isoCode)) {
      error(`Invalid ISO code format: ${country.isoCode}`);
    }
  }

  if (country.iso3Code) {
    if (iso3CodeSet.has(country.iso3Code)) {
      error(`Duplicate ISO3 code: ${country.iso3Code}`);
    }
    iso3CodeSet.add(country.iso3Code);
  }
});

if (countries.length >= 190) {
  success(`Country count: ${countries.length} (comprehensive)`);
} else {
  warn(`Country count: ${countries.length} (expected 190+)`);
}

// 2. Validate individual country data files
console.log('\n📂 Validating country data files...\n');

const dataFiles = fs.readdirSync(DATA_DIR).filter((f) => /^[A-Z]{2}\.json$/.test(f));

console.log(`   Found ${dataFiles.length} country data files\n`);

dataFiles.forEach((file) => {
  const code = file.replace('.json', '');
  console.log(`\n🌍 ${code}:`);

  try {
    const data = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));

    // Check required fields
    if (!data.isoCode) error('Missing isoCode');
    if (!data.name) error('Missing name');
    if (!data.adminLevels) error('Missing adminLevels');
    if (!data.subdivisions) error('Missing subdivisions');

    if (data.isoCode !== code) {
      error(`ISO code mismatch: file is ${code}.json but isoCode is ${data.isoCode}`);
    }

    // Check subdivisions
    if (data.subdivisions) {
      const names = new Set();
      let totalChildren = 0;

      data.subdivisions.forEach((sub) => {
        if (!sub.name) error('Subdivision missing name');
        if (!sub.type) error(`Subdivision "${sub.name}" missing type`);

        if (names.has(sub.name)) {
          error(`Duplicate subdivision name: "${sub.name}"`);
        }
        names.add(sub.name);

        if (sub.children) {
          totalChildren += sub.children.length;
          const childNames = new Set();

          sub.children.forEach((child) => {
            if (!child.name) error(`Child in "${sub.name}" missing name`);
            if (!child.type) error(`Child "${child.name}" in "${sub.name}" missing type`);

            if (childNames.has(child.name)) {
              error(`Duplicate child name "${child.name}" in "${sub.name}"`);
            }
            childNames.add(child.name);
          });
        }
      });

      success(`${data.subdivisions.length} top-level subdivisions`);
      if (totalChildren > 0) {
        success(`${totalChildren} total child entries`);
      }
    }

    // Check hasSubdivisionData flag in countries.json
    const countryEntry = countries.find((c) => c.isoCode === code);
    if (countryEntry && !countryEntry.hasSubdivisionData) {
      warn(`${code} has data file but hasSubdivisionData is false in countries.json`);
    }
  } catch (err) {
    error(`Failed to parse ${file}: ${err.message}`);
  }
});

// Summary
console.log('\n' + '='.repeat(50));
console.log('📊 Validation Summary');
console.log('='.repeat(50));
console.log(`   Countries: ${countries.length}`);
console.log(`   Data files: ${dataFiles.length}`);
console.log(`   Errors: ${errors}`);
console.log(`   Warnings: ${warnings}`);

if (errors > 0) {
  console.log('\n❌ Validation FAILED\n');
  process.exit(1);
} else {
  console.log('\n✅ Validation PASSED\n');
}
