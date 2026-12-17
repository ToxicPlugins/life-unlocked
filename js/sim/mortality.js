// Jaarlijkse sterftekans per leeftijd (grofweg westerse levensverwachting ~80). Log-lineair geïnterpoleerd.
const TABLE = [
  [0, 0.005], [1, 0.0004], [10, 0.00012], [18, 0.0004], [25, 0.0008], [35, 0.0013], [45, 0.003],
  [55, 0.008], [65, 0.017], [75, 0.045], [85, 0.12], [95, 0.28], [105, 0.5], [115, 0.9],
];

export function annualMortality(age) {
  if (age <= 0) return TABLE[0][1];
  for (let i = 1; i < TABLE.length; i++) {
    const [a1, p1] = TABLE[i];
    if (age <= a1) {
      const [a0, p0] = TABLE[i - 1];
      const f = (age - a0) / (a1 - a0);
      return Math.exp(Math.log(p0) + (Math.log(p1) - Math.log(p0)) * f);
    }
  }
  return 0.95;
}

// Maandelijkse kans: jaarkans omgezet naar maand, gewijzigd door gezondheid en moeilijkheidsgraad.
export function monthlyDeathChance(age, health = 60, mult = 1) {
  let q = annualMortality(age) * mult;
  if (health < 40) q *= 1 + (40 - health) / 12;
  else if (health > 75) q *= 0.8;
  q = Math.min(0.99, q);
  return 1 - Math.pow(1 - q, 1 / 12);
}

export function causeOfDeath(rng, age, health) {
  if (health <= 0) return 'cause.health';
  if (age < 1) return 'cause.infant';
  if (age < 18) return rng.pick(['cause.accident', 'cause.illness']);
  if (age < 45) return rng.pick(['cause.accident', 'cause.illness', 'cause.illness']);
  if (age < 80) return rng.pick(['cause.heart', 'cause.cancer', 'cause.stroke', 'cause.illness']);
  return rng.pick(['cause.old', 'cause.old', 'cause.heart', 'cause.pneumonia']);
}
