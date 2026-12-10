// Every interface screen, the design it reproduces, and the lettering that design shows.
// The tests iterate this list, so a screen is not done until its entry passes.
import { render as mainMenu } from './main-menu.ts';
import { render as riding } from './riding.ts';
import { render as townDay } from './town-day.ts';
import { render as townNight } from './town-night.ts';
import { render as duel } from './duel.ts';
import { render as conversationTrade } from './conversation-trade.ts';
import { render as camp } from './camp.ts';
import { render as cattleDrive } from './cattle-drive.ts';
import { render as train } from './train.ts';
import { render as storm } from './storm.ts';
import { render as jobBoard } from './job-board.ts';
import { render as mapJournal } from './map-journal.ts';
import { render as newspaper } from './newspaper.ts';
import { render as pauseSettings } from './pause-settings.ts';
import { render as postcard } from './postcard.ts';

export interface Screen {
  id: string;
  title: string;
  /** File name of the reference image in docs/design. */
  design: string;
  /** Lettering the design shows. Short strings must each be one text run; prose may wrap. */
  lettering: string[];
  render: () => string;
}

/** Reference images that are style sheets for step 9, not screens. */
export const STYLE_SHEETS = [
  'Visual-style-guide-sheet-for-Dustline.png',
  'Style-reference-sheet-for-Dustline-sa.png',
];

const COMPASS = ['W', 'NW', 'N', 'NE', 'E'];
const OBJECTIVE = ['REACH RIVERDALE', 'Follow the trail to town.'];
const HORSE = ['HORSE', 'Stamina', 'Gait', 'Walk', 'Trot', 'Canter'];

export const SCREENS: Screen[] = [
  {
    id: 'main-menu',
    title: 'Main menu',
    design: 'Same-art-direction-as-the-reference-exac.png',
    lettering: ['DUSTLINE', 'MAIN MENU', 'CONTINUE', 'NEW TERRITORY', 'SEED: 77412', 'LOAD', 'SETTINGS', 'QUIT',
      'A territory of 64 km²', '5 towns', '400 souls'],
    render: mainMenu,
  },
  {
    id: 'riding',
    title: 'Riding',
    design: 'Gameplay-screenshot-of-Dustline-an-op.png',
    lettering: ['DUSTLINE', ...COMPASS, ...OBJECTIVE, ...HORSE],
    render: riding,
  },
  {
    id: 'town-day',
    title: 'Town by day',
    design: 'Same-art-direction-as-the-reference-exac2.png',
    lettering: ['DRY FORK', 'pop. 84', ...COMPASS, 'SALOON', 'CORVALLIS', 'BANK', 'SHERIFF', '& JAIL', 'RAILWAY',
      'STATION', 'TELEGRAPH', 'LIVERY', 'GENERAL', 'STORE', 'HOTEL'],
    render: townDay,
  },
  {
    id: 'town-night',
    title: 'Town by night',
    design: 'Same-art-direction-as-the-reference-exac3.png',
    lettering: ['DUSTLINE', ...COMPASS, ...OBJECTIVE, ...HORSE, 'SALOON', 'HOTEL', 'SHERIFF'],
    render: townNight,
  },
  {
    id: 'duel',
    title: 'Duel',
    design: 'Same-art-direction-as-the-reference-exac4.png',
    lettering: ['Silas Kett', 'Wanted $200', 'DRAW', 'GENERAL', 'STORE', 'SALOON'],
    render: duel,
  },
  {
    id: 'conversation-trade',
    title: 'Conversation and trade',
    design: 'Same-art-direction-as-the-reference-exac5.png',
    lettering: ['DUSTLINE', ...COMPASS, ...OBJECTIVE, 'CONVERSATION AND TRADE',
      'Stage came through Tuesday, Driver said they lost the strongbox near Gallows Creek — three riders, one on a paint horse.',
      '1', 'Ask about the riders.', '2', 'Ask about the strongbox.', '3', 'Trade.', '4', 'Leave.',
      'HATTIE MOSS', 'General Store', 'Opinion: Warm', 'Item', 'Price', 'Stock',
      'Coffee', '$0.30', '12', 'Cartridges .44', '(box)', '$1.10', '6', 'Canned beans', '$0.15', '20',
      'Rope 30 ft', '$0.90', '7', 'Oats (sack)', '$0.60', '9', 'Total', '$0.00'],
    render: conversationTrade,
  },
  {
    id: 'camp',
    title: 'Camp at night',
    design: 'Same-art-direction-as-the-reference-exac6.png',
    lettering: ['DUSTLINE', ...COMPASS, 'CAMP AT NIGHT', 'Camp in the high desert.', 'SADDLEBAGS', 'Saddlebags',
      '18 / 24 lb', 'REVOLVER', '2.5 lb', 'RIFLE', '8.0 lb', 'ROPE', '1.5 lb', 'CANTEEN', '3 / 4 full', '0.8 lb',
      'COFFEE', '0.5 lb', 'JERKY ×4', 'HIDES ×2', '4.0 lb', 'OATS', '3.0 lb', 'HORSE', 'Fed', 'Watered',
      'Bond: Trusting', 'REST UNTIL DAWN'],
    render: camp,
  },
  {
    id: 'cattle-drive',
    title: 'The cattle drive',
    design: 'Same-art-direction-as-the-reference-exac9.png',
    lettering: ['THE CATTLE DRIVE', ...COMPASS, 'Head: 297 / 300', 'Strays 2', 'Mood: Uneasy', ...HORSE],
    render: cattleDrive,
  },
  {
    id: 'train',
    title: 'Boarding the train',
    design: 'Same-art-direction-as-the-reference-exac10.png',
    lettering: ['DUSTLINE', ...COMPASS, ...OBJECTIVE, ...HORSE, 'EXPRESS', 'Hold E to board'],
    render: train,
  },
  {
    id: 'storm',
    title: 'Storm',
    design: 'Same-art-direction-as-the-reference-exac11.png',
    lettering: [...COMPASS, 'Storm', 'Wind NW 40 km/h'],
    render: storm,
  },
  {
    id: 'job-board',
    title: 'The job board',
    design: 'Screen-design-for-Dustline-printed-pa.png',
    lettering: ['DUSTLINE', ...COMPASS, ...OBJECTIVE, "SHERIFF'S", 'OFFICE', 'THE JOB BOARD', 'WANTED', 'SILAS KETT',
      'for the robbery of the', 'Gallows Creek stage —', '$200 REWARD', 'alive or dead',
      'CATTLE DRIVE', '300 head, Bar-T Ranch to', 'Union Flats stock pens —', '$3', 'a day per hand —',
      'ask for Mr. Ruiz', 'Proven completable ·', '2 days ride',
      'RECOVER', 'STOLEN STOCK', '3 horses taken from', 'the Bar-T —', '$40',
      'WOLF', 'TAKING CALVES', 'at Pine Hollow —', '$15', 'bounty',
      'TELEGRAM', 'STAGE PAYROLL ESCORT WANTED STOP', 'CORVALLIS TO SILVER BEND STOP', '$25 STOP'],
    render: jobBoard,
  },
  {
    id: 'map-journal',
    title: 'The map and journal',
    design: 'Screen-design-for-Dustline-in-a-printe7.png',
    lettering: ['DUSTLINE', ...COMPASS, 'THE MAP AND JOURNAL', 'DRY FORK', 'CORVALLIS', 'GALLOWS CREEK', 'SILVER BEND',
      'UNION FLATS', 'S', '0', '5', '10', '20 Miles', 'JOURNAL', 'Job:', 'Recover stolen stock —',
      '3 horses, Bar-T Ranch.', 'Clue:', 'paint-horse tracks', 'heading north from', 'Gallows Creek.',
      'WESTERN UNION', 'TELEGRAM', 'NO. 42718', 'RIVERDALE, T. / JAN 14', 'STOCK TAKEN LAST NIGHT STOP',
      'THREE HORSES BRANDED BAR-T STOP', 'BELIEVE HEADED NORTH STOP', 'PLEASE RECOVER STOP', '— BAR-T RANCH'],
    render: mapJournal,
  },
  {
    id: 'newspaper',
    title: 'The newspaper',
    design: 'Screen-design-for-Dustline-printed-pa8.png',
    lettering: ['THE DRY FORK SENTINEL', 'VOL. IV, NO. 142', 'A WEEKLY NEWSPAPER FOR RIVERDALE AND THE UPPER FORK',
      'SATURDAY, JUNE 14 · PRICE 5 CENTS',
      'STAGE ROBBED NEAR', 'GALLOWS CREEK—', 'Strongbox Taken, Driver Unhurt',
      'GALLOWS CREEK, June 12 — The eastbound stage from Riverdale to Mesa Flats was robbed yesterday afternoon, a mile short of Gallows Creek, by two masked men,',
      'to Driver Eli Marston.',
      'The robbers stopped the coach at gunpoint, relieved the express strongbox from the rear compartment, and fled on horseback toward the northern ridges. Marston, the driver, was not injured, and the passengers were left unmolested.',
      'The strongbox is said to have contained town receipts and private express valued at several thousand dollars. The county sheriff has posted a posse and is in pursuit.',
      'RAILWAY SURVEYORS', 'REACH SILVER BEND',
      'SILVER BEND, June 13 — The United Western Railway survey party reached Silver Bend yesterday, completing the latest leg of their line to the east, Superintendent H. C. Vale reports.',
      'The party has begun taking grades across the Upper Fork and will examine a route north of the mesas, which, if found practicable, would shorten the line to Riverdale by nearly twenty miles.',
      "Local merchants expressed confidence that the railway, once built, will bring new trade, settlement, and markets for the valley's grain and stock.",
      'CATTLE PRICES FIRM', 'AT $14 A HEAD',
      'RIVERDALE, June 13 — Cattle prices held firm this week at $14 a head at the Riverdale stockyards, with steady demand from both ranchers and out-of-territory buyers.',
      'Yardmaster Owen Briggs said the market remains strong, noting good-quality herds coming in from the Dry Fork and Mesa country. He expects prices to hold through the summer drive.',
      'PRICES CURRENT', 'ARTICLE', 'UNIT', 'PRICE',
      'Flour', 'per 100 lb.', '$5.00', 'Corn (shelled)', 'per bu.', '$1.25', 'Bacon', 'per lb.', '$0.18',
      'Beef (salted)', '$0.12', 'Coffee', '$0.40', 'Sugar', '$0.16', 'Kerosene', 'per gal.', '$0.30', 'Nails', '$0.08',
      'CLASSIFIED NOTICES',
      'FOR SALE — Sound bay horse, 5 years, steady and well broken. Inquire of J. P. Keller at the livery, Riverdale.',
      'TO TRADE — Good milk cow for mowing machine, or will sell for $28. See Mrs. L. Harper, Dry Fork Road, 2 miles east.',
      'LAND FOR SALE — 160 acres, water and timber, on the Upper Fork. Terms reasonable. Apply at the Sentinel office.',
      'WANTED', 'The robbers of the Riverdale stage.',
      'Information leading to their arrest will be rewarded with $500 by the County Sheriff.'],
    render: newspaper,
  },
  {
    id: 'pause-settings',
    title: 'Pause and settings',
    design: 'Screen-design-for-Dustline-PAUSE-AND.png',
    lettering: ['DUSTLINE', ...COMPASS, ...OBJECTIVE, ...HORSE, 'PAUSE', 'RESUME', 'SAVE', 'LOAD', 'SETTINGS',
      'QUIT TO TITLE', 'GRAPHICS QUALITY', 'Low', 'Medium', 'High', 'Aa', 'TEXT SIZE', 'A', 'COLOR-BLIND PALETTE',
      'Off', 'Protan', 'Deutan', 'Tritan', 'REDUCE CAMERA MOTION', 'Limits camera shake and strong movement.', 'ON',
      'AIM ASSISTANCE', 'Adds a light aim correction when targeting.', 'CONTROLS',
      'View and change button bindings.', 'REMAP...', 'GAMEPAD', 'DETECTED', 'SIGNAL', 'PREVIEW', 'DANGER',
      'Immediate threat', '(e.g., enemies, incoming fire)', 'ATTENTION', 'Notable but not immediate',
      '(e.g., investigate, point of interest)'],
    render: pauseSettings,
  },
  {
    id: 'postcard',
    title: 'Postcard mode',
    design: 'Screen-design-for-Dustline-POSTCARD-M.png',
    lettering: ['GREETINGS FROM', 'GALLOWS CANYON', 'DUSTLINE', 'POSTCARD MODE', 'TIME OF DAY', 'Dawn', 'Night',
      'WEATHER', 'Clear', 'Clouds', 'Rain', 'Dust', 'Snow', 'CAPTION', 'GREETINGS FROM GALLOWS CANYON', '28 / 80',
      'HIDE INTERFACE', 'EXPORT SVG', 'EXPORT PNG', 'Vector — sharp at any size'],
    render: postcard,
  },
];
