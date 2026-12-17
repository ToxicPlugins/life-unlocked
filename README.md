# Life Unlocked

> **Jouw leven. Jouw keuzes. Geen grenzen.**

Life Unlocked is een Nederlandstalige levenssimulator voor je telefoon. Je wordt geboren, groeit op, leert, werkt, bouwt relaties en maakt keuzes — tot het einde. Het spel draait volledig in de browser als **Progressive Web App (PWA)**, is geoptimaliseerd voor iPhone/Safari en werkt na de eerste keer laden ook **offline**.

**Versie: V0.1.0** (zie [CHANGELOG.md](CHANGELOG.md) en [ROADMAP.md](ROADMAP.md))

Geen advertenties, geen microtransacties, geen account, geen server: alle gegevens blijven lokaal op jouw apparaat.

## Wat zit er in V0.1.0?

- **Hoofdmenu**: nieuw leven, leven voortzetten, savegames beheren, instellingen, statistieken, updategeschiedenis.
- **Personagecreatie**: *Vrije start* (naam, geslacht, geboorteland en -plaats, geboortejaar, financiële situatie van de familie, talenten, persoonlijkheid, uiterlijk en intelligentie) of *Willekeurig leven* (volledig gegenereerd, inclusief familie).
- **Drie moeilijkheidsgraden**: Makkelijk (minder tegenslagen, meer inkomen, drie keer terugdraaien), Normaal, Hardcore (zware gevolgen en permanente dood).
- **Levenssimulatie**: knoppen **+1 maand** en **+1 jaar** (intern 12 maanden). Gebeurtenissen die een keuze vragen onderbreken de simulatie. Veroudering en overlijden zijn ingebouwd.
- **Statistieken**: gezondheid, geluk, intelligentie, uiterlijk, energie, conditie en geld — eigenschappen en keuzes hebben echt effect.
- **Familie en relaties**: ouders, broers/zussen, vrienden en partner met eigen namen, leeftijden, eigenschappen en bandsterkte. Praten, tijd doorbrengen, ruzie maken, cadeaus geven, daten en trouwen.
- **Onderwijs en werk**: basisschool, middelbare school, vervolgonderwijs (8 richtingen), bijbanen, solliciteren, salaris en promotie, werkloosheid en bijstand, pensioen.
- **Financiën**: bankrekening, maandelijkse inkomsten en uitgaven, wonen en levensstijl, transactiegeschiedenis.
- **82 gebeurtenissen** voor alle levensfasen, een mix van realistisch en absurd, plus 20 sfeermeldingen.
- **Savegames**: meerdere levens, autosave, versies met migraties, export en import (bestand of tekst) met controlesom.
- **Taalsysteem**: Nederlands standaard; extra talen toevoegen is een kwestie van één bestand (zie CLAUDE.md).

## Spelen op je iPhone

1. Open de GitHub Pages-link in **Safari**.
2. Tik op **Delen** → **Zet op beginscherm**.
3. Start Life Unlocked vanaf je beginscherm. Na de eerste keer laden werkt het ook zonder internet.

> Savegames staan in de lokale opslag van de browser/app. Wis je websitegegevens, dan verdwijnen ze. Gebruik **Menu → Exporteren** voor een back-up.

## Lokaal draaien en testen

Vereist Node.js 20+. Er zijn geen afhankelijkheden.

```bash
node tools/serve.mjs 8080 /life-unlocked/   # open http://localhost:8080/life-unlocked/
npm test                                      # unit- en integratietests (Node)
npm run ui-test                               # UI-test met Playwright/Chromium (optioneel, vereist playwright)
node tools/update-sw.mjs                      # precache-lijst van de service worker bijwerken na het toevoegen van bestanden
node tools/make-icons.mjs                     # PNG-iconen opnieuw genereren uit icons/*.svg
```

## Publiceren via GitHub Pages

1. Voeg de wijzigingen samen met `main` (zie de pull request).
2. Ga in GitHub naar **Settings → Pages**.
3. Kies bij *Build and deployment* **Deploy from a branch**, branch **main**, map **/ (root)** en klik op **Save**.
4. Na een minuut staat het spel op `https://<gebruikersnaam>.github.io/life-unlocked/`.

Alle paden in het project zijn relatief, dus het subpad `/life-unlocked/` werkt zonder aanpassingen. Het bestand `.nojekyll` zorgt dat GitHub Pages alles ongewijzigd serveert.

## Projectstructuur

Zie [CLAUDE.md](CLAUDE.md) voor architectuur, ontwikkelregels en hoe je nieuwe functies, gebeurtenissen en talen toevoegt.
