// Game content and tuning.
{
const C = (globalThis.Coats ??= {});
C.TOTAL = 1_000_000;
C.W = 640; C.H = 400;          // wall cells
C.WIDE = 3.6; C.TALL = 2.25;   // metres, in the first rooms. It gets wider: see C.fit
C.CELL = C.WIDE / C.W;

// Each era runs from the previous `end` to its own `end`, in coats. art: its picture in covers.js.
// hard: how hard a metre of paint is where the room starts. From there it gets harder little by little, up to where the next room starts: see hard in sim.js. Set with tools/balance.js.
// paints: [colour, name, pattern] with pattern 0 plain, 1 stripes, 2 dots, 3 diamonds.
C.ERAS = [
  { art: 'rental', year: '2026', name: 'The rental', end: 12, hard: 36,
    paints: [['#e4dfd2','Also White'],['#cfc5b1','Deposit Beige'],['#f3f1ec','Viewing Day White'],['#c4674c','Accent Wall'],['#e9e3d4','Regret White'],['#aeb8b8','Open-Plan Grey'],['#ebe0c4','Magnolia'],['#4f7c84','Other Accent Wall'],['#d9cdb0',"Smoker's Cream"],['#f0ece2','Cover-It White'],['#c9b9a6','Primer, Allegedly']] },
  { art: 'stay', year: '2019', name: 'The short stay', end: 30, hard: 240,
    paints: [['#dfe3e0','Superhost White'],['#9fb3a4','Sage, Obviously'],['#f2e4d8','Oat Milk'],['#2f3437','Chalkboard Wall'],['#d8b9a5','Terracotta But Make It Pale'],['#e8e8e4','Cleaning Fee'],['#b7c7d6','Coastal, Inland'],['#f6efe2','Checkout 10am'],['#c9a38a','Copper Accent'],['#6f7f78','Fern Shadow'],['#ebe7dd','Four Stars']] },
  { art: 'bedroom', year: '1994', name: "Maya's room", end: 75, hard: 3000,
    paints: [['#2a9d9b','Dial-Up Teal'],['#f2b08c','Sponged Peach',2],['#7a4fa3','Grape Soda'],['#e8648f','Mall Pink'],['#9fd6c2','Seafoam',1],['#d9e04e','Neon Regret'],['#3f6fb5','Shoulder Pad Blue'],['#f5cfc4','Miami Stripe',1],['#b5839b','Mauve'],['#23303f','Synth Black'],['#eadbc3','Almond']] },
  { art: 'studio', year: '1986', name: 'The aerobics studio', end: 180, hard: 26000,
    paints: [['#ff5fa2','Leotard'],['#2ec4d6','Hydration'],['#ffd23f','Headband',1],['#7b4bd1','Lactic Acid'],['#f4f0ff','Towel'],['#ff8a3d','Feel The Burn',3],['#1f2a5c','VHS Blue'],['#5de0a0','Mint Sweat',2],['#e8336d','Knee Injury'],['#c9b8ff','Cool Down'],['#2b2b33','Mirror Tint']] },
  { art: 'flowers', year: '1973', name: 'Orange flowers', end: 430, hard: 125000,
    paints: [['#d99a2b','Harvest Gold'],['#77853a','Avocado'],['#c9541e','Burnt Orange',3],['#6b4226','Shag Brown'],['#f0dfb4','Fondue'],['#e0b52f','Mustard',1],['#49b0a8','Diner Turquoise'],['#f0a39c','Milkshake Pink',2],['#a63a22','Station Wagon Red'],['#bfe0cd','Mint Fridge'],['#f3e6cc','New Baby Cream']] },
  { art: 'victorian', year: '1891', name: 'The house is built', end: 1000, hard: 850000,
    paints: [['#1b1a1d','Mourning Black'],['#6e1f22','Oxblood'],['#e5ddc8','Lead White'],['#1f3f66','Prussian Blue'],['#6a4a35','Mummy Brown'],['#4f9a83','Verdigris'],['#d3b15a','Whale Oil'],['#b0413a','Madder'],['#33519a','Smalt'],['#2c2622','Bone Black'],['#efe4c6','Buttermilk']] },
  { art: 'master', year: '1503', name: 'The old master', end: 2300, hard: 3.3e6,
    paints: [['#6b5a3a','Umber'],['#3f5a45','Tuscan Fog'],['#c2a469','Old Varnish'],['#8a3f2a','Sienna, Burnt'],['#2c3a4a','Lapis, Budget'],['#d8c49a','Vellum'],['#50402a','Umber Again'],['#9a7f4f','Patron Gold'],['#38291c','Even More Umber'],['#b56a4a','Blushing Monk'],['#746a4c','Smudge']] },
  { art: 'manuscript', year: '1340', name: 'The manuscript', end: 5000, hard: 1.55e7,
    paints: [['#2340a0','Monastery Blue'],['#d3a62c','Gold Leaf',2],['#b52a24','Rubric Red'],['#efe2c0','Calfskin'],['#2f6b3a','Dragon'],['#1e1a18','Oak Gall Ink'],['#8b5fa3','Bishop'],['#e8d39a','Margin'],['#6a3b22','Turnip Stew'],['#4a87b8','Peasant Sky'],['#c9b48c','Plague Beige']] },
  { art: 'mosaic', year: '79', name: 'Beware of dog', end: 10000, hard: 5.4e7,
    paints: [['#a83226','Pompeii Red'],['#e9dfc9','Marble Dust'],['#1f1c1b','Basalt'],['#d99a3a','Garum'],['#4f7a86','Bath House'],['#c76b4a','Roof Tile'],['#f3ebd8','Toga'],['#6d2a3f','Tyrian, Expensive'],['#87906a','Olive'],['#b4b0a6','Ash'],['#3a3432','More Ash']] },
  { art: 'tomb', year: '1250 BC', name: 'The tomb', end: 19000, hard: 1.7e8,
    paints: [['#d9a441','Pharaoh'],['#1f7f8c','Faience'],['#b9502f','Desert Noon'],['#f0dcaa','Papyrus'],['#22418f','Nile At Night'],['#2d2620','Kohl'],['#6fa86a','Reed'],['#e6c069','Sandwich, Sand'],['#8f3a28','Curse'],['#cfd8c4','Bandage'],['#3a5a4a','Crocodile']] },
  { art: 'cave', year: '12,000 BC', name: 'The cave', end: 34000, hard: 7.7e8,
    paints: [['#c79a62','Ug'],['#4a3428','Ug, But Darker'],['#efe6cf','Mammoth Tooth'],['#d9552b','Fire, New'],['#2f2724','Fire, Finished'],['#a9c8d6','Glacier, Nearby'],['#8d877a','Rock'],['#b3a68c','Nicer Rock'],['#7a2f3a','Berry, Probably Fine'],['#6d5a3c','Bear, From Behind'],['#1f1a1c','Dark, Scary']] },
  { art: 'hands', year: '40,000 BC', name: 'The hands', end: 58000, hard: 3.9e9,
    paints: [['#1d5c63','Deep Water'],['#e0a458','Lion'],['#f2e6cf','Shell'],['#b5442e','Ember'],['#24324f','Night'],['#7fa99b','Lichen'],['#d9785a','Clay Pot'],['#f0c75e','Pollen'],['#5b2a3c','Old Wine'],['#a9c5cf','Ice Age'],['#2b1c17','Cave']] },
  { art: 'dinosaurs', year: '66 million BC', name: 'The dinosaurs', end: 95000, hard: 1.9e10,
    paints: [['#5f8f3a','Fern'],['#c96f3a','Lava, Lukewarm'],['#3b5d50','Swamp'],['#e8c98a','Amber'],['#7b4a63','Bruised Plum'],['#a4b84a','Slime'],['#53403a','Mud'],['#f0a07a','Meteor Glow'],['#2f4858','Before Whales'],['#d6d2b0','Eggshell, Literally'],['#8c2f2f','Asteroid Tuesday']] },
  { art: 'fish', year: '375 million BC', name: 'The first tenant', end: 150000, hard: 6.7e10,
    paints: [['#2b7f93','The Sea'],['#e2c48c','Beach, Unused'],['#4f9a83','Gill'],['#f08a5a','Salmon, Early'],['#1d4a63','The Deep End'],['#b7d6c4','Low Tide'],['#8a6a48','First Mud'],['#f3e6c8','Salt'],['#6f8f3a','Kelp'],['#d96a7a','Legs, New'],['#3a4f58','Wet Regret']] },
  { art: 'soup', year: '3.5 billion BC', name: 'The soup', end: 230000, hard: 2.5e11,
    paints: [['#9fb83a','Soup'],['#5e3b66','Thunder'],['#e0c23f','Broth'],['#39705a','Goo'],['#f2efc0','Lightning'],['#7fc29a','One Cell'],['#6fae88','Two Cells'],['#c4562e','Hot Bit'],['#3c2d4a','Sky, Unfinished'],['#c9d98a','Froth'],['#7d6a35','Bottom Of The Pan']] },
  { art: 'bang', year: '13.8 billion BC', name: 'The big bang', end: 350000, hard: 1.4e12,
    paints: [['#fffbe6','Far Too Hot'],['#12101f','Nothing'],['#ff5a3c','Something'],['#3f2a8c','Space'],['#ffc83d','More Space'],['#e84fa0','Pink, By Accident'],['#1fb5c9','Hydrogen'],['#f0e9ff','Helium, Squeaky'],['#24407a','Everything'],['#ff9a4a','Everything Else'],['#1a1426','Nothing, Matte']] },
  { art: 'painters', year: 'Before dates', name: 'The painters', end: 560000, hard: 8.6e12,
    paints: [['#0a1cff','Blue Before Blue'],['#ffef3d','First Yellow'],['#ff2e63','Unnamed Pink'],['#00d9c0','Wet Light'],['#2a0a4a','The Dark Bit'],['#ff7a1a','Loud Orange'],['#f7f7ff','Nothing Yet'],['#8c1aff','Impossible Violet'],['#19e36b','Too Green'],['#101014','Before Light'],['#ff9ad5','Soft Alarm']] },
  { art: 'waiting', year: 'After dates', name: 'The waiting room', end: 1000000, hard: 3.9e13,
    paints: [['#c8ccc4','Reception Grey'],['#9db4c0','Hold Music',1],['#e6e2d6','Form 27B'],['#b59f7f','Clipboard'],['#7f8c8d','Carpet Tile'],['#d8d3c3','Someone Coughing'],['#a7b99e','Plastic Plant'],['#f1efe9','Fluorescent'],['#6e7b86','Swivel Chair'],['#cdbf9f','Manila'],['#8d8478','Lukewarm Coffee']] },
];
// Every room is a number of colours thick, and the older the paint, the thicker it went on. Together they say how far you dig, in metres. A stronger tool goes through more colours and more metres with every hit, so the rooms have to get longer.
// bands: how many visible stripes, a whole number of rounds through the eleven paints, plus the picture. thick: metres in one stripe.
const ROUNDS = [1, 2, 2, 2, 3, 3, 6, 10, 14, 20, 28, 38, 49, 60, 74, 92, 119, 160], THICK = [0.021, 0.0155, 0.022, 0.024, 0.026, 0.028, 0.0271, 0.0281, 0.029, 0.0299, 0.0318, 0.0337, 0.0356, 0.0374, 0.0393, 0.0412, 0.0431, 0.04676];
C.measure = () => C.ERAS.forEach((e, i) => { e.start = C.ERAS[i - 1]?.end ?? 0; e.bands = 11 * ROUNDS[i] + 1; e.z0 = C.ERAS[i - 1]?.z1 ?? 0; e.z1 = e.z0 + e.bands * THICK[i]; }); C.measure(); C.ROUNDS = ROUNDS;

// The tunnel gets wider as you go back in time. At the start of some rooms the last few metres give way to the sides and up, and from there on everything is bigger. The floor stays where it is.
// The wall is always 640 by 400 cells, so in a wider room each cell is bigger, and so is everything a tool cuts. That is why none of this changes how long a room takes.
// span: how many times as wide as the first room. CUTS: where each wider stretch begins, in metres. It starts before the room does, so that you always stand in front of the whole wall.
C.SPAN = [1, 1, 1, 1, 1.25, 1.25, 1.5, 1.5, 1.8, 1.8, 2.1, 2.1, 2.4, 2.4, 2.8, 2.8, 3.2, 3.2];
C.CUTS = [{ era: 0, s: 1, z: 0 }]; C.SPAN.forEach((s, i) => { const was = C.CUTS.at(-1); if (s > was.s) C.CUTS.push({ era: i, s, z: Math.max(was.z + 0.74, C.ERAS[i].z0 - 1.1 - 1.3 * s) }); });
// How big the wall is now. k: how far a new room has opened up, 0 to 1.
C.fit = (era, k = 1) => { const was = C.SPAN[Math.max(0, era - 1)]; C.fitted = era; C.span = was + (C.SPAN[era] - was) * k; C.wide = C.WIDE * C.span; C.tall = C.TALL * C.span; C.cell = C.CELL * C.span; }; C.fit(0);
C.spanAt = deep => { for (let i = C.CUTS.length - 1; i > 0; i--) { const c = C.CUTS[i]; if (c.era <= C.fitted && deep >= c.z) return c.era === C.fitted ? C.span : c.s; } return 1; }; // the same, but for the tunnel at some depth
C.reach = sim => sim.gear.reach * (1 + (C.span - 1) * 0.35) + C.TALL * (C.span - 1) * 1.15; // the top of a wall seven metres high has to be in reach from the floor
let near = 0; // Coats to metres. Remembers the last era, since most questions are about the same one.
C.deep = d => { while (near && d < C.ERAS[near].start) near--; while (near < C.ERAS.length - 1 && d > C.ERAS[near].end) near++; const e = C.ERAS[near]; return e.z0 + (d - e.start) / (e.end - e.start) * (e.z1 - e.z0); };
C.HARDEST = 8.5e13; // where the last room ends
C.FINAL = { year: 'The end', name: 'Job application' };

// Shown when a picture is fully revealed (index = era just finished).
C.NOTES = [
  ['2019. The short stay.', 'Sleeps two. One star, for the smell of paint. The host replied to the review. The host was also Gary.'],
  ["1994. Maya's room.", 'A whole childhood, painted over in an afternoon. The height marks stop at eleven.'],
  ['1986. The aerobics studio.', 'There is a sweat outline on the floor. Nobody has claimed it.'],
  ['1973. Orange flowers.', 'Not wallpaper. Somebody painted every flower by hand, then married the person holding the ladder.'],
  ['1891. The house is built.', 'This should be the first coat. It has a door painted on it. The wall behind it is still paint.'],
  ['1503. The old master.', 'Four years of work. The model kept leaving to chase a pigeon.'],
  ['1340. The manuscript.', 'Eleven monks spent their lives on this page. The snail wins in every version.'],
  ['79. Beware of dog.', 'A clear warning in tile. You have already given him forty kilos of paint.'],
  ['1250 BC. The tomb.', 'The curse says whoever opens this wall will be asked to work weekends.'],
  ['12,000 BC. The cave.', 'One bedroom. No windows. Some mammoth. The rent is three rocks, and Gary keeps the first rock.'],
  ['40,000 BC. The hands.', 'Twenty-nine metres in. One of the hands is still wet, and one is a paw.'],
  ['66 million BC. The dinosaurs.', 'They could have stopped the asteroid. They could not reach the top of the wall.'],
  ['375 million BC. The first tenant.', 'A fish got up, walked out of the sea and asked to see the flat. Everyone has had to work since.'],
  ['3.5 billion BC. The soup.', 'Everyone alive is one blob. It has split in two, to halve the rent.'],
  ['13.8 billion BC. The big bang.', 'There was nothing at all. Then somebody shook the tin.'],
  ['Before dates. The painters.', 'Everyone who ever added a coat, brush in hand. They are all called Gary.'],
  ['After dates. The waiting room.', 'Now serving number 3. The magazines are also paint.'],
  ['One million. A job application.', 'Position: painter. Everything is filled in except your name.'],
];

// The ladder, from comically bad to comically good, and back. Each one is about 2.4 times the one before, and you can see it.
// half: half blade width in cells. reach: metres. swing: how far it sweeps by itself, in cells. quick: how fast it swings and follows you. Every tool is quicker than the one before. It does not change how much comes off, only how it feels: see sweep in sim.js.
// beat: seconds between two hits, for the ones that hit. teeth: scratches separate lines, minus the missing one. gap: how much it cuts between them.
C.TOOLS = [
  { id: 'needle',  name: 'Needle',        half: 1.5, power: 1.15, swing: 20, quick: 1.2, reach: 1.84 },
  { id: 'pick',    name: 'Toothpick',     half: 3,   power: 1.3,  swing: 26, quick: 1.35, reach: 1.84, blurb: 'Mint. Unused, mostly' },
  { id: 'fork',    name: 'Plastic fork',  half: 9,   power: 1.25, swing: 34, quick: 1.5, reach: 1.95, blurb: 'One tine is missing', teeth: 4, missing: 1, gap: 0.15 },
  { id: 'hand',    name: 'Hand',          half: 13,  power: 1.9,  swing: 50, quick: 1.75, reach: 1.95, blurb: 'From the salon behind the wall', teeth: 4, gap: 0.35 },
  { id: 'card',    name: 'Credit card',   half: 17,  power: 2.6,  swing: 56, quick: 1.95, reach: 1.95, blurb: 'Declined everywhere else' },
  { id: 'chisel',  name: 'Chisel',        half: 20,  power: 5.2,  swing: 60, quick: 2.1, reach: 2.07, blurb: 'It was in the butter dish' },
  { id: 'grater',  name: 'Cheese grater', half: 26,  power: 11.5, swing: 60, quick: 2.25, reach: 2.07, blurb: 'Tastes like 1994 now', teeth: 9, gap: 0.6 },
  { id: 'shovel',  name: 'Snow shovel',   half: 38,  power: 17.5, swing: 66, quick: 2.4, reach: 2.3, blurb: 'Somebody was expecting snow' },
  { id: 'brush',   name: 'Electric toothbrush', half: 34, power: 37, swing: 22, quick: 2.55, reach: 2.3, blurb: 'Nine out of ten walls agree', round: true, powered: true },
  { id: 'heat',    name: 'Heat gun',      half: 38,  power: 75,   swing: 18, quick: 2.65, reach: 2.42, blurb: 'It bubbles, then it lets go', round: true, powered: true },
  { id: 'sander',  name: 'Belt sander',   half: 44,  power: 156,  swing: 24, quick: 2.75, reach: 2.3, blurb: 'Loud enough to stop thinking', powered: true },
  { id: 'chainsaw', name: 'Chainsaw',     half: 38,  power: 365,  swing: 20, quick: 2.85, reach: 2.42, blurb: 'The manual just says no', powered: true },
  { id: 'goose',   name: 'Goose',         half: 48,  power: 757,  swing: 30, quick: 2.95, reach: 2.64, blurb: 'It was already angry', powered: true, beat: 0.19 },
  { id: 'blaster', name: 'Sandblaster',   half: 38,  power: 2230, swing: 12, quick: 3.05, reach: 3.22, blurb: 'Not rated for indoor use', round: true, powered: true },
  { id: 'mower',   name: 'Lawn mower',    half: 46,  power: 5400, swing: 24, quick: 3.15, reach: 2.76, blurb: 'Walls are just tall lawns', powered: true },
  { id: 'hammer',  name: 'Jackhammer',    half: 54,  power: 8600, swing: 7, quick: 3.25, reach: 2.76, blurb: 'The neighbours have moved out', powered: true, beat: 0.105 },
  { id: 'digger',  name: 'Excavator',     half: 74,  power: 16000, swing: 10, quick: 3.35, reach: 3.33, blurb: 'Street parking only', powered: true, beat: 0.74 },
  { id: 'harvester', name: 'Combine harvester', half: 80, power: 34000, swing: 16, quick: 3.42, reach: 3.4, blurb: 'The paint was ripe', powered: true },
  { id: 'ball',    name: 'Wrecking ball', half: 84, power: 75000, swing: 12, quick: 3.48, reach: 3.45, blurb: 'Handheld, technically', round: true, powered: true, beat: 0.78 },
  { id: 'piano',   name: 'Grand piano',   half: 86, power: 167000, swing: 10, quick: 3.54, reach: 3.5, blurb: 'It was going to fall on somebody', powered: true, beat: 0.8 },
  { id: 'rex',     name: 'T. rex',        half: 88, power: 376000, swing: 14, quick: 3.6, reach: 3.56, blurb: 'Borrowed from further down', powered: true, beat: 0.54 },
  { id: 'borer',   name: 'Tunnel borer',  half: 94, power: 810000, swing: 5, quick: 3.66, reach: 3.68, blurb: 'Technically still a scraper', round: true, powered: true },
  { id: 'train',   name: 'Steam train',   half: 98, power: 1.79e6, swing: 6, quick: 3.72, reach: 4.14, blurb: 'Only four minutes late', round: true, powered: true, beat: 0.44 },
  { id: 'tornado', name: 'Tornado',       half: 102, power: 3.95e6, swing: 26, quick: 3.78, reach: 4.2, blurb: 'He is fine as long as he is on the lead', round: true, powered: true },
  { id: 'rocket',  name: 'Moon rocket',   half: 104, power: 8.9e6, swing: 6, quick: 3.84, reach: 4.3, blurb: 'You are holding it wrong. Keep going', round: true, powered: true },
  { id: 'meteor',  name: 'Meteor',        half: 110, power: 1.94e7, swing: 5, quick: 3.9, reach: 4.5, blurb: 'Sorry about the dinosaurs', round: true, powered: true, beat: 0.86 },
  { id: 'ufo',     name: 'Flying saucer', half: 114, power: 4.3e7, swing: 9, quick: 3.96, reach: 4.9, blurb: 'They only stopped for directions', round: true, powered: true },
  { id: 'sun',     name: 'Small sun',     half: 116, power: 9.7e7, swing: 4, quick: 4.02, reach: 5.29, blurb: 'Wear a hat. Wear several hats', round: true, powered: true },
  { id: 'hole',    name: 'Black hole',    half: 120, power: 2.16e8, swing: 3, quick: 4.08, reach: 5.5, blurb: 'On a stick, for safety', round: true, powered: true },
  { id: 'godly',   name: 'Needle',        half: 140, power: 4.8e8, swing: 6, quick: 4.14, reach: 5.8, blurb: 'The same needle. You were not ready', round: true, powered: true, beat: 0.85 },
  { id: 'dog',     name: 'The dog',       half: 150, power: 1.2e9, swing: 8, quick: 4.2, reach: 5.98, blurb: 'Why were we carrying it to him', round: true, powered: true }, // he sucks it straight off the wall, so nothing has to be carried any more
];
const PRICE = [0, 3, 12, 35, 95, 280, 800, 1500, 4500, 11000, 20000, 33000, 64000, 150000, 290000, 850000, 3.2e6, 6.9e6, 1.2e7, 1.9e7, 2.8e7, 4.7e7, 8.2e7, 1.4e8, 2e8, 2.7e8, 3.9e8, 6.2e8, 1.1e9, 1.9e9, 3.1e9]; C.TOOLS.forEach((t, i) => { t.cost = PRICE[i]; });
C.SHOVEL = C.TOOLS.findIndex(t => t.id === 'shovel');
const strength = t => t.half * t.power * (t.teeth ? 0.56 + 0.44 * t.gap : 1);
C.needles = i => strength(C.TOOLS[i]) / strength(C.TOOLS[0]);

// slow: scraping speed before any coffee, where 1 is a brisk human. swing: what each coffee adds.
// Every level of everything has to be something you notice the moment you are back at the wall. So there are few levels, and each one is a big step.
C.RATE = { sharp: 1.4, wide: 0.18, slow: 0.35, swing: 0.3, dealer: 1.35, hose: 0.2, crew: 0.6, splash: 8, dogs: 0.4, hat: 1.2, radio: 0.08, curio: 0.02, brittle: 0.1, damp: 0.6, nose: 4 };
// How each tool feels. hum: the steady shake while it runs. tick: the nudge at the end of each stroke. hit: the kick of one blow. jolt: how much it rattles in front of you.
// lump, spark, dust: what flies off besides flakes, for each blow, or for each second if it does not hit. back, turn: how far it winds up before a blow.
C.FEEL = {
  needle: {}, pick: {}, fork: {}, hand: {}, card: { tick: 0.03 }, chisel: { tick: 0.06, lump: 0.8 }, grater: { tick: 0.05, dust: 0.5 }, shovel: { tick: 0.12, lump: 2.2, dust: 0.8 },
  brush: { hum: 0.04, jolt: 0.004, spark: 26, dust: 2 }, heat: { jolt: 0.001, lump: 3, dust: 3, glow: ['#ff7a2a', 0.5] }, sander: { hum: 0.07, jolt: 0.005, spark: 20, dust: 8, lump: 1.5 }, chainsaw: { hum: 0.1, jolt: 0.011, spark: 70, dust: 3, lump: 7 },
  goose: { hit: 0.15, jolt: 0.003, lump: 1.6, dust: 0.5, back: 0.05, turn: 0.32 }, blaster: { hum: 0.08, jolt: 0.006, dust: 12, spark: 24, lump: 6 }, mower: { hum: 0.11, jolt: 0.009, lump: 15, dust: 5, spark: 10 },
  hammer: { hit: 0.16, jolt: 0.008, lump: 2, dust: 0.7, spark: 5, back: 0.03, turn: 0 }, digger: { hit: 0.62, lump: 15, dust: 5, back: 0.1, turn: 0.55 }, harvester: { hum: 0.13, jolt: 0.008, lump: 20, dust: 9 }, ball: { hit: 1, lump: 22, dust: 8, back: 0.2, turn: 0.75 },
  piano: { hit: 0.95, lump: 22, dust: 8, back: 0.2, turn: 0.4 },
  rex: { hit: 0.75, lump: 20, dust: 5, back: 0.16, turn: 0.3 }, borer: { hum: 0.17, jolt: 0.009, lump: 34, spark: 60, dust: 9 }, train: { hit: 0.8, jolt: 0.004, lump: 20, dust: 7, spark: 30, back: 0.24, turn: 0 },
  tornado: { hum: 0.14, jolt: 0.004, lump: 38, dust: 14 }, rocket: { hum: 0.17, jolt: 0.008, lump: 34, spark: 130, dust: 14, glow: ['#ff9a3a', 1.1] }, meteor: { hit: 1.2, lump: 38, dust: 12, spark: 50, back: 0.1, turn: 0.1, glow: ['#ff7a2a', 1] }, ufo: { hum: 0.1, jolt: 0.001, lump: 42, dust: 4, glow: ['#7dffb0', 0.8] },
  sun: { hum: 0.13, jolt: 0.002, lump: 36, spark: 110, dust: 8, glow: ['#ffb02e', 1.5] }, hole: { hum: 0.14, jolt: 0.002, lump: 48, dust: 5 }, 
  godly: { hit: 1.35, lump: 46, dust: 12, spark: 60, back: 0.26, turn: 0.12, glow: ['#fff0b8', 1.2] }, dog: { hum: 0.12, jolt: 0.003, lump: 60, dust: 6 },
};
C.widened = (half, l) => { const h = half * (1 + C.RATE.wide * l); return h < 50 ? h : 50 + 62 * (1 - Math.exp((50 - h) / 62)); }; // never the whole wall at once. What does not go into width goes into depth: see power in sim.js
const R = C.RATE, times = n => `${n < 10 ? +n.toFixed(2) : short(n)}x`, size = m => (m < 1 ? `${+(m * 100).toFixed(m < 0.1 ? 1 : 0)} cm` : `${m.toFixed(2)} m`), pct = n => `${Math.round(n * 100)}%`, faster = l => `${+((R.slow + R.swing * l) / R.slow).toFixed(1)}x`;
const short = C.short = n => n < 10000 ? Math.floor(n).toLocaleString('en-US') : n < 1e6 ? `${(n / 1e3).toFixed(n < 1e5 ? 1 : 0)}k` : n < 1e9 ? `${(n / 1e6).toFixed(n < 1e8 ? 2 : 0)}M` : n < 1e12 ? `${(n / 1e9).toFixed(n < 1e11 ? 2 : 0)}B` : n < 1e15 ? `${(n / 1e12).toFixed(n < 1e14 ? 2 : 0)}T` : `${(n / 1e15).toFixed(2)}Q`;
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
C.HUGE = { era: 2, v: 50000, w: 380, h: 160 }; // one enormous bill, for when the shovel has stopped being exciting. It pays for the next three tools
C.BILLS = [1, 5, 20, 100, 500, 1000, 5000, 10000, 50000, 100000, 500000, 1e6, 5e6, 1e7, 5e7, 1e8];

// Every card says what you have and what you will have. label: of what. at: how much of it at a level. say: jokes, one per level, then round again. pet: sold in the pet shop.
// base, grow, last: what the first level costs, how many times more the second one is, and what the last one costs. In between it climbs faster and faster, so there is always something left to want.
C.butts = l => 21 - 3 * l; // seconds between two visits from the goat
const E = min => s => s.earned > min;
C.UPGRADES = [
  { id: 'sharp',  name: 'Sharper edge',   base: 30,    grow: 3.1, last: 1.5e10, max: 18, colour: '#c4674c', label: 'Depth', at: l => times(R.sharp ** l), show: E(14), say: ['Licked it', 'Licked it again', 'Do not lick it now', 'Cuts tomatoes', 'Cuts tomato rumours'] },
  { id: 'bucket', title: l => C.BUCKETS[l].name, price: l => C.BUCKETS[l + 1].cost, max: C.BUCKETS.length - 1, colour: '#d99a2b', label: 'Flakes it holds', at: l => (l === C.BUCKETS.length - 1 ? 'all of them' : short(C.BUCKETS[l].holds)), show: E(0), say: C.BUCKETS.slice(1).map(b => b.blurb) },
  { id: 'wide',   name: 'Wider blade',    base: 80,    grow: 7, last: 3e8,    max: 6,  colour: '#2a9d9b', label: 'Size of the cut', at: (l, s) => (s.gear.half < 46 ? size(C.widened(s.gear.half, l) * 2 * C.cell) : times(1 + R.wide * l)), show: E(90), say: ['Sideways is free', 'More of the same bit', 'Needs its own seat', 'Banned from doorways'] },
  { id: 'swing',  name: 'Coffee',         base: 3,     grow: 7, last: 1e9,    max: 8,  colour: '#7a5230', label: 'Speed', at: faster, show: E(0), say: ['Decaf', 'Small', 'Regular', 'Large', 'Bucket', 'Intravenous', 'You can see sounds', 'You are the coffee'] },
  { id: 'brittle',name: 'Brittle paint',  base: 320,   grow: 6, last: 2e9,    max: 6,  colour: '#7a4fa3', label: 'Chance a chunk cracks off', at: l => pct(l * R.brittle), show: E(280), say: ['Insulted the paint', 'Told it about 2008', 'Read it the lease', 'Ignored its texts'] },
  { id: 'crew',   name: 'Scraper bot',    base: 1200,  grow: 4.6, last: 1.5e9,  max: 8,  colour: '#3f6fb5', label: 'Bots on the wall', at: l => `${l}`, show: E(1000), say: ['It thinks it is a car', 'They race when you look away', 'They have a union now', 'The union has demands'] },
  { id: 'meter',  name: 'Flake counter',  base: 1200,  grow: 1, last: 1200, max: 1, colour: '#1f7f8c', label: 'Flakes per second', at: l => (l ? 'a number' : 'a feeling'), show: s => s.owned >= C.SHOVEL - 1 || s.levels.meter > 0, say: ['Dale used to do this. Did he'] }, // the shovel is next on the board when this turns up
  { id: 'strip',  name: 'Paint stripper', base: 3800,  grow: 6.5, last: 4e8,  max: 6,  colour: '#e8648f', label: () => `${C.key?.('throw') ?? 'F'} throws it. Passes melted`, at: l => (l ? `${4 + l * R.splash}` : '0'), show: E(3200), say: ['Smells pink', 'Not that kind of stripper', 'Hot sauce, it turns out', 'Label just says no'] },
  { id: 'hose',   name: 'Vacuum hose',    base: 6500,  grow: 9, last: 6e8,    max: 5,  colour: '#49b0a8', label: 'Goes straight to the dog', at: l => pct(l * R.hose), show: E(5500), say: ['He sleeps with it in', 'He thinks it is a snake', 'They are engaged', 'They are on a break', 'Never walk to him again'] },
  { id: 'dale',   name: 'Dale',           base: 9000,  grow: 3, last: 1e8,    max: 8,  colour: '#b8913d', label: 'Work done', at: () => '0', show: E(7200), say: ['Starts Monday', 'Which Monday, he will not say', 'On his break', 'Back in 5 minutes', 'In a meeting', 'Out of office', 'Cannot be reached', 'We did it, Dale'] },
  { id: 'damp',   name: 'Damp problem',   base: 14000, grow: 7, last: 3e9,    max: 5,  colour: '#6f8a86', label: 'Loose corners and bubbles', at: l => times(1 + l * R.damp), show: E(11000), say: ['Gary says it is condensation', 'Gary says open a window', 'Gary says it was always a pond'] },
  { id: 'radio',  title: l => ['', 'Radio', 'Polka channel', 'Late night jazz', 'Laser channel', 'Dog radio'][l], base: 32000, grow: 7, last: 5e9, max: 5, colour: '#33519a', label: () => `Speed. ${C.key?.('radio') ?? 'R'} changes channel`, at: l => times(1 + l * R.radio), show: E(25000), say: ['Your call is important to us', 'It cannot be turned down', 'Smooth. Too smooth', 'For driving at night, indoors', 'He requested this one'] },
  { id: 'snail',  pet: 1, name: 'Snail',        base: 40,     grow: 5, last: 3e8,   max: 8, colour: '#a06a8c', label: 'Snails on the wall', at: l => `${l}`, show: E(18), say: ['Eats paint. Slowly', 'They are not in a hurry', 'Undefeated since 1340', 'Do not mention the monks'] },
  { id: 'dealer', pet: 1, name: 'Dog school',   base: 260,    grow: 4, last: 8e9,   max: 10, colour: '#8c3b22', label: 'A flake pays', at: (l, s) => C.money(s.value * R.dealer ** (l - s.levels.dealer)), show: E(200), say: ['Failed sitting', 'Failed staying', 'Passed tax law', 'Bit the teacher', 'Became the teacher', 'Honorary doctorate', 'Dishonorary doctorate'] },
  { id: 'hat',    pet: 1, title: l => ['', 'Traffic cone', 'Propeller hat', 'Party hat', 'Hard hat', 'Wizard hat', 'Crown', 'Smaller dog'][l], base: 2600, grow: 6, last: 4e9, max: 7, colour: '#d1477a', label: 'A flake pays', at: (l, s) => C.money(s.value * R.hat ** (l - s.levels.hat)), show: E(2100), say: ['Found it on a road', 'Does not help him fly', 'It is not his birthday', 'Safety third', 'He knows one spell', 'By divine mistake', 'Also needs a hat'] },
  { id: 'pecker', pet: 1, name: 'Woodpecker',   base: 12000,  grow: 6, last: 2e9,   max: 6, colour: '#a63a22', label: 'Woodpeckers', at: l => `${l}`, show: E(9500), say: ['Not wood. Will not listen', 'Has a headache', 'Is the headache', 'They drum in time now'] },
  { id: 'dogs',   pet: 1, title: l => ['', 'Another dog', 'Yet another dog', 'Some kind of dog', 'Not a dog'][l], base: 60000, grow: 12, last: 6e9, max: 4, colour: '#a9683c', label: 'Extra pay, off the floor', at: l => pct(l * R.dogs), show: E(47000), say: ['Worse than the first one', 'Has seen a ghost, or is one', 'The vet had questions', 'Do not count the legs'] },
  { id: 'termites', pet: 1, name: 'Termites',   base: 130000, grow: 6, last: 5e9,   max: 5,  colour: '#8f7a4a', label: 'Termites', at: l => (l * 40000).toLocaleString('en-US'), show: E(100000), say: ['Free range', 'They signed a waiver', 'One of them is famous'] },
  { id: 'nose',   pet: 1, name: 'Dog nose',     base: 260000, grow: 8, last: 3e9,   max: 4,  colour: '#1f7f8c', label: 'Extra bills in every wall', at: l => `${l * R.nose}`, show: E(200000), say: ['Wet, so it works', 'Can smell a Tuesday', 'Points with his whole face'] },
  { id: 'goat',   pet: 1, name: 'Goat',         base: 480000, grow: 7, last: 8e9,   max: 5,  colour: '#6d6a60', label: 'Hits the wall every', at: l => (l ? `${C.butts(l)}s` : 'never'), show: E(370000), say: ['Definitely a goat', 'The horns are real. Stop asking', 'Will not discuss it', 'Has goat papers'] },
];
for (const u of C.UPGRADES) if (!u.price) { const bend = u.max > 2 ? Math.log(Math.log(u.last / u.base) / Math.log(u.grow)) / Math.log(u.max - 1) : 1; u.price = l => { const n = u.base * u.grow ** (l ** bend); return n < 100 ? Math.round(n) : +n.toPrecision(2); }; }
}