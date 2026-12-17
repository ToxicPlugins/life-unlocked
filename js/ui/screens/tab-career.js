import { h, icon, btn, bar } from '../dom.js';
import { t } from '../../core/i18n.js';
import { formatMoney } from '../../core/util.js';
import { toast, confirmDialog, openSheet } from '../app.js';
import { playerAge } from '../../sim/people.js';
import { JOBS, FIELD_IDS, FIELDS } from '../../data/jobs.js';
import { isStudent, durationOf, canEnterField } from '../../sim/education.js';
import { eligibleJobs, applyChance, isUnemployed } from '../../sim/work.js';
import { applyForJob, workHarder, askRaise, quitJob, retireNow, startStudy, stopSchool, resumeSchool } from '../../sim/actions.js';
import { netFromGross, tuition } from '../../sim/finance.js';
import { apDots } from './tab-activities.js';

export function tabCareer(api) {
  const { session } = api;
  const st = session.state;
  const age = playerAge(st);
  const root = h('div', { class: 'stack' });
  const run = (fn, extra) => {
    const res = session.act((s) => fn(s, s));
    if (!res.ok) return toast(t(res.why), true);
    toast(res.msg);
    if (extra) extra(res);
    api.refresh();
  };

  root.append(h('div', { class: 'card row' }, h('div', { class: 'grow' }, h('b', null, t('act.points'))), apDots(st)));

  // ---- School ----
  const e = st.edu;
  const school = h('div', { class: 'card' }, h('h3', null, t('career.school')));
  if (isStudent(st)) {
    const dur = durationOf(st);
    school.append(
      h('div', { class: 'kv' }, h('span', null, t('career.level')), h('b', null, t('stage.' + e.stage) + (e.field ? ` · ${t('field.' + e.field)}` : ''))),
      h('div', { class: 'kv' }, h('span', null, t('career.year')), h('b', null, `${e.years + 1} / ${dur}`)),
      h('div', { class: 'row small muted' }, t('career.grades'), h('b', { class: 'grow', style: { textAlign: 'right', color: 'var(--text)' } }, Math.round(e.grades))),
      bar(e.grades, e.grades < 45 ? 'low' : e.grades < 60 ? 'mid' : '')
    );
    const tu = tuition(st);
    if (tu) school.append(h('p', { class: 'muted small' }, t('career.tuition', { amount: formatMoney(tu) })));
    if (age >= 16) school.append(btn(t('career.stop_school'), async () => {
      if (await confirmDialog({ title: t('career.stop_school'), text: t('career.stop_school.confirm'), confirmLabel: t('career.stop_school'), danger: true })) run((s) => stopSchool(s));
    }, { kind: 'danger', cls: 'btn-sm', ic: 'x' }));
  } else {
    const label = e.level >= 2 ? t('edu.done_higher', { field: t('field.' + e.completedField) }) : e.level === 1 ? t('edu.done_secondary') : e.level === 0 ? t('edu.done_primary') : t('edu.none');
    school.append(h('p', null, label));
    if (e.dropped && e.level < 1) school.append(btn(t('career.resume'), () => run((s) => resumeSchool(s)), { kind: 'soft', cls: 'btn-sm', ic: 'school' }));
    if (e.level >= 1 && !st.work.retired && age <= 55) {
      school.append(btn(t('career.study_more'), () => openFields(), { kind: 'soft', cls: 'btn-sm', ic: 'school' }));
    }
  }
  root.append(school);

  // ---- Werk ----
  const w = st.work;
  const work = h('div', { class: 'card' }, h('h3', null, t('career.work')));
  if (w.retired) {
    work.append(h('div', { class: 'kv' }, h('span', null, t('career.status')), h('b', null, t('career.retired'))), h('div', { class: 'kv' }, h('span', null, t('fin.pension')), h('b', null, formatMoney(w.pension) + t('fin.per_month'))));
  } else if (w.job) {
    const j = w.job;
    work.append(
      h('div', { class: 'kv' }, h('span', null, t('career.job')), h('b', null, t('job.' + j.id))),
      h('div', { class: 'kv' }, h('span', null, t('career.gross')), h('b', null, formatMoney(j.pay) + t('fin.per_month'))),
      h('div', { class: 'kv' }, h('span', null, t('career.net')), h('b', null, formatMoney(netFromGross(j.pay)) + t('fin.per_month'))),
      h('div', { class: 'kv' }, h('span', null, t('career.tenure')), h('b', null, t('age.months_n', { n: j.months }))),
      h('div', { class: 'row small muted' }, t('career.perf'), h('b', { class: 'grow', style: { textAlign: 'right', color: 'var(--text)' } }, Math.round(j.perf))),
      bar(j.perf, j.perf < 40 ? 'low' : j.perf < 60 ? 'mid' : ''),
      h('div', { class: 'row wrap', style: { marginTop: '10px' } },
        btn(t('career.work_harder'), () => run((s) => workHarder(s)), { kind: 'soft', cls: 'btn-sm grow', ic: 'bolt' }),
        btn(t('career.ask_raise'), () => run((s, h2) => askRaise(s, h2)), { kind: 'soft', cls: 'btn-sm grow', ic: 'coin' }),
        btn(t('career.quit'), async () => { if (await confirmDialog({ title: t('career.quit'), text: t('career.quit.confirm'), confirmLabel: t('career.quit'), danger: true })) run((s) => quitJob(s)); }, { kind: 'danger', cls: 'btn-sm grow', ic: 'x' }))
    );
  } else {
    work.append(h('p', { class: 'muted' }, isUnemployed(st) ? t('career.unemployed') : t('career.no_job')));
    if (isUnemployed(st) && w.benefitMonths > 0) work.append(h('p', { class: 'small accent' }, t('career.benefit_left', { n: w.benefitMonths })));
  }
  if (age >= 60 && !w.retired) work.append(btn(t('career.retire'), async () => { if (await confirmDialog({ title: t('career.retire'), text: t('career.retire.confirm'), confirmLabel: t('career.retire') })) run((s) => retireNow(s)); }, { kind: 'ghost', cls: 'btn-sm', ic: 'home' }));
  root.append(work);

  // ---- Vacatures ----
  if (!w.retired) {
    const jobs = eligibleJobs(st).filter((id) => !(w.job && w.job.id === id));
    root.append(h('div', { class: 'section-title' }, t('career.vacancies')));
    if (!jobs.length) root.append(h('div', { class: 'empty' }, t('career.no_vacancies')));
    const l = h('div', { class: 'list' });
    for (const id of jobs) {
      const j = JOBS[id];
      const chance = Math.round(applyChance(st, id) * 100);
      const pay = Math.round(j.pay * (st.work.job ? 1 : 1));
      l.append(h('button', { class: 'li', type: 'button', onclick: () => run((s, hd) => applyForJob(s, hd, id)) }, h('div', { class: 'avatar' }, icon(j.part ? 'clock' : 'briefcase', 20)),
        h('div', { class: 'grow' }, h('b', null, t('job.' + id)), h('small', null, `${j.part ? t('career.parttime') : t('career.fulltime')} · ${t('career.chance', { p: chance })}`)),
        h('span', { class: 'tag' }, t('career.apply'))));
    }
    root.append(l);
  }

  function openFields() {
    const body = h('div', { class: 'stack' }, h('h2', null, t('career.study_more')), h('p', { class: 'lead' }, t('career.study_more.desc')));
    const sheet = openSheet(body);
    for (const f of FIELD_IDS) {
      const ok = canEnterField(st, f);
      body.append(h('button', { class: 'choice', type: 'button', disabled: ok.ok ? undefined : true, onclick: () => { sheet.close(); run((s) => startStudy(s, f)); } },
        h('span', null, t('field.' + f), h('small', null, ok.ok ? `${t('field.' + f + '.desc')} · ${t('career.years', { n: FIELDS[f].years })}` : t(ok.why))), icon('school', 20)));
    }
  }
  return root;
}
