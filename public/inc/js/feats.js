// Achievements. The ids are the API names to type into Steamworks. when: checked about once a second. The ones without it are unlocked by name from main.js.
// art: what goes on the badge. A tool, an object, a picture from the wall [era, x, y, width], or the dog.
{
const C = (globalThis.Coats ??= {}), cleared = era => s => s.era > era || (s.era === era && s.phase !== 'scrape' && s.phase !== 'release');
C.FEATS = [
  { id: 'FIRST_FLAKE', name: 'It came off', text: 'Scrape the wall.', art: { tool: 'needle' }, when: s => s.coats > 0.0004 },
  { id: 'FED', name: 'He ate it', text: 'Feed the dog some paint.', art: { dog: {} }, when: s => s.stats.fed > 0 },
  { id: 'TOOTHPICK', name: 'An upgrade, technically', text: 'Buy the toothpick.', art: { tool: 'pick' }, when: s => s.owned > 0 },
  { id: 'BILL', name: 'Finders keepers', text: 'Find money in the wall.', art: { bill: true }, when: s => s.stats.bills > 0 },
  { id: 'PET', name: 'He did not notice', text: 'Pat the dog.', art: { dog: { tilt: -0.3, collar: '#2a9d9b' } }, when: s => s.stats.pets > 0 },
  { id: 'PET_50', name: 'That is enough', text: 'Pat the dog 50 times.', art: { dog: { tilt: 0.7, collar: '#e8648f' } }, when: s => s.stats.pets >= 50 },
  { id: 'THIMBLE', name: 'Thimble loyalty', text: 'Feed the dog 15 times before you buy an egg cup.', art: { cup: 'thimble' }, when: s => s.stats.fed >= 15 && s.levels.bucket === 0 },
  { id: 'CORNER', name: 'The good bit', text: 'Rip off a loose corner or a bubble.', art: { peel: true }, when: s => s.stats.rips > 0 },
  { id: 'RIPS_100', name: 'Do not stop ripping', text: 'Rip off 100 corners and bubbles.', art: { bubble: true }, when: s => s.stats.rips >= 100 },
  { id: 'ROOM_1', name: 'Twelve coats of Gary', text: 'Clear the first room.', art: { curio: 'moth' }, when: cleared(0) },
  { id: 'NAN', name: 'Sorry, Nan', text: 'Scrape off the orange bit.', art: { cover: [4, 60, 40, 430] }, when: cleared(4) },
  { id: 'BUILT', name: 'Before the beginning', text: 'Scrape past the day the house was built.', art: { cover: [5, 660, 180, 460] }, when: cleared(5) },
  { id: 'STOP', name: 'Did not stop here', text: 'Ignore a caveman.', art: { cover: [10, 640, 335, 350] }, when: cleared(10) },
  { id: 'MASTER', name: 'Art critic', text: 'Destroy a masterpiece.', art: { cover: [6, 330, 30, 620] }, when: cleared(6) },
  { id: 'HANDS', name: 'High five', text: 'Scrape past the first people.', art: { cover: [11, 420, 250, 480] }, when: cleared(11) },
  { id: 'DINOSAURS', name: 'Extinction event', text: 'Scrape past the dinosaurs.', art: { cover: [12, 150, 330, 460] }, when: cleared(12) },
  { id: 'MILLION', name: 'One million', text: 'Take off every coat.', art: { rings: true }, when: s => s.phase === 'end' },
  { id: 'HIRED', name: 'Hired', text: 'Sign the job application.', hidden: true, art: { hired: true }, when: s => s.signed },
  { id: 'MONDAY', name: 'Monday', text: 'Start your second shift.', hidden: true, art: { curio: 'ticket' }, when: s => s.shifts > 0 && s.coats > 0.0004 },
  { id: 'GOOSE', name: 'Honk', text: 'Use the goose.', art: { tool: 'goose' }, when: s => s.gear.id === 'goose' },
  { id: 'HOLE', name: 'For safety', text: 'Put a black hole on a stick.', art: { tool: 'hole' }, when: s => s.gear.id === 'hole' },
  { id: 'NEEDLE', name: 'Cut out the middleman', text: 'Hold the dog against the wall.', hidden: true, art: { dog: { tilt: 1.35, zoom: 1.15, collar: '#d8452e' } }, when: s => s.gear.id === 'dog' }, // the id is from when the last tool was a needle
  { id: 'POCKETS', name: 'The whole time', text: 'Find out you have pockets.', hidden: true, art: { cup: 'pockets' }, when: s => s.vessel.id === 'pockets' },
  { id: 'DALE', name: 'Colleague', text: 'Hire Dale.', art: { dale: 1 }, when: s => s.levels.dale > 0 },
  { id: 'DALE_MAX', name: 'Failing upwards', text: 'Promote Dale until there is nowhere left to promote him.', art: { dale: 8 }, when: s => s.levels.dale >= 8 },
  { id: 'HATS', name: 'Seven hats', text: 'Put every hat on the dog at once.', art: { hats: 7 }, when: s => s.levels.hat >= 7 },
  { id: 'NOT_A_DOG', name: 'Not a dog', text: 'Adopt all four strays.', art: { stray: 3 }, when: s => s.levels.dogs >= 4 },
  { id: 'GOAT', name: 'Definitely a goat', text: 'Buy the goat.', art: { goat: true }, when: s => s.levels.goat > 0 },
  { id: 'BURP', name: 'Upwind', text: 'Be there for a very big burp.', art: { dog: { tilt: 0.2, fur: '#a6d08a', muzzle: '#7fb35f', collar: '#8c3b22' } }, when: s => s.stats.burps > 0 },
  { id: 'STRIPPER', name: 'Smells pink', text: 'Throw 25 cans of paint stripper.', art: { can: true }, when: s => s.stats.cans >= 25 },
  { id: 'CURIO', name: 'Somebody painted over this', text: 'Find an object in the wall.', art: { curio: 'snail' }, when: s => s.curios.length > 0 },
  { id: 'CURIOS_ALL', name: 'Lost property', text: 'Find all 36 objects.', art: { curio: 'bone' }, when: s => s.curios.length >= C.CURIOS.length },
  { id: 'STARE', name: 'Eye contact', text: 'Look at the dog for a whole minute.', hidden: true, art: { dog: { tilt: 0, zoom: 1.9, collar: '#d8452e' } } },
  { id: 'SMARTER', name: 'You tried', text: 'Try to make the dog smarter in the settings.', hidden: true, art: { dog: { tilt: 3.14, collar: '#f2a71b' } } },
];
C.Feats = class Feats {
  constructor() { this.got = new Set(); for (const t of C.disk.read('feats')) try { JSON.parse(t).forEach(i => C.FEATS.some(f => f.id === i) && this.got.add(i)); break; } catch { /* try the older copy */ } for (const i of this.got) globalThis.desktop?.feat(i); } // tell Steam again, in case it missed one
  unlock(id) { if (this.got.has(id)) return; this.got.add(id); C.disk.write('feats', JSON.stringify([...this.got])); globalThis.desktop?.feat(id); this.onNew?.(C.FEATS.find(f => f.id === id)); }
  check(sim) { for (const f of C.FEATS) if (f.when && !this.got.has(f.id) && f.when(sim)) this.unlock(f.id); }
};
}
