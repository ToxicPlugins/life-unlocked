import { h, icon, btn, clear } from '../dom.js';
import { app, go, registerScreen, backBar, toast } from '../app.js';
import { t } from '../../core/i18n.js';
import { COUNTRIES, countryById } from '../../data/countries.js';
import { TRAIT_IDS, TALENT_IDS, WEALTH } from '../../data/traits.js';
import { DIFFICULTY_IDS } from '../../sim/difficulty.js';
import { validateCharacter, randomCharacter, LOOKS_INTEL_BUDGET, MAX_TALENTS, MAX_TRAITS, currentYear, MIN_YEAR } from '../../sim/state.js';
import { randomSeed } from '../../core/rng.js';
import { randomFirst, randomLast } from '../../data/names.js';
import { createRng } from '../../core/rng.js';
import { Session } from '../../game/session.js';

registerScreen('newgame', () => {
  const draft = {
    mode: 'free',
    difficulty: 'normal',
    first: '',
    last: '',
    gender: 'f',
    country: 'nl',
    city: COUNTRIES[0].cities[0],
    birthYear: currentYear() - 5,
    wealth: 2,
    talents: [],
    traits: [],
    looks: 60,
    intel: 60,
  };
  let step = 0;
  let errors = {};
  let randomChar = null;
  let seed = randomSeed();
  const body = h('div', { class: 'scroll' });
  const root = h('div', { class: 'screen' });

  const totalSteps = () => (draft.mode === 'free' ? 6 : 2);

  function rollRandom() {
    seed = randomSeed();
    const holder = { rng: seed };
    randomChar = randomCharacter(holder, draft.difficulty);
    randomChar.seed = seed;
  }

  function next() {
    if (draft.mode === 'free') {
      const e = validateCharacter({ ...draft });
      const stepFields = [[], ['first', 'last', 'gender'], ['country', 'city', 'birthYear', 'wealth'], ['talents', 'traits'], ['points'], []];
      errors = {};
      for (const f of stepFields[step]) if (e[f]) errors[f] = e[f];
      if (Object.keys(errors).length) return render();
    } else if (step === 0) rollRandom();
    step += 1;
    errors = {};
    render();
  }

  function start() {
    let session;
    try {
      if (draft.mode === 'free') {
        const e = validateCharacter({ ...draft });
        if (Object.keys(e).length) {
          errors = e;
          step = 1;
          return render();
        }
        session = Session.newFree(app.storage, { ...draft, seed });
      } else {
        const c = { ...randomChar, difficulty: draft.difficulty };
        session = Session.newFree(app.storage, c, 'random');
      }
    } catch (e) {
      return toast(t('err.start_failed'), true);
    }
    app.session = session;
    go('game', { fresh: true });
  }

  const field = (label, input, errKey) => h('label', { class: 'field' }, h('span', { class: 'lbl' }, label), input, errKey && errors[errKey] ? h('span', { class: 'err' }, t(errors[errKey])) : null);
  const chips = (ids, selected, limit, labelFn, onToggle) =>
    h('div', { class: 'chips' }, ids.map((id) => {
      const on = selected.includes(id);
      return h('button', { class: 'chip' + (on ? ' on' : ''), type: 'button', onclick: () => onToggle(id) }, labelFn(id));
    }));
  const toggle = (arr, id, limit) => {
    const i = arr.indexOf(id);
    if (i >= 0) arr.splice(i, 1);
    else if (arr.length < limit) arr.push(id);
    else toast(t('ng.limit', { n: limit }), true);
    render();
  };

  function stepper() {
    const n = totalSteps();
    return h('div', { class: 'steps' }, Array.from({ length: n }, (_, i) => h('i', { class: i <= step ? 'on' : '' })));
  }

  function stepMode() {
    const opt = (id, ic, title, sub) => h('button', { class: 'opt' + (draft.mode === id ? ' on' : ''), type: 'button', onclick: () => { draft.mode = id; render(); } }, icon(ic, 26), h('span', null, h('b', null, title), h('small', null, sub)));
    const dopt = (id) => h('button', { class: 'opt' + (draft.difficulty === id ? ' on' : ''), type: 'button', onclick: () => { draft.difficulty = id; render(); } }, icon(id === 'easy' ? 'leaf' : id === 'normal' ? 'user' : 'fire', 26), h('span', null, h('b', null, t('diff.' + id)), h('small', null, t('diff.' + id + '.desc'))));
    return h('div', { class: 'stack' },
      h('h2', null, t('ng.mode')),
      opt('free', 'pencil', t('mode.free'), t('mode.free.desc')),
      opt('random', 'dice', t('mode.random'), t('mode.random.desc')),
      h('h2', { style: { marginTop: '8px' } }, t('ng.difficulty')),
      DIFFICULTY_IDS.map(dopt)
    );
  }

  function stepIdentity() {
    const grp = countryById(draft.country).grp;
    const randName = () => {
      const r = createRng(randomSeed());
      draft.first = randomFirst(r, grp, draft.gender);
      draft.last = randomLast(r, grp);
      render();
    };
    const fi = h('input', { type: 'text', maxlength: 24, value: draft.first, autocomplete: 'off', oninput: (e) => (draft.first = e.target.value) });
    const la = h('input', { type: 'text', maxlength: 24, value: draft.last, autocomplete: 'off', oninput: (e) => (draft.last = e.target.value) });
    return h('div', { class: 'stack' },
      h('h2', null, t('ng.identity')),
      field(t('ng.first'), fi, 'first'),
      field(t('ng.last'), la, 'last'),
      btn(t('ng.random_name'), randName, { kind: 'ghost', ic: 'dice', cls: 'btn-sm' }),
      h('label', { class: 'field' }, h('span', { class: 'lbl' }, t('ng.gender')),
        h('div', { class: 'seg' }, ['m', 'f', 'x'].map((g) => h('button', { type: 'button', class: draft.gender === g ? 'on' : '', onclick: () => { draft.gender = g; render(); } }, t('gender.' + g)))),
        errors.gender ? h('span', { class: 'err' }, t(errors.gender)) : null)
    );
  }

  function stepBirth() {
    const sel = h('select', { onchange: (e) => { draft.country = e.target.value; draft.city = countryById(draft.country).cities[0]; render(); } },
      COUNTRIES.map((c) => h('option', { value: c.id, selected: c.id === draft.country ? true : undefined }, t('country.' + c.id))));
    const cities = countryById(draft.country).cities;
    const city = h('input', { type: 'text', maxlength: 30, value: draft.city, list: 'cities', oninput: (e) => (draft.city = e.target.value) });
    const dl = h('datalist', { id: 'cities' }, cities.map((c) => h('option', { value: c })));
    const year = h('input', { type: 'number', inputmode: 'numeric', min: MIN_YEAR, max: currentYear(), value: draft.birthYear, oninput: (e) => (draft.birthYear = e.target.value === '' ? '' : Number(e.target.value)) });
    return h('div', { class: 'stack' },
      h('h2', null, t('ng.birth')),
      field(t('ng.country'), sel, 'country'),
      field(t('ng.city'), h('div', null, city, dl), 'city'),
      field(t('ng.year', { min: MIN_YEAR, max: currentYear() }), year, 'birthYear'),
      h('div', { class: 'field' }, h('span', { class: 'lbl', style: { fontSize: '.82rem', color: 'var(--muted)', fontWeight: 600 } }, t('ng.wealth')),
        h('div', { class: 'stack-sm' }, WEALTH.map((w, i) => h('button', { class: 'opt' + (draft.wealth === i ? ' on' : ''), type: 'button', onclick: () => { draft.wealth = i; render(); } }, icon('coin', 22), h('span', null, h('b', null, t('wealth.' + w)), h('small', null, t('wealth.' + w + '.desc')))))))
    );
  }

  function stepTraits() {
    return h('div', { class: 'stack' },
      h('h2', null, t('ng.talents', { n: MAX_TALENTS })),
      chips(TALENT_IDS, draft.talents, MAX_TALENTS, (id) => t('talent.' + id), (id) => toggle(draft.talents, id, MAX_TALENTS)),
      h('h2', { style: { marginTop: '8px' } }, t('ng.traits', { n: MAX_TRAITS })),
      chips(TRAIT_IDS, draft.traits, MAX_TRAITS, (id) => t('trait.' + id), (id) => toggle(draft.traits, id, MAX_TRAITS)),
      h('p', { class: 'muted small' }, t('ng.traits.hint'))
    );
  }

  function stepPoints() {
    const used = draft.looks + draft.intel;
    const slider = (key, label) => h('label', { class: 'field' }, h('span', { class: 'lbl' }, `${label}: ${draft[key]}`),
      h('input', { type: 'range', min: 10, max: 95, value: draft[key], oninput: (e) => { draft[key] = Number(e.target.value); e.target.previousSibling.textContent = `${label}: ${draft[key]}`; refreshBudget(); } }));
    const budget = h('p', { class: 'small', id: 'budget' });
    const refreshBudget = () => {
      const u = draft.looks + draft.intel;
      budget.textContent = t('ng.budget', { used: u, max: LOOKS_INTEL_BUDGET });
      budget.className = 'small ' + (u > LOOKS_INTEL_BUDGET ? 'neg' : 'accent');
    };
    refreshBudget();
    return h('div', { class: 'stack' }, h('h2', null, t('ng.looksintel')), slider('looks', t('stat.looks')), slider('intel', t('stat.intel')), budget, errors.points ? h('p', { class: 'err' }, t(errors.points)) : null);
  }

  function summaryRows(c) {
    const kv = (k, v) => h('div', { class: 'kv' }, h('span', null, k), h('b', null, v));
    return h('div', { class: 'card glow' },
      kv(t('ng.first'), `${c.first} ${c.last}`),
      kv(t('ng.gender'), t('gender.' + c.gender)),
      kv(t('ng.born'), `${c.city}, ${t('country.' + c.country)} · ${c.birthYear}`),
      kv(t('ng.wealth'), t('wealth.' + WEALTH[c.wealth])),
      kv(t('ng.talents.short'), c.talents.length ? c.talents.map((x) => t('talent.' + x)).join(', ') : '—'),
      kv(t('ng.traits.short'), c.traits.length ? c.traits.map((x) => t('trait.' + x)).join(', ') : '—'),
      kv(t('stat.looks'), c.looks),
      kv(t('stat.intel'), c.intel),
      kv(t('ng.difficulty'), t('diff.' + draft.difficulty))
    );
  }

  function stepSummary() {
    return h('div', { class: 'stack' }, h('h2', null, t('ng.summary')), summaryRows(draft));
  }

  function stepRandom() {
    return h('div', { class: 'stack' }, h('h2', null, t('ng.random_title')), summaryRows(randomChar), btn(t('ng.reroll'), () => { rollRandom(); render(); }, { kind: 'ghost', ic: 'dice' }), h('p', { class: 'muted small' }, t('ng.random_hint')));
  }

  function render() {
    const scrollTop = body.scrollTop;
    clear(body);
    clear(root);
    const content =
      draft.mode === 'free'
        ? [stepMode, stepIdentity, stepBirth, stepTraits, stepPoints, stepSummary][step]()
        : [stepMode, stepRandom][step]();
    const last = step === totalSteps() - 1;
    body.append(stepper(), content);
    const footer = h('div', { class: 'bottom-actions' },
      step > 0 ? btn(t('ui.back'), () => { step -= 1; errors = {}; render(); }, { kind: 'ghost' }) : null,
      last ? btn(t('ng.start'), start, { ic: 'play' }) : btn(t('ui.next'), next, { ic: 'arrow' })
    );
    root.append(backBar(t('menu.new'), () => (step === 0 ? go('menu') : ((step -= 1), (errors = {}), render()))), body, footer);
    body.scrollTop = scrollTop;
  }
  render();
  return root;
});
