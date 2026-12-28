/*
  wasteData.js
  Holds the waste library (36 items), MobileNet label mappings, eco tips, and badges.
  Every "keywords" entry uses real ImageNet / MobileNet v2 class labels.
*/

const WASTE_CATEGORIES = [
  "Biodegradable",
  "Recyclable",
  "Non-recyclable",
  "Hazardous",
  "E-waste"
];

const CATEGORY_META = {
  "Biodegradable":  { emoji: "🌿", bin: "Green Bin",          binHex: "#2e7d32" },
  "Recyclable":     { emoji: "♻️", bin: "Blue Bin",           binHex: "#0277bd" },
  "Non-recyclable": { emoji: "🗑️", bin: "Black / Grey Bin",   binHex: "#546e7a" },
  "Hazardous":      { emoji: "⚠️", bin: "Red / Special Drop", binHex: "#c62828" },
  "E-waste":        { emoji: "💻", bin: "E-waste Drop Centre", binHex: "#6a1b9a" }
};

// 36 everyday waste items with real MobileNet labels where applicable
const WASTE_ITEMS = [
  // ---- Biodegradable (8) ----
  {
    id: "banana-peel", name: "Banana Peel", emoji: "🍌", category: "Biodegradable",
    keywords: ["banana"],
    steps: ["Remove any small produce sticker.", "Place the peel in your green wet-waste bin or home compost.", "Chop into smaller pieces to help it decompose faster."],
    reuse: "Chop and bury near garden plants as a potassium-rich soil booster.",
    safety: "",
    tip: "Composting fruit peels keeps methane-producing organic waste out of landfills."
  },
  {
    id: "orange-peel", name: "Orange / Citrus Peel", emoji: "🍊", category: "Biodegradable",
    keywords: ["orange", "lemon"],
    steps: ["Remove stickers if present.", "Add to your green organic bin or compost pile.", "Mix with dry leaves to balance acidity."],
    reuse: "Dry the peels or soak in vinegar to make a natural household cleaner.",
    safety: "",
    tip: "Citrus peels break down quickly when cut into small strips."
  },
  {
    id: "apple-core", name: "Apple Core & Fruit Scraps", emoji: "🍎", category: "Biodegradable",
    keywords: ["apple", "granny smith", "pomegranate", "fig", "strawberry", "pineapple"],
    steps: ["Remove plastic stickers.", "Place cores and peels in the compost or green wet-waste bin.", "Cover with dry browns (leaves or shredded paper) to prevent fruit flies."],
    reuse: "Use clean fruit scraps in a home compost bin to make rich plant soil.",
    safety: "",
    tip: "Freezing kitchen scraps in a tub helps avoid smells until compost day."
  },
  {
    id: "vegetable-scraps", name: "Vegetable Scraps", emoji: "🥦", category: "Biodegradable",
    keywords: ["broccoli", "cauliflower", "cucumber", "bell pepper", "zucchini", "cabbage", "mushroom"],
    steps: ["Keep cooked oily food separate from raw compost piles if using a small composter.", "Place raw peels and stems in your green bin.", "Turn your compost once a week for airflow."],
    reuse: "Simmer clean veggie peels and ends in water to make homemade vegetable broth.",
    safety: "",
    tip: "Planning meals before shopping greatly reduces vegetable waste."
  },
  {
    id: "bread-leftovers", name: "Stale Bread & Grain Scraps", emoji: "🍞", category: "Biodegradable",
    keywords: ["french loaf", "bagel", "pretzel", "croissant"],
    steps: ["Break dry bread into smaller pieces.", "Place in the green organic/food-waste bin.", "Avoid putting oily toppings into basic home compost."],
    reuse: "Turn stale bread into breadcrumbs or croutons before throwing it away.",
    safety: "",
    tip: "Store bread in the freezer to keep it fresh longer and prevent waste."
  },
  {
    id: "coffee-grounds", name: "Coffee Grounds & Tea Leaves", emoji: "☕", category: "Biodegradable",
    keywords: ["espresso", "coffee"],
    steps: ["Remove any plastic/nylon tea bag mesh.", "Put loose tea leaves or coffee grounds in the green bin or compost.", "Mix with dry paper or leaves."],
    reuse: "Use cooled, dried coffee grounds as a gentle fridge deodoriser or garden mulch.",
    safety: "",
    tip: "Switch from single-use tea bags to loose-leaf tea to avoid microplastics."
  },
  {
    id: "egg-shells", name: "Eggshells", emoji: "🥚", category: "Biodegradable",
    keywords: ["egg"],
    steps: ["Rinse briefly to avoid odours.", "Crush shells gently and add to compost or green bin."],
    reuse: "Crushed eggshells add calcium to garden soil and potting mix.",
    safety: "",
    tip: "Crushing shells helps them blend into compost much faster."
  },
  {
    id: "dry-leaves", name: "Garden Leaves & Flowers", emoji: "🍂", category: "Biodegradable",
    keywords: ["pot", "vase", "daisy"],
    steps: ["Separate plastic wrappers, ribbons, or foam.", "Place natural leaves and stems into yard waste or compost."],
    reuse: "Use dry leaves as mulch around plants to lock in soil moisture.",
    safety: "",
    tip: "Dry leaves are the best 'brown' layer to balance wet kitchen compost."
  },

  // ---- Recyclable (10) ----
  {
    id: "plastic-bottle", name: "Plastic Water Bottle", emoji: "🧴", category: "Recyclable",
    keywords: ["water bottle", "pop bottle", "soda bottle"],
    steps: ["Empty any leftover liquid completely.", "Rinse quickly and crush to save bin space.", "Put the cap back on (if your local centre accepts it) and place in the blue recycling bin."],
    reuse: "Refill temporarily or cut into a small plant watering funnel or seed starter.",
    safety: "",
    tip: "Carrying one reusable steel bottle can save hundreds of plastic bottles a year."
  },
  {
    id: "glass-bottle", name: "Glass Bottle / Jar", emoji: "🫙", category: "Recyclable",
    keywords: ["wine bottle", "beer bottle", "beer glass"],
    steps: ["Empty and rinse the inside thoroughly.", "Remove metal caps if local rules ask for separation.", "Place gently in the glass/blue recycling bin."],
    reuse: "Clean glass jars make great storage containers for grains, spices, or pens.",
    safety: "Handle cracked or broken glass carefully — wrap safely if broken.",
    tip: "Glass can be recycled again and again without losing quality."
  },
  {
    id: "metal-can", name: "Metal / Aluminium Can", emoji: "🥫", category: "Recyclable",
    keywords: ["milk can", "canister", "tin"],
    steps: ["Empty food or drink residue completely.", "Rinse with water and let it dry briefly.", "Place in the blue dry-recycling bin."],
    reuse: "Clean tin cans can hold desk stationery, brushes, or small herbs.",
    safety: "Watch out for sharp lid edges when rinsing.",
    tip: "Recycling aluminium uses far less energy than making new aluminium from ore."
  },
  {
    id: "cardboard-box", name: "Cardboard Box", emoji: "📦", category: "Recyclable",
    keywords: ["carton", "crate", "mailbox"],
    steps: ["Remove heavy plastic tape or shipping labels if possible.", "Flatten the box completely to save space.", "Keep it dry and place in the paper/blue recycling bin."],
    reuse: "Reuse sturdy boxes for moving, storage, or parcel shipping.",
    safety: "",
    tip: "Wet or grease-soaked cardboard (like oily pizza box bottoms) cannot be recycled."
  },
  {
    id: "paper-book", name: "Paper / Book / Notebook", emoji: "📘", category: "Recyclable",
    keywords: ["book jacket", "comic book", "notebook", "binder", "envelope"],
    steps: ["Remove plastic covers or spiral metal bindings if present.", "Keep sheets flat, clean, and dry.", "Place in the blue paper recycling bin."],
    reuse: "Donate readable books or use blank notebook backs for rough study notes.",
    safety: "",
    tip: "Printing double-sided cuts office and college paper waste in half."
  },
  {
    id: "newspaper", name: "Newspapers & Flyers", emoji: "📰", category: "Recyclable",
    keywords: ["newspaper", "magazine"],
    steps: ["Tie clean, dry newspapers in a small bundle.", "Place in your blue recycling bin or give to a local paper recycler."],
    reuse: "Use old newspaper to wrap fragile items or line compost bins.",
    safety: "",
    tip: "Keeping paper dry ensures recycling mills can actually reuse the fibres."
  },
  {
    id: "coffee-mug", name: "Reusable Mug (Donate if intact)", emoji: "☕", category: "Recyclable",
    keywords: ["coffee mug", "cup", "pitcher"],
    steps: ["Check if it is clean and unbroken before recycling or donating.", "Most ceramic mugs are NOT accepted in kerbside glass recycling — only donate or reuse intact ones."],
    reuse: "Use an old mug as a pen holder or mini succulent planter.",
    safety: "Wrap chipped or broken ceramics carefully before disposal.",
    tip: "A durable ceramic mug beats hundreds of plastic-lined paper cups."
  },
  {
    id: "metal-utensil", name: "Metal Pot / Pan / Cutlery", emoji: "🍳", category: "Recyclable",
    keywords: ["frying pan", "wok", "pot", "ladle", "cleaver"],
    steps: ["Clean off food residue.", "Take unwanted metal cookware to a scrap metal dealer or recycling centre (not regular kerbside bins)."],
    reuse: "Donate usable cookware to a charity kitchen or hostel.",
    safety: "",
    tip: "Long-lasting metal cookware avoids single-use foil trays."
  },
  {
    id: "bucket-plastic", name: "Rigid Plastic Bucket / Container", emoji: "🪣", category: "Recyclable",
    keywords: ["bucket", "pail", "tub", "ashcan"],
    steps: ["Empty and rinse completely.", "Check the recycling symbol on the bottom and drop in rigid-plastic recycling if accepted."],
    reuse: "Use cracked buckets for garden soil, cleaning rags, or tool storage.",
    safety: "Do not recycle buckets that held harsh chemicals or wet paint.",
    tip: "Choosing thicker reusable tubs reduces disposable plastic purchases."
  },
  {
    id: "soap-bottle", name: "Shampoo / Soap Pump Bottle", emoji: "🧴", category: "Recyclable",
    keywords: ["soap dispenser", "lotion", "sunscreen", "hair spray"],
    steps: ["Use up the last drops and rinse thoroughly.", "Remove the mixed-material pump if your centre does not accept pumps.", "Place the clean bottle in blue recycling."],
    reuse: "Refill pump bottles from larger family-size refill pouches.",
    safety: "",
    tip: "Bar soap uses far less plastic packaging than liquid soap bottles."
  },

  // ---- Non-recyclable (7) ----
  {
    id: "plastic-bag", name: "Thin Plastic Bag / Wrapper", emoji: "🛍️", category: "Non-recyclable",
    keywords: ["plastic bag", "grocery bag"],
    steps: ["Shake out crumbs and liquids.", "Do NOT put thin film bags in kerbside blue recycling (they jam sorting machines).", "Dispose in dry general waste or use a store soft-plastic drop-off if available."],
    reuse: "Reuse clean plastic bags as bin liners before finally discarding them.",
    safety: "Keep plastic bags away from small children and pets.",
    tip: "Always keep a folded cloth tote bag in your backpack or bike."
  },
  {
    id: "paper-towel", name: "Used Tissue / Paper Towel", emoji: "🧻", category: "Non-recyclable",
    keywords: ["paper towel", "toilet tissue", "tissue", "diaper"],
    steps: ["Used tissues cannot be recycled because fibres are too short and often contaminated.", "Dispose in the general (black/grey) waste bin."],
    reuse: "Switch to washable cloth napkins and kitchen towels instead of disposable rolls.",
    safety: "Always dispose of medical or sickroom tissues in a closed bag.",
    tip: "Cloth kitchen towels last for years and save trees every day."
  },
  {
    id: "chip-packet", name: "Foil Snack / Chip Packet", emoji: "🍟", category: "Non-recyclable",
    keywords: ["packet"],
    steps: ["Shake out crumbs completely.", "Place in the black/grey general waste bin because foil-lined plastic layers are hard to separate."],
    reuse: "Some brands run mail-in or school collection programs for snack wrappers.",
    safety: "",
    tip: "Buy snacks in larger family packs or refillable containers to cut wrapper waste."
  },
  {
    id: "broken-ceramic", name: "Ceramic Plate / Bowl", emoji: "🍽️", category: "Non-recyclable",
    keywords: ["plate", "soup bowl", "mixing bowl"],
    steps: ["Donate intact plates to thrift stores.", "Broken ceramics cannot go in glass recycling — wrap in newspaper and place in general waste."],
    reuse: "Broken ceramic shards can be placed at the bottom of flower pots for drainage.",
    safety: "Always wrap sharp pieces in thick paper or cardboard before throwing out.",
    tip: "Handle dishes carefully to extend their lifespan."
  },
  {
    id: "worn-shoes", name: "Worn-out Shoes / Sandals", emoji: "👟", category: "Non-recyclable",
    keywords: ["running shoe", "sandal", "loafer", "boot", "clog"],
    steps: ["Donate wearable shoes to a charity or clothing drive.", "Badly torn mixed-material shoes go into general waste or a specialist textile recycler."],
    reuse: "Old sneakers can become gardening or painting shoes.",
    safety: "",
    tip: "Repairing soles or stitching small tears adds years to a pair of shoes."
  },
  {
    id: "toothbrush-comb", name: "Toothbrush / Plastic Comb", emoji: "🪥", category: "Non-recyclable",
    keywords: ["comb", "hairbrush"],
    steps: ["Small mixed plastics slip through recycling sorters.", "Dispose in general waste after reusing if possible."],
    reuse: "Use old toothbrushes for scrubbing tile grout, shoes, or bike chains.",
    safety: "",
    tip: "Try bamboo toothbrushes when replacing your next one."
  },
  {
    id: "umbrella-pen", name: "Broken Pen / Umbrella", emoji: "🖊️", category: "Non-recyclable",
    keywords: ["ballpoint", "fountain pen", "umbrella", "rubber eraser"],
    steps: ["Check if parts can be repaired or refilled.", "Otherwise place small mixed-material items in the general waste bin."],
    reuse: "Use refillable ink pens instead of throwing away the whole plastic body.",
    safety: "Close sharp broken umbrella ribs with tape before disposal.",
    tip: "Refillable stationery saves dozens of plastic pens every semester."
  },

  // ---- Hazardous (5) ----
  {
    id: "pill-bottle", name: "Expired Medicines / Pill Bottle", emoji: "💊", category: "Hazardous",
    keywords: ["pill bottle", "medicine chest"],
    steps: ["Never flush expired medicines down the sink or toilet.", "Return unused or expired medicines to a pharmacy take-back box if available.", "Follow local municipal rules for sealed disposal."],
    reuse: "Never reuse medicine bottles for food or drinks.",
    safety: "Keep all medicines locked away from children and pets.",
    tip: "Buy only the quantity prescribed to reduce expired medicine waste."
  },
  {
    id: "syringe", name: "Syringe / Medical Sharps", emoji: "🩺", category: "Hazardous",
    keywords: ["syringe"],
    steps: ["Never throw loose needles or syringes into normal household bins.", "Place immediately in a rigid, puncture-proof sharps container.", "Hand over to a clinic, hospital, or authorised biomedical waste drop-off."],
    reuse: "Single-use medical sharps must NEVER be reused.",
    safety: "High injury & infection risk — never recap or bend used needles.",
    tip: "Ask your local pharmacy for a safe sharps disposal container."
  },
  {
    id: "lighter-match", name: "Lighter / Flammable Fuel", emoji: "🔥", category: "Hazardous",
    keywords: ["lighter", "matchstick", "torch", "candle"],
    steps: ["Make sure the lighter or fuel container is completely empty and cool.", "Do NOT crush or incinerate.", "Follow local hazardous waste drop-off rules."],
    reuse: "Switch to refillable metal lighters or rechargeable electric arc lighters.",
    safety: "Flammable! Keep away from heat, sparks, and direct sunlight.",
    tip: "Rechargeable tools eliminate disposable gas lighters."
  },
  {
    id: "chemical-spray", name: "Paints / Chemical / Aerosol Can", emoji: "🧪", category: "Hazardous",
    keywords: ["perfume", "spray", "oil filter", "gas pump"],
    steps: ["Never pour paint, solvents, or chemicals down drains or into soil.", "Keep in the original labelled container tightly sealed.", "Drop off at a household hazardous waste collection centre."],
    reuse: "Give leftover usable paint to a neighbour, school, or community project.",
    safety: "Toxic/flammable fumes — avoid skin contact and keep well ventilated.",
    tip: "Choose water-based, low-VOC paints and natural cleaners when possible."
  },
  {
    id: "batteries", name: "Household Batteries", emoji: "🔋", category: "Hazardous",
    keywords: ["battery", "flashlight"],
    steps: ["Tape over both ends of lithium/9V batteries to prevent sparks.", "Do NOT throw batteries in regular trash.", "Drop off at a designated battery recycling bin in supermarkets or colleges."],
    reuse: "Switch to rechargeable AA/AAA batteries for remotes, mice, and toys.",
    safety: "Can leak toxic chemicals or catch fire if crushed in garbage trucks.",
    tip: "One rechargeable battery can replace hundreds of single-use cells."
  },

  // ---- E-waste (6) ----
  {
    id: "smartphone", name: "Mobile Phone / iPod", emoji: "📱", category: "E-waste",
    keywords: ["cellular telephone", "ipod", "pay-phone", "dial telephone"],
    steps: ["Back up your data and perform a factory reset.", "Remove the SIM card and any memory card.", "Take the device to an authorised e-waste centre or brand trade-in program."],
    reuse: "Donate working phones to charities or repurpose as a study timer/camera.",
    safety: "Do NOT puncture or burn phone batteries — fire & toxic risk.",
    tip: "Using a protective case helps phones last 2–3 years longer."
  },
  {
    id: "laptop", name: "Laptop / Desktop Computer", emoji: "💻", category: "E-waste",
    keywords: ["laptop", "notebook computer", "desktop computer", "screen", "monitor"],
    steps: ["Back up personal files and securely wipe the hard drive.", "Do NOT throw computers into household trash.", "Drop off at a certified e-waste recycler or manufacturer take-back desk."],
    reuse: "Upgrading RAM or an SSD often revives an older slow laptop.",
    safety: "Screens and batteries contain materials that must be processed professionally.",
    tip: "Recycling electronics recovers valuable metals like copper and gold."
  },
  {
    id: "keyboard-mouse", name: "Keyboard / Mouse / Remote", emoji: "⌨️", category: "E-waste",
    keywords: ["computer keyboard", "typewriter keyboard", "mouse", "remote control", "joystick"],
    steps: ["Remove any disposable batteries (recycle batteries separately).", "Drop the device at an e-waste collection box."],
    reuse: "Donate working keyboards or mice to school computer labs.",
    safety: "Keep electronic accessories dry and out of landfill bins.",
    tip: "Cleaning dust from keyboards helps them last much longer."
  },
  {
    id: "tv-audio", name: "TV / Speaker / Headphones", emoji: "📺", category: "E-waste",
    keywords: ["television", "loudspeaker", "microphone", "radio", "tape player", "cd player"],
    steps: ["Bundle loose power cords safely.", "Contact a municipal e-waste drive or electronics store pickup.", "Do not leave broken screens on open streets."],
    reuse: "Repair minor cable faults instead of replacing the entire unit.",
    safety: "Older screens and circuit boards contain heavy metals like lead.",
    tip: "Check local repair cafés before discarding audio gear."
  },
  {
    id: "small-appliance", name: "Small Home Appliance", emoji: "🔌", category: "E-waste",
    keywords: ["hair dryer", "iron", "toaster", "microwave", "vacuum", "electric fan", "space heater"],
    steps: ["Unplug and allow the appliance to cool completely.", "Never toss into regular trash.", "Drop off at an authorised e-waste facility or repair shop."],
    reuse: "Many small faults (fuses, cords, switches) are inexpensive to repair.",
    safety: "Never open plugged-in or high-voltage appliances like microwaves yourself.",
    tip: "Buying repairable appliances saves money and reduces e-waste."
  },
  {
    id: "printer-storage", name: "Printer / Hard Drive / Modem", emoji: "🖨️", category: "E-waste",
    keywords: ["printer", "hard disc", "modem", "digital watch", "stopwatch"],
    steps: ["Remove ink/toner cartridges and recycle them separately.", "Wipe personal data from storage drives.", "Take to an authorised e-waste drop-off centre."],
    reuse: "Reuse working routers or drives for local backups and student projects.",
    safety: "Do not crush toner cartridges — fine dust can irritate lungs.",
    tip: "Return empty printer cartridges to stationery stores for refilling."
  }
];

// 4 Eco Badges
const ECO_BADGES = [
  {
    id: "first-sort",
    emoji: "🌱",
    name: "First Sort",
    desc: "Confirm your first waste scan.",
    isEarned: function (state) { return state.history.length >= 1; }
  },
  {
    id: "green-explorer",
    emoji: "🧭",
    name: "Green Explorer",
    desc: "Confirm 5 waste scans.",
    isEarned: function (state) { return state.history.length >= 5; }
  },
  {
    id: "quiz-whiz",
    emoji: "🎓",
    name: "Quiz Whiz",
    desc: "Score 7 or more in a Sorting Quiz.",
    isEarned: function (state) { return state.quizBest >= 7; }
  },
  {
    id: "eco-champion",
    emoji: "🏆",
    name: "Eco Champion",
    desc: "Earn 100 or more Eco Points.",
    isEarned: function (state) { return state.points >= 100; }
  }
];

// Eco Tips (daily tip + plastic, recycling, composting, reuse)
const ECO_TIPS = [
  {
    group: "Reducing Plastic", icon: "🛍️", title: "Carry a Reusable Tote",
    text: "Keep a folded cloth bag in your backpack so you never need single-use plastic bags while shopping."
  },
  {
    group: "Reducing Plastic", icon: "💧", title: "Refill, Don't Repurchase",
    text: "One durable water bottle can prevent hundreds of disposable plastic bottles from entering landfills every year."
  },
  {
    group: "Recycling", icon: "🧼", title: "Clean & Dry Recyclables",
    text: "Rinse food residue out of jars, bottles, and cans. Dirty items can spoil an entire recycling batch."
  },
  {
    group: "Recycling", icon: "📦", title: "Flatten Cardboard",
    text: "Break down boxes before putting them in the blue bin so more dry recyclables fit cleanly."
  },
  {
    group: "Composting", icon: "🥬", title: "Start a Kitchen Scrap Bowl",
    text: "Collect fruit peels, veggie scraps, coffee grounds, and eggshells in a covered bowl for composting."
  },
  {
    group: "Composting", icon: "🍂", title: "Balance Greens and Browns",
    text: "Healthy compost mixes moist food scraps (greens) with dry leaves or shredded cardboard (browns)."
  },
  {
    group: "Reuse", icon: "🫙", title: "Repurpose Glass Jars",
    text: "Clean sauce and jam jars work great for dry grains, spices, stationery, or small indoor plants."
  },
  {
    group: "Reuse", icon: "🛠️", title: "Repair Before Replacing",
    text: "Sewing a tear, replacing a charger cable, or upgrading a laptop battery keeps useful items in circulation."
  }
];
