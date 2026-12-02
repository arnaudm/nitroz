// Les unités connues du site (US-47) : le test des fiches signale un champ suivi de l'une
// d'elles sans {unité} dans son entrée (vérification 16). L'élève peut recopier l'unité
// que l'entrée déclare, avec ou sans espace.
export const UNITS = [
  // pourcentage, monnaie et angles
  '%',
  '€',
  '°',
  '°C',
  // longueurs, aires et volumes
  'mm',
  'cm',
  'dm',
  'm',
  'km',
  // l'année-lumière
  'al',
  'cm²',
  'm²',
  'km²',
  'ha',
  'cm³',
  'dm³',
  'm³',
  // capacités et masses
  'mL',
  'cL',
  'dL',
  'L',
  'mg',
  'g',
  'kg',
  't',
  // durées
  'ms',
  's',
  'min',
  'h',
  'jour',
  'jours',
  'an',
  'ans',
  // vitesses et fréquences
  'm/s',
  'km/s',
  'km/h',
  'm/min',
  'L/min',
  'tr/min',
  'Hz',
  'bpm',
  // électricité et énergie
  'mA',
  'A',
  'V',
  'Ω',
  'W',
  'kW',
  'J',
  'kJ',
  'Wh',
  'kWh',
  // force et pesanteur
  'N',
  'N/kg',
  // masses volumiques, concentrations, débits
  'g/cm³',
  'kg/L',
  'g/mL',
  'mg/L',
  'µg/m³',
  'ppm',
  'm³/h',
  // données et débits
  'o',
  'octet',
  'octets',
  'ko',
  'Mo',
  'Go',
  'To',
  'bit',
  'bits',
  'bit/s',
  'kbit/s',
  'Mbit/s',
  'Gbit/s',
];

// Les écritures d'une même unité : « 12 octets » vaut « 12 o »
const SAME: string[][] = [
  ['€', 'euro', 'euros'],
  ['Ω', 'ohm', 'ohms'],
  ['o', 'octet', 'octets'],
  ['bit', 'bits'],
  ['jour', 'jours'],
  ['an', 'ans'],
];

const SPACES = /[\s  ]+/g;

// Les écritures admises d'une unité : cm³, cm3, cm^3 ; euros pour € ; ohm pour Ω
const spellingsOf = (unit: string) => {
  let forms = [unit];
  for (const [power, digit] of [
    ['²', '2'],
    ['³', '3'],
  ]) {
    if (unit.includes(power)) {
      forms = forms.flatMap((f) => [
        f,
        f.replaceAll(power, digit),
        f.replaceAll(power, `^${digit}`),
      ]);
    }
  }
  forms.push(...(SAME.find((same) => same.includes(unit)) ?? []));
  return forms.map((f) => f.toLowerCase()).toSorted((a, b) => b.length - a.length);
};

// La réponse sans l'unité recopiée, avec ou sans espace, sans tenir compte de la casse ;
// null si elle ne finit pas par cette unité
export const withoutUnit = (value: string, unit: string) => {
  const text = value.replace(SPACES, ' ').trim();
  const lower = text.toLowerCase();
  const spelling = spellingsOf(unit).find((s) => lower.endsWith(s));
  return spelling ? text.slice(0, text.length - spelling.length).trim() : null;
};
