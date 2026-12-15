// Input: mouse, touch and keyboard, all speaking panel coordinates.
//
// A pointer position becomes (side, x, y) in a panel's local space; the
// mirrored hover reticle shows where the same spot sits in the other twin.
// The keyboard reticle moves in the same space and can cross the spine
// into the other panel. Buttons registered by render.js win over panel
// taps, so the message-bar controls never cost a heart.

import { PANEL_W, PANEL_H, panelRect } from './config.js';
import { buttons } from './render.js';
import { tapAt, useHint, togglePause, startCampaign, startLevel } from './rules.js';
import { SCENES } from './scenes.js';
import { unlockAudio, toggleMute, playClick } from './audio.js';
import { clamp } from './random.js';

export function createView() {
  return {
    hover: null, // {side, x, y} panel-local pointer position
    reticle: { side: 'left', x: PANEL_W / 2, y: PANEL_H / 2 },
    reticleActive: false,
  };
}

/** Canvas point -> panel-local point, or null outside both panels. */
export function toPanelPoint(px, py) {
  for (const side of ['left', 'right']) {
    const rect = panelRect(side);
    if (px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h) {
      return { side, x: px - rect.x, y: py - rect.y };
    }
  }
  return null;
}

function buttonAt(px, py) {
  // Later registrations draw on top, so test in reverse.
  for (let i = buttons.length - 1; i >= 0; i--) {
    const b = buttons[i];
    if (!b.disabled && px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) return b;
  }
  return null;
}

/** Dispatch a button id from render.js. */
export function activateButton(state, id) {
  unlockAudio();
  if (id === 'play') {
    playClick();
    startCampaign(state, 0);
  } else if (id.startsWith('level:')) {
    const level = Number(id.slice('level:'.length));
    if (level <= state.progress.unlocked && level < SCENES.length) {
      playClick();
      startCampaign(state, level);
    }
  } else if (id === 'help') {
    playClick();
    state.helpReturn = state.screen === 'playing' || state.screen === 'paused' ? state.screen : 'title';
    state.screen = 'help';
  } else if (id === 'back') {
    playClick();
    state.screen = state.helpReturn === 'help' ? 'title' : state.helpReturn;
  } else if (id === 'hint') {
    useHint(state);
  } else if (id === 'pause') {
    if (state.screen === 'playing') togglePause(state);
  } else if (id === 'resume') {
    togglePause(state);
  } else if (id === 'restart' || id === 'retry') {
    playClick();
    startLevel(state, state.level);
  } else if (id === 'next') {
    playClick();
    startLevel(state, Math.min(SCENES.length - 1, state.level + 1));
  } else if (id === 'title') {
    playClick();
    state.screen = 'title';
  } else if (id === 'mute') {
    toggleMute();
    playClick();
  }
}

export function attachInput(canvas, state, view) {
  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const p = toCanvas(event);
    view.hover = toPanelPoint(p.x, p.y);
  });
  canvas.addEventListener('pointerleave', () => {
    view.hover = null;
  });
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    unlockAudio();
    const p = toCanvas(event);
    const button = buttonAt(p.x, p.y);
    if (button) {
      activateButton(state, button.id);
      return;
    }
    const panel = toPanelPoint(p.x, p.y);
    if (panel && state.screen === 'playing') {
      tapAt(state, panel.x, panel.y, panel.side);
    }
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    const lower = key.toLowerCase();
    unlockAudio();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(lower)) {
      event.preventDefault();
    }
    if (lower === 'm') {
      toggleMute();
      return;
    }
    if (lower === 'p' || key === 'Escape') {
      if (state.screen === 'help') {
        state.screen = state.helpReturn === 'help' ? 'title' : state.helpReturn;
      } else {
        togglePause(state);
      }
      return;
    }
    if (lower === 'h' && state.screen === 'playing') {
      useHint(state);
      return;
    }
    if (key === 'Enter' || key === ' ') {
      if (state.screen === 'playing') {
        view.reticleActive = true;
        tapAt(state, view.reticle.x, view.reticle.y, view.reticle.side);
      } else if (state.screen === 'title') {
        activateButton(state, 'play');
      } else if (state.screen === 'clear') {
        activateButton(state, 'next');
      } else if (state.screen === 'over') {
        activateButton(state, 'retry');
      } else if (state.screen === 'paused') {
        activateButton(state, 'resume');
      } else if (state.screen === 'victory') {
        activateButton(state, 'title');
      } else if (state.screen === 'help') {
        activateButton(state, 'back');
      }
      return;
    }
    // Reticle movement, crossing the spine at the panel edge.
    const step = event.shiftKey ? 34 : 15;
    const r = view.reticle;
    let moved = true;
    if (key === 'ArrowLeft' || lower === 'a') {
      r.x -= step;
      if (r.x < 0) {
        if (r.side === 'right') { r.side = 'left'; r.x = PANEL_W + r.x; }
        else r.x = 0;
      }
    } else if (key === 'ArrowRight' || lower === 'd') {
      r.x += step;
      if (r.x > PANEL_W) {
        if (r.side === 'left') { r.side = 'right'; r.x = r.x - PANEL_W; }
        else r.x = PANEL_W;
      }
    } else if (key === 'ArrowUp' || lower === 'w') {
      r.y = clamp(r.y - step, 0, PANEL_H);
    } else if (key === 'ArrowDown' || lower === 's') {
      r.y = clamp(r.y + step, 0, PANEL_H);
    } else {
      moved = false;
    }
    if (moved && state.screen === 'playing') view.reticleActive = true;
  });
}
