// Settings, and where things are stored. In the desktop game files go through steam/preload.js. In a browser they go in localStorage.
{
const C = (globalThis.Coats ??= {}), D = globalThis.desktop, KEYS = { save: 'coats-3d-v1', settings: 'coats-settings-v1', feats: 'coats-feats-v1', broken: 'coats-broken-v1' };
// read gives every copy there is, newest first.
C.disk = D ? { read: n => D.read(n), write: (n, t) => D.write(n, t), now: (n, t) => D.writeNow(n, t) } : {
  read(n) { try { const t = localStorage.getItem((C.shelf ?? '') + KEYS[n]); return t ? [t] : []; } catch { return []; } },
  write(n, t) { try { localStorage.setItem((C.shelf ?? '') + KEYS[n], t); } catch { /* storage can be blocked */ } }, now(n, t) { this.write(n, t); } };

const pct = v => `${Math.round(v * 100)}%`, yes = { type: 'switch' }, vol = (id, name, note, def = 1) => ({ id, name, note, type: 'slider', min: 0, max: 1, step: 0.05, def, show: pct });
// type: choice, slider, switch, key or text. joke: handled in menu.js.
C.SETTINGS = [
  { tab: 'Display', rows: [
    { id: 'full', name: 'Fullscreen', ...yes, def: true, only: () => D || (document.fullscreenEnabled && !(C.touch && C.apple)), note: C.touch ? '' : 'F11 does the same.' },
    { id: 'size', name: 'Window size', type: 'choice', options: [['1280x720', '1280 × 720'], ['1280x800', '1280 × 800'], ['1600x900', '1600 × 900'], ['1920x1080', '1920 × 1080'], ['2560x1440', '2560 × 1440']], def: '1600x900', only: () => D, note: 'Used when the game is not fullscreen.' },
    { id: 'sharp', name: 'Sharpness', type: 'choice', options: [['auto', 'Automatic'], ['0.5', '50%'], ['0.7', '70%'], ['0.85', '85%'], ['1', '100%']], def: 'auto', note: 'Lower is faster. Automatic softens the picture only when the game cannot keep up.' },
    { id: 'shadows', name: 'Shadows', type: 'choice', options: [['0', 'Off'], ['1024', 'Low'], ['2048', 'Medium'], ['4096', 'High']], def: C.touch ? '1024' : '2048' },
    { id: 'flakes', name: 'Flying paint', type: 'choice', options: [['0.35', 'A little'], ['1', 'Normal'], ['4', 'Unreasonable']], def: '1', note: 'Only how it looks. The dog gets the same amount.' },
    { id: 'cap', name: 'Frame rate limit', type: 'choice', options: [['0', 'Match the screen'], ['120', '120'], ['90', '90'], ['60', '60'], ['40', '40'], ['30', '30']], def: '0' },
    { id: 'fov', name: 'Field of view', type: 'slider', min: 50, max: 95, step: 1, def: 66, show: v => `${v}°`, note: 'Measured top to bottom.' },
    { id: 'bright', name: 'Brightness', type: 'slider', min: 0.6, max: 1.6, step: 0.05, def: 1, show: pct },
    { id: 'fps', name: 'Show frame rate', ...yes, def: false },
  ] },
  { tab: 'Sound', rows: [
    vol('master', 'Everything'), vol('effects', 'Scraping and effects'), vol('dog', 'Dog', 'Barks, burps, snoring and licking.'), vol('music', 'Music', 'The tune, the radio and the menu.', 0.9),
    { id: 'goose', name: 'Goose', type: 'slider', min: 0, max: 1, step: 0.05, def: 1, show: pct, joke: true, note: 'The goose cannot be turned down.' },
    { id: 'away', name: 'Mute when you are in another window', ...yes, def: true, only: () => !C.touch },
  ] },
  { tab: 'Controls', rows: [
    { id: 'sens', name: C.touch ? 'Look speed' : 'Mouse speed', type: 'slider', min: 0.2, max: 3, step: 0.1, def: 1, show: v => v.toFixed(1) },
    { id: 'raw', name: 'Ignore mouse acceleration', ...yes, def: false, only: () => !C.touch },
    { id: 'invert', name: 'Invert up and down', ...yes, def: false },
    { id: 'toggle', name: C.touch ? 'Tap once to keep scraping' : 'Click once to keep scraping', ...yes, def: false, note: `${C.touch ? 'Tap' : 'Click'} again to stop. Easier on the hand.` },
    { id: 'buzz', name: 'Vibration', ...yes, def: true, only: () => C.touch && !!navigator.vibrate },
    ...[['Walk', 'Left thumb'], ['Run', 'Push the stick farther'], ['Look and scrape', 'Slide the other thumb'], ['Use, buy, feed', 'Tap it'], ['Rip a corner', 'Take it and pull'], ['Change tool', 'Tap or slide the belt']].map(([name, value], i) => ({ id: `thumb.${i}`, name, type: 'text', value, only: () => C.touch })),
    ...[['forward', 'Walk forward'], ['back', 'Walk back'], ['left', 'Walk left'], ['right', 'Walk right'], ['run', 'Run'], ['jump', 'Jump'], ['crouch', 'Crouch'], ['use', 'Use'], ['throw', 'Throw paint stripper'], ['prev', 'Tool before'], ['next', 'Tool after'], ['radio', 'Change the music'], ['pause', 'Pause']].map(([id, name]) => ({ id: `key.${id}`, name, type: 'key', only: () => !C.touch })), { id: 'wheel', name: 'Change tool', type: 'text', value: 'Mouse wheel or arrow keys', only: () => !C.touch },
  ] },
  { tab: 'Controller', rows: [
    { id: 'padSens', name: 'Look speed', type: 'slider', min: 0.2, max: 3, step: 0.1, def: 1, show: v => v.toFixed(1) },
    { id: 'padInvert', name: 'Invert up and down', ...yes, def: false },
    { id: 'rumble', name: 'Vibration', type: 'slider', min: 0, max: 1, step: 0.1, def: 0.7, show: pct },
    ...[['Walk', 'Left stick'], ['Look', 'Right stick'], ['Scrape, feed, buy', 'Right trigger or X'], ['Jump', 'A'], ['Crouch', 'B'], ['Run', 'Left bumper, or click the left stick'], ['Throw paint stripper', 'Left trigger or right bumper'], ['Change tool', 'D-pad'], ['Change the music', 'Y'], ['Pause', 'Menu button']].map(([name, value], i) => ({ id: `pad.${i}`, name, type: 'text', value })),
  ] },
  { tab: 'Game', rows: [
    { id: 'shake', name: 'Screen shake', type: 'slider', min: 0, max: 1, step: 0.1, def: 1, show: pct },
    { id: 'bob', name: 'Head movement when walking', ...yes, def: true },
    { id: 'hud', name: 'Size of the readouts', type: 'choice', options: [['0.8', 'Small'], ['1', 'Normal'], ['1.25', 'Large'], ['1.5', 'Very large']], def: '1' },
    { id: 'dot', name: 'Dot in the middle', ...yes, def: true },
    { id: 'texts', name: 'Texts from Gary', ...yes, def: true, note: 'He will not know you turned this off.' },
    { id: 'iq', name: 'Dog intelligence', type: 'slider', min: 0, max: 1, step: 0.05, def: 0, show: pct, joke: true },
    { id: 'help', name: 'Dale helps', ...yes, def: false, note: 'Makes no difference.' },
  ] },
];
const KEYDEF = { forward: 'KeyW', back: 'KeyS', left: 'KeyA', right: 'KeyD', run: 'ShiftLeft', jump: 'Space', crouch: 'KeyC', use: 'KeyE', throw: 'KeyF', prev: 'KeyZ', next: 'KeyX', radio: 'KeyR', pause: 'KeyP' };
const DEF = {}; for (const t of C.SETTINGS) for (const r of t.rows) if (r.type === 'key') DEF[r.id] = KEYDEF[r.id.slice(4)]; else if (r.def !== undefined) DEF[r.id] = r.def; if (!D) DEF.full = false;
const NAMES = { Space: 'Space', ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', ControlLeft: 'Left Ctrl', ControlRight: 'Right Ctrl', AltLeft: 'Left Alt', AltRight: 'Right Alt', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', Minus: '-', Equal: '=', Backquote: '`', CapsLock: 'Caps Lock' };
C.keyName = code => NAMES[code] ?? code.replace(/^Key|^Digit/, '').replace(/^Numpad/, 'Num ');

C.Settings = class Settings {
  constructor() { this.v = { ...DEF }; for (const t of C.disk.read('settings')) try { const o = JSON.parse(t); for (const k in DEF) if (typeof o[k] === typeof DEF[k]) this.v[k] = this.tidy(k, o[k]); break; } catch { /* start fresh */ } if (!D) this.v.full = false; /* a browser never starts fullscreen: it wants a click first */ C.key = id => C.keyName(this.v[`key.${id}`]); }
  row(id) { for (const t of C.SETTINGS) for (const r of t.rows) if (r.id === id) return r; }
  tidy(id, v) { const r = this.row(id); if (r.type === 'slider') return Math.min(r.max, Math.max(r.min, Number.isFinite(v) ? v : r.def)); if (r.type === 'choice') return r.options.some(o => o[0] === v) ? v : r.def; return v; }
  set(id, v) { v = this.tidy(id, v); if (this.v[id] === v) return; if (id.startsWith('key.')) for (const k in this.v) if (k.startsWith('key.') && k !== id && this.v[k] === v) this.put(k, this.v[id]); this.put(id, v); this.store(); } // a key that is taken swaps over
  put(id, v) { this.v[id] = v; this.onChange?.(id, v); }
  reset(tab) { for (const r of tab.rows) if (r.id in DEF && !r.joke) this.put(r.id, DEF[r.id]); this.store(); }
  store() { C.disk.write('settings', JSON.stringify(this.v)); }
  all() { for (const k in this.v) this.onChange?.(k, this.v[k]); }
};
}
