// wage = loonniveau t.o.v. Nederland (1.0). grp = naamgroep (zie names.js). Plaatsnamen zijn eigennamen en niet vertaald.
export const COUNTRIES = [
  { id: 'nl', grp: 'nl', wage: 1.0, cities: ['Amsterdam', 'Rotterdam', 'Utrecht', 'Eindhoven', 'Groningen', 'Zwolle', 'Maastricht', 'Tilburg'] },
  { id: 'be', grp: 'nl', wage: 1.05, cities: ['Antwerpen', 'Gent', 'Brussel', 'Leuven', 'Brugge', 'Hasselt'] },
  { id: 'de', grp: 'de', wage: 1.1, cities: ['Berlijn', 'München', 'Hamburg', 'Keulen', 'Frankfurt', 'Leipzig'] },
  { id: 'fr', grp: 'fr', wage: 0.95, cities: ['Parijs', 'Lyon', 'Marseille', 'Toulouse', 'Lille', 'Bordeaux'] },
  { id: 'es', grp: 'es', wage: 0.7, cities: ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Bilbao', 'Málaga'] },
  { id: 'it', grp: 'it', wage: 0.8, cities: ['Rome', 'Milaan', 'Napels', 'Turijn', 'Bologna', 'Florence'] },
  { id: 'gb', grp: 'en', wage: 1.0, cities: ['Londen', 'Manchester', 'Birmingham', 'Glasgow', 'Liverpool', 'Bristol'] },
  { id: 'ie', grp: 'en', wage: 1.2, cities: ['Dublin', 'Cork', 'Galway', 'Limerick'] },
  { id: 'pl', grp: 'pl', wage: 0.5, cities: ['Warschau', 'Krakau', 'Gdańsk', 'Wrocław', 'Poznań'] },
  { id: 'se', grp: 'sv', wage: 1.1, cities: ['Stockholm', 'Göteborg', 'Malmö', 'Uppsala'] },
  { id: 'no', grp: 'sv', wage: 1.4, cities: ['Oslo', 'Bergen', 'Trondheim', 'Stavanger'] },
  { id: 'tr', grp: 'tr', wage: 0.35, cities: ['Istanboel', 'Ankara', 'İzmir', 'Bursa', 'Antalya'] },
  { id: 'ma', grp: 'ar', wage: 0.3, cities: ['Casablanca', 'Rabat', 'Marrakesh', 'Fès', 'Tanger'] },
  { id: 'sr', grp: 'nl', wage: 0.3, cities: ['Paramaribo', 'Nieuw Nickerie', 'Lelydorp'] },
  { id: 'us', grp: 'en', wage: 1.5, cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Seattle', 'Miami', 'Austin'] },
  { id: 'ca', grp: 'en', wage: 1.15, cities: ['Toronto', 'Vancouver', 'Montréal', 'Calgary'] },
  { id: 'mx', grp: 'es', wage: 0.3, cities: ['Mexico-Stad', 'Guadalajara', 'Monterrey', 'Puebla'] },
  { id: 'br', grp: 'es', wage: 0.35, cities: ['São Paulo', 'Rio de Janeiro', 'Brasília', 'Salvador'] },
  { id: 'jp', grp: 'jp', wage: 0.9, cities: ['Tokio', 'Osaka', 'Kyoto', 'Sapporo', 'Nagoya'] },
  { id: 'kr', grp: 'kr', wage: 0.9, cities: ['Seoel', 'Busan', 'Incheon', 'Daegu'] },
  { id: 'in', grp: 'in', wage: 0.2, cities: ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata'] },
  { id: 'id', grp: 'id', wage: 0.25, cities: ['Jakarta', 'Surabaya', 'Bandung', 'Yogyakarta'] },
  { id: 'ng', grp: 'ng', wage: 0.2, cities: ['Lagos', 'Abuja', 'Kano', 'Ibadan'] },
  { id: 'za', grp: 'en', wage: 0.4, cities: ['Kaapstad', 'Johannesburg', 'Durban', 'Pretoria'] },
  { id: 'au', grp: 'en', wage: 1.25, cities: ['Sydney', 'Melbourne', 'Brisbane', 'Perth'] },
];

export const countryById = (id) => COUNTRIES.find((c) => c.id === id) || COUNTRIES[0];
export const priceFactor = (wage) => 0.25 + 0.75 * wage;
