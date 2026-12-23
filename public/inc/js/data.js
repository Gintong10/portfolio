// Game content and tuning.
{
const C = (globalThis.Coats ??= {});
C.TOTAL = 1_000_000;
C.W = 640; C.H = 400;          // wall cells
C.WIDE = 3.6; C.TALL = 2.25;   // metres
C.CELL = C.WIDE / C.W;

// Each era runs from the previous `end` to its own `end`, in coats. art: its picture in covers.js.
// hard: higher makes the era last longer (set with tools/balance.js).
// paints: [colour, name, pattern] with pattern 0 plain, 1 stripes, 2 dots, 3 diamonds.
C.ERAS = [
  { art: 'rental', year: '2026', name: 'The rental', end: 12, hard: 0.548,
    paints: [['#e4dfd2','Also White'],['#cfc5b1','Deposit Beige'],['#f3f1ec','Viewing Day White'],['#c4674c','Accent Wall'],['#e9e3d4','Regret White'],['#aeb8b8','Open-Plan Grey'],['#ebe0c4','Magnolia'],['#4f7c84','Other Accent Wall'],['#d9cdb0',"Smoker's Cream"],['#f0ece2','Cover-It White'],['#c9b9a6','Primer, Allegedly']] },
  { art: 'stay', year: '2019', name: 'The short stay', end: 30, hard: 25.8,
    paints: [['#dfe3e0','Superhost White'],['#9fb3a4','Sage, Obviously'],['#f2e4d8','Oat Milk'],['#2f3437','Chalkboard Wall'],['#d8b9a5','Terracotta But Make It Pale'],['#e8e8e4','Cleaning Fee'],['#b7c7d6','Coastal, Inland'],['#f6efe2','Checkout 10am'],['#c9a38a','Copper Accent'],['#6f7f78','Fern Shadow'],['#ebe7dd','Four Stars']] },
  { art: 'bedroom', year: '1994', name: "Maya's room", end: 75, hard: 51.8,
    paints: [['#2a9d9b','Dial-Up Teal'],['#f2b08c','Sponged Peach',2],['#7a4fa3','Grape Soda'],['#e8648f','Mall Pink'],['#9fd6c2','Seafoam',1],['#d9e04e','Neon Regret'],['#3f6fb5','Shoulder Pad Blue'],['#f5cfc4','Miami Stripe',1],['#b5839b','Mauve'],['#23303f','Synth Black'],['#eadbc3','Almond']] },
  { art: 'studio', year: '1986', name: 'The aerobics studio', end: 180, hard: 115,
    paints: [['#ff5fa2','Leotard'],['#2ec4d6','Hydration'],['#ffd23f','Headband',1],['#7b4bd1','Lactic Acid'],['#f4f0ff','Towel'],['#ff8a3d','Feel The Burn',3],['#1f2a5c','VHS Blue'],['#5de0a0','Mint Sweat',2],['#e8336d','Knee Injury'],['#c9b8ff','Cool Down'],['#2b2b33','Mirror Tint']] },
  { art: 'flowers', year: '1973', name: 'Orange flowers', end: 430, hard: 234,
    paints: [['#d99a2b','Harvest Gold'],['#77853a','Avocado'],['#c9541e','Burnt Orange',3],['#6b4226','Shag Brown'],['#f0dfb4','Fondue'],['#e0b52f','Mustard',1],['#49b0a8','Diner Turquoise'],['#f0a39c','Milkshake Pink',2],['#a63a22','Station Wagon Red'],['#bfe0cd','Mint Fridge'],['#f3e6cc','New Baby Cream']] },
  { art: 'shelter', year: '1962', name: 'The fallout shelter', end: 1000, hard: 518,
    paints: [['#8fa37e','Canned Peas'],['#d9c58f','Canned Peaches'],['#5c6b73','Bunker Grey'],['#e2b23a','Caution',1],['#a9b7a4','More Canned Peas'],['#7a3b2e','Rust, Probably'],['#f0ead2','Powdered Milk'],['#3d4f4a','Submarine'],['#c98f5a','Canned Dog, For The Dog'],['#b8c4c2','Filtered Air'],['#2a2f2c','Lights Out Drill']] },
  { art: 'blackout', year: '1944', name: 'Blackout', end: 2300, hard: 1580,
    paints: [['#7c8a6a','Ration Green'],['#23262b','Blackout'],['#ddd0ab','Distemper Cream'],['#745a3e','Utility Brown'],['#8f979a','Air Raid Grey'],['#3b8f7b','Deco Jade',3],['#d8909a','Flapper Rose'],['#b8913d','Gilt',1],['#1f3b57','Speakeasy Blue'],['#b9cfae','Eau de Nil',2],['#8b2f2f','Parlour Red']] },
  { art: 'speakeasy', year: '1929', name: 'The speakeasy', end: 5000, hard: 4170,
    paints: [['#12382f','Bottle Green'],['#d4af5a','Not Brass, Officer',3],['#1a1416','Back Room'],['#7d1f2d','Illegal Cherry'],['#efe3c4','Piano Key'],['#254a63','Bathtub Gin'],['#b87a3d','Whiskey, Medicinal'],['#3b1f3a','Velvet Rope'],['#d9c7a8','Cigar Air'],['#0f5c55','Peacock',2],['#8a6b2f','Bribe']] },
  { art: 'victorian', year: '1891', name: 'The house is built', end: 10000, hard: 13500,
    paints: [['#1b1a1d','Mourning Black'],['#6e1f22','Oxblood'],['#e5ddc8','Lead White'],['#1f3f66','Prussian Blue'],['#6a4a35','Mummy Brown'],['#4f9a83','Verdigris'],['#d3b15a','Whale Oil'],['#b0413a','Madder'],['#33519a','Smalt'],['#2c2622','Bone Black'],['#efe4c6','Buttermilk']] },
  { art: 'warning', year: '1702', name: 'Before the house', end: 19000, hard: 30900,
    paints: [['#2a2320','Soot'],['#c58a35','Yellow Ochre'],['#e9e0cd','Chalk'],['#8c3b22','Red Earth'],['#4b3a30','Burnt Bone'],['#b9a58a','River Clay'],['#a8402b','Blood and Milk'],['#6f8a86','Wet Slate'],['#d9a55a','Someone Else\u2019s Gold'],['#171311','Pitch'],['#9c2a1c','First Red']] },
  { art: 'master', year: '1503', name: 'The old master', end: 34000, hard: 97300,
    paints: [['#6b5a3a','Umber'],['#3f5a45','Tuscan Fog'],['#c2a469','Old Varnish'],['#8a3f2a','Sienna, Burnt'],['#2c3a4a','Lapis, Budget'],['#d8c49a','Vellum'],['#50402a','Umber Again'],['#9a7f4f','Patron Gold'],['#38291c','Even More Umber'],['#b56a4a','Blushing Monk'],['#746a4c','Smudge']] },
  { art: 'manuscript', year: '1340', name: 'The manuscript', end: 58000, hard: 371000,
    paints: [['#2340a0','Monastery Blue'],['#d3a62c','Gold Leaf',2],['#b52a24','Rubric Red'],['#efe2c0','Calfskin'],['#2f6b3a','Dragon'],['#1e1a18','Oak Gall Ink'],['#8b5fa3','Bishop'],['#e8d39a','Margin'],['#6a3b22','Turnip Stew'],['#4a87b8','Peasant Sky'],['#c9b48c','Plague Beige']] },
  { art: 'mosaic', year: '79', name: 'Beware of dog', end: 95000, hard: 805000,
    paints: [['#a83226','Pompeii Red'],['#e9dfc9','Marble Dust'],['#1f1c1b','Basalt'],['#d99a3a','Garum'],['#4f7a86','Bath House'],['#c76b4a','Roof Tile'],['#f3ebd8','Toga'],['#6d2a3f','Tyrian, Expensive'],['#87906a','Olive'],['#b4b0a6','Ash'],['#3a3432','More Ash']] },
  { art: 'tomb', year: '1250 BC', name: 'The tomb', end: 150000, hard: 2.45e6,
    paints: [['#d9a441','Pharaoh'],['#1f7f8c','Faience'],['#b9502f','Desert Noon'],['#f0dcaa','Papyrus'],['#22418f','Nile At Night'],['#2d2620','Kohl'],['#6fa86a','Reed'],['#e6c069','Sandwich, Sand'],['#8f3a28','Curse'],['#cfd8c4','Bandage'],['#3a5a4a','Crocodile']] },
  { art: 'hands', year: 'No date', name: 'The hands', end: 230000, hard: 5.4e6,
    paints: [['#1d5c63','Deep Water'],['#e0a458','Lion'],['#f2e6cf','Shell'],['#b5442e','Ember'],['#24324f','Night'],['#7fa99b','Lichen'],['#d9785a','Clay Pot'],['#f0c75e','Pollen'],['#5b2a3c','Old Wine'],['#a9c5cf','Ice Age'],['#2b1c17','Cave']] },
  { art: 'dinosaurs', year: '66 million BC', name: 'The dinosaurs', end: 350000, hard: 6.4e6,
    paints: [['#5f8f3a','Fern'],['#c96f3a','Lava, Lukewarm'],['#3b5d50','Swamp'],['#e8c98a','Amber'],['#7b4a63','Bruised Plum'],['#a4b84a','Slime'],['#53403a','Mud'],['#f0a07a','Meteor Glow'],['#2f4858','Before Whales'],['#d6d2b0','Eggshell, Literally'],['#8c2f2f','Asteroid Tuesday']] },
  { art: 'painters', year: 'Before dates', name: 'The painters', end: 560000, hard: 8.6e6,
    paints: [['#0a1cff','Blue Before Blue'],['#ffef3d','First Yellow'],['#ff2e63','Unnamed Pink'],['#00d9c0','Wet Light'],['#2a0a4a','The Dark Bit'],['#ff7a1a','Loud Orange'],['#f7f7ff','Nothing Yet'],['#8c1aff','Impossible Violet'],['#19e36b','Too Green'],['#101014','Before Light'],['#ff9ad5','Soft Alarm']] },
  { art: 'waiting', year: 'After dates', name: 'The waiting room', end: 1000000, hard: 1.4e7,
    paints: [['#c8ccc4','Reception Grey'],['#9db4c0','Hold Music',1],['#e6e2d6','Form 27B'],['#b59f7f','Clipboard'],['#7f8c8d','Carpet Tile'],['#d8d3c3','Someone Coughing'],['#a7b99e','Plastic Plant'],['#f1efe9','Fluorescent'],['#6e7b86','Swivel Chair'],['#cdbf9f','Manila'],['#8d8478','Lukewarm Coffee']] },
];
// How far into the building each era ends, in metres. The old paint went on thicker, so every room digs back a distance you can see.
const DEEP = [0.25, 0.6, 1.1, 1.75, 2.5, 3.4, 4.4, 5.6, 7, 8.8, 11, 14, 18, 23, 30, 42, 62, 100];
// bands: how many visible stripes. Enough that scraping keeps turning up new colours, and about 14 cm each once the rooms are long.
C.ERAS.forEach((e, i) => { e.start = C.ERAS[i - 1]?.end ?? 0; e.z0 = DEEP[i - 1] ?? 0; e.z1 = DEEP[i]; e.bands = 11 * Math.max([1, 2, 2][i] ?? 3, Math.round((e.z1 - e.z0) / 0.142 / 11)) + 1; });
let near = 0; // Coats to metres. Remembers the last era, since most questions are about the same one.
C.deep = d => { while (near && d < C.ERAS[near].start) near--; while (near < C.ERAS.length - 1 && d > C.ERAS[near].end) near++; const e = C.ERAS[near]; return e.z0 + (d - e.start) / (e.end - e.start) * (e.z1 - e.z0); };
C.FINAL = { year: 'The end', name: 'Job application' };

// Shown when a picture is fully revealed (index = era just finished).
C.NOTES = [
  ['2019. The short stay.', 'Sleeps two. One star, for the smell of paint. The host replied to the review. The host was also Gary.'],
  ["1994. Maya's room.", 'A whole childhood, painted over in an afternoon. The height marks stop at eleven.'],
  ['1986. The aerobics studio.', 'There is a sweat outline on the floor. Nobody has claimed it.'],
  ['1973. Orange flowers.', 'Not wallpaper. Somebody painted every flower by hand, then married the person holding the ladder.'],
  ['1962. The fallout shelter.', 'Supplies for one family, for two weeks, all of it peas.'],
  ['1944. Blackout.', 'One mark for every day of waiting. The last row was never finished, which is the good ending.'],
  ['1929. The speakeasy.', 'Officially a library. There is one book, and it is a bottle.'],
  ['1891. The house is built.', 'This should be the first coat. It has a door painted on it. The wall behind it is still paint.'],
  ['1702. Stop here.', 'The house is 189 years younger than this warning. The dog cannot read, so he is fine.'],
  ['1503. The old master.', 'Four years of work. The model kept leaving to chase a pigeon.'],
  ['1340. The manuscript.', 'Eleven monks spent their lives on this page. The snail wins in every version.'],
  ['79. Beware of dog.', 'A clear warning in tile. You have already given him forty kilos of paint.'],
  ['1250 BC. The tomb.', 'The curse says whoever opens this wall will be asked to work weekends.'],
  ['No date. The hands.', 'Twenty-three metres in. One of the hands is still wet, and one is a paw.'],
  ['66 million BC. The dinosaurs.', 'They could have stopped the asteroid. They could not reach the top of the wall.'],
  ['Before dates. The painters.', 'Everyone who ever added a coat, brush in hand. They are all called Gary.'],
  ['After dates. The waiting room.', 'Now serving number 3. The magazines are also paint.'],
  ['One million. A job application.', 'Position: painter. Everything is filled in except your name.'],
];

// The ladder, from comically bad to comically good, and back. Each one is about 2.4 times the one before, and you can see it.
// half: half blade width in cells. reach: metres. swing: how far it sweeps by itself, in cells. teeth: scratches separate lines, minus the missing one. gap: how much it cuts between them.
C.TOOLS = [
  { id: 'needle',  name: 'Needle',        half: 1.5, power: 1.15, swing: 20, reach: 1.84 },
  { id: 'pick',    name: 'Toothpick',     half: 3,   power: 1.3,  swing: 26, reach: 1.84, blurb: 'Mint. Unused, mostly' },
  { id: 'fork',    name: 'Plastic fork',  half: 9,   power: 1.25, swing: 34, reach: 1.95, blurb: 'One tine is missing', teeth: 4, missing: 1, gap: 0.15 },
  { id: 'hand',    name: 'Hand',          half: 13,  power: 1.9,  swing: 50, reach: 1.95, blurb: 'From the salon behind the wall', teeth: 4, gap: 0.35 },
  { id: 'card',    name: 'Credit card',   half: 17,  power: 2.6,  swing: 56, reach: 1.95, blurb: 'Declined everywhere else' },
  { id: 'chisel',  name: 'Chisel',        half: 20,  power: 5.2,  swing: 60, reach: 2.07, blurb: 'It was in the butter dish' },
  { id: 'grater',  name: 'Cheese grater', half: 26,  power: 11.5, swing: 60, reach: 2.07, blurb: 'Tastes like 1994 now', teeth: 9, gap: 0.6 },
  { id: 'shovel',  name: 'Snow shovel',   half: 38,  power: 15.5, swing: 66, reach: 2.3, blurb: 'Somebody was expecting snow' },
  { id: 'brush',   name: 'Electric toothbrush', half: 38, power: 37, swing: 24, reach: 2.3, blurb: 'Nine out of ten walls agree', round: true, powered: true },
  { id: 'heat',    name: 'Heat gun',      half: 45,  power: 75,   swing: 22, reach: 2.42, blurb: 'It bubbles, then it lets go', round: true, powered: true },
  { id: 'sander',  name: 'Belt sander',   half: 52,  power: 156,  swing: 26, reach: 2.3, blurb: 'Loud enough to stop thinking', powered: true },
  { id: 'chainsaw', name: 'Chainsaw',     half: 54,  power: 365,  swing: 30, reach: 2.42, blurb: 'The manual just says no', powered: true },
  { id: 'goose',   name: 'Goose',         half: 60,  power: 790,  swing: 34, reach: 2.64, blurb: 'It was already angry', powered: true },
  { id: 'blaster', name: 'Sandblaster',   half: 70,  power: 1630, swing: 10, reach: 3.22, blurb: 'Not rated for indoor use', round: true, powered: true },
  { id: 'mower',   name: 'Lawn mower',    half: 80,  power: 3400, swing: 22, reach: 2.76, blurb: 'Walls are just tall lawns', powered: true },
  { id: 'hammer',  name: 'Jackhammer',    half: 84,  power: 7800, swing: 8,  reach: 2.76, blurb: 'The neighbours have moved out', powered: true },
  { id: 'digger',  name: 'Excavator',     half: 98,  power: 16000, swing: 26, reach: 3.33, blurb: 'Street parking only', powered: true },
  { id: 'ball',    name: 'Wrecking ball', half: 108, power: 35000, swing: 34, reach: 3.45, blurb: 'Handheld, technically', round: true, powered: true },
  { id: 'rex',     name: 'T. rex',        half: 116, power: 78000, swing: 30, reach: 3.56, blurb: 'Borrowed from further down', powered: true },
  { id: 'borer',   name: 'Tunnel borer',  half: 126, power: 172000, swing: 4, reach: 3.68, blurb: 'Technically still a scraper', round: true, powered: true },
  { id: 'train',   name: 'Steam train',   half: 136, power: 382000, swing: 8, reach: 4.14, blurb: 'Only four minutes late', round: true, powered: true },
  { id: 'sun',     name: 'Small sun',     half: 150, power: 830000, swing: 4, reach: 4.37, blurb: 'Wear a hat. Wear several hats', round: true, powered: true },
  { id: 'hole',    name: 'Black hole',    half: 168, power: 1.8e6, swing: 3, reach: 5.29, blurb: 'On a stick, for safety', round: true, powered: true },
  { id: 'needle2', name: 'Needle',        half: 200, power: 6e6,  swing: 10, reach: 5.98, blurb: 'The same needle. You were not ready', round: true, powered: true },
];
const PRICE = [0, 3, 12, 35, 95, 280, 800, 2000, 5500, 14000, 32000, 60000, 120000, 220000, 420000, 850000, 1.6e6, 2.3e6, 4.5e6, 8e6, 1.3e7, 2.4e7, 4.5e7, 2e8]; C.TOOLS.forEach((t, i) => { t.cost = PRICE[i]; });
const strength = t => t.half * t.power * (t.teeth ? 0.56 + 0.44 * t.gap : 1);
C.needles = i => (C.TOOLS[i].id === 'needle2' ? 1 : strength(C.TOOLS[i]) / strength(C.TOOLS[0]));

// slow: scraping speed before any coffee, where 1 is a brisk human. swing: what each coffee adds.
C.RATE = { sharp: 1.25, wide: 0.08, slow: 0.35, swing: 0.15, dealer: 0.15, hose: 0.07, crew: 0.2, splash: 3, dogs: 0.12, hat: 0.05, radio: 0.03, curio: 0.02 };
const R = C.RATE, times = n => (n < 10 ? n.toFixed(1) : short(n)), pct = n => `${Math.round(n * 100)}%`, faster = l => `${+((R.slow + R.swing * l) / R.slow).toFixed(1)}x`;
const short = C.short = n => n < 10000 ? Math.floor(n).toLocaleString('en-US') : n < 1e6 ? `${(n / 1e3).toFixed(n < 1e5 ? 1 : 0)}k` : n < 1e9 ? `${(n / 1e6).toFixed(n < 1e8 ? 2 : 0)}M` : n < 1e12 ? `${(n / 1e9).toFixed(n < 1e11 ? 2 : 0)}B` : `${(n / 1e12).toFixed(2)}T`;
C.power = n => (n < 9.95 ? `${+n.toFixed(1)}` : short(Math.round(n))); // needle power. Small ones keep a decimal, so that the first coffee shows
// Small sums keep their cents, because the needle earns in cents.
C.money = n => `$${n < 10 && Math.abs(n - Math.round(n)) > 0.004 ? n.toFixed(2) : short(n)}`;
// What you carry flakes in. A full thimble buys exactly one toothpick.
C.BUCKETS = [
  { id: 'thimble', name: 'Thimble',          holds: 3 },
  { id: 'egg',     name: 'Egg cup',          holds: 12,     cost: 3,        blurb: 'No egg included' },
  { id: 'teacup',  name: 'Teacup',           holds: 45,     cost: 9,        blurb: 'Chipped, like the wall' },
  { id: 'can',     name: 'Soup can',         holds: 130,    cost: 28,       blurb: 'Mostly rinsed' },
  { id: 'hat',     name: 'Top hat',          holds: 330,    cost: 80,       blurb: 'Rabbit not included' },
  { id: 'bucket',  name: 'Bucket',           holds: 950,    cost: 240,      blurb: 'An actual bucket' },
  { id: 'bin',     name: 'Kitchen bin',      holds: 2800,   cost: 900,      blurb: 'Smells of 1994' },
  { id: 'tub',     name: 'Bathtub',          holds: 8500,   cost: 3000,     blurb: 'The duck comes with it' },
  { id: 'skip',    name: 'Dumpster',         holds: 26000,  cost: 10000,    blurb: 'Borrowed overnight' },
  { id: 'pool',    name: 'Swimming pool',    holds: 75000,  cost: 36000,    blurb: 'No running' },
  { id: 'silo',    name: 'Grain silo',       holds: 210000, cost: 120000,   blurb: 'The farmer has not noticed' },
  { id: 'volcano', name: 'Volcano',          holds: 550000, cost: 420000,   blurb: 'Retired' },
  { id: 'moon',    name: 'Hollow moon',      holds: 1.5e6,  cost: 1500000,  blurb: 'It was like that already' },
  { id: 'box',     name: 'Pocket dimension', holds: 5e6,    cost: 6000000,  blurb: 'Smaller on the outside' },
  { id: 'pockets', name: 'Pockets',          holds: 1e9,    cost: 32000000, blurb: 'You had pockets the whole time' },
];
// Money buried in the paint: size in cells and the bills there are. bury() in sim.js decides which.
C.BILL = { w: 38, h: 16 };
C.BILLS = [1, 5, 20, 100, 500, 1000, 5000, 10000, 50000, 100000, 500000, 1e6, 5e6, 1e7, 5e7, 1e8];

// say: jokes, one per level, then round again.
const E = min => s => s.earned > min;
C.UPGRADES = [
  { id: 'sharp',  name: 'Sharper edge',   base: 30,    grow: 1.95, max: 26, colour: '#c4674c', text: l => `Digs ${times(R.sharp ** l)} times deeper`, show: E(14), say: ['Licked it', 'Licked it again', 'Do not lick it now', 'Cuts tomatoes', 'Cuts tomato rumours'] },
  { id: 'bucket', title: l => C.BUCKETS[l].name, price: l => C.BUCKETS[l + 1].cost, max: C.BUCKETS.length - 1, colour: '#d99a2b', text: l => `Holds ${l === C.BUCKETS.length - 1 ? 'everything' : short(C.BUCKETS[l].holds)}`, show: E(0), say: C.BUCKETS.slice(1).map(b => b.blurb) },
  { id: 'wide',   name: 'Wider blade',    base: 80,    grow: 2.9,  max: 12, colour: '#2a9d9b', text: l => `${pct(l * R.wide)} wider`, show: E(90), say: ['Sideways is free', 'More of the same bit', 'Needs its own seat', 'Banned from doorways'] },
  { id: 'swing',  name: 'Coffee',         base: 2,     grow: 2.9,  max: 16, colour: '#7a5230', text: (l, done) => (done ? `Speed ${faster(l)}` : `Speed ${faster(l - 1)} → ${faster(l)}`), show: E(0), say: ['Decaf', 'Small', 'Regular', 'Large', 'Bucket', 'Intravenous', 'You can see sounds', 'You are the coffee'] },
  { id: 'brittle',name: 'Brittle paint',  base: 320,   grow: 2.4,  max: 14, colour: '#7a4fa3', text: l => `${pct(l * 0.06)} chance a chunk cracks off`, show: E(280), say: ['Insulted the paint', 'Told it about 2008', 'Read it the lease', 'Ignored its texts'] },
  { id: 'dealer', name: 'Dog school',     base: 480,   grow: 2.25, max: 16, colour: '#8c3b22', text: l => `Pays ${pct(l * R.dealer)} more`, show: E(450), say: ['Failed sitting', 'Failed staying', 'Passed tax law', 'Bit the teacher', 'Became the teacher', 'Honorary doctorate', 'Dishonorary doctorate'] },
  { id: 'crew',   name: 'Scraper bot',    base: 1200,  grow: 2.9,  max: 10, colour: '#3f6fb5', text: l => l === 1 ? '1 bot crawls the wall' : `${l} bots crawl the wall`, show: E(1000), say: ['It thinks it is a car', 'They race when you look away', 'They have a union now', 'The union has demands'] },
  { id: 'peel',   name: 'Lucky peel',     base: 2400,  grow: 2.5,  max: 12, colour: '#c9541e', text: l => `${pct(l * 0.02)} chance to pull a whole sheet`, show: E(1900), say: ['Like a sunburn, but good', 'The good kind of satisfying', 'Do not show anyone this'] },
  { id: 'strip',  name: 'Paint stripper', base: 3800,  grow: 2.5,  max: 12, colour: '#e8648f', text: l => `Throw it with ${C.key?.('throw') ?? 'F'}. Melts ${2 + l * R.splash} passes`, show: E(3200), say: ['Smells pink', 'Not that kind of stripper', 'Hot sauce, it turns out', 'Label just says no'] },
  { id: 'hat',    title: l => ['', 'Traffic cone', 'Propeller hat', 'Party hat', 'Hard hat', 'Wizard hat', 'Crown', 'Smaller dog'][l], base: 4200, grow: 3.4, max: 7, colour: '#d1477a', text: l => `A hat for the dog. Pays ${pct(l * R.hat)} more`, show: E(3300), say: ['Found it on a road', 'Does not help him fly', 'It is not his birthday', 'Safety third', 'He knows one spell', 'By divine mistake', 'Also needs a hat'] },
  { id: 'hose',   name: 'Vacuum hose',    base: 6500,  grow: 2.6,  max: 10, colour: '#49b0a8', text: l => `Sends ${pct(l * R.hose)} straight to the dog`, show: E(5500), say: ['He sleeps with it in', 'He thinks it is a snake', 'They are engaged'] },
  { id: 'dale',   name: 'Dale',           base: 9000, grow: 2.6,  max: 8,  colour: '#b8913d', text: l => ['', 'Does nothing', 'Still does nothing', 'Does nothing, faster', 'Manages nothing', 'Does nothing, but with a clipboard', 'Senior Dale', 'Vice President of Dale', 'Retires'][l], show: E(7200), say: ['Starts Monday', 'Which Monday, he will not say', 'On his break', 'Back in 5 minutes', 'In a meeting', 'Out of office', 'Cannot be reached', 'We did it, Dale'] },
  { id: 'damp',   name: 'Damp problem',   base: 14000, grow: 2.6,  max: 9,  colour: '#6f8a86', text: l => `Loose corners and bubbles ${pct(l * 0.25)} more often`, show: E(11000), say: ['Gary says it is condensation', 'Gary says open a window', 'Gary says it was always a pond'] },
  { id: 'pecker', name: 'Woodpecker',     base: 22000, grow: 2.5,  max: 9,  colour: '#a63a22', text: l => `Knocks off a chunk every ${(3.4 / (1 + 0.25 * (l - 1))).toFixed(1)}s`, show: E(17000), say: ['Not wood. Will not listen', 'Has a headache', 'Is the headache'] },
  { id: 'radio',  title: l => ['', 'Radio', 'Polka channel', 'Late night jazz', 'Laser channel', 'Dog radio'][l], base: 32000, grow: 4, max: 5, colour: '#33519a', text: l => `Morale. Works ${pct(l * R.radio)} faster. ${C.key?.('radio') ?? 'R'} changes it`, show: E(25000), say: ['Your call is important to us', 'It cannot be turned down', 'Smooth. Too smooth', 'For driving at night, indoors', 'He requested this one'] },
  { id: 'dogs',   title: l => ['', 'Another dog', 'Yet another dog', 'Some kind of dog', 'Not a dog'][l], base: 60000, grow: 6, max: 4, colour: '#a9683c', text: l => `Eats off the floor. Earns ${pct(l * R.dogs)} extra`, show: E(47000), say: ['Worse than the first one', 'Has seen a ghost, or is one', 'The vet had questions', 'Do not count the legs'] },
  { id: 'termites', name: 'Termites',     base: 130000, grow: 2.5, max: 8,  colour: '#8f7a4a', text: l => `${(l * 4000).toLocaleString('en-US')} of them nibble everywhere`, show: E(100000), say: ['Free range', 'They signed a waiver', 'One of them is famous'] },
  { id: 'nose',   name: 'Dog nose',       base: 260000, grow: 2.7, max: 7,  colour: '#1f7f8c', text: l => `Finds ${l} more ${l === 1 ? 'bill' : 'bills'} in every wall`, show: E(200000), say: ['Wet, so it works', 'Can smell a Tuesday', 'Points with his whole face'] },
  { id: 'goat',   name: 'Goat',           base: 480000, grow: 2.7, max: 7, colour: '#6d6a60', text: l => `Runs into the wall every ${26 - l * 2}s`, show: E(370000), say: ['Definitely a goat', 'The horns are real. Stop asking', 'Will not discuss it', 'Has goat papers'] },
];
}
