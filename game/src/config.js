// The Twin Atlas — shared layout, palette and scoring constants.
//
// The whole game is drawn on one 1280x720 canvas. Each of the two twin
// pictures lives in a panel of PANEL_W x PANEL_H pixels, and every scene
// painter works in that panel's local coordinate space, so a difference
// registered at (x, y) lands at the same spot in both twins.

export const VIEW_W = 1280;
export const VIEW_H = 720;

export const PANEL_W = 584;
export const PANEL_H = 452;
export const PANEL_Y = 152;
export const PANEL_LEFT_X = 32;
export const PANEL_RIGHT_X = VIEW_W - PANEL_LEFT_X - PANEL_W; // 664

/** Canvas-space rectangle of a panel ('left' or 'right'). */
export function panelRect(side) {
  return {
    x: side === 'left' ? PANEL_LEFT_X : PANEL_RIGHT_X,
    y: PANEL_Y,
    w: PANEL_W,
    h: PANEL_H,
  };
}

// Atlas ink-and-parchment palette used by the frame, HUD and screens.
export const INK = '#17263b';
export const INK_SOFT = '#2c4258';
export const PAPER = '#f6ecd7';
export const PAPER_DIM = '#e9dcbc';
export const GOLD = '#e8b34b';
export const GOLD_DEEP = '#c98f2d';
export const MINT = '#3fe0b0';
export const MINT_DEEP = '#12805f';
export const CORAL = '#ff6b5e';
export const SKY_DEEP = '#101d2e';

// Scoring and pressure rules, in one place so the help screen, the HUD and
// the rules engine can never disagree with each other.
export const RULES = {
  heartsPerPage: 3,
  hintsPerPage: 3,
  findBasePoints: 100,
  streakStepPoints: 25,
  wrongTapPoints: -50,
  wrongTapSeconds: -5,
  hintPoints: -75,
  timeBonusPerSecond: 5,
  lowTimeSeconds: 15,
  hintRingSeconds: 2.6,
};

/** Campaign grades, best first, by total campaign score. */
export const GRADES = [
  { min: 8200, title: 'Grand Cartographer of Twins' },
  { min: 6800, title: 'Master of the Twin Atlas' },
  { min: 5400, title: 'Keen-Eyed Surveyor' },
  { min: 4000, title: 'Atlas Journeyman' },
  { min: 0, title: 'Apprentice of Twins' },
];

export function gradeForScore(score) {
  for (const grade of GRADES) {
    if (score >= grade.min) return grade.title;
  }
  return GRADES[GRADES.length - 1].title;
}

export const STORAGE_KEY = 'the-twin-atlas-progress-v1';
