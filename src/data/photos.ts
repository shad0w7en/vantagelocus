import { spreadEvenly, type PhotoCategory, type PhotosInput } from '../lib/photos';

/**
 * ADD YOUR PHOTOS HERE. One line per photo, in the order they should appear in their category.
 * The All view mixes the categories evenly (see spreadEvenly).
 * Put each file in src/assets/photos/<folder>/ (for example travel/ladakh-road.jpg) and name it
 * in `file`. Resize big camera files to about 2400 px on the long side first; the build makes the
 * smaller versions.
 * `category` is one of Travel, Portraits, Sports or Food (add more in src/lib/photos.ts).
 * `alt` describes the photo for people who cannot see it. `caption` is optional and shows on hover
 * and in the viewer.
 * People: only photos the people in them have agreed to, and no client or event names unless the
 * owner says so.
 */

type Entry = [file: string, alt: string];

const travel: Entry[] = [
  [
    'dsc01204.jpg',
    'An elderly shepherd in a wool pheran holds a lamb in his arms in front of pine trees',
  ],
  ['dsc03997.jpg', 'Bare winter branches frame a rugged mountain peak lit orange at sunset'],
  ['dsc00471.jpg', 'A young shepherd stands with his flock on a green meadow below a pine forest'],
  ['dsc04123-2.jpg', 'A glowing yellow tent under a starry night sky and the Milky Way'],
  [
    'dsc09805.jpg',
    'Morning light over a green valley with red-roofed houses below snowy mountains',
  ],
  ['dsc03975.jpg', 'Yellow tents at a hilltop camp facing a range of mountains at golden hour'],
  ['dsc00481.jpg', 'A white lamb on a grassy meadow under a grey sky, pine forest behind'],
  ['dsc07350.jpg', 'A white marble memorial with carved domes and spires, framed by leaves'],
  ['dsc01540.jpg', 'Two adventure motorcycles parked on a dirt track among trees'],
  ['dsc06674.jpg', 'A hilltop view over old fort walls and a city of blue houses'],
  ['dsc04804.jpg', 'Sunlight breaks through tall trees over a dirt trail on a forested hillside'],
  ['dsc01207.jpg', 'An elderly shepherd carries a lamb across a meadow edged by pine trees'],
  ['dsc01550.jpg', 'Two motorcycles parked beside a rushing mountain river'],
  ['dsc09923.jpg', 'Snow-covered mountains above a green meadow under a blue sky'],
  ['dsc02477.jpg', 'Rows of painted teapots and samovars on a sill in front of a bright window'],
  ['dsc00998.jpg', 'A small red-roofed hut in a fenced meadow at the foot of a pine forest'],
  ['dsc02364.jpg', 'Two motorcycles side by side on a ledge, shot low with soft green background'],
];

const portraits: Entry[] = [
  [
    'dsc09035.jpg',
    'A smiling woman in a red embroidered dress and jewelled headdress beside a lake',
  ],
  ['dsc02792.jpg', 'A couple sits on the grass talking in a sunlit orchard'],
  ['dsc07844.jpg', 'A woman leans against a bright blue wall beside yellow doors and shutters'],
  ['dsc06299.jpg', 'A smiling woman stands in a painted doorway with her hand on her hip'],
  ['dsc00418.jpg', 'Friends dance and laugh under purple and blue party lights'],
  ['dsc01073.jpg', 'A woman on horseback in a wide green meadow below forested hills'],
  ['dsc08992.jpg', 'A woman in a striped dress tosses her hair beside a sandstone stairway'],
  ['dsc01372.jpg', 'A couple in jackets and sunglasses sits on a log in a pine forest'],
  ['dsc06246.jpg', 'A woman stands at a balcony railing in a painted courtyard with red curtains'],
  ['dsc02814.jpg', 'A couple lies head to head on the grass, smiling up at the camera'],
  ['dsc06591.jpg', 'A woman in a white skirt stands by an iron spiral staircase and potted plants'],
  [
    'dsc00958.jpg',
    'A man in sunglasses leans back with one arm raised against bright stage lights',
  ],
  ['dsc02902.jpg', 'A woman in a sun hat with a camera on her shoulder, smiling on a rooftop'],
  ['dsc06875.jpg', 'A woman in silver jewellery looks out over a city from a fort terrace'],
  ['dsc01612.jpg', 'A couple sits on a cushioned bench, smiling at each other'],
  [
    'dsc09001.jpg',
    'A woman in a red and pink embroidered dress smiles with her eyes closed by the water',
  ],
  ['dsc01419.jpg', 'A couple stands close together in a misty pine forest'],
  ['dsc06907.jpg', 'Close-up of a smiling woman touching her silver choker and bangles'],
  ['dsc00927.jpg', 'A man drinks from a bottle at a party, shot from below'],
  ['dsc06127.jpg', 'A woman on the balcony of a courtyard painted with an elephant mural'],
  ['dsc02896.jpg', 'A woman in a sun hat and striped dress smiles on a rooftop of domes'],
];

const sports: Entry[] = [
  ['dsc07151.jpg', 'Two young boxers in red and blue trade punches in the ring'],
  ['dsc04113.jpg', 'A tennis player lunges low to reach a ball on a hard court'],
  ['dsc05983.jpg', 'Two fighters in padded vests and helmets duel with sticks on a mat'],
  ['dsc04012.jpg', 'A tennis player follows through on a backhand swing'],
  ['dsc05463.jpg', 'Two judoka grapple on the mat during a bout'],
  ['dsc07075.jpg', 'Two boxers clinch in the ring, one in red and one in blue'],
  ['dsc05308.jpg', 'A young judoka in a white gi walks onto the mat, crowd behind her'],
  ['dsc06327.jpg', 'A fighter in a red helmet and vest waits as a referee steps in'],
  ['dsc05495.jpg', 'A judoka throws an opponent to the mat in a packed arena'],
];

const food: Entry[] = [
  [
    'dsc02201.jpg',
    'A slice of vegetable pizza lifted from the pan with long strings of melted cheese',
  ],
  ['dsc02157.jpg', 'Loaded nachos topped with sour cream and jalapeños in a cast-iron pan'],
  [
    'dsc02180.jpg',
    'A whole vegetable pizza with olives and peppers on a wooden board, seen from above',
  ],
  ['dsc02171.jpg', 'A bowl of spaghetti with garlic bread on a wooden table, seen from above'],
  ['dsc02211.jpg', 'Two slices of vegetable pizza on a white plate'],
];

const list = (folder: string, category: PhotoCategory, entries: Entry[]) =>
  entries.map(([file, alt]) => ({ file: `${folder}/${file}`, category, alt }));

export const photosInput: PhotosInput = {
  // Mixed so the All view shows every category from the first row; each category keeps the
  // order written above.
  photos: spreadEvenly([
    list('travel', 'Travel', travel),
    list('portraits', 'Portraits', portraits),
    list('sports', 'Sports', sports),
    list('food', 'Food', food),
  ]),
  placeholder: false,
};
