// Schools, workplaces and map anchors used in onboarding. Coordinates are positions on the stylized map (360 x 200).
export const SCHOOLS = [
  'NYU Stern School of Business',
  'NYU Tandon School of Engineering',
  'NYU Courant Institute',
  'Columbia University',
  'The New School',
  'Parsons School of Design',
  'Baruch College',
  'Fordham Lincoln Center',
  'Pace University',
  'Cooper Union',
];

export const WORKPLACES = [
  'Goldman Sachs · West St',
  'Google NYC · Chelsea',
  'Meta · Hudson Yards',
  'JPMorgan Chase · Park Ave',
  'Deloitte · Hudson Yards',
  'Bloomberg · Lexington Ave',
  'Spotify · World Trade Center',
];

export const ANCHORS = [
  { id: 'stern', label: 'NYU Stern', area: 'Greenwich Village', x: 180, y: 100 },
  { id: 'tandon', label: 'NYU Tandon', area: 'Downtown Brooklyn', x: 250, y: 150 },
  { id: 'wsp', label: 'Washington Square Park', area: 'Greenwich Village', x: 165, y: 92 },
  { id: 'columbia', label: 'Columbia University', area: 'Morningside Heights', x: 120, y: 40 },
  { id: 'baruch', label: 'Baruch College', area: 'Gramercy', x: 205, y: 70 },
  { id: 'google', label: 'Google NYC', area: 'Chelsea', x: 120, y: 78 },
  { id: 'gs', label: 'Goldman Sachs', area: 'Battery Park City', x: 140, y: 160 },
];

export const shortCampus = (name = '') =>
  name
    .replace(' School of Business', '')
    .replace(' School of Engineering', '')
    .replace(' Institute', '')
    .replace(' University', '')
    .split(' · ')[0];
