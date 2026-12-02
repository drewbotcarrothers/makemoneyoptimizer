/**
 * 2026 Side Hustle Income Calculator — rates and pure math.
 *
 * Every figure below was read from the linked official page on December 2, 2026.
 * The calculator does not fetch rates at runtime. If a page later changes a number,
 * change it here and update the matching hand-checked case in
 * scripts/check-side-hustle-calculator.mjs.
 *
 * Hand-checked cases (arithmetic is in the test file):
 * 1. Ontario, $50,000 of employment + $10,000 net side profit → income tax $2,251.47, CPP $1,190.00, set-aside $3,441.47.
 * 2. Ontario, no job, $12,500 net → income tax $0, CPP $1,071.00.
 * 3. No job, $10,000 net → CPP $773.50. Employment $70,000 + $10,000 net → CPP $979.40.
 * 4. Quebec, no job, $20,000 net → federal tax after the 16.5% abatement $414.76, Quebec tax $146.72, QPP $2,079.00.
 * 5. 6,000 business km in a province → $4,320 at the 2026 allowance. Gross of $30,000.01 flags the GST/HST threshold; $30,000 does not.
 *
 * What this estimate leaves out (also stated on the page):
 * - Credits other than the basic personal amount (spouse, age, disability, tuition, Canada employment amount).
 * - Provincial low-income reductions other than Ontario's published tax reduction.
 * - Manitoba's basic-personal-amount phase-out above $200,000 of net income (TD1MB). The full $15,780 is used.
 * - The deduction (line 22200) and non-refundable credit (line 31000) for CPP/QPP, which would lower income tax.
 * - Quebec parental insurance (QPIP), EI special benefits, and age rules (under 18, or 65 to 70 with an election).
 * - A self-employment loss is not modelled as a refund.
 */

export const AS_OF = '2026-12-02';

/** CRA: exceed $30,000 of taxable supplies. Equal to $30,000 does not exceed it. */
export const GST_SMALL_SUPPLIER_THRESHOLD = 30_000;

/**
 * Reasonable per-kilometre automobile allowance, Income Tax Regulations s. 7306.
 * Provinces: $0.73 for the first 5,000 km, then $0.67.
 * Territories: $0.77 for the first 5,000 km, then $0.71.
 * https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/benefits-allowances/automobile/automobile-motor-vehicle-allowances.html
 */
export const MILEAGE_2026 = {
  tierKm: 5_000,
  province: { first: 0.73, additional: 0.67 },
  territory: { first: 0.77, additional: 0.71 },
};

/**
 * Federal brackets and the basic personal amount for 2026.
 * Brackets: https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html
 * BPA max $16,452 at or below the 29% bracket ($181,440); min $14,829 at or above the 33% bracket ($258,482):
 * https://www.canada.ca/en/revenue-agency/services/tax/individuals/frequently-asked-questions-individuals/adjustment-personal-income-tax-benefit-amounts.html
 * The non-refundable credit uses the lowest rate, 14% (T4032-QC, January 2026).
 * Quebec abatement is 16.5% of basic federal tax:
 * https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables/t4032qc-jan/t4032qc-january-general-information.html
 */
export const FEDERAL_2026 = {
  creditRate: 0.14,
  bpaMax: 16_452,
  bpaMin: 14_829,
  bpaPhaseOutStart: 181_440,
  bpaPhaseOutEnd: 258_482,
  quebecAbatement: 0.165,
  brackets: [
    { upTo: 58_523, rate: 0.14 },
    { upTo: 117_045, rate: 0.205 },
    { upTo: 181_440, rate: 0.26 },
    { upTo: 258_482, rate: 0.29 },
    { upTo: null, rate: 0.33 },
  ],
};

/**
 * CPP outside Quebec. Self-employed people pay both the employee and employer shares.
 * Base + first additional: 5.95% × 2 = 11.9% between the $3,500 exemption and the $74,600 YMPE.
 * Maximum self-employed contribution $8,460.90.
 * https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/canada-pension-plan-cpp/cpp-contribution-rates-maximums-exemptions.html
 * CPP2: 4% × 2 = 8% between $74,600 and the $85,000 YAMPE. Maximum self-employed $832.
 * https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/calculating-deductions/making-deductions/second-additional-cpp-contribution-rates-maximums.html
 */
export const CPP_2026 = {
  name: 'CPP',
  basicExemption: 3_500,
  ympe: 74_600,
  yampe: 85_000,
  employeeRate: 0.0595,
  secondEmployeeRate: 0.04,
};

/**
 * QPP for Quebec. Self-employed rate is 6.30% × 2 = 12.6% (base 10.6% + first additional 2%)
 * up to the $74,600 maximum pensionable earnings, then 8% to $85,000.
 * https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/employers-principal-changes-for-2026-1/
 * https://www.retraitequebec.gouv.qc.ca/en/programs/quebec-pension-plan/quebec-pension-plan-figures
 */
export const QPP_2026 = {
  name: 'QPP',
  basicExemption: 3_500,
  ympe: 74_600,
  yampe: 85_000,
  employeeRate: 0.063,
  secondEmployeeRate: 0.04,
};

/**
 * Provincial and territorial brackets are the CRA 2026 table, except Quebec, which is Revenu Québec.
 * https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html
 * https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/
 *
 * Basic personal amounts are the 2026 non-refundable credit bases. The credit is that amount
 * times the lowest bracket rate. `bpa: 'federal'` means use the federal amount, including its phase-out
 * (Yukon's maximum and minimum match the federal figures in T4032-YT).
 */
const CRA_BRACKETS = 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/tax-rates-brackets/current-year.html';

export const PROVINCES = [
  {
    id: 'AB',
    name: 'Alberta',
    territory: false,
    pension: CPP_2026,
    bpa: 22_769,
    bpaSource: 'https://www.canada.ca/content/dam/cra-arc/formspubs/pbg/td1ab/td1ab-26e.pdf',
    brackets: [
      { upTo: 61_200, rate: 0.08 },
      { upTo: 154_259, rate: 0.1 },
      { upTo: 185_111, rate: 0.12 },
      { upTo: 246_813, rate: 0.13 },
      { upTo: 370_220, rate: 0.14 },
      { upTo: null, rate: 0.15 },
    ],
    bracketSource: CRA_BRACKETS,
  },
  {
    id: 'BC',
    name: 'British Columbia',
    territory: false,
    pension: CPP_2026,
    bpa: 13_216,
    bpaSource: 'https://www.canada.ca/content/dam/cra-arc/migration/cra-arc/tx/bsnss/tpcs/pyrll/t4032/2026/t4032-bc-1-26e.pdf',
    brackets: [
      { upTo: 50_363, rate: 0.056 },
      { upTo: 100_728, rate: 0.077 },
      { upTo: 115_648, rate: 0.105 },
      { upTo: 140_430, rate: 0.1229 },
      { upTo: 190_405, rate: 0.147 },
      { upTo: 265_545, rate: 0.168 },
      { upTo: null, rate: 0.205 },
    ],
    bracketSource: CRA_BRACKETS,
  },
  {
    id: 'MB',
    name: 'Manitoba',
    territory: false,
    pension: CPP_2026,
    bpa: 15_780,
    bpaSource: 'https://www.canada.ca/content/dam/cra-arc/formspubs/pbg/td1mb/td1mb-26e.pdf',
    brackets: [
      { upTo: 47_564, rate: 0.108 },
      { upTo: 101_200, rate: 0.1275 },
      { upTo: null, rate: 0.174 },
    ],
    bracketSource: CRA_BRACKETS,
  },
  {
    id: 'NB',
    name: 'New Brunswick',
    territory: false,
    pension: CPP_2026,
    bpa: 13_664,
    bpaSource: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables/t4032nb-jan/t4032nb-january-general-information.html',
    brackets: [
      { upTo: 52_333, rate: 0.094 },
      { upTo: 104_666, rate: 0.14 },
      { upTo: 193_861, rate: 0.16 },
      { upTo: null, rate: 0.195 },
    ],
    bracketSource: CRA_BRACKETS,
  },
  {
    id: 'NL',
    name: 'Newfoundland and Labrador',
    territory: false,
    pension: CPP_2026,
    bpa: 13_094,
    bpaSource: 'https://www.gov.nl.ca/fin/tax-programs-incentives/personal/personalincometax/',
    brackets: [
      { upTo: 44_678, rate: 0.087 },
      { upTo: 89_354, rate: 0.145 },
      { upTo: 159_528, rate: 0.158 },
      { upTo: 223_340, rate: 0.178 },
      { upTo: 285_319, rate: 0.198 },
      { upTo: 570_638, rate: 0.208 },
      { upTo: 1_141_275, rate: 0.213 },
      { upTo: null, rate: 0.218 },
    ],
    bracketSource: CRA_BRACKETS,
  },
  {
    id: 'NT',
    name: 'Northwest Territories',
    territory: true,
    pension: CPP_2026,
    bpa: 18_198,
    bpaSource: 'https://www.canada.ca/content/dam/cra-arc/migration/cra-arc/tx/bsnss/tpcs/pyrll/t4032/2026/t4032-nt-1-26e.pdf',
    brackets: [
      { upTo: 53_003, rate: 0.059 },
      { upTo: 106_009, rate: 0.086 },
      { upTo: 172_346, rate: 0.122 },
      { upTo: null, rate: 0.1405 },
    ],
    bracketSource: CRA_BRACKETS,
  },
  {
    id: 'NS',
    name: 'Nova Scotia',
    territory: false,
    pension: CPP_2026,
    bpa: 11_932,
    bpaSource: 'https://www.canada.ca/content/dam/cra-arc/migration/cra-arc/tx/bsnss/tpcs/pyrll/t4032/2026/t4032-ns-1-26e.pdf',
    brackets: [
      { upTo: 30_995, rate: 0.0879 },
      { upTo: 61_991, rate: 0.1495 },
      { upTo: 97_417, rate: 0.1667 },
      { upTo: 157_124, rate: 0.175 },
      { upTo: null, rate: 0.21 },
    ],
    bracketSource: CRA_BRACKETS,
  },
  {
    id: 'NU',
    name: 'Nunavut',
    territory: true,
    pension: CPP_2026,
    bpa: 19_659,
    bpaSource: 'https://www.canada.ca/content/dam/cra-arc/migration/cra-arc/tx/bsnss/tpcs/pyrll/t4032/2026/t4032-nu-1-26e.pdf',
    brackets: [
      { upTo: 55_801, rate: 0.04 },
      { upTo: 111_602, rate: 0.07 },
      { upTo: 181_439, rate: 0.09 },
      { upTo: null, rate: 0.115 },
    ],
    bracketSource: CRA_BRACKETS,
  },
  {
    id: 'ON',
    name: 'Ontario',
    territory: false,
    pension: CPP_2026,
    bpa: 12_989,
    bpaSource: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables/t4032on-jan/t4032on-january-general-information.html',
    brackets: [
      { upTo: 53_891, rate: 0.0505 },
      { upTo: 107_785, rate: 0.0915 },
      { upTo: 150_000, rate: 0.1116 },
      { upTo: 220_000, rate: 0.1216 },
      { upTo: null, rate: 0.1316 },
    ],
    bracketSource: CRA_BRACKETS,
    /**
     * Ontario surtax, tax reduction, and health premium from T4032-ON (effective January 1, 2026).
     * Surtax applies to basic provincial tax after non-refundable credits.
     * The tax reduction uses only the $300 basic amount (no dependants).
     */
    ontario: {
      surtaxFirst: 5_818,
      surtaxFirstRate: 0.2,
      surtaxSecond: 7_446,
      surtaxSecondRate: 0.36,
      reductionBasic: 300,
    },
  },
  {
    id: 'PE',
    name: 'Prince Edward Island',
    territory: false,
    pension: CPP_2026,
    bpa: 15_000,
    bpaSource: 'https://www.canada.ca/content/dam/cra-arc/migration/cra-arc/tx/bsnss/tpcs/pyrll/t4032/2026/t4032-pe-1-26e.pdf',
    brackets: [
      { upTo: 33_928, rate: 0.095 },
      { upTo: 65_820, rate: 0.1347 },
      { upTo: 106_890, rate: 0.166 },
      { upTo: 142_520, rate: 0.1762 },
      { upTo: 200_000, rate: 0.19 },
      { upTo: null, rate: 0.2 },
    ],
    bracketSource: CRA_BRACKETS,
  },
  {
    id: 'QC',
    name: 'Quebec',
    territory: false,
    pension: QPP_2026,
    federalAbatement: true,
    bpa: 18_952,
    bpaSource: 'https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/employers-principal-changes-for-2026-1/',
    brackets: [
      { upTo: 54_345, rate: 0.14 },
      { upTo: 108_680, rate: 0.19 },
      { upTo: 132_245, rate: 0.24 },
      { upTo: null, rate: 0.2575 },
    ],
    bracketSource: 'https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/',
  },
  {
    id: 'SK',
    name: 'Saskatchewan',
    territory: false,
    pension: CPP_2026,
    bpa: 20_381,
    bpaSource: 'https://www.canada.ca/content/dam/cra-arc/migration/cra-arc/tx/bsnss/tpcs/pyrll/t4032/2026/t4032-sk-1-26e.pdf',
    brackets: [
      { upTo: 54_532, rate: 0.105 },
      { upTo: 155_805, rate: 0.125 },
      { upTo: null, rate: 0.145 },
    ],
    bracketSource: CRA_BRACKETS,
  },
  {
    id: 'YT',
    name: 'Yukon',
    territory: true,
    pension: CPP_2026,
    bpa: 'federal',
    bpaSource: 'https://www.canada.ca/content/dam/cra-arc/migration/cra-arc/tx/bsnss/tpcs/pyrll/t4032/2026/t4032-yt-1-26e.pdf',
    brackets: [
      { upTo: 58_523, rate: 0.064 },
      { upTo: 117_045, rate: 0.09 },
      { upTo: 181_440, rate: 0.109 },
      { upTo: 500_000, rate: 0.128 },
      { upTo: null, rate: 0.15 },
    ],
    bracketSource: CRA_BRACKETS,
  },
];

export const SOURCES = [
  {
    title: 'Current year tax rates and income brackets (2026)',
    url: CRA_BRACKETS,
    publisher: 'Canada Revenue Agency',
    usedFor: 'Federal brackets and every provincial and territorial bracket except Quebec',
  },
  {
    title: 'Indexation adjustment for personal income tax and benefit amounts',
    url: 'https://www.canada.ca/en/revenue-agency/services/tax/individuals/frequently-asked-questions-individuals/adjustment-personal-income-tax-benefit-amounts.html',
    publisher: 'Canada Revenue Agency',
    usedFor: 'Federal basic personal amount, $16,452 down to $14,829',
  },
  {
    title: 'CPP contribution rates, maximums and exemptions',
    url: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/payroll-deductions-contributions/canada-pension-plan-cpp/cpp-contribution-rates-maximums-exemptions.html',
    publisher: 'Canada Revenue Agency',
    usedFor: '2026 YMPE $74,600, basic exemption $3,500, 5.95% employee rate, self-employed maximum $8,460.90',
  },
  {
    title: 'Second additional CPP (CPP2) contribution rates and maximums',
    url: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/calculating-deductions/making-deductions/second-additional-cpp-contribution-rates-maximums.html',
    publisher: 'Canada Revenue Agency',
    usedFor: '2026 YAMPE $85,000, 4% employee CPP2 rate, self-employed maximum $832',
  },
  {
    title: 'Automobile allowance rates',
    url: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/payroll/benefits-allowances/automobile/automobile-motor-vehicle-allowances.html',
    publisher: 'Canada Revenue Agency',
    usedFor: '2026 prescribed rates: 73¢/67¢ per km in provinces, 77¢/71¢ in the territories',
  },
  {
    title: 'When to register for and start charging the GST/HST',
    url: 'https://www.canada.ca/en/revenue-agency/services/tax/businesses/topics/gst-hst-businesses/when-register-charge.html',
    publisher: 'Canada Revenue Agency',
    usedFor: '$30,000 small-supplier threshold over four consecutive calendar quarters or in one quarter',
  },
  {
    title: 'T4032-ON, Payroll Deductions Tables, January 2026',
    url: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables/t4032on-jan/t4032on-january-general-information.html',
    publisher: 'Canada Revenue Agency',
    usedFor: 'Ontario basic personal amount $12,989, surtax, tax reduction, and health premium',
  },
  {
    title: 'T4032-QC, Payroll Deductions Tables, January 2026',
    url: 'https://www.canada.ca/en/revenue-agency/services/forms-publications/payroll/t4032-payroll-deductions-tables/t4032qc-jan/t4032qc-january-general-information.html',
    publisher: 'Canada Revenue Agency',
    usedFor: 'Quebec federal abatement of 16.5% and the 14% federal credit rate',
  },
  {
    title: 'Income tax rates for 2026',
    url: 'https://www.revenuquebec.ca/en/citizens/income-tax-return/completing-your-income-tax-return/income-tax-rates/',
    publisher: 'Revenu Québec',
    usedFor: 'Quebec income tax brackets',
  },
  {
    title: 'Employers: principal changes for 2026',
    url: 'https://www.revenuquebec.ca/en/businesses/source-deductions-and-employer-contributions/employers-principal-changes-for-2027/employers-principal-changes-for-2026-1/',
    publisher: 'Revenu Québec',
    usedFor: 'Quebec basic personal amount $18,952 and 2026 QPP rates and ceilings',
  },
  {
    title: 'Québec Pension Plan figures',
    url: 'https://www.retraitequebec.gouv.qc.ca/en/programs/quebec-pension-plan/quebec-pension-plan-figures',
    publisher: 'Retraite Québec',
    usedFor: 'Self-employed QPP: 12.6% up to $74,600 and 8% from $74,600 to $85,000',
  },
  {
    title: 'Personal income tax',
    url: 'https://www.gov.nl.ca/fin/tax-programs-incentives/personal/personalincometax/',
    publisher: 'Newfoundland and Labrador Department of Finance',
    usedFor: '2026 basic personal amount $13,094 (the January 2026 CRA payroll guide still prints $11,188)',
  },
];

export function provinceById(id) {
  return PROVINCES.find((p) => p.id === id) ?? PROVINCES.find((p) => p.id === 'ON');
}

/** Round half away from zero to the nearest cent. A tiny nudge avoids binary values that land just under .xx5. */
export function money(n) {
  if (!Number.isFinite(n)) return 0;
  const sign = n < 0 ? -1 : 1;
  return (sign * Math.round(Math.abs(n) * 100 + 1e-8)) / 100;
}

function num(value) {
  const n = typeof value === 'number' ? value : Number(String(value ?? '').trim());
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

export function taxOnBrackets(income, brackets) {
  if (!(income > 0)) return 0;
  let tax = 0;
  let floor = 0;
  for (const band of brackets) {
    const ceiling = band.upTo == null ? income : Math.min(income, band.upTo);
    if (ceiling > floor) tax += (ceiling - floor) * band.rate;
    if (band.upTo == null || income <= band.upTo) break;
    floor = band.upTo;
  }
  return tax;
}

/** Federal basic personal amount after the high-income phase-out. Yukon uses the same dollars. */
export function federalBasicPersonalAmount(income) {
  const { bpaMax, bpaMin, bpaPhaseOutStart, bpaPhaseOutEnd } = FEDERAL_2026;
  if (income <= bpaPhaseOutStart) return bpaMax;
  if (income >= bpaPhaseOutEnd) return bpaMin;
  const span = bpaPhaseOutEnd - bpaPhaseOutStart;
  return bpaMax - (bpaMax - bpaMin) * ((income - bpaPhaseOutStart) / span);
}

export function federalTaxBeforeAbatement(income) {
  const bpa = federalBasicPersonalAmount(income);
  const credit = bpa * FEDERAL_2026.creditRate;
  return Math.max(0, taxOnBrackets(income, FEDERAL_2026.brackets) - credit);
}

function lowestRate(brackets) {
  return brackets[0].rate;
}

/** Provincial or territorial income tax before Ontario surtax, reduction, and health premium. */
export function basicProvincialTax(income, province) {
  const bpa = province.bpa === 'federal' ? federalBasicPersonalAmount(income) : province.bpa;
  const credit = bpa * lowestRate(province.brackets);
  return Math.max(0, taxOnBrackets(income, province.brackets) - credit);
}

/**
 * Ontario health premium for 2026, from T4032-ON.
 * Each band charges a percent of income above a threshold, capped at the premium for that band.
 */
export function ontarioHealthPremium(income) {
  if (income <= 20_000) return 0;
  if (income <= 36_000) return Math.min(300, 0.06 * (income - 20_000));
  if (income <= 48_000) return Math.min(450, 300 + 0.06 * (income - 36_000));
  if (income <= 72_000) return Math.min(600, 450 + 0.25 * (income - 48_000));
  if (income <= 200_000) return Math.min(750, 600 + 0.25 * (income - 72_000));
  return Math.min(900, 750 + 0.25 * (income - 200_000));
}

export function ontarioSurtax(basicTax) {
  const { surtaxFirst, surtaxFirstRate, surtaxSecond, surtaxSecondRate } = provinceById('ON').ontario;
  if (basicTax <= surtaxFirst) return 0;
  let surtax = (basicTax - surtaxFirst) * surtaxFirstRate;
  if (basicTax > surtaxSecond) surtax += (basicTax - surtaxSecond) * surtaxSecondRate;
  return surtax;
}

function ontarioReduction(taxBeforeReduction) {
  const twice = 2 * provinceById('ON').ontario.reductionBasic;
  if (taxBeforeReduction >= twice) return 0;
  return Math.min(taxBeforeReduction, twice - taxBeforeReduction);
}

/** Full Ontario income tax plus the health premium, for one taxable-income level. */
export function ontarioTax(income) {
  const basic = basicProvincialTax(income, provinceById('ON'));
  const withSurtax = basic + ontarioSurtax(basic);
  const afterReduction = Math.max(0, withSurtax - ontarioReduction(withSurtax));
  return afterReduction + ontarioHealthPremium(income);
}

function provincialTaxAt(income, province) {
  if (province.id === 'ON') return ontarioTax(income);
  return basicProvincialTax(income, province);
}

function federalTaxAt(income, province) {
  const basic = federalTaxBeforeAbatement(income);
  if (province.federalAbatement) return basic * (1 - FEDERAL_2026.quebecAbatement);
  return basic;
}

/**
 * CPP or QPP on self-employment net income when employment earnings are counted first.
 * Both shares are charged only on the self-employment slice that still has room
 * under the YMPE (base + first additional) and between YMPE and YAMPE (CPP2 / second additional).
 * This matches the simplified Schedule 8 stacking in the site's CPP guide.
 */
export function pensionOnSide(employmentIncome, selfEmploymentNet, plan) {
  const start = Math.max(0, employmentIncome);
  const end = start + Math.max(0, selfEmploymentNet);
  const baseRoom = overlap(start, end, plan.basicExemption, plan.ympe);
  const secondRoom = overlap(start, end, plan.ympe, plan.yampe);
  const employeeBase = baseRoom * plan.employeeRate;
  const employerBase = baseRoom * plan.employeeRate;
  const employeeSecond = secondRoom * plan.secondEmployeeRate;
  const employerSecond = secondRoom * plan.secondEmployeeRate;
  return {
    plan: plan.name,
    baseAndFirst: employeeBase + employerBase,
    second: employeeSecond + employerSecond,
    employee: employeeBase + employeeSecond,
    employer: employerBase + employerSecond,
    total: employeeBase + employerBase + employeeSecond + employerSecond,
  };
}

function overlap(start, end, low, high) {
  return Math.max(0, Math.min(end, high) - Math.max(start, low));
}

/** CRA automobile allowance for a year's business kilometres. Not the T2125 actual-expense method. */
export function mileageCost(businessKm, territory) {
  const km = Math.max(0, businessKm);
  const rates = territory ? MILEAGE_2026.territory : MILEAGE_2026.province;
  const first = Math.min(km, MILEAGE_2026.tierKm);
  const rest = Math.max(0, km - MILEAGE_2026.tierKm);
  return first * rates.first + rest * rates.additional;
}

/**
 * @param {object} input
 * @param {'hourly'|'job'} input.mode
 * @param {number|string} input.rate Hourly rate, or price per job
 * @param {number|string} input.unitsPerWeek Hours per week, or jobs per week
 * @param {number|string} input.weeksPerYear
 * @param {number|string} [input.hoursPerJob] Used only in per-job mode, for the hourly take-home
 * @param {number|string} [input.monthlyCosts] Supplies and other monthly costs, excluding mileage and platform fees
 * @param {number|string} [input.platformFeePercent] Percent of gross revenue
 * @param {number|string} [input.businessKm] Business kilometres for the year
 * @param {string} input.provinceId
 * @param {number|string} [input.otherEmployment] Other employment income, treated as taxable and pensionable
 */
export function calculate(input) {
  const province = provinceById(input.provinceId);
  const mode = input.mode === 'job' ? 'job' : 'hourly';
  const rate = num(input.rate);
  const unitsPerWeek = num(input.unitsPerWeek);
  const weeks = Math.min(52, num(input.weeksPerYear));
  const hoursPerJob = num(input.hoursPerJob);
  const monthlyCosts = num(input.monthlyCosts);
  const platformFeePercent = Math.min(100, num(input.platformFeePercent));
  const businessKm = num(input.businessKm);
  const otherEmployment = num(input.otherEmployment);

  const gross = rate * unitsPerWeek * weeks;
  const platformFees = gross * (platformFeePercent / 100);
  const supplies = monthlyCosts * 12;
  const mileage = mileageCost(businessKm, province.territory);
  const expenses = platformFees + supplies + mileage;
  const net = gross - expenses;
  const profit = Math.max(0, net);

  const hours = mode === 'hourly' ? unitsPerWeek * weeks : unitsPerWeek * weeks * hoursPerJob;
  const jobs = mode === 'job' ? unitsPerWeek * weeks : 0;

  const incomeBefore = otherEmployment;
  const incomeAfter = otherEmployment + profit;
  const federal = Math.max(0, federalTaxAt(incomeAfter, province) - federalTaxAt(incomeBefore, province));
  const provincial = Math.max(0, provincialTaxAt(incomeAfter, province) - provincialTaxAt(incomeBefore, province));
  const pension = pensionOnSide(otherEmployment, profit, province.pension);

  const federalTax = money(federal);
  const provincialTax = money(provincial);
  const incomeTax = money(federalTax + provincialTax);
  const pensionBase = money(pension.baseAndFirst);
  const pensionSecond = money(pension.second);
  const pensionEmployee = money(pension.employee);
  const pensionEmployer = money(pension.employer);
  const pensionTotal = money(pensionEmployee + pensionEmployer);
  const setAside = money(incomeTax + pensionTotal);
  const takeHome = money(net - incomeTax - pensionTotal);

  return {
    provinceId: province.id,
    provinceName: province.name,
    territory: province.territory,
    mode,
    gross: money(gross),
    platformFees: money(platformFees),
    supplies: money(supplies),
    mileage: money(mileage),
    expenses: money(expenses),
    net: money(net),
    profit: money(profit),
    hours,
    jobs,
    federalTax,
    provincialTax,
    incomeTax,
    incomeTaxPercentOfProfit: profit > 0 ? incomeTax / profit : 0,
    pensionPlan: province.pension.name,
    pensionBase,
    pensionSecond,
    pensionEmployee,
    pensionEmployer,
    pensionTotal,
    setAside,
    setAsidePercentOfNet: profit > 0 ? setAside / profit : 0,
    setAsidePercentOfGross: gross > 0 ? setAside / gross : 0,
    takeHome,
    takeHomePerHour: hours > 0 ? money(takeHome / hours) : null,
    takeHomePerJob: jobs > 0 ? money(takeHome / jobs) : null,
    gstThresholdExceeded: gross > GST_SMALL_SUPPLIER_THRESHOLD,
    loss: net < 0,
  };
}
