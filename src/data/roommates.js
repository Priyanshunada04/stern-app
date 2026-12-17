// Mock roommate profiles and the match-score logic.

export const PREFERENCES = [
  'Early riser',
  'Night owl',
  'Quiet home',
  'Social',
  'Clean & tidy',
  'Non-smoking',
  'Pet friendly',
  'Guest friendly',
];

// `fits` = which of the user's living preferences this person is compatible with.
// `tags` = what we show on their card; a tag with `conflictIf` turns amber when the user picked that preference... or didn't.
export const ROOMMATES = [
  {
    id: 'maya',
    name: 'Maya Alvarez',
    first: 'Maya',
    age: 24,
    gender: 'Female',
    pronoun: 'she',
    program: 'MBA ’28 · NYU Stern',
    school: 'NYU Stern',
    verified: 'NYU email verified',
    gradient: ['#60a5fa', '#2563eb'],
    budget: [1300, 1800],
    area: { dx: 34, dy: 0, overlap: 0.7 },
    moveIn: 'Aug 2027',
    lease: '12-month lease',
    savedHomes: ['astor-2br', 'room-3br'],
    fits: ['Early riser', 'Quiet home', 'Clean & tidy', 'Non-smoking', 'Pet friendly'],
    tags: [
      { label: 'Early riser', pref: 'Early riser', icon: 'sun' },
      { label: 'Non-smoker', pref: 'Non-smoking', icon: 'nosmoke' },
      { label: 'Tidy', pref: 'Clean & tidy', icon: 'sparkles' },
      { label: 'Quiet after 11', pref: 'Quiet home', icon: 'moon' },
      { label: 'Has a cat', warnUnless: 'Pet friendly', icon: 'paw' },
    ],
    bio: 'First-year MBA, ex-consultant. Up early for the gym, quiet evenings, and I keep shared spaces spotless.',
    joinedDaysAgo: 4,
    opener: 'Hi! I saw we both saved the Astor Place 2BR. Want to tour it together?',
  },
  {
    id: 'john',
    name: 'John Doe',
    first: 'John',
    age: 25,
    gender: 'Male',
    pronoun: 'he',
    program: 'MS Finance ’27 · NYU Stern',
    school: 'NYU Stern',
    verified: 'NYU email verified',
    gradient: ['#fb923c', '#ea580c'],
    budget: [1100, 1700],
    area: { dx: 46, dy: 8, overlap: 0.55 },
    moveIn: 'Aug 2027',
    lease: '12-month lease',
    savedHomes: ['loft-2br'],
    fits: ['Night owl', 'Social', 'Clean & tidy', 'Non-smoking', 'Guest friendly'],
    tags: [
      { label: 'Gym at 7am', icon: 'dumbbell' },
      { label: 'Non-smoker', pref: 'Non-smoking', icon: 'nosmoke' },
      { label: 'Tidy', pref: 'Clean & tidy', icon: 'sparkles' },
      { label: 'Has friends over', pref: 'Guest friendly', warnIf: 'Quiet home', icon: 'users' },
      { label: 'Night owl', pref: 'Night owl', warnIf: 'Early riser', icon: 'moon' },
    ],
    bio: 'Finance master’s student. Usually out late at events, but I keep the kitchen clean and pay rent on day one.',
    joinedDaysAgo: 1,
    opener: 'Hey! We both saved that loft on Orchard St. Want to tour it this week?',
  },
  {
    id: 'alex',
    name: 'Alex Lee',
    first: 'Alex',
    age: 23,
    gender: 'Male',
    pronoun: 'he',
    program: 'MS CS ’27 · NYU Tandon',
    school: 'NYU Tandon',
    verified: 'NYU email verified',
    gradient: ['#a78bfa', '#7c3aed'],
    budget: [900, 1450],
    area: { dx: 62, dy: 18, overlap: 0.3 },
    moveIn: 'Sep 2027',
    lease: '12-month lease',
    savedHomes: ['loft-2br', 'room-3br', 'studio-furnished'],
    fits: ['Early riser', 'Non-smoking', 'Social'],
    tags: [
      { label: 'Early riser', pref: 'Early riser', icon: 'sun' },
      { label: 'Non-smoker', pref: 'Non-smoking', icon: 'nosmoke' },
      { label: 'Plays guitar', warnIf: 'Quiet home', icon: 'music' },
      { label: 'Has a kitten', warnUnless: 'Pet friendly', icon: 'paw' },
    ],
    bio: 'CS grad student in Brooklyn most days. Looking for something affordable with a quick ride to Tandon.',
    joinedDaysAgo: 0,
    opener: 'Hi! Are you still looking for a place for September?',
  },
  {
    id: 'priya',
    name: 'Priya Shah',
    first: 'Priya',
    age: 26,
    gender: 'Female',
    pronoun: 'she',
    program: 'MS Data Science ’27 · NYU',
    school: 'NYU',
    verified: 'NYU email verified',
    gradient: ['#f472b6', '#db2777'],
    budget: [1400, 2100],
    area: { dx: 24, dy: -14, overlap: 0.8 },
    moveIn: 'Aug 2027',
    lease: '12-month lease',
    savedHomes: ['balcony-1br', 'astor-2br'],
    fits: ['Quiet home', 'Clean & tidy', 'Non-smoking', 'Night owl'],
    tags: [
      { label: 'Quiet home', pref: 'Quiet home', icon: 'moon' },
      { label: 'Non-smoker', pref: 'Non-smoking', icon: 'nosmoke' },
      { label: 'Tidy', pref: 'Clean & tidy', icon: 'sparkles' },
      { label: 'Works late', pref: 'Night owl', warnIf: 'Early riser', icon: 'moon' },
    ],
    bio: 'Data science student and part-time research assistant. Calm, organized, and I cook a lot.',
    joinedDaysAgo: 2,
    opener: 'Hi! Your profile says quiet home, same here. Want to compare notes on listings?',
  },
  {
    id: 'jordan',
    name: 'Jordan Reyes',
    first: 'Jordan',
    age: 24,
    gender: 'Other',
    pronoun: 'they',
    program: 'MS Engineering ’27 · NYU Tandon',
    school: 'NYU Tandon',
    verified: 'NYU email verified',
    gradient: ['#34d399', '#059669'],
    budget: [1200, 1600],
    area: { dx: 40, dy: -10, overlap: 0.6 },
    moveIn: 'Aug 2027',
    lease: '12-month lease',
    savedHomes: ['astor-2br'],
    fits: ['Quiet home', 'Clean & tidy', 'Non-smoking', 'Pet friendly'],
    tags: [
      { label: 'Tidy', pref: 'Clean & tidy', icon: 'sparkles' },
      { label: 'Quiet nights', pref: 'Quiet home', icon: 'moon' },
      { label: 'Non-smoker', pref: 'Non-smoking', icon: 'nosmoke' },
      { label: 'Loves dogs', pref: 'Pet friendly', icon: 'paw' },
    ],
    bio: 'Engineering grad student. Low-key, tidy, and happy to split groceries.',
    joinedDaysAgo: 6,
    opener: 'Hey! I saw you’re also looking near Astor Place.',
  },
];

export const getRoommate = (id) => ROOMMATES.find((r) => r.id === id);

export const overlapRange = (a, b) => {
  const lo = Math.max(a[0], b[0]);
  const hi = Math.min(a[1], b[1]);
  return hi > lo ? [lo, hi] : null;
};

// Match score (0–100): living preferences 50%, budget overlap 30%, shared area 20%.
export function matchScore(profile, rm) {
  const prefs = profile.prefs || [];
  const prefPart = prefs.length ? prefs.filter((p) => rm.fits.includes(p)).length / prefs.length : 0.6;
  const ov = overlapRange([profile.budgetMin, profile.budgetMax], rm.budget);
  const budgetPart = ov ? (ov[1] - ov[0]) / (rm.budget[1] - rm.budget[0]) : 0;
  const score = 100 * (0.5 * prefPart + 0.3 * budgetPart + 0.2 * rm.area.overlap);
  return Math.max(5, Math.min(99, Math.round(score)));
}

export const scoreTone = (s) => (s >= 85 ? 'green' : s >= 65 ? 'orange' : 'red');

// Tag colour for the "At a glance" chips: green = matches a preference you picked, amber = clashes with one.
export function tagState(tag, prefs) {
  if (tag.warnUnless && !prefs.includes(tag.warnUnless)) return 'warn';
  if (tag.warnIf && prefs.includes(tag.warnIf)) return 'warn';
  if (tag.pref && prefs.includes(tag.pref)) return 'match';
  return 'neutral';
}

export function deckFor(profile) {
  const g = profile.gender;
  return ROOMMATES.filter((r) => !profile.sameGenderOnly || !g || r.gender === g);
}
