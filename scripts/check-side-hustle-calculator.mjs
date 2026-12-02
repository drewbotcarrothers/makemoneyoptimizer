/**
 * Hand-checked cases for the 2026 side hustle income calculator.
 * Run: node scripts/check-side-hustle-calculator.mjs
 *
 * Rates are the ones in src/lib/side-hustle-tax-2026.mjs (CRA / Revenu Québec / Finance NL, read December 2, 2026).
 * Each expected dollar amount below is arithmetic from those rates, not a copy of the function's own output.
 */
import assert from 'node:assert/strict';
import {
  calculate,
  mileageCost,
  money,
  pensionOnSide,
  CPP_2026,
  QPP_2026,
  federalTaxBeforeAbatement,
  ontarioTax,
  basicProvincialTax,
  provinceById,
} from '../src/lib/side-hustle-tax-2026.mjs';

function eq(actual, expected, label) {
  assert.equal(actual, expected, `${label}: got ${actual}, expected ${expected}`);
}

// --- Case 1. Ontario day job under the CPP ceiling (site sketch C shape) ---
// Gross = $25/hour × 8 hours × 50 weeks = $10,000. No expenses. Other employment $50,000.
// Federal tax on the $10,000 slice (BPA already used by the job):
//   $8,523 × 14% = $1,193.22 from $50,000 to $58,523
//   $1,477 × 20.5% = $302.785 from $58,523 to $60,000
//   Federal = $1,496.005 → $1,496.01
// Ontario basic tax on the slice (BPA credit does not change once income is above $12,989):
//   $3,891 × 5.05% = $196.4955 up to $53,891
//   $6,109 × 9.15% = $558.9735 above it
//   Ontario basic = $755.469 → $755.47
//   Surtax is $0 (basic Ontario tax at $60,000 is about $2,625, under the $5,818 surtax threshold).
//   Health premium is $600 at both $50,000 and $60,000, so $0 on the slice.
// CPP: the $3,500 exemption is already used and $60,000 is under the $74,600 YMPE,
//   so both shares are 11.9% × $10,000 = $1,190.00.
const ontarioJob = calculate({
  mode: 'hourly',
  rate: 25,
  unitsPerWeek: 8,
  weeksPerYear: 50,
  monthlyCosts: 0,
  platformFeePercent: 0,
  businessKm: 0,
  provinceId: 'ON',
  otherEmployment: 50_000,
});
eq(ontarioJob.gross, 10_000, 'ON job gross');
eq(ontarioJob.net, 10_000, 'ON job net');
eq(ontarioJob.federalTax, 1496.01, 'ON job federal tax');
eq(ontarioJob.provincialTax, 755.47, 'ON job Ontario tax');
eq(ontarioJob.incomeTax, 2251.48, 'ON job income tax');
eq(ontarioJob.pensionTotal, 1190, 'ON job CPP');
eq(ontarioJob.pensionEmployee, 595, 'ON job CPP employee share');
eq(ontarioJob.pensionEmployer, 595, 'ON job CPP employer share');
eq(ontarioJob.pensionSecond, 0, 'ON job CPP2');
eq(ontarioJob.setAside, 3441.48, 'ON job set-aside');
eq(ontarioJob.hours, 400, 'ON job hours');
eq(ontarioJob.takeHome, 6558.52, 'ON job take-home');
eq(ontarioJob.takeHomePerHour, 16.4, 'ON job hourly take-home');
eq(ontarioJob.gstThresholdExceeded, false, 'ON job under GST threshold');

// --- Case 2. Side hustle only, under both basic personal amounts ---
// Net $12,500. CPP = 11.9% × ($12,500 − $3,500) = 11.9% × $9,000 = $1,071.00.
// Federal tax is $0 because $12,500 is under the $16,452 basic personal amount.
// Ontario tax is $0 because $12,500 is under the $12,989 basic personal amount.
const onlyHustle = calculate({
  mode: 'hourly',
  rate: 25,
  unitsPerWeek: 10,
  weeksPerYear: 50,
  provinceId: 'ON',
  otherEmployment: 0,
});
eq(onlyHustle.gross, 12_500, 'hustle-only gross');
eq(onlyHustle.incomeTax, 0, 'hustle-only tax');
eq(onlyHustle.pensionTotal, 1071, 'hustle-only CPP');
eq(onlyHustle.setAside, 1071, 'hustle-only set-aside');
eq(onlyHustle.hours, 500, 'hustle-only hours');
eq(onlyHustle.takeHomePerHour, 22.86, 'hustle-only hourly');

// --- Case 3. CPP stacking from the CPP guide's 2026 examples ---
// No job, $10,000: 11.9% × $6,500 = $773.50.
eq(money(pensionOnSide(0, 10_000, CPP_2026).total), 773.5, 'CPP no job $10,000');
// $40,000 salary: exemption already used, all $10,000 at 11.9% = $1,190.00.
eq(money(pensionOnSide(40_000, 10_000, CPP_2026).total), 1190, 'CPP $40,000 salary');
// $70,000 salary: $4,600 at 11.9% to the $74,600 YMPE = $547.40, plus $5,400 at 8% = $432.00. Total $979.40.
eq(money(pensionOnSide(70_000, 10_000, CPP_2026).total), 979.4, 'CPP $70,000 salary');
eq(money(pensionOnSide(70_000, 10_000, CPP_2026).second), 432, 'CPP2 slice');
// $90,000 salary is already over the $85,000 YAMPE.
eq(money(pensionOnSide(90_000, 10_000, CPP_2026).total), 0, 'CPP over both ceilings');
// At the ceiling: 11.9% × ($74,600 − $3,500) = $8,460.90, then 8% × $10,400 = $832.
eq(money(pensionOnSide(0, 85_000, CPP_2026).baseAndFirst), 8460.9, 'CPP maximum base');
eq(money(pensionOnSide(0, 85_000, CPP_2026).second), 832, 'CPP2 maximum');

// --- Case 4. Quebec: abatement, Quebec tax, and QPP ---
// $20,000 net, no job.
// Federal before abatement: ($20,000 − $16,452) × 14% = $496.72.
// After the 16.5% abatement: $496.72 × 0.835 = $414.7612 → $414.76.
// Quebec tax: ($20,000 − $18,952) × 14% = $146.72.
// QPP: 12.6% × ($20,000 − $3,500) = $2,079.00. Retraite Québec's 2026 table shows $2,079 at $20,000.
const quebec = calculate({
  mode: 'job',
  rate: 20_000,
  unitsPerWeek: 1,
  weeksPerYear: 1,
  provinceId: 'QC',
  otherEmployment: 0,
});
eq(quebec.gross, 20_000, 'QC gross');
eq(quebec.federalTax, 414.76, 'QC federal after abatement');
eq(quebec.provincialTax, 146.72, 'QC provincial');
eq(quebec.pensionPlan, 'QPP', 'QC pension name');
eq(quebec.pensionTotal, 2079, 'QC QPP');
eq(money(pensionOnSide(0, 10_000, QPP_2026).total), 819, 'QPP $10,000 matches Retraite Québec');

// Federal BPA wipes tax at $16,452 and starts it on the next dollar.
eq(money(federalTaxBeforeAbatement(16_452)), 0, 'federal tax at the BPA');
eq(money(federalTaxBeforeAbatement(16_453)), 0.14, 'federal tax one dollar above the BPA');

// --- Case 5. Mileage allowance and the GST/HST flag ---
// 6,000 km in a province: 5,000 × $0.73 + 1,000 × $0.67 = $3,650 + $670 = $4,320.
eq(mileageCost(6_000, false), 4320, 'provincial mileage');
// Territories: 5,000 × $0.77 + 1,000 × $0.71 = $3,850 + $710 = $4,560.
eq(mileageCost(6_000, true), 4560, 'territorial mileage');

const withMileage = calculate({
  mode: 'hourly',
  rate: 100,
  unitsPerWeek: 1,
  weeksPerYear: 100, // capped at 52 → $5,200 gross, still enough to show the mileage subtraction
  businessKm: 6_000,
  provinceId: 'AB',
  otherEmployment: 0,
});
eq(withMileage.weeks === undefined ? withMileage.gross : withMileage.gross, 5200, 'weeks cap gross');
eq(withMileage.mileage, 4320, 'mileage subtracted');
eq(withMileage.net, 880, 'net after mileage');

const underGst = calculate({
  mode: 'job',
  rate: 30_000,
  unitsPerWeek: 1,
  weeksPerYear: 1,
  provinceId: 'BC',
});
const overGst = calculate({
  mode: 'job',
  rate: 30_000.01,
  unitsPerWeek: 1,
  weeksPerYear: 1,
  provinceId: 'BC',
});
eq(underGst.gstThresholdExceeded, false, 'exactly $30,000 does not exceed the threshold');
eq(overGst.gstThresholdExceeded, true, '$30,000.01 exceeds the threshold');

// Platform fee and monthly supplies.
// Gross $10,000. Fee 10% = $1,000. Supplies $100 × 12 = $1,200. Net $7,800.
const costs = calculate({
  mode: 'hourly',
  rate: 50,
  unitsPerWeek: 4,
  weeksPerYear: 50,
  platformFeePercent: 10,
  monthlyCosts: 100,
  provinceId: 'SK',
  otherEmployment: 0,
});
eq(costs.gross, 10_000, 'costs gross');
eq(costs.platformFees, 1000, 'platform fee');
eq(costs.supplies, 1200, 'supplies');
eq(costs.net, 7800, 'net after costs');

// Ontario surtax bites once basic provincial tax passes $5,818.
// At $100,000 of taxable income, basic Ontario tax is about $6,284.52 and surtax is about $93.30.
// At $90,000, basic tax is about $5,369.52 and surtax is $0.
// The $10,000 slice therefore includes about $915 of bracket tax plus about $93.30 of surtax.
const surtaxSlice = money(ontarioTax(100_000) - ontarioTax(90_000));
eq(surtaxSlice, 1008.3, 'Ontario surtax included on a $90,000 to $100,000 slice');
const withoutSurtax = money(
  basicProvincialTax(100_000, provinceById('ON')) - basicProvincialTax(90_000, provinceById('ON')),
);
eq(withoutSurtax, 915, 'Ontario bracket tax alone on that slice');

// Ontario tax reduction wipes provincial tax at $15,000 (above the $12,989 BPA, under the reduction).
eq(money(ontarioTax(15_000)), 0, 'Ontario tax reduction at $15,000');

// A loss does not create a refund in this estimate, and it does not create CPP.
const loss = calculate({
  mode: 'hourly',
  rate: 20,
  unitsPerWeek: 2,
  weeksPerYear: 10,
  monthlyCosts: 200,
  provinceId: 'NS',
});
eq(loss.gross, 400, 'loss gross');
eq(loss.net, -2000, 'loss net');
eq(loss.incomeTax, 0, 'loss tax');
eq(loss.pensionTotal, 0, 'loss CPP');
eq(loss.setAside, 0, 'loss set-aside');

console.log(`Side hustle calculator checks passed (${AS_OF_LABEL()}).`);

function AS_OF_LABEL() {
  return '2026 rates, hand-checked cases';
}
