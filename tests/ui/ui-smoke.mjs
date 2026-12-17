// UI-test met Playwright (Chromium). Draait de app via een lokale server onder /life-unlocked/ (zoals GitHub Pages).
// Gebruik: node tests/ui/ui-smoke.mjs   (schermafbeeldingen komen in tests/ui/out/)
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { createServer } from '../../tools/serve.mjs';

const require = createRequire(import.meta.url);
const { chromium, devices } = require('playwright');
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'out');
mkdirSync(out, { recursive: true });

const results = [];
const check = (name, ok, info = '') => {
  results.push({ name, ok: !!ok, info });
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${info ? '  — ' + info : ''}`);
};

// server onder subpad
const server = createServer('/life-unlocked/');
await new Promise((r) => server.listen(8123, r));
const BASE = 'http://localhost:8123/life-unlocked/';

const browser = await chromium.launch();
const errors = [];
const attach = (page) => {
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push('console: ' + m.text()));
  page.on('requestfailed', (r) => errors.push('requestfailed: ' + r.url()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`http ${r.status()}: ${r.url()}`));
};
const noHScroll = (page) => page.evaluate(() => {
  const de = document.documentElement;
  const widest = [...document.querySelectorAll('body *')].filter((e) => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 && r.width > 0 && getComputedStyle(e).position !== 'fixed' && !e.closest('.nav'); }).length;
  return de.scrollWidth <= innerWidth && document.body.scrollWidth <= innerWidth && widest === 0;
});
const text = (page) => page.evaluate(() => document.body.textContent.replace(/\s+/g, ' '));

const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: 'allow' });
const page = await ctx.newPage();
attach(page);
await page.goto(BASE);
await page.waitForSelector('.menu-hero');
check('Hoofdmenu laadt onder /life-unlocked/', true);
check('Versienummer V0.1.0 zichtbaar', (await text(page)).includes('V0.1.0'));
for (const label of ['Nieuw leven', 'Leven voortzetten', 'Savegames beheren', 'Instellingen', 'Statistieken', 'Updategeschiedenis']) {
  check(`Menu-optie "${label}" aanwezig`, (await text(page)).includes(label));
}
check('"Leven voortzetten" uitgeschakeld zonder save', await page.locator('.menu-item', { hasText: 'Leven voortzetten' }).isDisabled());
await page.screenshot({ path: path.join(out, 'menu.png') });

// Updategeschiedenis, statistieken, instellingen, savegames openen en terug
for (const [label, marker] of [['Updategeschiedenis', 'Eerste speelbare versie'], ['Statistieken', 'Alle levens'], ['Instellingen', 'Grotere tekst'], ['Savegames beheren', 'Nog geen savegames']]) {
  await page.locator('.menu-item', { hasText: label }).click();
  await page.waitForSelector('.topbar');
  check(`Scherm "${label}" opent`, (await text(page)).includes(marker));
  check(`Geen horizontaal scrollen in "${label}"`, await noHScroll(page));
  await page.locator('.topbar .icon-btn').click();
  await page.waitForSelector('.menu-hero');
}

// ---- Vrije start: validatie ongeldige invoer ----
await page.locator('.menu-item', { hasText: 'Nieuw leven' }).click();
await page.waitForSelector('.opt');
await page.getByRole('button', { name: 'Volgende' }).click(); // naar identiteit
await page.getByRole('button', { name: 'Volgende' }).click(); // leeg → fout
check('Lege naam geeft foutmelding', (await text(page)).includes('Vul een naam in.'));
await page.locator('input[type=text]').nth(0).fill('Test<b>');
await page.locator('input[type=text]').nth(1).fill('Speler');
await page.getByRole('button', { name: 'Volgende' }).click();
await page.waitForSelector('select');
await page.locator('input[type=number]').fill('1850');
await page.getByRole('button', { name: 'Volgende' }).click();
check('Ongeldig geboortejaar wordt geweigerd', (await text(page)).includes('geldig geboortejaar'));
await page.locator('input[type=number]').fill('1998');
await page.getByRole('button', { name: 'Volgende' }).click(); // talenten
await page.locator('.chip', { hasText: 'Muziek' }).click();
await page.locator('.chip', { hasText: 'Sport' }).click();
await page.locator('.chip', { hasText: 'Humor' }).click(); // 3e talent: limiet
check('Maximaal 2 talenten', (await page.locator('.chip.on').count()) === 2);
for (const tr of ['Vriendelijk', 'Ambitieus', 'Studieus']) await page.locator('.chip', { hasText: tr }).click();
await page.getByRole('button', { name: 'Volgende' }).click(); // punten
await page.locator('input[type=range]').nth(0).fill('95');
await page.locator('input[type=range]').nth(1).fill('95');
await page.getByRole('button', { name: 'Volgende' }).click();
check('Te veel punten wordt geweigerd', (await text(page)).includes('te veel punten'));
await page.locator('input[type=range]').nth(0).fill('60');
await page.locator('input[type=range]').nth(1).fill('70');
await page.getByRole('button', { name: 'Volgende' }).click(); // samenvatting
check('Geen horizontaal scrollen op samenvatting', await noHScroll(page));
await page.getByRole('button', { name: 'Start leven' }).click();
await page.waitForSelector('.hud');
check('Spel start met vrije start', (await text(page)).includes('Test'), 'HTML in naam gefilterd: ' + !(await text(page)).includes('<b>'));
await page.screenshot({ path: path.join(out, 'game-life.png') });

// ---- Tabs ----
for (const tab of ['Doen', 'Mensen', 'Carrière', 'Geld', 'Leven']) {
  await page.locator('.nav button', { hasText: tab }).click();
  await page.waitForTimeout(150);
  check(`Tab "${tab}" opent`, (await page.locator('.nav button.on', { hasText: tab }).count()) === 1);
  check(`Geen horizontaal scrollen in tab "${tab}"`, await noHScroll(page));
}

// ---- Simulatie: +1 maand, +1 jaar ----
const state = () => page.evaluate(() => { const s = window.__lu.session.state; return { ageM: s.ageM, dead: !!s.dead, pending: s.pending && s.pending.id, ap: s.ap }; });
async function resolvePending() {
  for (let i = 0; i < 6; i++) {
    const sheet = page.locator('.overlay .sheet');
    if (!(await sheet.count())) return;
    const choice = page.locator('.overlay .choice:not([disabled])').first();
    if (await choice.count()) { await choice.click(); await page.waitForTimeout(120); const cont = page.getByRole('button', { name: 'Verder' }); if (await cont.count()) await cont.click(); }
    else { const any = page.locator('.overlay button:not([disabled])').first(); if (await any.count()) await any.click(); else await page.keyboard.press('Escape'); }
    await page.waitForTimeout(150);
  }
}
const before = await state();
await page.getByRole('button', { name: '+1 maand' }).click();
await resolvePending();
const m1 = await state();
check('+1 maand verhoogt leeftijd met 1 maand', m1.ageM === before.ageM + 1 || !!m1.pending, `${before.ageM} → ${m1.ageM}`);
await page.getByRole('button', { name: '+1 jaar' }).click();
await resolvePending();
for (let i = 0; i < 6 && (await state()).pending; i++) await resolvePending();
const y1 = await state();
check('+1 jaar simuleert twaalf maanden (evt. via gebeurtenissen)', y1.ageM >= m1.ageM + 12 - 1, `${m1.ageM} → ${y1.ageM}`);

// Spring door tot een gebeurtenis, controleer dat de simulatie stopt
let sawEvent = false;
for (let i = 0; i < 40 && !sawEvent; i++) {
  await page.getByRole('button', { name: '+1 jaar' }).click();
  await page.waitForTimeout(80);
  if (await page.locator('.overlay .choice').count()) { sawEvent = true; break; }
  await resolvePending();
}
check('Gebeurtenis onderbreekt simulatie met keuzes', sawEvent);
if (sawEvent) {
  await page.screenshot({ path: path.join(out, 'event.png') });
  check('Geen horizontaal scrollen met gebeurtenis-sheet', await noHScroll(page));
  const pend = (await state()).pending;
  check('Pending-gebeurtenis staat in state', !!pend, String(pend));
  await resolvePending();
  check('Gebeurtenis kan worden afgehandeld', !(await state()).pending);
}

// Activiteit uitvoeren
await page.locator('.nav button', { hasText: 'Doen' }).click();
const apBefore = (await state()).ap;
const card = page.locator('.act-card:not([disabled])').first();
await card.click();
await page.waitForTimeout(150);
check('Activiteit kost een actiepunt', (await state()).ap === apBefore - 1);

// Menu: opslaan, export, hoofdmenu
await page.locator('.hud .icon-btn').click();
await page.getByRole('button', { name: 'Nu opslaan' }).click();
check('Handmatig opslaan werkt', (await text(page)).includes('Opgeslagen'));
const ageBeforeReload = (await state()).ageM;

// ---- Herladen → voortzetten ----
await page.reload();
await page.waitForSelector('.menu-hero');
check('Leven voortzetten actief na herladen', !(await page.locator('.menu-item', { hasText: 'Leven voortzetten' }).isDisabled()));
await page.locator('.menu-item', { hasText: 'Leven voortzetten' }).click();
await page.waitForSelector('.hud');
await page.waitForTimeout(500);
await resolvePending();
check('Voortzetten herstelt dezelfde leeftijd', (await state()).ageM === ageBeforeReload, `${ageBeforeReload}`);

// ---- Export / import ----
const exported = await page.evaluate(() => window.__lu.storage.exportSave(window.__lu.session.state));
await page.locator('.hud .icon-btn').click();
await page.getByRole('button', { name: 'Savegames beheren' }).click();
await page.waitForSelector('.card');
await page.getByRole('button', { name: 'Importeren' }).first().click();
await page.locator('.overlay textarea').fill('dit is geen json');
await page.getByRole('button', { name: 'Importeer savegame' }).click();
check('Ongeldige import toont foutmelding', (await text(page)).includes('geen geldig bestand'));
await page.locator('.overlay textarea').fill(JSON.stringify({ app: 'iets-anders', save: {} }));
await page.getByRole('button', { name: 'Importeer savegame' }).click();
check('Vreemde JSON wordt geweigerd', (await text(page)).includes('geen Life Unlocked-savegame'));
const tampered = JSON.parse(exported); tampered.save.bank.balance = 999999999;
await page.locator('.overlay textarea').fill(JSON.stringify(tampered));
await page.getByRole('button', { name: 'Importeer savegame' }).click();
check('Gemanipuleerde export (controlesom) wordt geweigerd', (await text(page)).includes('Controlesom'));
await page.locator('.overlay textarea').fill(exported);
await page.getByRole('button', { name: 'Importeer savegame' }).click();
await page.waitForTimeout(200);
check('Geldige import voegt een kopie toe', (await page.locator('.list .card').count()) === 2);
check('Geen horizontaal scrollen in savegames', await noHScroll(page));
await page.screenshot({ path: path.join(out, 'saves.png') });
// Verwijderen
await page.locator('.list .card').nth(1).locator('.btn-danger').click();
await page.getByRole('button', { name: 'Verwijderen' }).last().click();
await page.waitForTimeout(200);
check('Savegame verwijderen werkt', (await page.locator('.list .card').count()) === 1);

// ---- Willekeurig leven + moeilijkheidsgraden ----
await page.evaluate(() => window.__lu.go('menu'));
await page.waitForSelector('.menu-hero');
await page.locator('.menu-item', { hasText: 'Nieuw leven' }).click();
await page.locator('.opt', { hasText: 'Willekeurig leven' }).click();
await page.locator('.opt', { hasText: 'Hardcore' }).click();
await page.getByRole('button', { name: 'Volgende' }).click();
check('Willekeurig personage wordt getoond', (await text(page)).includes('Jouw willekeurige leven'));
await page.getByRole('button', { name: 'Opnieuw dobbelen' }).click();
await page.getByRole('button', { name: 'Start leven' }).click();
await page.waitForSelector('.hud');
check('Hardcore: geen terugdraaien-knop', (await page.locator('button', { hasText: 'Terugdraaien' }).count()) === 0);
const diff = await page.evaluate(() => window.__lu.session.state.difficulty);
check('Moeilijkheidsgraad hardcore opgeslagen', diff === 'hard');

// Hardcore: simuleer tot de dood en controleer permanente dood
let died = false;
// Spoel het personage op naar hoge leeftijd zodat de dood via de UI snel getest wordt
await page.evaluate(() => { const s = window.__lu.session.state; s.ageM = 12 * 99; s.stats.health = 15; s.edu.level = 1; s.edu.stage = 'done'; });
for (let i = 0; i < 140 && !died; i++) {
  if (await page.locator('.overlay .choice').count()) { await resolvePending(); continue; }
  if (await page.locator('.overlay').count()) { await resolvePending(); continue; }
  const btnYear = page.getByRole('button', { name: '+1 jaar' });
  if (!(await btnYear.count())) { died = true; break; }
  await btnYear.click();
  await page.waitForTimeout(40);
  died = (await state()).dead;
}
died = died || (await state()).dead;
check('Hardcore: personage overlijdt uiteindelijk', died);
if (died) {
  await page.waitForTimeout(700);
  check('Levensoverzicht verschijnt na overlijden', (await text(page)).includes('Overleden'));
  await page.screenshot({ path: path.join(out, 'death.png') });
  await page.keyboard.press('Escape');
  await page.locator('.overlay').first().click({ position: { x: 5, y: 5 } }).catch(() => {});
  check('Na overlijden geen +1 maand-knoppen', (await page.getByRole('button', { name: '+1 maand' }).count()) === 0);
}

// ---- Makkelijk: terugdraaien ----
await page.evaluate(() => window.__lu.go('menu'));
await page.locator('.menu-item', { hasText: 'Nieuw leven' }).click();
await page.locator('.opt', { hasText: 'Willekeurig leven' }).click();
await page.locator('.opt', { hasText: 'Makkelijk' }).click();
await page.getByRole('button', { name: 'Volgende' }).click();
await page.getByRole('button', { name: 'Start leven' }).click();
await page.waitForSelector('.hud');
await page.getByRole('button', { name: '+1 jaar' }).click();
await resolvePending();
const ageAfter = (await state()).ageM;
const undoBtn = page.locator('button', { hasText: 'Terugdraaien' });
check('Makkelijk: terugdraaien beschikbaar', (await undoBtn.count()) === 1);
if (await undoBtn.count()) {
  await undoBtn.click();
  await page.waitForTimeout(150);
  const ageUndone = (await state()).ageM;
  check('Terugdraaien herstelt eerdere toestand', ageUndone < ageAfter, `${ageAfter} → ${ageUndone}`);
}

// ---- Instellingen: grotere tekst ----
await page.evaluate(() => window.__lu.go('settings'));
await page.locator('.opt', { hasText: 'Grotere tekst' }).click();
check('Instelling "Grotere tekst" werkt', await page.evaluate(() => document.documentElement.classList.contains('big')));
check('Geen horizontaal scrollen met grote tekst', await noHScroll(page));
await page.locator('.opt', { hasText: 'Grotere tekst' }).click();

// ---- Offline ----
await page.evaluate(() => window.__lu.go('menu'));
const swReady = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready; return !!r.active; });
check('Service worker actief', swReady);
await page.waitForTimeout(1500);
const cacheCount = await page.evaluate(async () => { const k = await caches.keys(); const c = await caches.open(k[0]); return (await c.keys()).length; });
check('Cache gevuld met app-bestanden', cacheCount >= 50, String(cacheCount));
await ctx.setOffline(true);
await page.reload();
await page.waitForSelector('.menu-hero', { timeout: 8000 }).then(() => check('Offline herladen werkt (na installatie)', true), () => check('Offline herladen werkt (na installatie)', false));
await page.locator('.menu-item', { hasText: 'Nieuw leven' }).click().catch(() => {});
await ctx.setOffline(false);

// ---- Schermformaten ----
const sizes = [[320, 568], [375, 667], [390, 844], [430, 932], [768, 1024], [1024, 768]];
for (const [w, hgt] of sizes) {
  const c2 = await browser.newContext({ viewport: { width: w, height: hgt }, deviceScaleFactor: 2, isMobile: w < 800, hasTouch: true });
  const p = await c2.newPage();
  attach(p);
  await p.goto(BASE);
  await p.waitForSelector('.menu-hero');
  let ok = await noHScroll(p);
  await p.screenshot({ path: path.join(out, `menu-${w}x${hgt}.png`) });
  await p.locator('.menu-item', { hasText: 'Nieuw leven' }).click();
  await p.locator('.opt', { hasText: 'Willekeurig leven' }).click();
  await p.getByRole('button', { name: 'Volgende' }).click();
  await p.getByRole('button', { name: 'Start leven' }).click();
  await p.waitForSelector('.hud');
  for (const tab of ['Leven', 'Doen', 'Mensen', 'Carrière', 'Geld']) {
    await p.locator('.nav button', { hasText: tab }).click();
    await p.waitForTimeout(100);
    ok = ok && (await noHScroll(p));
    // knoppen onder navigatie bereikbaar: bottom-actions en nav binnen viewport
    const vis = await p.evaluate(() => { const n = document.querySelector('.nav').getBoundingClientRect(); const a = document.querySelector('.bottom-actions').getBoundingClientRect(); return n.bottom <= innerHeight + 1 && a.bottom <= n.top + 1; });
    ok = ok && vis;
  }
  await p.locator('.nav button', { hasText: 'Leven' }).click();
  await p.screenshot({ path: path.join(out, `game-${w}x${hgt}.png`) });
  check(`Schermformaat ${w}×${hgt}: geen horizontaal scrollen, nav en acties zichtbaar`, ok);
  await c2.close();
}

const real = errors.filter((e) => !/favicon/.test(e) && !/ERR_INTERNET_DISCONNECTED/.test(e));
check('Geen console- of paginafouten', real.length === 0, real.slice(0, 5).join(' | '));

await browser.close();
server.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} UI-controles geslaagd`);
process.exit(failed.length ? 1 : 0);
