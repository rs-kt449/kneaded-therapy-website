/*
 * Kneaded Therapy - menu data (single source of truth)
 *
 * Edit items, prices, and dietary availability HERE. The menu page, the
 * homepage featured items, the item popup, the cart, and the order summary
 * that lands in your Google Sheet all read from this one list.
 *
 * NOTE: prices and units are placeholders - replace with your real ones.
 *
 *  dairyFree: true  -> customers can tick "Dairy-free" on this item
 *  sugarFree: true  -> customers can tick "Sugar-free" on this item
 *  featured: true   -> shown in the "Book Your Session" row on the homepage
 */

window.KT_OPTIONS = {
  df: 'Dairy-free',
  sf: 'Sugar-free'
};

window.KT_CATEGORIES = [
  { id: 'cookies', title: 'Cookies', sub: 'Chewy, gooey, and not here to be dainty.' },
  { id: 'brownies-muffins', title: 'Brownies & Muffins', sub: 'Grab-and-go comfort, baked fresh.' },
  { id: 'cakes-puddings', title: 'Cakes, Loaves & Puddings', sub: 'For when a cookie is not enough of a hug.' }
];

window.KT_MENU = [
  {
    id: 'chewy-chunk-cookie',
    name: 'Chewy Chocolate Chunk Cookies',
    category: 'cookies',
    unit: 'cookie',
    price: 99,
    dairyFree: true,
    sugarFree: true,
    featured: false,
    desc: 'Chewy centers, golden edges, and big pools of melted chocolate chunks. The classic, done properly.'
  },
  {
    id: 'levain-cookie',
    name: 'Levain Bakery-inspired Chocolate Chip Cookies',
    category: 'cookies',
    unit: 'cookie',
    price: 189,
    dairyFree: true,
    sugarFree: true,
    featured: true,
    desc: 'Big, thick, craggy cookies: crisp on the outside, gooey in the middle. One is basically a meal.'
  },
  {
    id: 'scoopable-cookie',
    name: 'Scoopable Chocolate Chip Cookies',
    category: 'cookies',
    unit: 'portion',
    price: 229,
    dairyFree: true,
    sugarFree: true,
    featured: false,
    desc: 'Soft, gooey cookie you eat with a spoon. Skip the plate, grab a spoon.'
  },
  {
    id: 'fudgy-brownie',
    name: 'Fudgy Chocolate Brownies',
    category: 'brownies-muffins',
    unit: 'brownie',
    price: 139,
    dairyFree: true,
    sugarFree: true,
    featured: true,
    desc: 'Dense, fudgy, shiny-topped. No cakey nonsense, no apologies.'
  },
  {
    id: 'vanilla-muffin',
    name: 'Fluffy Vanilla Muffins',
    category: 'brownies-muffins',
    unit: 'muffin',
    price: 89,
    dairyFree: true,
    sugarFree: true,
    featured: false,
    desc: 'Soft, fluffy, and vanilla-scented with a golden domed top. Breakfast, snack, or therapy. You decide.'
  },
  {
    id: 'double-choc-muffin',
    name: 'Double Chocolate Muffins',
    category: 'brownies-muffins',
    unit: 'muffin',
    price: 99,
    dairyFree: true,
    sugarFree: true,
    featured: false,
    desc: 'Chocolate batter, chocolate chunks, zero restraint.'
  },
  {
    id: 'wc-blueberry-bundt',
    name: 'White Chocolate Blueberry Bundt Cake',
    category: 'cakes-puddings',
    unit: 'cake',
    price: 899,
    dairyFree: false,
    sugarFree: true,
    featured: false,
    desc: 'Tender white chocolate crumb studded with juicy blueberries. Pretty enough for a party, good enough to hide from your guests.'
  },
  {
    id: 'matilda-cake',
    name: 'Matilda-inspired Indulgent Chocolate Cake',
    category: 'cakes-puddings',
    unit: 'cake',
    price: 1099,
    dairyFree: false,
    sugarFree: true,
    featured: true,
    desc: 'Dark, rich, towering chocolate cake. The kind that makes you want to cause a scene. Fork mandatory.'
  },
  {
    id: 'banana-bread',
    name: 'Brown Butter Chocolate Chip Banana Bread',
    category: 'cakes-puddings',
    unit: 'loaf',
    price: 449,
    dairyFree: true,
    sugarFree: true,
    featured: false,
    desc: 'Moist banana bread with nutty brown butter and chocolate chips. Technically breakfast.'
  },
  {
    id: 'sticky-toffee',
    name: 'Warm Sticky Toffee Pudding',
    category: 'cakes-puddings',
    unit: 'portion',
    price: 179,
    dairyFree: false,
    sugarFree: true,
    featured: false,
    desc: 'Soft, warm sponge drowned in sticky toffee sauce. Best eaten immediately, with a spoon, in silence.'
  }
];

/* ---------- helpers shared by menu, cart, and homepage ---------- */

window.ktFindItem = function (id) {
  for (var i = 0; i < window.KT_MENU.length; i++) {
    if (window.KT_MENU[i].id === id) return window.KT_MENU[i];
  }
  return null;
};

window.ktFormatPrice = function (n) {
  return '₹' + Number(n).toLocaleString('en-IN');
};

/*
 * A cart line is keyed by item + chosen options, so "Fudgy Brownies" and
 * "Fudgy Brownies (dairy-free)" are separate lines.
 *   key format:  "<item id>|<opts>"   opts = "" | "df" | "sf" | "df+sf"
 */
window.ktMakeKey = function (id, opts) {
  var list = (opts || []).slice().sort();
  return id + '|' + list.join('+');
};

window.ktParseKey = function (key) {
  var parts = String(key).split('|');
  var opts = parts[1] ? parts[1].split('+').filter(Boolean) : [];
  return { id: parts[0], opts: opts };
};

window.ktOptionLabels = function (opts) {
  return (opts || []).map(function (o) { return window.KT_OPTIONS[o] || o; });
};
