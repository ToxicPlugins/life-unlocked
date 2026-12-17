// Moeilijkheidsparameters. neg = schaal van negatieve effecten, income = inkomsten, cost = uitgaven,
// death = sterftemultiplier, luck = verschuiving van kans op het "goede" resultaat bij gebeurtenissen.
export const DIFFICULTY = {
  easy: { neg: 0.6, income: 1.2, cost: 0.9, death: 0.6, luck: 0.1, undos: 3, apMax: 4, eventRate: 0.85 },
  normal: { neg: 1, income: 1, cost: 1, death: 1, luck: 0, undos: 0, apMax: 3, eventRate: 1 },
  hard: { neg: 1.4, income: 0.85, cost: 1.1, death: 1.5, luck: -0.1, undos: 0, apMax: 3, eventRate: 1.2 },
};
export const DIFFICULTY_IDS = Object.keys(DIFFICULTY);
export const diffOf = (state) => DIFFICULTY[state.difficulty] || DIFFICULTY.normal;
