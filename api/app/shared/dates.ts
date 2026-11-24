// Le jour calendaire à Paris, quelle que soit l'heure du serveur. Rendu à
// minuit en heure locale : le driver l'écrit tel quel dans une colonne DATE.
export const parisToday = (now = new Date()) => {
  const [year, month, day] = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(now)
    .split('-')
    .map(Number);
  return new Date(year, month - 1, day);
};
