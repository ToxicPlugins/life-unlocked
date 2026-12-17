// Bankrekening, transacties en maandelijkse verwerking. Toekomstige financiële systemen (V0.2.0) sluiten aan op
// addTx()/spend() en op de lijsten van incomeLines()/expenseLines().
import { countryById, priceFactor } from '../data/countries.js';
import { WEALTH_POCKET, WEALTH_GIFT18 } from '../data/traits.js';
import { FIELDS } from '../data/jobs.js';
import { traitMod } from '../data/traits.js';
import { diffOf } from './difficulty.js';
import { t } from '../core/i18n.js';

export const DEBT_LIMIT = 5000;
export const MAX_TX = 400;

export const wageFactor = (state) => countryById(state.char.country).wage;
export const price = (state) => priceFactor(wageFactor(state));

export const HOUSING = {
  parents: { rent: 0, minAge: 0 },
  room: { rent: 450, minAge: 18 },
  apartment: { rent: 900, minAge: 18 },
  house: { rent: 1600, minAge: 22 },
};
export const LIFESTYLE = [
  { id: 0, living: 0.7, mood: -2 },
  { id: 1, living: 1.0, mood: 0 },
  { id: 2, living: 1.9, mood: 3 },
];
const BASE_LIVING = 450;
const INSURANCE = 130;

export function addTx(state, amt, label, cat = 'other') {
  const a = Math.round(amt * 100) / 100;
  if (!a) return;
  state.bank.balance = Math.round((state.bank.balance + a) * 100) / 100;
  state.bank.tx.push({ m: state.ageM, a, l: label, c: cat });
  if (state.bank.tx.length > MAX_TX) state.bank.tx.splice(0, state.bank.tx.length - MAX_TX);
  if (state.bank.balance > state.peakMoney) state.peakMoney = state.bank.balance;
}

export const canAfford = (state, amt) => state.bank.balance >= amt;

// Vrijwillige uitgave: mislukt als er onvoldoende saldo is. Geeft true/false.
export function spend(state, amt, label, cat = 'spend') {
  if (amt < 0 || !canAfford(state, amt)) return false;
  addTx(state, -amt, label, cat);
  return true;
}

export function netFromGross(g) {
  if (g <= 0) return 0;
  const brackets = [[1500, 0.1], [3000, 0.25], [5000, 0.35], [Infinity, 0.42]];
  let tax = 0;
  let prev = 0;
  for (const [lim, rate] of brackets) {
    if (g > prev) tax += (Math.min(g, lim) - prev) * rate;
    prev = lim;
  }
  return g - tax;
}

export function allowance(state, age) {
  if (age < 6 || age >= 18) return 0;
  const base = WEALTH_POCKET[state.family.wealth] * (age >= 12 ? 1.8 : 1);
  return Math.round(base);
}

export function tuition(state) {
  const e = state.edu;
  if (e.stage !== 'higher' || !e.field) return 0;
  const age = Math.floor(state.ageM / 12);
  if (state.family.wealth >= 3 && age < 25) return 0; // ouders betalen
  return Math.round(FIELDS[e.field].tuition * price(state) * diffOf(state).cost);
}

export function pensionFor(state, retireAge) {
  const w = state.work;
  const years = w.monthsWorked / 12;
  const avg = w.monthsWorked ? w.earned / w.monthsWorked : 0;
  const state_ = 1000 * price(state);
  const occ = avg * Math.min(0.45, 0.01 * years);
  const factor = retireAge < 67 ? Math.max(0.6, 1 - 0.05 * (67 - retireAge)) : 1;
  return Math.round((state_ + occ) * factor);
}

export function netIncomeThisMonth(state) {
  const j = state.work.job;
  return j ? netFromGross(j.pay) * diffOf(state).income : 0;
}

export function incomeLines(state) {
  const age = Math.floor(state.ageM / 12);
  const w = state.work;
  const d = diffOf(state);
  const lines = [];
  if (age >= 6 && age < 18) {
    const a = allowance(state, age);
    if (a) lines.push({ l: t('fin.allowance'), a: a * d.income, c: 'family' });
  }
  if (w.job) lines.push({ l: t('fin.salary'), a: netFromGross(w.job.pay) * d.income, c: 'salary', gross: w.job.pay });
  if (w.retired) lines.push({ l: t('fin.pension'), a: w.pension * d.income, c: 'pension' });
  if (!w.job && !w.retired && age >= 18 && age < 67 && state.edu.stage !== 'higher' && state.edu.stage !== 'secondary') {
    if (w.benefitMonths > 0) lines.push({ l: t('fin.benefit'), a: Math.max(400 * price(state), w.lastNet * 0.7), c: 'benefit' });
    else lines.push({ l: t('fin.welfare'), a: 900 * price(state), c: 'benefit' });
  }
  if (state.edu.stage === 'higher' && age >= 18 && age < 30) {
    lines.push({ l: t('fin.studygrant'), a: 140 * price(state) * d.income, c: 'grant' });
  }
  // Sociaal vangnet: aanvulling tot het bestaansminimum voor volwassenen (niet tijdens hoger onderwijs)
  if (age >= 18 && state.edu.stage !== 'higher') {
    const floor = 750 * price(state);
    const sum = lines.reduce((a, l) => a + l.a, 0);
    if (sum < floor) lines.push({ l: t('fin.topup'), a: floor - sum, c: 'benefit' });
  }
  return lines;
}

export function expenseLines(state) {
  const age = Math.floor(state.ageM / 12);
  const d = diffOf(state);
  const p = price(state);
  const lines = [];
  if (age < 18) return lines;
  const thrift = traitMod(state.char.traits, 'thrift', 1) || 1;
  const parentsPay = state.family.wealth >= 3 && age < 25 && state.edu.stage === 'higher';
  const ls = LIFESTYLE[state.lifestyle] || LIFESTYLE[1];
  const living = BASE_LIVING * p * ls.living * d.cost * (thrift < 1 ? thrift : 1);
  if (state.housing === 'parents') {
    const board = Math.max(0, Math.min(150 * p, netIncomeThisMonth(state) * 0.12));
    if (board > 0) lines.push({ l: t('fin.board'), a: -board, c: 'housing' });
    lines.push({ l: t('fin.living'), a: -living * 0.5, c: 'living' });
  } else {
    lines.push({ l: t('fin.rent'), a: -HOUSING[state.housing].rent * p * d.cost, c: 'housing' });
    lines.push({ l: t('fin.living'), a: -living, c: 'living' });
  }
  if (!parentsPay) lines.push({ l: t('fin.insurance'), a: -INSURANCE * p * d.cost, c: 'health' });
  const tu = tuition(state);
  if (tu) lines.push({ l: t('fin.tuition'), a: -tu, c: 'education' });
  return lines;
}

// Verwerkt één maand aan inkomsten en uitgaven. Geeft totaalbedragen terug voor weergave.
export function processMonth(state) {
  let inc = 0;
  let exp = 0;
  for (const l of incomeLines(state)) {
    addTx(state, l.a, l.l, l.c);
    inc += l.a;
  }
  for (const l of expenseLines(state)) {
    addTx(state, l.a, l.l, l.c);
    exp += -l.a;
  }
  if (state.bank.balance < 0) {
    const limit = DEBT_LIMIT * price(state);
    const interest = Math.min(Math.abs(state.bank.balance), limit) * 0.008;
    addTx(state, -interest, t('fin.interest'), 'interest');
    exp += interest;
    if (state.bank.balance < -limit && (state.lifestyle > 0 || state.housing === 'house' || state.housing === 'apartment')) {
      // Schuldeisers dwingen tot bezuinigen
      state.lifestyle = 0;
      if (state.housing !== 'parents') state.housing = 'room';
      state.log.push({ m: state.ageM, txt: t('log.distress'), type: 'money' });
    }
  }
  state.lastMonth = { inc: Math.round(inc), exp: Math.round(exp) };
  return state.lastMonth;
}

export function giftAt18(state) {
  return Math.round(WEALTH_GIFT18[state.family.wealth] * price(state));
}
