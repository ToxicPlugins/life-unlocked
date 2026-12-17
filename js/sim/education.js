import { FIELDS, STAGE_YEARS, PASS_MARK } from '../data/jobs.js';
import { traitMod } from '../data/traits.js';
import { clamp } from '../core/util.js';
import { rngOf } from '../core/rng.js';
import { t } from '../core/i18n.js';
import { playerAge } from './people.js';

export const isStudent = (s) => ['primary', 'secondary', 'higher'].includes(s.edu.stage);
export const durationOf = (s) => (s.edu.stage === 'higher' ? FIELDS[s.edu.field].years : STAGE_YEARS[s.edu.stage]);

export function enroll(state, stage, log, field = null) {
  const e = state.edu;
  e.stage = stage;
  e.field = field;
  e.monthsIn = 0;
  e.years = 0;
  e.grades = clamp(45 + state.stats.intel * 0.25);
  if (stage === 'primary') log(t('log.school_primary'), 'school');
  if (stage === 'secondary') log(t('log.school_secondary'), 'school');
  if (stage === 'higher') log(t('log.school_higher', { field: t('field.' + field) }), 'school');
}

export function canEnterField(state, field) {
  const f = FIELDS[field];
  if (!f) return { ok: false, why: 'err.field' };
  if (state.edu.level < 1) return { ok: false, why: 'edu.need_secondary' };
  if (state.stats.intel < f.minIntel) return { ok: false, why: 'edu.need_intel' };
  if (state.edu.lastGrades !== undefined && state.edu.lastGrades < f.minGrades) return { ok: false, why: 'edu.need_grades' };
  return { ok: true };
}

// Maandelijkse onderwijsverwerking. Geeft 'graduated:<stage>' terug als er een opleiding is afgerond.
export function tickEducation(state, holder, log) {
  const e = state.edu;
  const age = playerAge(state);
  const rng = rngOf(holder);
  // Automatische instroom
  if (e.stage === 'none' && age >= 6 && e.level < 0 && !e.dropped) enroll(state, 'primary', log);
  if (e.stage === 'done' && e.level === 0 && !e.dropped) enroll(state, 'secondary', log);
  if (!isStudent(state)) return null;
  e.monthsIn += 1;
  const study = traitMod(state.char.traits, 'study');
  const target = clamp(30 + state.stats.intel * 0.5 + study + (state.stats.energy - 50) * 0.1 + (state.flags.studyBoost || 0));
  e.grades = clamp(e.grades + (target - e.grades) * 0.07 + rng.normal(0, 1.2));
  if (state.flags.studyBoost) state.flags.studyBoost = Math.max(0, state.flags.studyBoost - 3);
  if (e.stage !== 'primary') state.stats.intel = clamp(state.stats.intel + 0.04);
  if (e.monthsIn % 12 !== 0) return null;
  // Einde schooljaar
  const pass = e.grades >= PASS_MARK[e.stage];
  if (!pass) {
    e.repeats += 1;
    log(t('log.school_repeat', { stage: t('stage.' + e.stage) }), 'school');
    state.stats.happy = clamp(state.stats.happy - 6);
    return null;
  }
  e.years += 1;
  if (e.years < durationOf(state)) {
    log(t('log.school_year', { n: e.years, grade: Math.round(e.grades) }), 'school');
    return null;
  }
  // Afgerond
  const stage = e.stage;
  e.lastGrades = e.grades;
  if (stage === 'primary') e.level = 0;
  if (stage === 'secondary') e.level = 1;
  if (stage === 'higher') {
    e.level = 2;
    e.completedField = e.field;
  }
  e.stage = 'done';
  e.monthsIn = 0;
  log(t('log.graduated.' + stage, { field: e.field ? t('field.' + e.field) : '' }), 'school');
  state.stats.happy = clamp(state.stats.happy + 8);
  return 'graduated:' + stage;
}

export function dropOut(state, log) {
  if (!isStudent(state)) return false;
  state.edu.stage = 'none';
  state.edu.dropped = true;
  state.edu.field = null;
  log(t('log.dropout'), 'school');
  return true;
}
