// "Report a bug" (gamegen --feedback on): the <gh-feedback> form in index.html files an issue in the game's repo. The
// button shows in Pause and Settings for everyone, once publishing has filled in the repo. Ctrl+Shift+F opens it from
// anywhere (F alone stays the army battle's speed key), and so does holding Create on a controller. The plumbing is
// vendor/report.js; this is what it needs to know of this game.
import { input } from './input.js';
const report = window.gameReport;

export const reportAvailable = () => !!report && report.shown();
export const openReport = () => { if (report) report.open(); };
// while the form is open the game ignores every key, pointer and controller input (the player is typing)
export const reportOpen = () => !!report && report.isOpen();
export const fromReport = e => reportOpen() || !!(e.composedPath && e.composedPath().some(n => n.id === 'report'));

// the picture sent with a report is the game as it was when it paused, not the pause menu drawn over it
export const snapshot = () => { if (report) report.snapshot(); };
export const clearSnapshot = () => { if (report) report.resumed(); };   // on resume: an old picture is never sent
export const closeReport = () => { if (report) report.close(); };

// a short summary of where the player is
function brief() {
  const s = window.__game && window.__game.state ? window.__game.state() : {};
  return { screen: s.screen || '', chapter: s.chapter ?? '', map: s.map || '', tile: s.tile ? `${s.tile.x},${s.tile.y}` : '',
    level: s.members && s.members.bramble ? s.members.bramble.lvl : '', party: (s.party || []).join(' '), quest: s.quest || '',
    input: s.device === 'pad' ? 'gamepad' : 'keyboard and mouse' };
}
// pause: the game's own way to pause (main.js)
export function initReport(pause) {
  if (!report) return;
  report.setup({
    game: 'Warren Peace', key: 'warren-peace', visibility: 'on', state: brief, pause,
    grab: () => new Promise(r => document.getElementById('screen').toBlob(r, 'image/png')),
    releaseAll: () => { input.held.clear(); input.padHeld.clear(); input.mouse.down = [false, false, false]; },
  });
}
