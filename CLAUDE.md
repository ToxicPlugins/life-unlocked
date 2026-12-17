# CLAUDE.md – Ontwikkelgids Life Unlocked

Nederlandstalige levenssimulator als PWA. Huidige versie: **V0.1.0**. Alleen deze repository (`ToxicPlugins/life-unlocked`) mag worden aangepast. Geen betaalde API's, databases, hosting, advertenties of microtransacties. Geen runtime-afhankelijkheden: puur HTML5, CSS en ES-modules.

## Architectuur

```
index.html, manifest.webmanifest, sw.js   PWA-schil (alle paden relatief → werkt onder /life-unlocked/)
css/styles.css                            Eén stylesheet, donker thema met groene accenten, safe-area variabelen
icons/                                    SVG-bronnen + gegenereerde PNG's (tools/make-icons.mjs)
js/version.js                             VERSION, SAVE_VERSION, APP_ID
js/core/        rng.js (seedbare RNG; staat in state.rng), util.js, i18n.js (vertaalsysteem),
                storage.js (savegames, export/import, instellingen, profiel), migrations.js (versies + validatie)
js/data/        Pure data: countries, names, traits, jobs (+ studierichtingen), events (mechanica), changelog
js/i18n/        nl.js (UI-tekst), nl.events.js (gebeurtenisteksten + sfeer), index.js (registreert talen)
js/sim/         GAMEPLAYLOGICA (geen DOM, geen localStorage): state, engine, events, people, finance,
                education, work, actions, mortality, difficulty, log
js/game/        session.js – koppelt sim + storage (autosave, terugdraaien, profielstatistieken)
js/ui/          DOM-laag: dom.js (h()), icons.js, app.js (router, sheets, toasts), parts.js, pwa.js, screens/*
tests/          Node-tests (node:test) + tests/ui/ui-smoke.mjs (Playwright)
tools/          serve.mjs, update-sw.mjs, make-icons.mjs
```

### Scheiding van verantwoordelijkheden
- **Gameplay** (`js/sim`) is DOM-vrij en wordt in Node getest. Mutaties lopen via functies die `{ ok, why }` teruggeven; `why` is altijd een vertaalsleutel.
- **Interface** (`js/ui`) leest de state en roept sim-functies aan via `session.act(fn)` (maakt snapshot voor terugdraaien en slaat op).
- **Gebeurtenissen**: mechanica in `data/events.js`, tekst in `i18n/nl.events.js` (zelfde `id`, zelfde volgorde van keuzes en uitkomsten — een test controleert dit).
- **Vertalingen**: alle zichtbare tekst via `t('sleutel', {param})`. Geen hardcoded Nederlands in `js/ui` of `js/sim`.
- **Opslag**: uitsluitend via `core/storage.js` (injecteerbare backend, valt terug op geheugen als localStorage geblokkeerd is).

### Simulatiecyclus (`sim/engine.js → tickMonth`)
Leeftijd +1 maand → actiepunten herstellen → verjaardag → statistieken (`tickStats`) → financiën (`processMonth`) → onderwijs → werk → relaties → overlijden van naasten → overlijden speler → systeemkeuzes (diploma, pensioen) → willekeurige gebeurtenis of sfeerbericht. `advance(state, holder, n)` zet `state.remaining` en draait `run()`; die stopt zodra `state.pending` gezet is of het personage overleden is. Na een keuze hervat `session.resume()`.

### RNG en determinisme
`rngOf(state)` gebruikt `state.rng` als status. Dezelfde seed + dezelfde keuzes = hetzelfde leven. Gebruik nooit `Math.random()` in `js/sim`.

## Savegames
- `state.v` = `SAVE_VERSION` (js/version.js). Bij elke structuurwijziging: verhoog `SAVE_VERSION`, voeg een migratie `migrations[oudeVersie]` toe in `core/migrations.js`, test die in `tests/storage.test.mjs`.
- `ensureDefaults()` vult ontbrekende velden aan. `validateSave()` weigert onbruikbare saves.
- Export = `{ app, format, gameVersion, exportedAt, checksum, save }`. Import maakt altijd een **nieuwe kopie** (nooit overschrijven), controleert app-id, controlesom, versie (nieuwere versie wordt geweigerd) en structuur.
- Logregels worden als reeds vertaalde tekst opgeslagen (taalwissel vertaalt oude regels niet; bewuste keuze in V0.1.0).

## Ontwikkelregels
1. Alleen werken in deze repo; geen force-push; werk op een ontwikkelbranch en maak een pull request naar `main`.
2. Houd `VERSION` (js/version.js), `CACHE_VERSION` (sw.js), `package.json`, `CHANGELOG.md` en `js/data/changelog.js` gelijk.
3. Nieuw bestand onder `css/`, `js/`, `icons/`? Draai `node tools/update-sw.mjs` (een test faalt anders).
4. Gebruik relatieve paden (`./`, `../`), nooit `/pad`. Test onder het subpad: `node tools/serve.mjs 8080 /life-unlocked/`.
5. Mobiel eerst: knoppen ≥ 44 px, safe-area-insets gebruiken, geen horizontaal scrollen, inputs ≥ 16 px (voorkomt iOS-zoom).
6. Voeg geen uitgebreide systemen uit de roadmap toe vóór hun versie. Bouw wel aansluitpunten (zie ROADMAP.md).
7. Balans: wijzig getallen alleen met een test of simulatiecontrole (`tests/sim.test.mjs` bevat levensduur- en geldchecks).
8. Foutafhandeling: nooit crashen op ongeldige invoer of volle opslag; toon een vertaalde melding.

## Toevoegen
- **Gebeurtenis**: voeg `ev(...)` toe in `data/events.js` en een `X(...)`-blok in `i18n/nl.events.js`. Kansen per keuze sommeren tot 1; de eerste uitkomst is de "goede". Eenmalig is standaard; herhaalbaar met `cd` (maanden).
- **Taal**: kopieer `js/i18n/nl.js` en `nl.events.js` naar `<code>.js`/`<code>.events.js`, registreer in `js/i18n/index.js` (`registerLanguage`). Ontbrekende sleutels vallen terug op Nederlands.
- **Baan / studierichting**: `data/jobs.js` + vertaalsleutel `job.<id>` / `field.<id>` (+ `.desc`). `tests/content.test.mjs` controleert volledigheid.
- **Actie/activiteit**: functie in `sim/actions.js`, knop in de betreffende `ui/screens/tab-*.js`, sleutels in `nl.js`.

## Tests
```bash
npm test          # node --test tests/*.test.mjs   (core, opslag, simulatie, acties, inhoud, PWA)
npm run ui-test   # Playwright; start zelf een server onder /life-unlocked/ en maakt schermafbeeldingen in tests/ui/out/
```
Rapporteer eerlijk welke tests daadwerkelijk zijn uitgevoerd. Handmatig op een echte iPhone controleren blijft nodig voor: installeren op beginscherm, Safari-gedrag bij bestandsdownload, safe-area op apparaten met notch.
