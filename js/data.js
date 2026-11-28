/* Whycoffee: your menu and branches.
   This is the only file you need to edit to change what shows in the
   "Our best sellers" menu and the "Find a branch" section.

   HOW TO ADD A DRINK: copy one { ... }, line and change the words.
     category    Drinks are grouped by this. A new word makes a new filter button.
     best        true = shows the "Best seller" tag and the Best sellers filter.
     image       A photo link or a file, e.g. "images/menu/americano.jpg".
                 Leave "" to show your logo instead.
     options     Optional. Shows a "Choose your option" dropdown in the drink popup.
                 Use words:   options: ["Vanilla", "Hazelnut"]
                 or words with their own price:
                 options: [{ label: "Regular", price: 150 }, { label: "Large", price: 170 }]
                 Leave it out if the drink has no options.

   HOW TO ADD A BRANCH: copy one { ... }, line and change the words.
     city        A new city makes a new filter button.
     image       Photo of the shop, e.g. "images/branches/colon.jpg". "" shows your logo.
     maps        The branch's Google Maps share link. "" searches Google Maps instead.
     status      "" for open, or "soon" to show an "Opening soon" tag.
     about       A short description shown when someone opens the branch. "" uses a default line.
     landmarks   Nearby places, e.g. ["Marina Mall", "Mactan Airport"]. [] hides this row.
     picks       Popular drinks at this branch, e.g. ["Iced Latte", "Cappuccino"].
                 [] shows your best sellers instead.
     tags        Short labels, e.g. ["Students", "Grab-and-go"]. [] hides them. */

/* HOME PAGE PHOTOS
   These fade one after another in the big picture at the top of the page.
   1. Put your shop photos in the images/hero/ folder.
   2. List them below, e.g.  { src: "images/hero/cebu-city.jpg", alt: "Our Cebu City shop" },
   Tips: portrait or square photos crop best, keep the main subject in the
   middle, and keep each file under about 300 KB so the page loads fast.
   The two photos below are placeholders; replace them with your own.
   HERO_SECONDS is how long each photo stays on screen. */

const HERO_SECONDS = 5;

const HERO_IMAGES = [
    {
        src: "images/hero/shop.jpg",
        alt: "Freshly brewed coffee"
    },
    {
        src: "images/hero/shop1.jpg",
        alt: "Cozy coffee shop interior"
    },
    {
        src: "images/hero/new-flavors.jpg",
        alt: "Freshly brewed coffee"
    },
    {
        src: "images/hero/matcha.jpg",
        alt: "Freshly brewed coffee"
    },
    {
        src: "images/hero/beans.jpg",
        alt: "Freshly brewed coffee"
    },
    {
        src: "images/hero/shop2.jpg",
        alt: "Freshly brewed coffee"
    },


];

const MENU_ITEMS = [
    {
        name: "Espresso",
        category: "Hot coffee",
        price: 90,
        best: true,
        description: "Bold, smooth, and beautifully simple. The little cup that starts it all.",
        image: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=800&q=85"
    },
    {
        name: "Iced Latte",
        category: "Iced coffee",
        price: 140,
        best: true,
        description: "Chilled espresso and silky milk. Your sunny-day companion.",
        image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=85"
    },
    {
        name: "Cappuccino",
        category: "Hot coffee",
        price: 130,
        best: true,
        description: "Rich espresso under a soft cloud of steamed milk and foam.",
        image: "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=800&q=85"
    },

    /* ---- SAMPLE DRINKS: replace these with your real menu and prices ---- */
    {
        name: "Americano",
        category: "Hot coffee",
        price: 110,
        best: false,
        description: "Espresso stretched with hot water. Clean, bright, and easy to sip.",
        image: ""
    },
    {
        name: "Spanish Latte",
        category: "Iced coffee",
        price: 150,
        best: false,
        description: "Espresso, milk, and a gentle sweetness. Easy to love.",
        options: [
            { label: "Regular", price: 150 },
            { label: "Large", price: 170 }
        ],
        image: ""
    },
    {
        name: "Cold Brew",
        category: "Cold brew",
        price: 140,
        best: false,
        description: "Steeped slowly, served cold. Mellow and low in bitterness.",
        image: ""
    },
    {
        name: "Matcha Latte",
        category: "Non-coffee",
        price: 150,
        best: false,
        description: "Earthy green tea whisked with milk, for a calmer kind of lift.",
        image: ""
    }
];

const BRANCHES = [
    {
        name: "Bulacao branch",
        city: "Cebu City",
        address: "Add the branch address",
        hours: "Add the opening hours",
        image: "images/branches/bulacao.png",
        maps: "https://maps.app.goo.gl/shLuanSR2Skt9b7C9",
        status: "",
        about: "",
        landmarks: [],
        picks: [],
        tags: []
    },
    {
        name: "Escario branch",
        city: "Cebu City",
        address: "Add the branch address",
        hours: "Add the opening hours",
        image: "images/branches/escario.jpg",
        maps: "https://maps.app.goo.gl/EQFmLH3zgQqTyzc9A",
        status: "",
        about: "",
        landmarks: [],
        picks: [],
        tags: []
    },
    {
        name: "Marina Mall branch",
        city: "Lapu-Lapu City",
        address: "Add the branch address",
        hours: "Add the opening hours",
        image: "images/branches/marina-mall.jpg",
        maps: "https://maps.app.goo.gl/wWbyZBHf6HRC1tVR6",
        status: "",
        about: "",
        landmarks: [],
        picks: [],
        tags: []
    },
    {
        name: "Mactan Newtown branch",
        city: "Lapu-Lapu City",
        address: "Add the branch address",
        hours: "Add the opening hours",
        image: "images/branches/mactan.jpg",
        maps: "https://maps.app.goo.gl/CV8dc2xcG6Vu218n6",
        status: "",
        about: "",
        landmarks: [],
        picks: [],
        tags: []
    },
    {
        name: "Urgello branch",
        city: "Cebu City",
        address: "Add the branch address",
        hours: "Add the opening hours",
        image: "images/branches/urgello.jpg",
        maps: "",
        status: "",
        about: "",
        landmarks: [],
        picks: [],
        tags: []
    }
];
