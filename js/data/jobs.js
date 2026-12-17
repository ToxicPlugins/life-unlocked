// pay = bruto maandsalaris bij loonniveau 1.0 (Nederland). edu: 0 geen, 1 middelbaar diploma, 2 vervolgopleiding.
// field: vereiste studierichting bij edu 2. part: bijbaan (past naast school). next: promotie-vervolgbaan.
export const JOBS = {
  krantenwijk: { pay: 90, minAge: 13, maxAge: 17, edu: 0, part: true },
  supermarkt_vak: { pay: 380, minAge: 15, edu: 0, part: true },
  bezorger: { pay: 520, minAge: 16, edu: 0, part: true },
  horeca_bediening: { pay: 480, minAge: 16, edu: 0, part: true },
  ballonnenartiest: { pay: 320, minAge: 16, edu: 0, part: true },
  bijles: { pay: 420, minAge: 17, edu: 1, part: true },
  kassamedewerker: { pay: 1900, minAge: 16, edu: 0, next: 'teamleider_winkel' },
  teamleider_winkel: { pay: 2600, minAge: 21, edu: 0, promoOnly: true },
  magazijnmedewerker: { pay: 1950, minAge: 16, edu: 0 },
  schoonmaker: { pay: 1800, minAge: 16, edu: 0 },
  bouwvakker: { pay: 2300, minAge: 17, edu: 0, next: 'uitvoerder' },
  uitvoerder: { pay: 3400, minAge: 25, edu: 0, promoOnly: true },
  chauffeur: { pay: 2200, minAge: 18, edu: 0 },
  kok: { pay: 2100, minAge: 16, edu: 0, next: 'chef_kok' },
  chef_kok: { pay: 3200, minAge: 24, edu: 0, promoOnly: true },
  kaasproever: { pay: 2000, minAge: 18, edu: 0 },
  administratief: { pay: 2400, minAge: 18, edu: 1, next: 'kantoormanager' },
  kantoormanager: { pay: 4200, minAge: 28, edu: 1, promoOnly: true },
  verkoper: { pay: 2300, minAge: 18, edu: 1, next: 'filiaalmanager' },
  filiaalmanager: { pay: 3600, minAge: 26, edu: 1, promoOnly: true },
  kapper: { pay: 2100, minAge: 18, edu: 1 },
  monteur: { pay: 2600, minAge: 18, edu: 1 },
  beveiliger: { pay: 2200, minAge: 18, edu: 1 },
  verpleegkundige: { pay: 3000, minAge: 21, edu: 2, field: 'zorg', next: 'afdelingshoofd' },
  afdelingshoofd: { pay: 4300, minAge: 30, edu: 2, field: 'zorg', promoOnly: true },
  docent: { pay: 3100, minAge: 22, edu: 2, field: 'onderwijs', next: 'schoolleider' },
  schoolleider: { pay: 5000, minAge: 33, edu: 2, field: 'onderwijs', promoOnly: true },
  programmeur: { pay: 3800, minAge: 21, edu: 2, field: 'ict', next: 'lead_dev' },
  lead_dev: { pay: 5600, minAge: 28, edu: 2, field: 'ict', next: 'cto', promoOnly: true },
  cto: { pay: 8500, minAge: 34, edu: 2, field: 'ict', promoOnly: true },
  ingenieur: { pay: 3700, minAge: 22, edu: 2, field: 'techniek', next: 'projectleider' },
  projectleider: { pay: 5200, minAge: 30, edu: 2, field: 'techniek', promoOnly: true },
  accountant: { pay: 3500, minAge: 22, edu: 2, field: 'zakelijk', next: 'financieel_directeur' },
  financieel_directeur: { pay: 7000, minAge: 35, edu: 2, field: 'zakelijk', promoOnly: true },
  marketeer: { pay: 3000, minAge: 21, edu: 2, field: 'zakelijk', next: 'marketingdirecteur' },
  marketingdirecteur: { pay: 5500, minAge: 32, edu: 2, field: 'zakelijk', promoOnly: true },
  jurist: { pay: 4000, minAge: 24, edu: 2, field: 'recht', next: 'advocaat_partner' },
  advocaat_partner: { pay: 8000, minAge: 36, edu: 2, field: 'recht', promoOnly: true },
  arts: { pay: 5200, minAge: 26, edu: 2, field: 'geneeskunde', next: 'specialist' },
  specialist: { pay: 9500, minAge: 36, edu: 2, field: 'geneeskunde', promoOnly: true },
  grafisch_ontwerper: { pay: 2800, minAge: 20, edu: 2, field: 'creatief', next: 'art_director' },
  art_director: { pay: 4800, minAge: 30, edu: 2, field: 'creatief', promoOnly: true },
};

export const JOB_IDS = Object.keys(JOBS);

// Studierichtingen (vervolgonderwijs). tuition = collegegeld per maand bij prijsniveau 1.0.
export const FIELDS = {
  zorg: { years: 4, tuition: 180, minIntel: 0, minGrades: 0 },
  techniek: { years: 4, tuition: 200, minIntel: 0, minGrades: 0 },
  ict: { years: 4, tuition: 200, minIntel: 0, minGrades: 0 },
  zakelijk: { years: 3, tuition: 170, minIntel: 0, minGrades: 0 },
  onderwijs: { years: 4, tuition: 160, minIntel: 0, minGrades: 0 },
  creatief: { years: 3, tuition: 150, minIntel: 0, minGrades: 0 },
  recht: { years: 5, tuition: 260, minIntel: 55, minGrades: 0 },
  geneeskunde: { years: 6, tuition: 320, minIntel: 65, minGrades: 65 },
};
export const FIELD_IDS = Object.keys(FIELDS);

export const STAGE_YEARS = { primary: 6, secondary: 6 };
export const PASS_MARK = { primary: 35, secondary: 45, higher: 50 };
