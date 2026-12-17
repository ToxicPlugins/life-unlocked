# Roadmap

Deze uitbreidingen zijn **gepland maar nog niet geprogrammeerd**. V0.1.0 bevat alleen de basis; de bestaande systemen zijn zo opgezet dat deze uitbreidingen erop kunnen aansluiten (zie "Aansluitpunten").

## V0.2.0 – Economie
Dynamische economie, inflatie, banken, aandelen, cryptovaluta, schulden, hypotheken en economische crises.
- *Aansluitpunt:* `sim/finance.js` (`addTx`, `spend`, `incomeLines`, `expenseLines`, `processMonth`) en `state.bank`.

## V0.3.0 – Carrières en ondernemen
Uitgebreide carrières, ondernemingen, personeel en bedrijfsimperiums.
- *Aansluitpunt:* `data/jobs.js` (promotieladders via `next`) en `sim/work.js`.

## V0.4.0 – Misdaad en rechtspraak
Fictieve criminaliteit, criminele organisaties, politie, rechtszaken en uitgebreid gevangenisleven.

## V0.5.0 – Bezit en verzamelen
Vastgoed, auto's, horloges, sieraden, verzamelkaarten, grading, zeldzaamheden, veilingen, pandjeshuizen, inventaris en verzekeringen.
- *Aansluitpunt:* een nieuw `state.inventory` en uitgaven via `finance.spend`.

## V0.6.0 – Dynastieën
Familiedynastieën, stambomen, testamenten, erfenissen, familiebedrijven en generatievermogen.
- *Aansluitpunt:* `sim/people.js` (personen hebben al `bM`, `rel`, `traits`) en doorgeven van een levensstatus aan een nakomeling.

## V0.7.0 – Roem
Professionele sport, muziek, acteurs, influencers, fans, sponsors en beroemdheid.

## V0.8.0 – Politiek
Politiek, verkiezingen, koningshuizen, presidentschap en landen besturen.

## V0.9.0 – Wereldsimulatie
Uitgebreide wereldsimulatie, technologische ontwikkelingen, wereldgebeurtenissen en sandboxmodus.
- *Aansluitpunt:* `calYear()` en jaar-gebonden gebeurtenissen (`yr` in `data/events.js`).

## V1.0.0 – Integratie
Volledige integratie, balans, optimalisatie en stabiliteit.

## Technische wensen (verspreid over versies)
- Extra talen (Engels, Duits) via `js/i18n/<code>.js`.
- Gebeurtenissen met persistente gevolgen (ketens).
- Uitgebreidere automatische UI-tests in CI.
