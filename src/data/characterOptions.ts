import { Gender, AvatarStyle, EyelidType } from '../types';

export const GENDERS: Gender[] = [
  'Female',
  'Male',
  'Non-Binary',
  'Genderfluid',
  'Transgender Woman',
  'Transgender Man',
  'Agender',
  'Bigender',
  'Intersex',
  'Two-Spirit',
  'Demiboy',
  'Demigirl',
  'Android',
  'Extraterrestrial',
  'Toon Creature',
  'Secret Agent'
];

export interface PhenotypeGroup {
  region: string;
  types: string[];
}

export const HUMAN_PHENOTYPE_GROUPS: PhenotypeGroup[] = [
  {
    region: 'Africa (humanphenotypes.net)',
    types: [
      'Congolid',
      'Sudanid',
      'Nilotid',
      'Bantuid',
      'Ethiopid',
      'Bambutid',
      'Khoid',
      'Sanid',
    ],
  },
  {
    region: 'Europe (humanphenotypes.net)',
    types: [
      'Nordid',
      'Mediterranid',
      'Alpinid',
      'Dinarid',
      'EastEuropid',
      'Lappid',
    ],
  },
  {
    region: 'Asia & Middle East (humanphenotypes.net)',
    types: [
      'Orientalid',
      'Armenoid',
      'Turanid',
      'Indid',
      'IndoMelanid',
      'Veddid',
      'Sinid',
      'SouthMongolid',
      'Tungid',
      'Sibirid',
      'Ainuid',
      'Negritid',
    ],
  },
  {
    region: 'Oceania (humanphenotypes.net)',
    types: [
      'Polynesid',
      'Melanesid',
      'Australid',
    ],
  },
  {
    region: 'The Americas (humanphenotypes.net)',
    types: [
      'Silvid',
      'Pacifid',
      'Centralid',
      'Margid',
      'Eskimid',
      'Andid',
      'Amazonid',
      'Lagid',
      'Patagonid',
    ],
  },
  {
    region: 'Admixed & Toon Heritage',
    types: [
      'Multiracial / Blended Phenotype',
      'Cartoon / Cosmic Heritage',
    ],
  },
];

export const PHENOTYPE_DESCRIPTIONS: Record<string, string> = {
  Congolid: 'Central African forest belt · broad features, deep skin, kinky hair',
  Sudanid: 'West & Central African savanna · tall stature, deep complexion',
  Nilotid: 'Upper Nile & East Africa · very tall linear build, dark skin',
  Bantuid: 'Eastern & Southern Africa · balanced athletic build, deep brown skin',
  Ethiopid: 'Horn of Africa · narrow oval face, prominent bridge, warm dark brown',
  Bambutid: 'Ituri / Central African forest · petite stature, warm golden-brown',
  Khoid: 'Southern Africa · golden-olive skin, high cheekbones, peppercorn hair',
  Sanid: 'Kalahari Desert · compact build, warm yellowish-brown, almond eyes',
  Nordid: 'Northern Europe · tall build, long oval face, light skin & hair options',
  Mediterranid: 'Southern Europe & Med basin · olive/fair skin, gracile frame, dark eyes',
  Alpinid: 'Central & Western Europe · rounded features, sturdy stocky frame',
  Dinarid: 'Balkans & Alps · tall stature, defined angular jaw, high bridge',
  EastEuropid: 'Eastern Europe · fair cool skin, soft rounded cheekbones',
  Lappid: 'Northern Scandinavia · compact build, broad cheekbones, pale olive',
  Orientalid: 'Middle East & North Africa · olive-tan skin, oval face, dark hair',
  Armenoid: 'Anatolia & Caucasus · warm olive skin, prominent facial contours',
  Turanid: 'Central Asian steppe · blended Eurasian cheekbones & almond eyes',
  Indid: 'Indian subcontinent · gracile build, golden-brown to bronze skin',
  IndoMelanid: 'Southern India & Sri Lanka · deep brown skin, wavy dark hair',
  Veddid: 'South & Southeast Asian highlands · dark brown skin, compact frame',
  Sinid: 'East Asia · warm ivory-olive skin, straight dark hair, epicanthic fold',
  SouthMongolid: 'Southeast Asia · golden-tan skin, soft round contours, almond eyes',
  Tungid: 'Northeast Asia & Mongolia · wide cheekbones, sturdy build, warm tan',
  Sibirid: 'Northern Siberia · compact cold-adapted build, olive-tan skin',
  Ainuid: 'Northern Japan · fair-olive skin, wavy hair, pronounced brow',
  Negritid: 'Maritime Southeast Asian forests · petite frame, tight curls, deep brown',
  Polynesid: 'Polynesia & Pacific islands · tall broad build, golden-bronze skin',
  Melanesid: 'Melanesia & New Guinea · deep brown skin, voluminous tight curls',
  Australid: 'Indigenous Australia · deep brown skin, wavy hair, rugged brow',
  Silvid: 'North American plains & forests · tall build, warm copper-tan skin',
  Pacifid: 'Pacific Northwest coast · sturdy torso, warm olive-tan, broad jaw',
  Centralid: 'Mesoamerica & Andes · compact build, warm bronze-tan, almond eyes',
  Margid: 'Southwestern & Mexican drylands · lean build, warm brown skin',
  Eskimid: 'Arctic tundra · sturdy build, warm light-tan, pronounced epicanthic fold',
  Andid: 'High Andes mountains · barrel-chested build, warm copper-brown',
  Amazonid: 'Amazon basin rainforest · warm bronze skin, medium compact build',
  Lagid: 'Eastern South America · warm brown skin, defined cheekbones',
  Patagonid: 'Southern South America · tall broad build, warm tan-brown skin',
  'Multiracial / Blended Phenotype': 'Blended global heritage combining multiple phenotypic traits',
  'Cartoon / Cosmic Heritage': 'Stylized Townsville / Cartoon Network original heritage',
};

export const RACES_ETHNICITIES: string[] = HUMAN_PHENOTYPE_GROUPS.flatMap((g) => g.types);

export const BODY_SHAPES = [
  'Hourglass',
  'Top Hourglass',
  'Inverted Triangle / V-Taper',
  'Pear / Triangle',
  'Spoon / High-Hip',
  'Rectangle / Athletic Straight',
  'Round / Apple',
  'Oval / Full Torso',
  'Diamond'
];

export const BODY_SIZES = [
  'Micro Petite / XXS',
  'Petite / XS',
  'Slim / S',
  'Medium / M',
  'Curvy / L',
  'Plus Size / XL',
  'Broad / XXL',
  'Heavyweight / 3XL',
  'Ultra Broad / 4XL'
];

export const BODY_TYPES = [
  'Balanced Hybrid',
  'Ectomorph (Lean & Long)',
  'Mesomorph (Athletic & Toned)',
  'Endomorph (Soft & Full-Figured)',
  'Muscular / Bodybuilder',
  'Stocky / Powerlifter',
  'Slender / Dancer',
  'Petite / Compact',
  'Tall & Lanky',
  'Broad-Shouldered / Swimmer',
  'Curvy / Voluptuous',
  'Lush / Plus-Figured'
];

export const PROPRIETARY_AVATAR_STYLE: AvatarStyle =
  'ZEPETO × 90s–00s Cartoon Network Hybrid';

export const AVATAR_STYLES: AvatarStyle[] = [PROPRIETARY_AVATAR_STYLE];

export const FACE_SHAPES = [
  'Oval (Balanced)',
  'Round (Full Cheeks)',
  'Square (Strong Chiseled Jaw)',
  'Heart (Wide Forehead & Pointed Chin)',
  'Diamond (High Cheekbones)',
  'Oblong / Long',
  'Triangle / Pear (Wide Jawline)',
  'Inverted Triangle (Tapered Chin)',
  'Johnny Bravo Hyper-Chiseled Jaw'
];

export const EYE_SHAPES = [
  'Powerpuff Giant Round',
  'Almond',
  'Upturned / Cat-Eye',
  'Downturned',
  'Hooded',
  'Monolid',
  'Deep-Set',
  'Wide-Set Round',
  'Close-Set Oval',
  'Narrow / Cool Squint'
];

export const EYELID_TYPES: EyelidType[] = [
  'Double Eyelid',
  'Single Eyelid',
];

export const NOSE_SHAPES = [
  'Button / Petite',
  'Straight / Grecian',
  'Aquiline / Roman Bridge',
  'Broad / Wide Nostril',
  'Bulbous / Rounded Tip',
  'Upturned / Celestial',
  'Snub / Short',
  'Hooked / Prominent',
  'Sharp Angular Toon',
  'Flat / Low Bridge'
];

export const MOUTH_SHAPES = [
  'Balanced Medium Lips',
  'Full Plump Lips',
  'Cupid\'s Bow / Heart Lips',
  'Thin Delicate Lips',
  'Wide Broad Smile',
  'Small Pouty Round',
  'Top-Heavy Full Upper',
  'Bottom-Heavy Full Lower',
  'Bold Johnny Bravo Line'
];

export const FACIAL_HAIR_STYLES = [
  'Clean-Shaven / None',
  'Designer 5-O\'Clock Stubble',
  'Johnny Bravo Stubble',
  'Full Sculpted Beard',
  'Long Viking / Wizard Beard',
  'Goatee (Chin Only)',
  'Circle Beard (Connected Goatee)',
  'Van Dyke (Beard + Mustache)',
  'Soul Patch',
  'Chin Strap',
  'Mutton Chops',
  'Chevron Mustache',
  'Handlebar Mustache',
  'Pencil Mustache',
  'Imperial / Walrus Mustache',
  'Sideburns Only'
];

export const HAIR_STYLES = [
  'PPG × Johnny Pomp-Tail Hybrid',
  'Johnny Bravo Towering Pompadour',
  'Powerpuff Big Bow & Bob',
  'Blossom Long Flame Red Ponytail',
  'Bubbles Side Pigtails',
  'Buttercup Sharp Black Crop',
  'Coily Afro Crown',
  'Box Braids Cascade',
  'Cornrows Straight Back',
  'Two-Strand Twists',
  'Shoulder-Length Locs',
  'High-Top Fade & Lineup',
  'Low Taper Fade & Waves',
  'Drop Fade Curly Top',
  'Bantu Knots Crown',
  'Sleek Hijab / Headscarf',
  'Draped Headwrap / Turban',
  'Crew Cut / Military Buzz',
  'Undercut Slicked Back',
  'Side-Part Comb Over',
  'Quiff Textured Taper',
  'K-Pop Two-Block Cut',
  'French Bob with Micro Bangs',
  'Wavy Lob (Long Bob)',
  'Wolf Cut Shag',
  'Curtain Bangs Medium Layers',
  'Hime Cut Blunt Cheek Locks',
  'Long Flowing Straight',
  'Long Beach Waves',
  'Voluminous Curls',
  'Twin Space Buns',
  'Sleek High Topknot Bun',
  'Crown Halo Braid',
  'Low Elegant Chignon',
  'Mohawk Punk Crest',
  'Faux Hawk Taper',
  'Liberty Spikes',
  'Classic Mullet',
  'Neon Wave Mullet',
  'Dexter Flame Red Spikes',
  'Dee Dee Twin High Pigtails',
  'Samurai Warrior Topknot',
  'Raven Hooded Purple Bangs',
  'Starfire Flame Orange Waves',
  'Number 1 Slick Bald Agent',
  'Number 3 Sleek Black Bangs',
  'Ed Single Strand Buzz Cut',
  'Courage Pink Floppy Ears',
  'Ben 10 Shaggy Brown Crop',
  'Gothic Skeleton Hood',
  'Sleek Hollywood Pompadour',
  'Platinum Pixie Cut',
  'Spiky Anime Layers',
  'Vintage 1950s Roll'
];

export const HAIR_LENGTH_PRESETS_CM = [0, 5, 10, 15, 25, 35, 50, 70, 90, 120];

export const HAIR_COLORS = [
  'Johnny Golden Blonde',
  'Buttercup Midnight Black',
  'Dark Espresso Brown',
  'Warm Chestnut Brown',
  'Honey Caramel',
  'Platinum Blonde',
  'Copper Auburn',
  'Powerpuff Orange Flame',
  'Blossom Crimson Red',
  'Bubbles Bright Lemon',
  'Dexter Fire Red',
  'Raven Shadow Purple',
  'Starfire Electric Orange',
  'Electric Cyan',
  'Neon Hot Pink',
  'Emerald Green',
  'Lavender Violet',
  'Silver Fox',
  'Pure Snow White',
  'Sunset Amber'
];

export const SKIN_TONES = [
  'Porcelain Alabaster',
  'Porcelain Ivory',
  'Townsville Peach',
  'Fair Cool Rose',
  'Warm Olive',
  'Golden Olive',
  'Warm Almond',
  'Honey Bronze',
  'Caramel Amber',
  'Rich Chestnut',
  'Warm Sienna',
  'Deep Espresso',
  'Deep Ebony',
  'Courage Pale Pink',
  'Beast Boy Lime Green',
  'Alien Magenta',
  'Synthetic Chrome',
  'Ghostly Pale White',
  'Cosmic Violet'
];

export const EYE_COLORS = [
  'Powerpuff Giant Pink Eyes',
  'Powerpuff Giant Blue Eyes',
  'Powerpuff Giant Green Eyes',
  'Dark Brown',
  'Warm Amber Gold',
  'Hazel Brown',
  'Sapphire Blue',
  'Ice Blue',
  'Emerald Green',
  'Stormy Grey',
  'Obsidian Black',
  'Johnny Black Shades Dots',
  'Omnitrix Glowing Green',
  'Electric Purple',
  'Cyber Neon Red'
];

export const EXPRESSIONS = [
  'Johnny Bravo Cool Smirk',
  'Powerpuff Heroic Glare',
  'Dexter Evil Genius Grin',
  'Courage Panic Shock',
  'Samurai Calm Focus',
  'Number 1 Serious Agent',
  'Playful Wink',
  'Confident Host Smile',
  'Sassy Side-Eye'
];

export const MAKEUP_FACIAL_HAIR = [
  'Natural Clean Look',
  'Classic Matte Foundation & Lip',
  'Hollywood Red / Bold Lip',
  'Soft Glam & Shimmer Cut Crease',
  'Gothic Winged Eyeliner & Dark Lip',
  'Smoky Prime-Time Eyeshadow',
  'Graphic Neon Cut-Crease Liner',
  'Townsville Hero Rosy Blush',
  'Sun-Kissed Draping Blush & Bronzer',
  'Glitter Stage Highlighter & Dewy Glow',
  'Freckles & Warm Glow',
  'Editorial Contour & Highlight',
  'Glossy Glass-Skin & Gradient Lip',
  'K-Pop Aegyo-Sal & Peach Tint',
  'Hero Dominator Mask / Face Paint',
  'Cyber Glow Neon Face Liners',
  'Avant-Garde Stage Drag Glam',
  'Dexter Lab Goggles Tan'
];

export const MAKEUP_TYPES = MAKEUP_FACIAL_HAIR;

export const HEIGHTS = [
  '120 cm',
  '130 cm',
  '140 cm',
  '150 cm',
  '160 cm',
  '170 cm',
  '180 cm',
  '190 cm',
  '200 cm'
];

export const OUTFITS = [
  'Tailored Blazer & High-Waist Trousers',
  'Oversized Hoodie & Baggy Cargo Pants',
  'Ribbed Crop Top & Wide-Leg Jeans',
  'Fitted Black Tee & Straight Denim',
  'Pleated Mini Skirt & Preppy Knit Vest',
  'Silk Slip Dress & Cropped Cardigan',
  'Double-Breasted Trench Coat & Slacks',
  'Haute Couture Satin Evening Gown',
  'Mermaid Sequined Gala Dress',
  'Princess Tulle Ballgown',
  'Tailored Sequined Jumpsuit',
  'Biker Leather Jacket & Slim Jeans',
  'Varsity Letterman Jacket & Denim',
  'Quilted Puffer Jacket & Joggers',
  'Classic Oxford Shirt & Tailored Chinos',
  'Y2K Denim Bustier Corset & Flare Jeans',
  'K-Pop Stage Crop Jacket & Cargo Skirt',
  'Wrap Midi Dress & Waist Sash',
  'Smart Denim Jacket & Midi Skirt',
  'Cozy Knit Sweater & Wool Overcoat',
  'Athleisure Zip Jacket & Yoga Leggings',
  'Sleeveless Athletic Tank & Running Shorts',
  'Three-Piece Tailored Tuxedo',
  'Executive Broadcast Anchor Suit',
  'Streetwear Bomber & Parachute Pants',
  'Linen Camp Shirt & Relaxed Shorts',
  'Techwear Shell Jacket & Tapered Cargos',
  'Breton Striped Knit & Straight Jeans',
  'Artisan Studio Apron & Chambray Shirt',
  'Research Lab Coat & Dress Slacks',
  'Hanbok Royal Silk Ensemble',
  'Cheongsam / Qipao Embroidered Dress',
  'Sari Silk Drape & Fitted Blouse',
  'Dashiki / Agbada Embroidered Tunic',
  'Traditional Kimono & Obi Sash'
];

export const OUTFIT_COLORS = [
  'Townsville Blossom Pink',
  'Townsville Bubbles Blue',
  'Townsville Buttercup Green',
  'Johnny Black & Blue',
  'Dexter Lab White & Violet',
  'Omnitrix Neon Green & Black',
  'Samurai Pure White',
  'Royal Gold',
  'Cyber Teal',
  'Deep Crimson',
  'Midnight Black',
  'Electric Yellow'
];

export const EYEWEAR = [
  'Johnny Bravo Cool Sunglasses',
  'Dexter Thick Lab Glasses',
  'KND Number 2 Flying Visor',
  'Starfire Alien Eyes Goggles',
  'Cyberpunk LED Visor',
  'Designer Aviators',
  'Retro Cat-Eye Glasses',
  'Golden Monocle',
  'Tinted Matrix Shades',
  'None'
];

export const HEADWEAR = [
  'Blossom Giant Red Hair Bow',
  'KND Secret Agent Helmet',
  'Chowder Purple Apprentice Hat',
  'Samurai Straw Hat',
  'Newsroom Headset',
  'Diamond Crown',
  'Classic Fedora',
  'Leather Cowboy Hat',
  'Diamond Tiara',
  'None'
];

export const PROPS = [
  'Chemical X Flask',
  'Golden Lab Beaker',
  'Samurai Katana',
  'KND 2x4 Technology Blaster',
  'Omnitrix Alien Watch',
  'Grim Scythe',
  'Golden Microphone',
  'Crystal Emmy Trophy',
  'Director Clapperboard',
  'Chef Spatula',
  'Giant Jawbreaker'
];

export const BADGES = [
  'Townsville City Savior',
  'Genius Lab Inventor',
  'KND Supreme Leader',
  'Titans Tower Hero',
  'Cartoon Network Legend',
  'Cul-de-Sac King',
  'Emmy Nominee',
  'Golden Globe Winner',
  'Prime Time Star'
];

export const BACKGROUND_STYLES = [
  'Townsville UPA Starburst',
  'Townsville City Skyline',
  'Powerpuff Heart & Sparkles',
  'Dexter Secret Laboratory',
  'Prime-Time TV Studio Set',
  'Halftone Pop-Art Comic',
  'Cyberpunk Neon Grid',
  'Hollywood Red Carpet',
  'Outer Space Cosmic Nebula',
  'Tropical Sunset Beach',
  'Snowy Alpine Peaks',
  'Sakura Cherry Blossom',
  'Retro 90s Memphis Geometry',
  'Haunted Spooky Manor',
  'Classic Checkerboard Stage',
  'Solid Studio Clean'
];

export const SHOW_GENRES = [
  'City of Townsville Crime Fighters',
  'Dexter Genius Lab Inventions',
  'Johnny Bravo Romance Hotline',
  'Samurai Jack Epoch Quest',
  'Codename KND Treehouse Ops',
  'Teen Titans Jump City Arena',
  'Foster House For Imaginary Stars',
  'Grim Adventures After Dark',
  'Ben 10 Alien Force Showdown',
  'Late Night Talk Show',
  'Breaking News Daily',
  'Prime Time Soap Drama'
];

export const PERSONALITY_TRAITS = [
  'Egotistical Charm (Johnny)',
  'Evil Genius (Dexter)',
  'Fearless Leader (Blossom)',
  'Sweet & Spicy (Bubbles & Buttercup)',
  'Timid Hero (Courage)',
  'Slacker Comedian (Ed)',
  'Secret Operative (KND)',
  'Camera Magnet',
  'High Energy Hype Machine'
];

export const CATCHPHRASES = [
  'And so the day is saved!',
  'Ooh Mama! Check out the hair!',
  'Dee Dee! Get out of my laboratory!',
  'Stupid dog! You made me look bad!',
  'Booyah! Cyborg in the house!',
  'Butterbeans and gravy!',
  'Kids Next Door, BATTLE STATIONS!',
  'Gotta get back, back to the past!',
  'Stay tuned, stay fabulous!',
  'Lock it in, prime time baby!'
];

export const SIGNATURE_MOVES = [
  'The Johnny Bravo Flex & Hair Comb',
  'The Powerpuff Laser Eye Blast',
  'The Dexter Dramatic Lab Laugh',
  'The Samurai Blade Flash',
  'The KND 2x4 Cannon Blast',
  'The Mic Drop',
  'The Wink & Finger Gun',
  'The Victory Spin'
];

export const VOICE_TONES = [
  'Deep Johnny Bravo Baritone',
  'High-Pitched Cartoon Energy',
  'Monotone Sarcastic Titan',
  'Dramatic Opera Villain',
  'Energetic Hype Announcer',
  'Silky Smooth Velvet'
];

export const FANBASE_DEMOGRAPHICS = [
  '90s Cartoon Network Kids',
  '2000s Nostalgia Streamers',
  'Saturday Morning Toon Lovers',
  'Townsville Citizens',
  'Gen Z Live Streamers',
  'Prime Time Families'
];

export const CONTRACT_PERKS = [
  'Unlimited Chemical X Supply',
  'Private Lab & Supercomputer',
  'Treehouse Command Center',
  'Gold Room Gourmet Catering',
  'Custom Luxury Dressing Trailer',
  'Personal Stylist & Makeup Crew',
  '5% Prime Time Royalty Bonus'
];
