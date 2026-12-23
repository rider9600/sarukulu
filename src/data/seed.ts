import type { Category, HistoryList, ListItem, Product, Settings } from '../types';

export const DEFAULT_SETTINGS: Settings = {
  language: 'both',
  shareLanguage: 'both',
  textSize: 'medium',
  theme: 'light',
  onboardingDone: false,
};

export const SEED_CATEGORIES: Category[] = [
  { id: 'rice-grains', nameEn: 'Rice & Grains', nameTe: 'బియ్యం & ధాన్యాలు', icon: '🍚', tint: '#f3ebd8', sortOrder: 1 },
  { id: 'pulses', nameEn: 'Pulses', nameTe: 'పప్పులు', icon: '🥣', tint: '#faecd3', sortOrder: 2 },
  { id: 'spices', nameEn: 'Spices', nameTe: 'మసాలా & కారం', icon: '🌶️', tint: '#f9e4dc', sortOrder: 3 },
  { id: 'oils-essentials', nameEn: 'Oils & Essentials', nameTe: 'నూనెలు & అవసరాలు', icon: '🫗', tint: '#f7f1d4', sortOrder: 4 },
  { id: 'vegetables', nameEn: 'Vegetables', nameTe: 'కూరగాయలు', icon: '🥦', tint: '#e4f0dc', sortOrder: 5 },
  { id: 'fruits', nameEn: 'Fruits', nameTe: 'పండ్లు', icon: '🍌', tint: '#fbf1d7', sortOrder: 6 },
  { id: 'dairy', nameEn: 'Dairy', nameTe: 'పాలు & ఉత్పత్తులు', icon: '🥛', tint: '#e8f0f4', sortOrder: 7 },
  { id: 'breakfast', nameEn: 'Breakfast Items', nameTe: 'అల్పాహారం', icon: '🥞', tint: '#f6ebd7', sortOrder: 8 },
  { id: 'snacks', nameEn: 'Snacks', nameTe: 'స్నాక్స్', icon: '🍪', tint: '#f4e6d8', sortOrder: 9 },
  { id: 'cleaning', nameEn: 'Cleaning Products', nameTe: 'శుభ్రపరిచే వస్తువులు', icon: '🧴', tint: '#e1eef5', sortOrder: 10 },
  { id: 'personal-care', nameEn: 'Personal Care', nameTe: 'వ్యక్తిగత సంరక్షణ', icon: '🧼', tint: '#e9e7f4', sortOrder: 11 },
  { id: 'other', nameEn: 'Other Household', nameTe: 'ఇతర వస్తువులు', icon: '🏠', tint: '#ebe9e1', sortOrder: 12 },
];

export const SEED_PRODUCTS: Product[] = [
  // Rice & Grains
  { id: 'rice', categoryId: 'rice-grains', nameEn: 'Rice', nameTe: 'బియ్యం', emoji: '🍚', defaultQty: 5, defaultUnit: 'kg', brands: ['Lalitha', 'Kurnool Sona', 'India Gate', 'Daawat'], keywords: ['biyyam', 'sona masoori', 'annam'] },
  { id: 'basmati-rice', categoryId: 'rice-grains', nameEn: 'Basmati Rice', nameTe: 'బాస్మతి బియ్యం', emoji: '🍚', defaultQty: 1, defaultUnit: 'kg', brands: ['India Gate', 'Daawat', 'Kohinoor'], keywords: ['biryani'] },
  { id: 'wheat', categoryId: 'rice-grains', nameEn: 'Wheat', nameTe: 'గోధుమలు', emoji: '🌾', defaultQty: 2, defaultUnit: 'kg', keywords: ['godhumalu'] },
  { id: 'wheat-flour', categoryId: 'rice-grains', nameEn: 'Wheat Flour (Atta)', nameTe: 'గోధుమ పిండి', emoji: '🌾', defaultQty: 2, defaultUnit: 'kg', brands: ['Aashirvaad', 'Pillsbury', 'Annapurna', 'Fortune'], keywords: ['atta', 'chapati'] },
  { id: 'pearl-millet', categoryId: 'rice-grains', nameEn: 'Pearl Millet (Bajra)', nameTe: 'సజ్జలు', emoji: '🌾', defaultQty: 1, defaultUnit: 'kg', keywords: ['sajjalu'] },
  { id: 'jowar', categoryId: 'rice-grains', nameEn: 'Jowar (Sorghum)', nameTe: 'జొన్నలు', emoji: '🌾', defaultQty: 1, defaultUnit: 'kg', keywords: ['jonnalu'] },
  { id: 'ragi-flour', categoryId: 'rice-grains', nameEn: 'Ragi Flour', nameTe: 'రాగి పిండి', emoji: '🥣', defaultQty: 1, defaultUnit: 'kg', keywords: ['finger millet'] },
  { id: 'poha', categoryId: 'rice-grains', nameEn: 'Flattened Rice (Poha)', nameTe: 'అటుకులు', emoji: '🍚', defaultQty: 500, defaultUnit: 'g', keywords: ['atukulu'] },
  { id: 'idli-rice', categoryId: 'rice-grains', nameEn: 'Idli Rice (Boiled)', nameTe: 'ఇడ్లీ బియ్యం', emoji: '🍚', defaultQty: 2, defaultUnit: 'kg', keywords: ['uppudu biyyam'] },
  { id: 'rice-flour', categoryId: 'rice-grains', nameEn: 'Rice Flour', nameTe: 'బియ్యం పిండి', emoji: '🌾', defaultQty: 1, defaultUnit: 'kg', keywords: ['biyyam pindi'] },
  { id: 'maida', categoryId: 'rice-grains', nameEn: 'Maida (All-purpose Flour)', nameTe: 'మైదా పిండి', emoji: '🌾', defaultQty: 500, defaultUnit: 'g', keywords: ['maida pindi'] },
  { id: 'wheat-rava', categoryId: 'rice-grains', nameEn: 'Broken Wheat (Wheat Rava)', nameTe: 'గోధుమ రవ్వ', emoji: '🥣', defaultQty: 500, defaultUnit: 'g', keywords: ['godhuma ravva', 'dalia'] },
  { id: 'rice-rava', categoryId: 'rice-grains', nameEn: 'Rice Rava (Biyyapu Rava)', nameTe: 'బియ్యపు రవ్వ', emoji: '🥣', defaultQty: 500, defaultUnit: 'g', keywords: ['biyyapu ravva', 'upma'] },
  { id: 'sago', categoryId: 'rice-grains', nameEn: 'Sago (Sabudana / Saggubiyyam)', nameTe: 'సగ్గుబియ్యం', emoji: '⚪', defaultQty: 500, defaultUnit: 'g', keywords: ['saggubiyyam', 'sabudana', 'javvarisi'] },

  // Pulses
  { id: 'toor-dal', categoryId: 'pulses', nameEn: 'Toor Dal', nameTe: 'కందిపప్పు', emoji: '🥣', defaultQty: 1, defaultUnit: 'kg', brands: ['Tenali Double Horse', 'Tata Sampann', '24 Mantra'], keywords: ['kandi pappu', 'pappu'] },
  { id: 'moong-dal', categoryId: 'pulses', nameEn: 'Moong Dal', nameTe: 'పెసరపప్పు', emoji: '🥣', defaultQty: 1, defaultUnit: 'kg', brands: ['Tenali Double Horse', 'Tata Sampann'], keywords: ['pesara pappu'] },
  { id: 'urad-dal', categoryId: 'pulses', nameEn: 'Urad Dal', nameTe: 'మినపపప్పు', emoji: '🥣', defaultQty: 1, defaultUnit: 'kg', brands: ['Tenali Double Horse', 'Tata Sampann'], keywords: ['minapa pappu', 'idli'] },
  { id: 'chana-dal', categoryId: 'pulses', nameEn: 'Chana Dal', nameTe: 'శనగపప్పు', emoji: '🥣', defaultQty: 500, defaultUnit: 'g', keywords: ['senaga pappu'] },
  { id: 'roasted-gram', categoryId: 'pulses', nameEn: 'Roasted Gram', nameTe: 'పుట్నాలు', emoji: '🥜', defaultQty: 250, defaultUnit: 'g', keywords: ['putnalu', 'pappulu'] },
  { id: 'peanuts', categoryId: 'pulses', nameEn: 'Peanuts', nameTe: 'వేరుశనగలు', emoji: '🥜', defaultQty: 500, defaultUnit: 'g', keywords: ['palli', 'groundnut'] },
  { id: 'black-chana', categoryId: 'pulses', nameEn: 'Chickpeas (Chana)', nameTe: 'సెనగలు', emoji: '🫘', defaultQty: 500, defaultUnit: 'g', keywords: ['senagalu'] },
  { id: 'urad-whole', categoryId: 'pulses', nameEn: 'Urad Whole (Minapa Gullu)', nameTe: 'మినప గుళ్ళు', emoji: '🥣', defaultQty: 1, defaultUnit: 'kg', brands: ['Tenali Double Horse', 'Tata Sampann'], keywords: ['minapa gundlu', 'dosa'] },
  { id: 'green-gram-whole', categoryId: 'pulses', nameEn: 'Green Gram Whole', nameTe: 'పెసలు', emoji: '🫘', defaultQty: 500, defaultUnit: 'g', keywords: ['pesalu'] },
  { id: 'horse-gram', categoryId: 'pulses', nameEn: 'Horse Gram', nameTe: 'ఉలవలు', emoji: '🫘', defaultQty: 500, defaultUnit: 'g', keywords: ['ulavalu', 'charu'] },
  { id: 'cowpeas', categoryId: 'pulses', nameEn: 'Cowpeas (Black-eyed Peas)', nameTe: 'అలసందలు', emoji: '🫘', defaultQty: 500, defaultUnit: 'g', keywords: ['alasandalu', 'lobia'] },
  { id: 'masoor-dal', categoryId: 'pulses', nameEn: 'Red Lentil (Masoor Dal)', nameTe: 'ఎర్ర కందిపప్పు', emoji: '🥣', defaultQty: 500, defaultUnit: 'g', keywords: ['masoor', 'pappu'] },

  // Spices
  { id: 'chilli-powder', categoryId: 'spices', nameEn: 'Chilli Powder', nameTe: 'కారం', emoji: '🌶️', defaultQty: 250, defaultUnit: 'g', brands: ['Aashirvaad', 'MTR', 'Swastik', 'Priya', 'Three Roses'], keywords: ['karam', 'mirchi'] },
  { id: 'turmeric', categoryId: 'spices', nameEn: 'Turmeric Powder', nameTe: 'పసుపు', emoji: '🟡', defaultQty: 200, defaultUnit: 'g', brands: ['Aashirvaad', 'MTR', 'Swastik', 'Everest'], keywords: ['pasupu', 'haldi'] },
  { id: 'coriander-powder', categoryId: 'spices', nameEn: 'Coriander Powder', nameTe: 'ధనియాల పొడి', emoji: '🌿', defaultQty: 200, defaultUnit: 'g', brands: ['Aashirvaad', 'MTR', 'Everest'], keywords: ['dhaniyala podi'] },
  { id: 'cumin', categoryId: 'spices', nameEn: 'Cumin Seeds', nameTe: 'జీలకర్ర', emoji: '🌿', defaultQty: 100, defaultUnit: 'g', keywords: ['jeelakarra', 'jeera'] },
  { id: 'mustard-seeds', categoryId: 'spices', nameEn: 'Mustard Seeds', nameTe: 'ఆవాలు', emoji: '⚫', defaultQty: 100, defaultUnit: 'g', keywords: ['aavalu'] },
  { id: 'fenugreek', categoryId: 'spices', nameEn: 'Fenugreek Seeds', nameTe: 'మెంతులు', emoji: '🌿', defaultQty: 100, defaultUnit: 'g', keywords: ['menthulu'] },
  { id: 'pepper', categoryId: 'spices', nameEn: 'Black Pepper', nameTe: 'మిరియాలు', emoji: '⚫', defaultQty: 100, defaultUnit: 'g', keywords: ['miriyalu'] },
  { id: 'garam-masala', categoryId: 'spices', nameEn: 'Garam Masala', nameTe: 'గరం మసాలా', emoji: '🫙', defaultQty: 1, defaultUnit: 'pkt', brands: ['Everest', 'MDH', 'MTR', 'Eastern'], keywords: ['masala'] },
  { id: 'cardamom', categoryId: 'spices', nameEn: 'Cardamom', nameTe: 'యాలకులు', emoji: '🌿', defaultQty: 50, defaultUnit: 'g', keywords: ['elachi', 'yalakulu'] },
  { id: 'tamarind', categoryId: 'spices', nameEn: 'Tamarind', nameTe: 'చింతపండు', emoji: '🟤', defaultQty: 500, defaultUnit: 'g', keywords: ['chintapandu'] },
  { id: 'coriander-seeds', categoryId: 'spices', nameEn: 'Coriander Seeds', nameTe: 'ధనియాలు', emoji: '🌿', defaultQty: 100, defaultUnit: 'g', keywords: ['dhaniyalu'] },
  { id: 'dry-red-chillies', categoryId: 'spices', nameEn: 'Dry Red Chillies', nameTe: 'ఎండుమిర్చి', emoji: '🌶️', defaultQty: 250, defaultUnit: 'g', keywords: ['endu mirchi'] },
  { id: 'hing', categoryId: 'spices', nameEn: 'Asafoetida (Hing)', nameTe: 'ఇంగువ', emoji: '🫙', defaultQty: 50, defaultUnit: 'g', keywords: ['inguva'] },
  { id: 'cinnamon', categoryId: 'spices', nameEn: 'Cinnamon', nameTe: 'దాల్చిన చెక్క', emoji: '🪵', defaultQty: 50, defaultUnit: 'g', keywords: ['dalchina chekka'] },
  { id: 'cloves', categoryId: 'spices', nameEn: 'Cloves', nameTe: 'లవంగాలు', emoji: '🌿', defaultQty: 50, defaultUnit: 'g', keywords: ['lavangalu'] },
  { id: 'poppy-seeds', categoryId: 'spices', nameEn: 'Poppy Seeds', nameTe: 'గసగసాలు', emoji: '⚪', defaultQty: 50, defaultUnit: 'g', keywords: ['gasagasalu'] },
  { id: 'fennel-seeds', categoryId: 'spices', nameEn: 'Fennel Seeds (Saunf)', nameTe: 'సోంపు', emoji: '🌿', defaultQty: 100, defaultUnit: 'g', keywords: ['sompulu'] },
  { id: 'sesame-seeds', categoryId: 'spices', nameEn: 'Sesame Seeds', nameTe: 'నువ్వులు', emoji: '⚪', defaultQty: 250, defaultUnit: 'g', keywords: ['nuvvulu', 'til'] },
  { id: 'bay-leaf', categoryId: 'spices', nameEn: 'Bay Leaf (Biriyani Leaf)', nameTe: 'బిర్యానీ ఆకు', emoji: '🌿', defaultQty: 25, defaultUnit: 'g', keywords: ['biryani aaku', 'masala'] },
  { id: 'star-anise', categoryId: 'spices', nameEn: 'Star Anise', nameTe: 'అనాస పువ్వు', emoji: '⭐', defaultQty: 25, defaultUnit: 'g', keywords: ['anasa puvvu', 'masala'] },

  // Oils & Essentials
  { id: 'cooking-oil', categoryId: 'oils-essentials', nameEn: 'Cooking Oil', nameTe: 'వంట నూనె', emoji: '🫗', defaultQty: 2, defaultUnit: 'L', brands: ['Freedom', 'Gold Drop', 'Fortune', 'Saffola'], keywords: ['oil', 'nune', 'sunflower'] },
  { id: 'groundnut-oil', categoryId: 'oils-essentials', nameEn: 'Groundnut Oil', nameTe: 'పల్లి నూనె', emoji: '🫗', defaultQty: 1, defaultUnit: 'L', brands: ['Freedom', 'Fortune', 'Saffola'], keywords: ['palli nune'] },
  { id: 'ghee', categoryId: 'oils-essentials', nameEn: 'Ghee', nameTe: 'నెయ్యి', emoji: '🧈', defaultQty: 500, defaultUnit: 'ml', brands: ['GRB', 'Durga', 'Amul', 'Heritage'], keywords: ['neyyi'] },
  { id: 'salt', categoryId: 'oils-essentials', nameEn: 'Salt', nameTe: 'ఉప్పు', emoji: '🧂', defaultQty: 1, defaultUnit: 'pkt', brands: ['Tata', 'Aashirvaad', 'Annapurna'], keywords: ['uppu', 'crystal salt'] },
  { id: 'sugar', categoryId: 'oils-essentials', nameEn: 'Sugar', nameTe: 'చక్కెర', emoji: '🍬', defaultQty: 2, defaultUnit: 'kg', brands: ['Madhur', 'Parrys', 'Tata'], keywords: ['chekkera', 'panchadara'] },
  { id: 'jaggery', categoryId: 'oils-essentials', nameEn: 'Jaggery', nameTe: 'బెల్లం', emoji: '🟤', defaultQty: 500, defaultUnit: 'g', keywords: ['bellam'] },
  { id: 'tea-powder', categoryId: 'oils-essentials', nameEn: 'Tea Powder', nameTe: 'టీ పొడి', emoji: '🍵', defaultQty: 250, defaultUnit: 'g', brands: ['Red Label', 'Chakra Gold', 'Taj Mahal', '3 Roses', 'Tata Tea'], keywords: ['chai', 'tea'] },
  { id: 'coffee-powder', categoryId: 'oils-essentials', nameEn: 'Coffee Powder', nameTe: 'కాఫీ పొడి', emoji: '☕', defaultQty: 100, defaultUnit: 'g', brands: ['Bru', 'Nescafe', 'Sunrise', 'Cothas'], keywords: ['coffee'] },
  { id: 'sesame-oil', categoryId: 'oils-essentials', nameEn: 'Sesame Oil (Til Oil)', nameTe: 'నువ్వుల నూనె', emoji: '🫗', defaultQty: 500, defaultUnit: 'ml', keywords: ['nuvvula nune'] },
  { id: 'rock-salt', categoryId: 'oils-essentials', nameEn: 'Rock Salt (Crystal)', nameTe: 'కళ్ళు ఉప్పు', emoji: '🧂', defaultQty: 1, defaultUnit: 'kg', keywords: ['kallu uppu'] },

  // Vegetables
  { id: 'onions', categoryId: 'vegetables', nameEn: 'Onions', nameTe: 'ఉల్లిపాయలు', emoji: '🧅', defaultQty: 2, defaultUnit: 'kg', keywords: ['ullipaya'] },
  { id: 'tomatoes', categoryId: 'vegetables', nameEn: 'Tomatoes', nameTe: 'టమాటాలు', emoji: '🍅', defaultQty: 1, defaultUnit: 'kg', keywords: ['tomato'] },
  { id: 'potatoes', categoryId: 'vegetables', nameEn: 'Potatoes', nameTe: 'బంగాళదుంపలు', emoji: '🥔', defaultQty: 1, defaultUnit: 'kg', keywords: ['aloo', 'bangaladumpa'] },
  { id: 'green-chilli', categoryId: 'vegetables', nameEn: 'Green Chillies', nameTe: 'పచ్చిమిర్చి', emoji: '🌶️', defaultQty: 250, defaultUnit: 'g', keywords: ['pachimirchi'] },
  { id: 'ginger', categoryId: 'vegetables', nameEn: 'Ginger', nameTe: 'అల్లం', emoji: '🫚', defaultQty: 250, defaultUnit: 'g', keywords: ['allam'] },
  { id: 'garlic', categoryId: 'vegetables', nameEn: 'Garlic', nameTe: 'వెల్లుల్లి', emoji: '🧄', defaultQty: 250, defaultUnit: 'g', keywords: ['vellulli'] },
  { id: 'brinjal', categoryId: 'vegetables', nameEn: 'Brinjal', nameTe: 'వంకాయలు', emoji: '🍆', defaultQty: 500, defaultUnit: 'g', keywords: ['vankaya'] },
  { id: 'okra', categoryId: 'vegetables', nameEn: 'Lady Finger (Okra)', nameTe: 'బెండకాయలు', emoji: '🥒', defaultQty: 500, defaultUnit: 'g', keywords: ['bendakaya'] },
  { id: 'coriander-leaves', categoryId: 'vegetables', nameEn: 'Coriander Leaves', nameTe: 'కొత్తిమీర', emoji: '🌿', defaultQty: 1, defaultUnit: 'pkt', keywords: ['kothimeera'] },
  { id: 'curry-leaves', categoryId: 'vegetables', nameEn: 'Curry Leaves', nameTe: 'కరివేపాకు', emoji: '🌿', defaultQty: 1, defaultUnit: 'pkt', keywords: ['karivepaku'] },

  // Fruits
  { id: 'bananas', categoryId: 'fruits', nameEn: 'Bananas', nameTe: 'అరటిపండ్లు', emoji: '🍌', defaultQty: 1, defaultUnit: 'dozen', keywords: ['aratipandu'] },
  { id: 'apples', categoryId: 'fruits', nameEn: 'Apples', nameTe: 'ఆపిల్స్', emoji: '🍎', defaultQty: 1, defaultUnit: 'kg', keywords: ['apple'] },
  { id: 'lemons', categoryId: 'fruits', nameEn: 'Lemons', nameTe: 'నిమ్మకాయలు', emoji: '🍋', defaultQty: 6, defaultUnit: 'pcs', keywords: ['nimmakaya'] },
  { id: 'oranges', categoryId: 'fruits', nameEn: 'Oranges', nameTe: 'నారింజ పండ్లు', emoji: '🍊', defaultQty: 1, defaultUnit: 'kg', keywords: ['orange'] },
  { id: 'grapes', categoryId: 'fruits', nameEn: 'Grapes', nameTe: 'ద్రాక్ష', emoji: '🍇', defaultQty: 500, defaultUnit: 'g', keywords: ['draksha'] },
  { id: 'coconut', categoryId: 'fruits', nameEn: 'Coconut', nameTe: 'కొబ్బరికాయ', emoji: '🥥', defaultQty: 2, defaultUnit: 'pcs', keywords: ['kobbari'] },

  // Dairy
  { id: 'milk', categoryId: 'dairy', nameEn: 'Milk', nameTe: 'పాలు', emoji: '🥛', defaultQty: 1, defaultUnit: 'L', brands: ['Heritage', 'Vijaya', 'Dodla', 'Amul', 'Jersey'], keywords: ['paalu'] },
  { id: 'curd', categoryId: 'dairy', nameEn: 'Curd', nameTe: 'పెరుగు', emoji: '🥣', defaultQty: 500, defaultUnit: 'g', brands: ['Heritage', 'Vijaya', 'Dodla', 'Hatsun'], keywords: ['perugu', 'yogurt'] },
  { id: 'butter', categoryId: 'dairy', nameEn: 'Butter', nameTe: 'వెన్న', emoji: '🧈', defaultQty: 1, defaultUnit: 'pkt', brands: ['Amul', 'Milky Mist', 'Heritage'], keywords: ['venna'] },
  { id: 'paneer', categoryId: 'dairy', nameEn: 'Paneer', nameTe: 'పనీర్', emoji: '🧀', defaultQty: 200, defaultUnit: 'g', keywords: ['cheese'] },
  { id: 'eggs', categoryId: 'dairy', nameEn: 'Eggs', nameTe: 'గుడ్లు', emoji: '🥚', defaultQty: 1, defaultUnit: 'dozen', keywords: ['gudlu'] },

  // Breakfast Items
  { id: 'idli-rava', categoryId: 'breakfast', nameEn: 'Idli Rava', nameTe: 'ఇడ్లీ రవ్వ', emoji: '🥣', defaultQty: 1, defaultUnit: 'kg', brands: ['Lalitha', 'Alitha', 'Naga', 'Aashirvaad'], keywords: ['rava'] },
  { id: 'upma-rava', categoryId: 'breakfast', nameEn: 'Upma Rava (Suji)', nameTe: 'ఉప్మా రవ్వ', emoji: '🥣', defaultQty: 500, defaultUnit: 'g', brands: ['Lalitha', 'Alitha', 'Naga', 'MTR', 'Bambino'], keywords: ['suji', 'bombay rava'] },
  { id: 'vermicelli', categoryId: 'breakfast', nameEn: 'Vermicelli (Semiya)', nameTe: 'సేమ్యా', emoji: '🍜', defaultQty: 1, defaultUnit: 'pkt', brands: ['Bambino', 'MTR', 'Naga'], keywords: ['semiya'] },
  { id: 'bread', categoryId: 'breakfast', nameEn: 'Bread', nameTe: 'బ్రెడ్', emoji: '🍞', defaultQty: 1, defaultUnit: 'pkt', brands: ['Modern', 'Britannia', 'Karachi'], keywords: ['loaf'] },
  { id: 'oats', categoryId: 'breakfast', nameEn: 'Oats', nameTe: 'ఓట్స్', emoji: '🥣', defaultQty: 500, defaultUnit: 'g', brands: ['Quaker', 'Saffola', 'Kelloggs'], keywords: ['breakfast'] },
  { id: 'besan', categoryId: 'breakfast', nameEn: 'Besan (Gram Flour)', nameTe: 'శనగపిండి', emoji: '🌾', defaultQty: 500, defaultUnit: 'g', brands: ['Aashirvaad', 'Tata Sampann', 'Fortune'], keywords: ['senagapindi'] },

  // Snacks
  { id: 'biscuits', categoryId: 'snacks', nameEn: 'Biscuits', nameTe: 'బిస్కెట్లు', emoji: '🍪', defaultQty: 2, defaultUnit: 'pkt', brands: ['Parle-G', 'Good Day', 'Marie Gold', 'Osmania'], keywords: ['cookies'] },
  { id: 'mixture', categoryId: 'snacks', nameEn: 'Mixture', nameTe: 'మిక్చర్', emoji: '🥨', defaultQty: 1, defaultUnit: 'pkt', keywords: ['namkeen'] },
  { id: 'murukulu', categoryId: 'snacks', nameEn: 'Murukulu', nameTe: 'మురుకులు', emoji: '🥨', defaultQty: 1, defaultUnit: 'pkt', keywords: ['janthikalu'] },
  { id: 'noodles', categoryId: 'snacks', nameEn: 'Instant Noodles', nameTe: 'నూడుల్స్', emoji: '🍜', defaultQty: 2, defaultUnit: 'pkt', brands: ['Maggi', 'Yippee', 'Top Ramen'], keywords: ['maggi'] },
  { id: 'cashews', categoryId: 'snacks', nameEn: 'Cashews', nameTe: 'జీడిపప్పు', emoji: '🥜', defaultQty: 250, defaultUnit: 'g', keywords: ['jeedipappu'] },
  { id: 'almonds', categoryId: 'snacks', nameEn: 'Almonds', nameTe: 'బాదం పప్పు', emoji: '🌰', defaultQty: 250, defaultUnit: 'g', keywords: ['badam'] },
  { id: 'raisins', categoryId: 'snacks', nameEn: 'Raisins (Kismis)', nameTe: 'కిస్‌మిస్ / ఎండు ద్రాక్ష', emoji: '🍇', defaultQty: 100, defaultUnit: 'g', keywords: ['endu draksha'] },
  { id: 'dry-coconut', categoryId: 'snacks', nameEn: 'Dry Coconut (Copra)', nameTe: 'ఎండు కొబ్బరి', emoji: '🥥', defaultQty: 250, defaultUnit: 'g', keywords: ['endu kobbari'] },
  { id: 'puffed-rice', categoryId: 'snacks', nameEn: 'Puffed Rice (Murmura)', nameTe: 'మరుమరాలు / బొరుగులు', emoji: '🍚', defaultQty: 1, defaultUnit: 'pkt', keywords: ['borugulu', 'muramaralu'] },

  // Cleaning Products
  { id: 'dishwash-bar', categoryId: 'cleaning', nameEn: 'Dishwash Bar', nameTe: 'గిన్నెల సబ్బు', emoji: '🧽', defaultQty: 2, defaultUnit: 'pcs', brands: ['Vim', 'Exo', 'Pril'], keywords: ['vim', 'sabbu'] },
  { id: 'dishwash-liquid', categoryId: 'cleaning', nameEn: 'Dishwash Liquid', nameTe: 'డిష్‌వాష్ లిక్విడ్', emoji: '🧴', defaultQty: 500, defaultUnit: 'ml', brands: ['Vim', 'Pril', 'Exo'], keywords: ['liquid'] },
  { id: 'detergent-powder', categoryId: 'cleaning', nameEn: 'Detergent Powder', nameTe: 'బట్టల సర్ఫ్', emoji: '🧺', defaultQty: 1, defaultUnit: 'kg', brands: ['Surf Excel', 'Ariel', 'Tide', 'Rin'], keywords: ['surf', 'washing powder'] },
  { id: 'washing-soap', categoryId: 'cleaning', nameEn: 'Washing Soap', nameTe: 'బట్టల సబ్బు', emoji: '🧼', defaultQty: 2, defaultUnit: 'pcs', brands: ['Rin', 'Surf Excel', 'Wheel'], keywords: ['rin', 'soap'] },
  { id: 'floor-cleaner', categoryId: 'cleaning', nameEn: 'Floor Cleaner', nameTe: 'ఫ్లోర్ క్లీనర్', emoji: '🧴', defaultQty: 500, defaultUnit: 'ml', brands: ['Lizol', 'Domex', 'Harpic'], keywords: ['lizol', 'phenyl'] },
  { id: 'garbage-bags', categoryId: 'cleaning', nameEn: 'Garbage Bags', nameTe: 'చెత్త సంచులు', emoji: '🛍️', defaultQty: 1, defaultUnit: 'pkt', keywords: ['covers'] },
  { id: 'toilet-cleaner', categoryId: 'cleaning', nameEn: 'Toilet Cleaner', nameTe: 'టాయిలెట్ క్లీనర్', emoji: '🧴', defaultQty: 500, defaultUnit: 'ml', brands: ['Harpic', 'Domex', 'Sanifresh'], keywords: ['harpic'] },
  { id: 'phenyl', categoryId: 'cleaning', nameEn: 'Phenyl', nameTe: 'ఫినాయిల్', emoji: '🧴', defaultQty: 1, defaultUnit: 'L', keywords: ['phenoyl', 'floor'] },
  { id: 'mosquito-refill', categoryId: 'cleaning', nameEn: 'Mosquito Repellent Liquid', nameTe: 'దోమల మందు లిక్విడ్', emoji: '🧴', defaultQty: 1, defaultUnit: 'pcs', brands: ['All Out', 'Good Knight', 'Mortein'], keywords: ['all out', 'liquid'] },
  { id: 'starch-powder', categoryId: 'cleaning', nameEn: 'Starch Powder (Ganji Podi)', nameTe: 'గంజి పొడి', emoji: '📦', defaultQty: 1, defaultUnit: 'pkt', keywords: ['ganji podi', 'revive'] },
  { id: 'pitambari-powder', categoryId: 'cleaning', nameEn: 'Brass Cleaner Powder', nameTe: 'పీతాంబరి పొడి', emoji: '✨', defaultQty: 1, defaultUnit: 'pkt', brands: ['Pitambari'], keywords: ['pithambari podi', 'pooja vessels'] },

  // Personal Care
  { id: 'bath-soap', categoryId: 'personal-care', nameEn: 'Bath Soap', nameTe: 'స్నానం సబ్బు', emoji: '🧼', defaultQty: 3, defaultUnit: 'pcs', brands: ['Santoor', 'Mysore Sandal', 'Lux', 'Dettol', 'Pears'], keywords: ['soap', 'sabbu'] },
  { id: 'toothpaste', categoryId: 'personal-care', nameEn: 'Toothpaste', nameTe: 'టూత్‌పేస్ట్', emoji: '🪥', defaultQty: 1, defaultUnit: 'pcs', brands: ['Colgate', 'Pepsodent', 'Dabur Red', 'Sensodyne'], keywords: ['paste', 'colgate'] },
  { id: 'shampoo', categoryId: 'personal-care', nameEn: 'Shampoo', nameTe: 'షాంపూ', emoji: '🧴', defaultQty: 1, defaultUnit: 'pcs', brands: ['Clinic Plus', 'Head & Shoulders', 'Meera', 'Dove'], keywords: ['hair'] },
  { id: 'coconut-oil', categoryId: 'personal-care', nameEn: 'Hair Coconut Oil', nameTe: 'కొబ్బరి నూనె', emoji: '🫗', defaultQty: 200, defaultUnit: 'ml', brands: ['Parachute', 'KLF Nirmal'], keywords: ['parachute'] },
  { id: 'handwash', categoryId: 'personal-care', nameEn: 'Handwash', nameTe: 'హ్యాండ్‌వాష్', emoji: '🧴', defaultQty: 1, defaultUnit: 'pcs', brands: ['Dettol', 'Lifebuoy', 'Savlon'], keywords: ['dettol'] },
  { id: 'face-cream', categoryId: 'personal-care', nameEn: 'Face Cream', nameTe: 'ఫేస్ క్రీమ్', emoji: '🧴', defaultQty: 1, defaultUnit: 'pcs', brands: ['Glow & Lovely', 'Fair & Lovely', 'Ponds'], keywords: ['fair and lovely', 'cream'] },

  // Other Household
  { id: 'matchbox', categoryId: 'other', nameEn: 'Matchbox', nameTe: 'అగ్గిపెట్టె', emoji: '🔥', defaultQty: 1, defaultUnit: 'pkt', keywords: ['aggipette'] },
  { id: 'agarbatti', categoryId: 'other', nameEn: 'Agarbatti (Incense)', nameTe: 'అగరబత్తీలు', emoji: '🪔', defaultQty: 1, defaultUnit: 'pkt', brands: ['Cycle Pure', 'Mangaldeep', 'Zed Black'], keywords: ['pooja'] },
  { id: 'camphor', categoryId: 'other', nameEn: 'Camphor', nameTe: 'కర్పూరం', emoji: '🪔', defaultQty: 1, defaultUnit: 'pkt', keywords: ['karpuram'] },
  { id: 'tissue-paper', categoryId: 'other', nameEn: 'Tissue Paper', nameTe: 'టిష్యూ పేపర్', emoji: '🧻', defaultQty: 1, defaultUnit: 'pkt', keywords: ['napkins'] },
  { id: 'aluminium-foil', categoryId: 'other', nameEn: 'Aluminium Foil', nameTe: 'అల్యూమినియం ఫాయిల్', emoji: '📦', defaultQty: 1, defaultUnit: 'pcs', keywords: ['foil'] },
  { id: 'cotton-wicks', categoryId: 'other', nameEn: 'Cotton Wicks (Pooja)', nameTe: 'ఒత్తులు', emoji: '🪔', defaultQty: 1, defaultUnit: 'pkt', keywords: ['vothulu', 'pooja'] },
  { id: 'pooja-oil', categoryId: 'other', nameEn: 'Pooja Oil', nameTe: 'పూజా నూనె', emoji: '🪔', defaultQty: 500, defaultUnit: 'ml', keywords: ['deepam oil'] },
  { id: 'kumkum', categoryId: 'other', nameEn: 'Kumkum', nameTe: 'కుంకుమ', emoji: '🔴', defaultQty: 1, defaultUnit: 'pkt', keywords: ['kumkuma', 'pooja'] },
  { id: 'sandalwood', categoryId: 'other', nameEn: 'Sandalwood Powder', nameTe: 'గంధం', emoji: '🪔', defaultQty: 1, defaultUnit: 'pkt', keywords: ['gandham', 'pooja'] },
];

function makeItem(productId: string, qty: number, unit: ListItem['unit'], note = '', ts = Date.now()): ListItem {
  const p = SEED_PRODUCTS.find((x) => x.id === productId)!;
  return {
    productId: p.id,
    nameEn: p.nameEn,
    nameTe: p.nameTe,
    emoji: p.emoji,
    categoryId: p.categoryId,
    qty,
    unit,
    note,
    purchased: false,
    addedAt: ts,
  };
}

export function buildSeedActiveList(): ListItem[] {
  const now = Date.now();
  return [
    makeItem('rice', 5, 'kg', '', now - 60000),
    makeItem('toor-dal', 1, 'kg', '', now - 50000),
    makeItem('sugar', 2, 'kg', '', now - 40000),
    makeItem('cooking-oil', 2, 'L', 'Sunflower', now - 30000),
    makeItem('salt', 1, 'pkt', '', now - 20000),
    makeItem('chilli-powder', 250, 'g', '', now - 10000),
  ];
}

export function buildSeedHistory(): HistoryList[] {
  const now = Date.now();
  const DAY = 86400000;
  return [
    {
      id: 'hist-sample-1',
      title: 'Monthly Groceries',
      createdAt: now - 14 * DAY,
      isSample: true,
      items: [
        makeItem('rice', 5, 'kg'),
        makeItem('toor-dal', 1, 'kg'),
        makeItem('cooking-oil', 2, 'L'),
        makeItem('sugar', 2, 'kg'),
        makeItem('tea-powder', 250, 'g'),
        makeItem('bath-soap', 3, 'pcs'),
        makeItem('onions', 2, 'kg'),
        makeItem('milk', 1, 'L'),
      ],
    },
    {
      id: 'hist-sample-2',
      title: 'Household Restock',
      createdAt: now - 45 * DAY,
      isSample: true,
      items: [
        makeItem('rice', 5, 'kg'),
        makeItem('toor-dal', 1, 'kg'),
        makeItem('cooking-oil', 2, 'L'),
        makeItem('sugar', 2, 'kg'),
        makeItem('tea-powder', 250, 'g'),
        makeItem('bath-soap', 3, 'pcs'),
        makeItem('detergent-powder', 1, 'kg'),
      ],
    },
    {
      id: 'hist-sample-3',
      title: 'Monthly Essentials',
      createdAt: now - 76 * DAY,
      isSample: true,
      items: [
        makeItem('rice', 5, 'kg'),
        makeItem('toor-dal', 1, 'kg'),
        makeItem('cooking-oil', 1, 'L'),
        makeItem('sugar', 1, 'kg'),
        makeItem('tea-powder', 250, 'g'),
        makeItem('biscuits', 2, 'pkt'),
      ],
    },
    {
      id: 'hist-sample-4',
      title: 'Festival Shopping',
      createdAt: now - 105 * DAY,
      isSample: true,
      items: [
        makeItem('rice', 10, 'kg'),
        makeItem('ghee', 500, 'ml'),
        makeItem('jaggery', 500, 'g'),
        makeItem('cashews', 250, 'g'),
        makeItem('cardamom', 50, 'g'),
      ],
    },
  ];
}
