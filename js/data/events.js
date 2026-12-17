// Mechanica van gebeurtenissen. Teksten staan in js/i18n/nl.events.js (zelfde id, zelfde volgorde van keuzes/uitkomsten).
//
// ev(id, [minLeeftijd, maxLeeftijd], opties, [keuzes])
//   opties: needs: vereisten (zie NEEDS in sim/events.js), cd: herhaalbaar na X maanden (anders eenmalig),
//           w: gewicht, yr: [vanaf jaar, tot jaar], req: (state)=>bool
// c(uitkomsten, opties) — uitkomsten: fx-object (zeker) óf [[kans, fx], ...]; bij meerdere uitkomsten is de EERSTE de "goede".
//   opties: cost (€, wordt afgeschreven, keuze uitgeschakeld bij te weinig saldo), skill ('intel'|'looks'|'fitness'|'trait:<naam>')
// fx: health happy intel looks energy fitness (±), money (±€), grades perf (±), rel:{mother,father,sibling,friend,partner,family},
//     friend:1 date:1 sib:1 lose:'friend' flag:'x' hire:1 fired:1 quit:1 raise:0.1 housing:'room'
const ev = (id, age, opts, ch) => ({ id, age, w: 1, ...opts, ch });
const c = (o, opts = {}) => ({ o: Array.isArray(o) ? o : [[1, o]], ...opts });

export const EVENTS = [
  // ---- Baby & peuter ----
  ev('first_word', [1, 2], { needs: ['mother'], w: 3 }, [c({ happy: 2, rel: { mother: 8 } }), c({ happy: 2, rel: { father: 8 } }), c({ intel: 3, happy: 2 })]),
  ev('first_steps', [1, 2], { w: 3 }, [c([[0.85, { fitness: 3, happy: 2 }], [0.15, { health: -3, happy: -2 }]]), c({ happy: 1, fitness: 1 }), c([[0.5, { fitness: 5, happy: 4 }], [0.5, { health: -6, happy: -3 }]])]),
  ev('toddler_tantrum', [2, 4], { needs: ['mother'] }, [c({ happy: 3, rel: { mother: -5 } }), c({ happy: -1, rel: { mother: 3 } }), c([[0.5, { happy: 5, health: -1 }], [0.5, { happy: -2, health: -2 }]])]),
  ev('imaginary_friend', [3, 5], {}, [c({ happy: 4, intel: 1 }), c({ happy: -1 }), c({ happy: 3, intel: 2, flag: 'imaginary_boss' })]),
  ev('baby_cold', [0, 3], { cd: 24 }, [c([[0.85, { health: -2, rel: { mother: 3 } }], [0.15, { health: -8 }]]), c([[0.6, { health: -1, fitness: 1 }], [0.4, { health: -6 }]])]),
  ev('pet_goldfish', [4, 9], {}, [c({ happy: 3 }), c({ happy: 3, flag: 'pet_name' }), c({ happy: -4, rel: { mother: -3 } })]),

  // ---- Kind ----
  ev('school_bully', [7, 13], { needs: ['student'] }, [c([[0.7, { happy: 3 }], [0.3, { happy: -4 }]]), c([[0.4, { happy: 2, fitness: 1 }], [0.6, { health: -6, happy: -5 }]]), c([[0.55, { happy: 5, friend: 1 }], [0.45, { happy: -6 }]], { skill: 'trait:sociaal' })]),
  ev('lost_tooth', [6, 9], {}, [c({ money: 5, happy: 2 }), c([[0.6, { money: 12, happy: 2 }], [0.4, { happy: -2 }]]), c({ happy: 1, intel: 1 })]),
  ev('lemonade_stand', [7, 12], {}, [c([[0.65, { money: 25, happy: 3 }], [0.35, { money: -5, happy: -2 }]]), c([[0.3, { money: 40, happy: 6, flag: 'lemonade_legend' }], [0.7, { money: -10, happy: -3, rel: { friend: -3 } }]]), c({ happy: 1 })]),
  ev('science_fair', [8, 12], { needs: ['student'] }, [c([[0.6, { intel: 2, happy: 3, grades: 3 }], [0.4, { happy: -1 }]]), c([[0.3, { intel: 4, happy: 6, grades: 5 }], [0.7, { health: -5, happy: 2, rel: { mother: -4 } }]]), c([[0.5, { grades: 2 }], [0.5, { grades: -4, happy: -3 }]])]),
  ev('school_play', [6, 12], { needs: ['student'] }, [c([[0.6, { happy: 6, looks: 1 }], [0.4, { happy: -4 }]], { skill: 'trait:sociaal' }), c({ happy: 1 }), c({ intel: 1, happy: 2 })]),
  ev('treehouse', [7, 12], {}, [c([[0.7, { happy: 5, fitness: 3 }], [0.3, { health: -8, happy: -2 }]]), c({ happy: 3 }), c({ happy: -1 })]),
  ev('sleepover', [7, 13], { needs: ['friend'] }, [c([[0.7, { happy: 6, energy: -5, rel: { friend: 10 } }], [0.3, { happy: -3, energy: -8, rel: { friend: -4 } }]]), c({ happy: -2, rel: { friend: -4 } })]),
  ev('cheat_test', [9, 17], { needs: ['student'] }, [c([[0.6, { grades: 6 }], [0.4, { grades: -8, happy: -3, rel: { mother: -4 } }]]), c({ grades: 4, energy: -6, intel: 1 }), c({ happy: 2, grades: -2, energy: 4 })]),
  ev('piano_lessons', [6, 12], {}, [c([[0.6, { intel: 2, happy: 2, flag: 'piano' }], [0.4, { happy: -3 }]], { cost: 60 }), c({ happy: 1 }), c({ happy: 4, rel: { mother: -6, father: -4 }, flag: 'drummer' })]),
  ev('lost_in_mall', [5, 9], {}, [c({ happy: 1, intel: 1 }), c({ happy: -2, rel: { mother: 2 } }), c([[0.5, { happy: 4 }], [0.5, { health: -3, happy: -3 }]])]),
  ev('hamster_weekend', [8, 11], {}, [c([[0.7, { happy: 4 }], [0.3, { happy: -5 }]]), c([[0.5, { happy: 5, friend: 1 }], [0.5, { happy: -4, grades: -1 }]])]),
  ev('swim_diploma', [6, 10], {}, [c({ fitness: 5, energy: -5, happy: 2 }), c({ happy: 2, fitness: 1 })]),
  ev('sibling_fight', [6, 15], { needs: ['sibling'], cd: 60 }, [c([[0.5, { happy: 1, rel: { sibling: -8 } }], [0.5, { health: -3, rel: { sibling: -10 } }]]), c({ rel: { sibling: 8 }, happy: 2 }), c({ rel: { sibling: -10, mother: 4 }, happy: -1 })]),
  ev('candy_money', [6, 11], {}, [c({ happy: 4, health: -1 }, { cost: 5 }), c({ happy: 1, flag: 'saver' }), c({ happy: 3, intel: 1 }, { cost: 5 })]),

  // ---- Tiener ----
  ev('first_crush', [12, 16], { needs: ['single'], w: 2 }, [c([[0.45, { happy: 8, date: 1 }], [0.55, { happy: -6 }]], { skill: 'looks' }), c([[0.35, { happy: 6, date: 1 }], [0.65, { happy: -3 }]]), c({ happy: -1 })]),
  ev('party_invite', [13, 17], {}, [c([[0.6, { happy: 6, friend: 1, energy: -5 }], [0.4, { health: -5, happy: -2, money: -20 }]]), c({ happy: -2 }), c([[0.8, { happy: 4 }], [0.2, { happy: -2 }]])]),
  ev('peer_smoking', [13, 17], {}, [c([[0.5, { health: -3, happy: 1, flag: 'smoker' }], [0.5, { health: -6, happy: -2 }]]), c({ happy: 1, fitness: 1 }), c([[0.4, { happy: 3, rel: { friend: 5 } }], [0.6, { rel: { friend: -5 } }]], { skill: 'intel' })]),
  ev('driving_lesson', [16, 18], {}, [c([[0.6, { happy: 8, flag: 'license' }], [0.4, { happy: -2, money: -150 }]], { cost: 500 }), c({ happy: 0 }), c([[0.5, { happy: 5, flag: 'license', rel: { father: 5 } }], [0.5, { happy: -3, health: -2 }]])]),
  ev('viral_video', [14, 60], { yr: [2010, 9999], cd: 120 }, [c([[0.15, { money: 200, happy: 8 }], [0.35, { happy: 3 }], [0.5, { happy: -6 }]]), c({ happy: 0 }), c([[0.3, { money: 80, happy: 4 }], [0.7, { happy: -5, rel: { friend: -5 } }]])]),
  ev('phone_ban', [12, 17], { needs: ['student'], yr: [2008, 9999] }, [c({ happy: -3, grades: 3, intel: 1 }), c([[0.5, { happy: 3 }], [0.5, { happy: -6, grades: -2 }]]), c([[0.3, { happy: 5, friend: 1 }], [0.7, { happy: -3 }]])]),
  ev('acne', [12, 16], {}, [c({ looks: 3, happy: 1 }, { cost: 40 }), c([[0.4, { looks: 1 }], [0.6, { looks: -4, happy: -3 }]]), c({ happy: 1 })]),
  ev('growth_spurt', [12, 15], {}, [c({ looks: 3, happy: 2, energy: -5 }), c({ fitness: 4, happy: 1 })]),
  ev('garage_band', [13, 17], {}, [c([[0.2, { happy: 8, friend: 1, money: 150 }], [0.8, { happy: 3, rel: { father: -3 } }]], { cost: 80 }), c({ happy: 0 }), c([[0.3, { happy: 7 }], [0.7, { happy: 2, looks: -2 }]])]),
  ev('parents_divorce', [8, 17], { needs: ['mother', 'father'] }, [c({ happy: -8, rel: { mother: 5, father: -8 } }), c({ happy: -8, rel: { father: 5, mother: -8 } }), c([[0.3, { happy: 2, flag: 'reconcile' }], [0.7, { happy: -10 }]])]),
  ev('prank_teacher', [12, 17], { needs: ['student'] }, [c([[0.5, { happy: 6, friend: 1 }], [0.5, { happy: -4, grades: -3, rel: { mother: -4 } }]]), c({ grades: 1 }), c([[0.5, { happy: 2 }], [0.5, { rel: { friend: -8 } }]])]),
  ev('exam_stress', [15, 18], { needs: ['student'] }, [c({ grades: 6, energy: -10, happy: -3 }), c({ energy: 8, happy: 3, grades: 1 }), c([[0.4, { grades: 3, happy: 4 }], [0.6, { grades: -2, happy: 1 }]])]),
  ev('bike_theft', [12, 17], {}, [c([[0.3, { happy: 4, fitness: 2 }], [0.7, { happy: -3, fitness: 2, energy: -5 }]]), c({ happy: 2 }, { cost: 60 }), c({ fitness: 3, happy: -2 })]),
  ev('school_trip', [12, 16], { needs: ['student'] }, [c([[0.7, { happy: 7, friend: 1 }], [0.3, { happy: 2, health: -3 }]], { cost: 150 }), c({ happy: -3 })]),
  ev('dye_hair', [13, 17], {}, [c([[0.5, { looks: 3, happy: 4 }], [0.5, { looks: -3, happy: -2 }]], { cost: 20 }), c({ happy: 0 })]),

  // ---- Jongvolwassene ----
  ev('lottery_ticket', [18, 90], { cd: 96 }, [c([[0.02, { money: 5000, happy: 15 }], [0.1, { money: 20, happy: 2 }], [0.88, { happy: -1 }]], { cost: 5 }), c({ happy: 0 })]),
  ev('festival', [18, 32], {}, [c([[0.7, { happy: 9, fitness: -1, energy: -10, friend: 1 }], [0.3, { happy: 3, health: -5 }]], { cost: 120 }), c({ happy: -1 }), c([[0.4, { happy: 7 }], [0.6, { health: -4, happy: 2, money: -30 }]])]),
  ev('roommate_chaos', [18, 35], { req: (s) => s.housing !== 'parents' }, [c({ happy: -2, energy: -5 }), c([[0.5, { happy: 2 }], [0.5, { happy: -4 }]]), c({ happy: 3 }, { cost: 300 })]),
  ev('dating_app', [18, 50], { needs: ['single'], yr: [2013, 9999] }, [c([[0.4, { happy: 6, date: 1 }], [0.6, { happy: -3 }]], { skill: 'looks' }), c([[0.15, { date: 1, happy: 8 }], [0.85, { happy: 2 }]]), c({ happy: 0 })]),
  ev('job_interview_chaos', [18, 60], { needs: ['nojob', 'notstudent'], cd: 36 }, [c([[0.5, { hire: 1, happy: 6 }], [0.5, { happy: -4 }]], { skill: 'intel' }), c([[0.4, { hire: 1, happy: 4 }], [0.6, { happy: -8 }]]), c([[0.5, { hire: 1 }], [0.5, { happy: -2 }]])]),
  ev('student_party', [18, 26], { needs: ['higher'] }, [c([[0.6, { happy: 8, friend: 1, grades: -2, energy: -8 }], [0.4, { happy: 2, health: -4, grades: -4 }]]), c({ grades: 4, happy: -2 })]),
  ev('backpacking', [18, 32], {}, [c([[0.8, { happy: 12, intel: 2, energy: -10 }], [0.2, { happy: 4, health: -8 }]], { cost: 800 }), c({ happy: 5, fitness: 4 }, { cost: 150 }), c({ happy: -2 })]),
  ev('crypto_friend', [20, 45], { needs: ['friend'], yr: [2013, 9999] }, [c([[0.3, { money: 1500, happy: 6 }], [0.7, { happy: -6 }]], { cost: 500 }), c({ rel: { friend: -3 } }), c([[0.4, { money: 120 }], [0.6, { happy: -1 }]], { cost: 50 })]),
  ev('moving_out', [18, 27], { req: (s) => s.housing === 'parents' }, [c({ happy: 5, housing: 'room' }, { cost: 300 }), c({ happy: -1, rel: { mother: 3 } })]),
  ev('marathon', [20, 55], {}, [c([[0.65, { fitness: 6, happy: 7, health: 2, energy: -15 }], [0.35, { fitness: 2, health: -6, happy: 2 }]]), c({ happy: 2 }, { cost: 30 }), c([[0.5, { happy: 4 }], [0.5, { happy: -6 }]])]),
  ev('tax_letter', [20, 75], { cd: 72 }, [c({ happy: -1 }, { cost: 250 }), c([[0.5, { happy: 2 }], [0.5, { money: -700, happy: -6 }]]), c([[0.3, { money: 100, happy: 3 }], [0.7, { happy: -2, energy: -4 }]], { skill: 'intel' })]),
  ev('wedding_invite', [22, 45], { needs: ['friend'], cd: 60 }, [c([[0.8, { happy: 6, rel: { friend: 8 } }], [0.2, { happy: 1, rel: { friend: 8 }, health: -2 }]], { cost: 150 }), c({ rel: { friend: -6 } }), c([[0.4, { happy: 9, rel: { friend: 5 } }], [0.6, { happy: -5, rel: { friend: -10 } }]])]),
  ev('car_breakdown', [18, 75], { req: (s) => !!s.flags.license, cd: 84 }, [c({ happy: -1 }, { cost: 300 }), c([[0.4, { happy: 3, intel: 1 }], [0.6, { money: -500, happy: -4 }]], { skill: 'intel' }), c({ fitness: 3, happy: -1 })]),
  ev('old_love_texts', [20, 45], { needs: ['single'] }, [c([[0.3, { happy: 4 }], [0.7, { happy: -7 }]]), c({ happy: 1 }), c({ happy: 2 })]),
  ev('gym_resolution', [18, 50], { cd: 60 }, [c([[0.4, { fitness: 8, health: 3 }], [0.6, { fitness: 1, happy: -2 }]], { cost: 40 }), c({ fitness: 3 }), c({ happy: 2, looks: 1 }, { cost: 80 })]),

  // ---- Volwassene ----
  ev('midlife_crisis', [38, 55], {}, [c({ happy: 9, looks: 2, flag: 'sportscar' }, { cost: 3000 }), c({ fitness: 5, happy: 3 }), c({ happy: 3 }, { cost: 200 })]),
  ev('promotion_offer', [25, 60], { needs: ['job'], cd: 60 }, [c([[0.7, { raise: 0.1, perf: 5, happy: 5, energy: -6 }], [0.3, { perf: -8, happy: -4, energy: -10 }]]), c({ happy: 1 }), c([[0.4, { raise: 0.18, happy: 6 }], [0.6, { perf: -5 }]], { skill: 'intel' })]),
  ev('layoff_rumor', [28, 62], { needs: ['job'], cd: 96 }, [c([[0.5, { happy: 2, perf: -2 }], [0.5, { happy: -3, perf: -6 }]]), c({ perf: 6, energy: -10 }), c([[0.8, { happy: 3 }], [0.2, { fired: 1 }]])]),
  ev('neighbor_dispute', [25, 70], {}, [c([[0.5, { happy: 5 }], [0.5, { money: -150, happy: -3 }]]), c([[0.7, { happy: 4, friend: 1 }], [0.3, { happy: 1 }]]), c({ happy: -1 })]),
  ev('health_checkup', [35, 75], { cd: 60 }, [c([[0.7, { health: 3 }], [0.3, { happy: -4, flag: 'warn' }]]), c([[0.85, {}], [0.15, { health: -6 }]]), c([[0.5, { happy: -5 }], [0.5, { happy: 0 }]])]),
  ev('school_reunion', [30, 55], {}, [c([[0.7, { happy: 6, friend: 1 }], [0.3, { happy: -4 }]]), c({ happy: 0 }), c([[0.5, { happy: 4 }], [0.5, { happy: -6 }]])]),
  ev('burnout', [28, 60], { needs: ['job'], cd: 120 }, [c({ energy: 20, happy: 4, perf: -5 }), c([[0.5, { perf: 4, energy: -15, health: -4 }], [0.5, { health: -10, happy: -8, perf: -6 }]]), c({ quit: 1, energy: 15, happy: 5 })]),
  ev('inheritance_uncle', [30, 70], {}, [c([[0.5, { money: 2500, happy: 6 }], [0.5, { happy: -3 }]]), c({ happy: 0 }), c([[0.7, { money: 2500, happy: 6 }], [0.3, { happy: -3 }]], { cost: 100 })]),
  ev('leaky_roof', [30, 75], { cd: 120 }, [c({ happy: -1 }, { cost: 600 }), c([[0.5, { happy: -2 }], [0.5, { money: -1500, happy: -6 }]]), c([[0.4, { happy: 3, intel: 1 }], [0.6, { health: -4, money: -800 }]], { skill: 'intel' })]),
  ev('pottery_hobby', [30, 65], {}, [c([[0.5, { happy: 6, intel: 1, flag: 'potter' }], [0.5, { happy: 2 }]], { cost: 120 }), c({ happy: 0 }), c([[0.4, { money: 200, happy: 5 }], [0.6, { happy: 1 }]], { cost: 50 })]),
  ev('office_party', [25, 60], { needs: ['job'], cd: 48 }, [c([[0.5, { happy: 7, perf: 3 }], [0.5, { happy: -6, perf: -4 }]]), c({ happy: 2, health: -1 }), c({ perf: -1, energy: 5 })]),
  ev('speeding_ticket', [18, 75], { req: (s) => !!s.flags.license, cd: 96 }, [c({ happy: -1 }, { cost: 120 }), c([[0.35, { happy: 3 }], [0.65, { money: -200, happy: -3 }]], { skill: 'intel' }), c([[0.2, { happy: 5 }], [0.8, { money: -120, happy: -1 }]])]),
  ev('sabbatical_idea', [35, 58], { needs: ['job'] }, [c({ happy: 12, energy: 25, quit: 1 }, { cost: 2000 }), c({ energy: 5, happy: 2 }), c({ happy: 1 })]),
  ev('bad_back', [35, 70], { cd: 96 }, [c({ health: 3, fitness: 1 }, { cost: 150 }), c([[0.5, {}], [0.5, { health: -6, fitness: -3 }]]), c({ health: 2, happy: 2 }, { cost: 400 })]),

  // ---- Senioren ----
  ev('senior_garden', [60, 90], {}, [c({ happy: 4, fitness: 2, health: 1 }), c({ happy: 3 }, { cost: 60 }), c([[0.4, { happy: 6 }], [0.6, { happy: -2, fitness: 1 }]])]),
  ev('bingo_champion', [62, 92], {}, [c([[0.15, { money: 300, happy: 9 }], [0.85, { happy: 3 }]], { cost: 10 }), c({ happy: 4, intel: 1 }), c({ happy: -1 })]),
  ev('fall_stairs', [65, 95], { cd: 60 }, [c({ health: -4, happy: -2 }), c([[0.6, { health: -3 }], [0.4, { health: -12, happy: -4 }]]), c({ health: -5, happy: 1 })]),
  ev('old_friend', [60, 90], { needs: ['friend'] }, [c({ rel: { friend: 12 }, happy: 5 }), c({ rel: { friend: 8 }, happy: 3 }), c({ rel: { friend: 3 } })]),
  ev('memoir', [62, 92], {}, [c([[0.2, { money: 400, happy: 8, intel: 1 }], [0.8, { happy: 4, intel: 1 }]]), c({ happy: 3 }, { cost: 500 }), c({ happy: 4 })]),
  ev('scam_call', [60, 92], { cd: 120 }, [c({ money: -900, happy: -8 }), c({ happy: 1 }), c([[0.5, { happy: 6 }], [0.5, { money: -100, happy: -2 }]], { skill: 'intel' })]),
  ev('bucket_list', [60, 85], {}, [c([[0.9, { happy: 12, fitness: 1, energy: -10 }], [0.1, { health: -15, happy: 5 }]], { cost: 250 }), c([[0.8, { happy: 8, fitness: 4, health: 2, energy: -12 }], [0.2, { health: -8 }]]), c({ happy: 2 })]),
  ev('friend_passes', [65, 95], { needs: ['friend'] }, [c({ happy: -6, lose: 'friend' }), c({ happy: -10, lose: 'friend' }), c({ happy: -2, lose: 'friend' })]),
  ev('senior_doctor', [60, 92], { cd: 48 }, [c([[0.7, { health: 5 }], [0.3, { health: -2, happy: -3 }]], { cost: 80 }), c([[0.3, { health: 2 }], [0.7, { health: -3 }]]), c({ happy: 2 })]),
  ev('daily_walk', [60, 92], { cd: 60 }, [c({ fitness: 3, happy: 3, health: 1 }), c({ happy: 1, fitness: -2 }), c([[0.5, { happy: 6 }], [0.5, { happy: 1 }]])]),
  ev('volunteer', [62, 85], {}, [c({ happy: 5, intel: 1, friend: 1 }), c({ happy: 4, friend: 1 }), c({ happy: 0 })]),

  // ---- Elke leeftijd ----
  ev('found_wallet', [10, 85], { cd: 120 }, [c([[0.6, { happy: 4, money: 20 }], [0.4, { happy: 2 }]]), c([[0.7, { money: 80, happy: -2 }], [0.3, { money: 80, happy: -6 }]]), c([[0.5, { happy: 6 }], [0.5, { happy: 1 }]])]),
  ev('pigeon_attack', [5, 90], { cd: 120 }, [c({ fitness: 2, happy: -1 }), c([[0.3, { happy: 4 }], [0.7, { health: -3, happy: -3 }]]), c({ happy: 3 })]),
  ev('flu_season', [3, 90], { cd: 36 }, [c({ health: -2, energy: 5 }), c([[0.5, { health: -4, perf: -2 }], [0.5, { health: -7, perf: -3 }]]), c({ health: 1, happy: 2 })]),
  ev('neighbor_cat', [8, 85], { cd: 240 }, [c({ happy: 5, flag: 'cat' }), c({ happy: 3 }), c({ happy: 0 })]),
  ev('strange_package', [18, 80], { cd: 120 }, [c([[0.5, { happy: 5, money: 30 }], [0.5, { happy: -3 }]]), c({ happy: 0 }), c([[0.5, { money: 60 }], [0.5, { happy: -2 }]])]),
  ev('train_delay', [16, 80], { cd: 60 }, [c({ happy: -2 }), c({ fitness: 2, energy: -8 }), c({ happy: 1 }, { cost: 40 })]),
  ev('lucky_coin', [6, 90], { cd: 120 }, [c([[0.1, { happy: 8, money: 50 }], [0.9, { happy: 1 }]]), c({ happy: 1 })]),
];

// Systeemgebeurtenissen: worden door de engine afgedwongen (geen willekeur).
export const SYS_EVENTS = [
  { id: 'sys_graduate', ch: ['higher_choice'] },
  { id: 'sys_retire', ch: ['retire', 'work_on'] },
];

// Korte sfeerberichten zonder keuze: [leeftijd min, max, effecten, tekstsleutel]
export const AMBIENT = [
  [3, 90, { happy: 2 }, 'amb.sunny'],
  [3, 90, { happy: 1, money: 5 }, 'amb.coin'],
  [4, 90, { happy: 2 }, 'amb.dog'],
  [6, 90, { happy: -1 }, 'amb.rain'],
  [10, 90, { energy: -4 }, 'amb.sleepless'],
  [10, 90, { happy: 2 }, 'amb.compliment'],
  [8, 90, { happy: 1 }, 'amb.pancake'],
  [18, 90, { money: -15, happy: -1 }, 'amb.parking'],
  [18, 90, { happy: 2, intel: 1 }, 'amb.podcast'],
  [18, 90, { happy: -2 }, 'amb.internet'],
  [12, 90, { happy: 2 }, 'amb.song'],
  [20, 90, { money: 10 }, 'amb.coat'],
  [5, 90, { health: -1 }, 'amb.sneeze'],
  [14, 90, { looks: 1 }, 'amb.haircut'],
  [30, 90, { happy: 1 }, 'amb.plant'],
  [60, 95, { happy: 2 }, 'amb.bench'],
  [1, 6, { happy: 2 }, 'amb.baby_laugh'],
  [18, 90, { happy: -1, money: -20 }, 'amb.subscription'],
  [10, 90, { happy: 1, fitness: 1 }, 'amb.stairs'],
  [16, 90, { happy: 2 }, 'amb.sunset'],
];
