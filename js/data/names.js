// Naamgroepen per regio: m = jongensnamen, f = meisjesnamen, l = achternamen. Eigennamen, dus niet vertaald.
export const NAMES = {
  nl: { m: ['Daan', 'Sem', 'Lucas', 'Milan', 'Bram', 'Jesse', 'Thijs', 'Luuk', 'Finn', 'Ruben', 'Joost', 'Hugo'], f: ['Emma', 'Sophie', 'Julia', 'Anne', 'Fleur', 'Lotte', 'Noor', 'Eva', 'Sanne', 'Maud', 'Iris', 'Femke'], l: ['de Vries', 'Jansen', 'van Dijk', 'Bakker', 'Visser', 'Smit', 'Meijer', 'de Boer', 'Mulder', 'Bos', 'Vos', 'Peters', 'Hendriks', 'van Leeuwen'] },
  de: { m: ['Lukas', 'Jonas', 'Felix', 'Leon', 'Maximilian', 'Paul', 'Tim', 'Moritz'], f: ['Hannah', 'Lena', 'Mia', 'Emilia', 'Lea', 'Johanna', 'Clara', 'Sophia'], l: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Wagner', 'Becker', 'Hoffmann', 'Koch', 'Richter'] },
  fr: { m: ['Louis', 'Gabriel', 'Jules', 'Hugo', 'Arthur', 'Nathan', 'Théo', 'Antoine'], f: ['Louise', 'Chloé', 'Camille', 'Manon', 'Léa', 'Jade', 'Inès', 'Zoé'], l: ['Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Petit', 'Moreau', 'Lefèvre', 'Girard', 'Roux'] },
  es: { m: ['Mateo', 'Hugo', 'Diego', 'Pablo', 'Carlos', 'Javier', 'Lucas', 'Mateus'], f: ['Lucía', 'Sofía', 'Valentina', 'Carmen', 'Paula', 'Marta', 'Isabella', 'Camila'], l: ['García', 'Rodríguez', 'Martínez', 'López', 'Hernández', 'Silva', 'Santos', 'Oliveira', 'Pérez', 'Costa'] },
  it: { m: ['Leonardo', 'Francesco', 'Alessandro', 'Lorenzo', 'Matteo', 'Andrea', 'Marco', 'Luca'], f: ['Sofia', 'Giulia', 'Aurora', 'Giorgia', 'Chiara', 'Alice', 'Francesca', 'Elena'], l: ['Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco'] },
  en: { m: ['Oliver', 'Jack', 'Henry', 'Noah', 'Liam', 'Ethan', 'James', 'Mason'], f: ['Olivia', 'Amelia', 'Ava', 'Emily', 'Grace', 'Chloe', 'Ella', 'Hannah'], l: ['Smith', 'Johnson', 'Williams', 'Brown', 'Taylor', 'Davies', 'Wilson', 'Evans', 'Walker', 'Murphy'] },
  tr: { m: ['Mehmet', 'Emre', 'Burak', 'Can', 'Yusuf', 'Kerem', 'Arda', 'Eren'], f: ['Zeynep', 'Elif', 'Ayşe', 'Defne', 'Selin', 'Büşra', 'Melis', 'Ece'], l: ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Yıldız', 'Aydın', 'Özdemir', 'Arslan', 'Doğan'] },
  ar: { m: ['Mohamed', 'Ayoub', 'Youssef', 'Adam', 'Ilias', 'Anas', 'Omar', 'Yassine'], f: ['Fatima', 'Aya', 'Sara', 'Lina', 'Salma', 'Amina', 'Yasmine', 'Imane'], l: ['El Amrani', 'Benali', 'Bouzid', 'El Idrissi', 'Haddad', 'Tahiri', 'Alaoui', 'Chaoui', 'Bennani', 'Mansouri'] },
  pl: { m: ['Jakub', 'Antoni', 'Szymon', 'Filip', 'Mateusz', 'Kacper', 'Piotr', 'Tomasz'], f: ['Zuzanna', 'Maja', 'Julia', 'Alicja', 'Natalia', 'Oliwia', 'Hanna', 'Magdalena'], l: ['Nowak', 'Kowalski', 'Wiśniewski', 'Wójcik', 'Kamiński', 'Lewandowski', 'Zieliński', 'Szymański'] },
  sv: { m: ['Oscar', 'Elias', 'William', 'Lars', 'Erik', 'Nils', 'Anders', 'Olav'], f: ['Astrid', 'Freja', 'Ingrid', 'Elsa', 'Linnea', 'Sigrid', 'Maja', 'Kari'], l: ['Andersson', 'Johansson', 'Karlsson', 'Nilsson', 'Hansen', 'Larsen', 'Olsen', 'Berg'] },
  jp: { m: ['Haruto', 'Sota', 'Ren', 'Yuto', 'Kaito', 'Daiki', 'Takumi', 'Hiroshi'], f: ['Yui', 'Hina', 'Sakura', 'Aoi', 'Mio', 'Rin', 'Haruka', 'Akari'], l: ['Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura'] },
  kr: { m: ['Min-jun', 'Seo-jun', 'Ji-ho', 'Hyun-woo', 'Joon', 'Tae-yang', 'Do-yoon', 'Sung-min'], f: ['Seo-yeon', 'Ji-woo', 'Ha-eun', 'Soo-ah', 'Min-seo', 'Yuna', 'Da-eun', 'Chae-won'], l: ['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang', 'Cho', 'Yoon'] },
  in: { m: ['Aarav', 'Vihaan', 'Arjun', 'Rohan', 'Aditya', 'Kabir', 'Ishaan', 'Rahul'], f: ['Aanya', 'Diya', 'Priya', 'Ananya', 'Kavya', 'Meera', 'Isha', 'Neha'], l: ['Sharma', 'Patel', 'Singh', 'Kumar', 'Gupta', 'Reddy', 'Iyer', 'Mehta'] },
  id: { m: ['Budi', 'Agus', 'Andi', 'Rizky', 'Dimas', 'Bayu', 'Fajar', 'Putra'], f: ['Siti', 'Dewi', 'Putri', 'Ayu', 'Rina', 'Sari', 'Wulan', 'Intan'], l: ['Santoso', 'Wijaya', 'Pratama', 'Saputra', 'Hidayat', 'Nugroho', 'Kusuma', 'Lestari'] },
  ng: { m: ['Chinedu', 'Emeka', 'Tunde', 'Ifeanyi', 'Obinna', 'Segun', 'Kelechi', 'Chidi'], f: ['Ngozi', 'Adaeze', 'Funmi', 'Chioma', 'Amaka', 'Folake', 'Zainab', 'Ife'], l: ['Okafor', 'Adeyemi', 'Okonkwo', 'Balogun', 'Eze', 'Nwosu', 'Abubakar', 'Ogunleye'] },
};

export function nameGroup(grp) {
  return NAMES[grp] || NAMES.nl;
}

// gender: 'm' | 'f' | 'x'
export function randomFirst(rng, grp, gender) {
  const g = nameGroup(grp);
  const pool = gender === 'm' ? g.m : gender === 'f' ? g.f : g.m.concat(g.f);
  return rng.pick(pool);
}
export function randomLast(rng, grp) {
  return rng.pick(nameGroup(grp).l);
}
