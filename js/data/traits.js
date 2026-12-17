// Persoonlijkheid en talenten. Effecten worden in de simulatie gebruikt (zie sim/*).
//  - social: kans op vrienden/dates   - study: schoolprestaties   - work: werkprestaties
//  - risk: gewaagde keuzes pakken beter/slechter uit   - thrift: uitgaven   - mood: basisgeluk   - temper: ruzie-gevoeligheid
export const TRAITS = {
  vriendelijk: { social: 0.15, mood: 2 },
  ambitieus: { work: 8, study: 2, promo: 0.02 },
  lui: { work: -8, study: -6, energyDrain: 0.5 },
  creatief: { study: 0, creative: 1 },
  avontuurlijk: { risk: 1, mood: 1 },
  voorzichtig: { risk: -1, healthRisk: -0.2 },
  sociaal: { social: 0.25 },
  introvert: { social: -0.2, study: 2 },
  humeurig: { mood: -3, temper: 1 },
  optimistisch: { mood: 5 },
  studieus: { study: 8 },
  zuinig: { thrift: 0.85 },
  roekeloos: { risk: 2, healthRisk: 0.35, mood: 1 },
  eerlijk: { rep: 1 },
  sluw: { work: 3, risk: 1 },
};
export const TRAIT_IDS = Object.keys(TRAITS);

export const TALENTS = {
  muziek: { stat: null },
  sport: { fitness: 6 },
  wiskunde: { intel: 4, field: 'techniek' },
  taal: { intel: 3 },
  kunst: { looks: 0, field: 'creatief' },
  sociaal: { social: 0.15 },
  techniek: { intel: 2, field: 'ict' },
  koken: {},
  humor: { social: 0.1 },
  ondernemen: { work: 3, field: 'zakelijk' },
};
export const TALENT_IDS = Object.keys(TALENTS);

export const traitMod = (traits, key, def = 0) =>
  (traits || []).reduce((sum, id) => sum + ((TRAITS[id] && TRAITS[id][key]) || 0), def);

export const WEALTH = ['arm', 'laag', 'middel', 'hoog', 'rijk'];
// maandelijkse zakgeld-basis (€) per welvaartsniveau en startkapitaal bij 18 jaar
export const WEALTH_POCKET = [4, 8, 15, 30, 70];
export const WEALTH_GIFT18 = [0, 150, 800, 4000, 20000];
