import { spiceImg, type SpiceCategoryKey } from "@/data/spices";

type Pair = readonly [string, string];

export interface CategoryEditorial {
  title: string;
  emphasis: string;
  intro: string;
  storyTitle: string;
  storyEmphasis: string;
  story: string;
  storyEnd: string;
  image: string;
  imageAlt: string;
  pack: string;
  packName: string;
  basics: readonly Pair[];
  storage: readonly Pair[];
  faqs: readonly Pair[];
}

const STORAGE: readonly Pair[] = [
  ["Keep air out.", "Close the jar or reseal the pouch straight after use. Air and humidity dull aroma and colour over time."],
  ["Away from heat and light.", "Store spices in a cool, dry cupboard, not above the hob or next to a sunny window."],
  ["Always use a dry spoon.", "Moisture causes clumping and spoils freshness. Never sprinkle straight from the jar over a steaming pan."],
  ["Refill, don’t leave open.", "Top up your glass jar from a refill pouch, then reseal the pouch or finish it promptly. Follow the best-before date on the pack."],
];

const TRADE_FAQ: Pair = [
  "Which pack should I buy?",
  "Start with a 200 g glass jar for your shelf, then top it up with a refill pouch (50 g to 1 kg) when it runs low. Boxes come in 50 g to 1 kg and make a neat gift.",
];

export const categoryEditorial: Record<SpiceCategoryKey, CategoryEditorial> = {
  capsule: {
    title: "Pocket-sized.",
    emphasis: "Signature spices for travellers.",
    intro: "Our Capsule range puts Monarch Flavor in a compact, capsule-shaped case—available in Set A (Wellness & Chatpata) and Set B (Spice & Herb).",
    storyTitle: "From kitchen shelf",
    storyEmphasis: "to everywhere you go.",
    story: "Whether you are on a flight, at a hotel, or enjoying street food on the move, our 10 curated capsules bring authentic Indian tangy, digestive and continental flavours in a spill-free travel case.",
    storyEnd: "Choose Set A for fruits, juices, salads and chaat, or Set B for sandwiches, pasta, pizza and fries.",
    image: spiceImg.plate("pack"),
    imageAlt: "Capsule range travel spice cases",
    pack: "/spices/capsule/capsule-case-open.webp",
    packName: "Monarch Flavor Capsule Range",
    basics: [
      ["Set A · Wellness & Chatpata.", "Tangi Twist (Chaat Masala), Roasted Earth (Roasted Cumin), Darbaar Crystal (Black Salt), Mango Zest (Amchur) and Black Gold (Black Pepper)."],
      ["Set B · Spice & Herb.", "Fire Dust (Red Chilli), Flame Flakes (Chilli Flakes), Mediterranean Garden (Oregano), Royal Blend (Garam Masala) and Liquid Gold (Turmeric)."],
    ],
    storage: STORAGE,
    faqs: [TRADE_FAQ],
  },
  sprinkler: {
    title: "Ready to sprinkle.",
    emphasis: "Instant flavour on the table.",
    intro: "Our Sprinkler range comes in a handy small plastic case designed for quick seasoning at the dining table or on the go.",
    storyTitle: "Everyday convenience,",
    storyEmphasis: "sealed fresh.",
    story: "From chilli flakes and oregano to chaat masala, black pepper, hing, black salt and digestive sprinkle, every case is portioned for effortless everyday use.",
    storyEnd: "Keep a Sprinkler case on your desk, dining table or in your bag for instant seasoning.",
    image: spiceImg.plate("clean"),
    imageAlt: "Sprinkler range spices",
    pack: spiceImg.jar("s01"),
    packName: "Monarch Flavor Sprinkler Range",
    basics: [
      ["Seven everyday staples.", "Chilli Flakes, Black Pepper, Chaat Masala, Red Chilli, Oregano, Asafoetida (Hing), Black Salt and Digestive Sprinkle."],
    ],
    storage: STORAGE,
    faqs: [TRADE_FAQ],
  },
  ground: {
    title: "Finely milled.",
    emphasis: "Full of colour and aroma.",
    intro: "Ground spices carry the colour and depth of everyday Indian cooking. Learn how milling, heat and timing bring out the best in every spoonful.",
    storyTitle: "From whole spice",
    storyEmphasis: "to golden powder.",
    story: "For generations, Indian kitchens have ground turmeric, chilli, coriander and cumin by hand on stone. The aim has always been the same: release the spice’s natural essential oils while keeping its colour bright and its aroma fresh.",
    storyEnd: "Monarch Flavor ground spices are cleaned, dried to the right moisture and milled for aroma and colour, then packed fresh in glass jars, refill pouches and boxes.",
    image: spiceImg.plate("grind"),
    imageAlt: "Freshly ground spice in a bowl",
    pack: spiceImg.pouch("m01"),
    packName: "Monarch Flavor Turmeric Powder",
    basics: [
      ["Colour comes first.", "Turmeric gives golden yellow, Kashmiri chilli a rich red with gentle heat. Powders tint a dish as much as they flavour it."],
      ["Heat in oil, briefly.", "Ground spices bloom in hot oil within seconds. Cook them gently with a splash of water if the pan is very hot, so they do not scorch."],
      ["Fine milling matters.", "An even grind disperses smoothly in gravies and marinades without leaving a gritty texture."],
      ["A little goes a long way.", "Start with a small measure and taste. Powders release flavour faster than whole spices."],
    ],
    storage: STORAGE,
    faqs: [
      ["What is the difference between red chilli and Kashmiri chilli powder?", "Red chilli powder brings bold heat. Kashmiri chilli powder is prized for its brilliant red colour with gentler heat, which is why it is used to give dishes their rich hue."],
      ["Why does my ground spice taste bitter or burnt?", "Powders scorch quickly in very hot oil. Lower the heat before adding them, or stir them into a little water first to make a paste."],
      ["Do your powders contain added colour?", "No. Monarch Flavor spices contain no added fillers and no artificial colours."],
      ["How long does ground spice stay fresh?", "Ground spice loses aroma faster than whole spice once opened. Keep it sealed, cool and dry, and use it before the best-before date on the pack."],
      TRADE_FAQ,
    ],
  },
  whole: {
    title: "Whole seeds.",
    emphasis: "Fragrance that blooms in the pan.",
    intro: "Whole spices hold their essential oils until the moment you cook. Discover how tempering, roasting and grinding unlock their character.",
    storyTitle: "The spice routes",
    storyEmphasis: "began in Bharat.",
    story: "Black pepper, often called the king of spices, and cardamom grown on India’s southwestern coast were traded across the ancient world for centuries. Cumin, mustard, fennel and coriander became the backbone of tempering in kitchens across the subcontinent.",
    storyEnd: "Our whole spices are selected for aroma and texture, sorted and cleaned of impurities, then packed fresh so every tadka pops with full fragrance.",
    image: spiceImg.plate("source"),
    imageAlt: "Whole spices selected at source",
    pack: spiceImg.pouch("m04"),
    packName: "Monarch Flavor Cumin",
    basics: [
      ["Tempering (tadka).", "Whole seeds sizzle in hot ghee or oil to release their aroma, then flavour the whole dish."],
      ["Dry roasting.", "A few minutes in a dry pan deepens flavour and makes seeds easier to grind."],
      ["Grind when you need it.", "Whole spices keep their aroma longer. Grind a small batch shortly before cooking."],
      ["Texture and pop.", "Mustard seeds crackle, cumin turns a shade darker, fennel turns fragrant. These are your cues."],
    ],
    storage: STORAGE,
    faqs: [
      ["How do I know when seeds are tempered?", "Mustard seeds crackle and pop, cumin sizzles and darkens slightly, and the oil turns fragrant. Add your next ingredient before the seeds start to smoke."],
      ["Should I roast whole spices before grinding?", "For most masalas, yes. Dry roast on low heat until fragrant, let them cool completely, then grind."],
      ["Why are whole spices good for refilling?", "Whole spices keep their aroma longer than powders, so a refill pouch kept sealed tops up your jar with spice that is still fresh."],
      ["What is carom (ajwain) used for?", "Carom seeds have a sharp, thyme-like flavour. They are a classic in parathas, snacks and digestive blends."],
      TRADE_FAQ,
    ],
  },
  blends: {
    title: "Royal recipes.",
    emphasis: "Blended for depth.",
    intro: "A good masala balances warmth, tang and aroma in a single spoonful. Learn when to add a blend and how to make it shine.",
    storyTitle: "From royal kitchens",
    storyEmphasis: "to your everyday table.",
    story: "India’s regional cooking is built on blends. Garam masala brings warmth from whole spices, chaat masala adds a tangy, salty lift, and a pinch of asafoetida gives dals and vegetables their savoury depth.",
    storyEnd: "Monarch Flavor blends are inspired by traditional regional recipes and time-honoured culinary practices, ground fresh and packed to protect their aroma.",
    image: spiceImg.plate("dry"),
    imageAlt: "Spices drying before blending",
    pack: spiceImg.pouch("m05"),
    packName: "Monarch Flavor Garam Masala",
    basics: [
      ["Finish, don’t fry.", "Garam masala is usually added towards the end of cooking so its aroma stays bright."],
      ["Sprinkle for tang.", "Chaat masala is a finishing spice. Sprinkle it over fruit, chaats, salads and snacks just before serving."],
      ["A pinch of hing.", "Asafoetida is pungent in the jar but mellows in hot oil into a savoury, onion-garlic note. Use very little."],
      ["Taste and adjust.", "Blends already combine many spices. Add a little, taste, then build up."],
    ],
    storage: STORAGE,
    faqs: [
      ["When should I add garam masala?", "Most recipes add garam masala in the last few minutes of cooking, or sprinkle it over the finished dish, so its warm aroma stays fresh."],
      ["What is chaat masala made of?", "Chaat masala is a tangy, salty and zesty blend. Check the ingredient list on the pack for the exact composition."],
      ["How much asafoetida should I use?", "A small pinch is usually enough for a family-sized pot of dal. Always fry it briefly in hot oil before adding other ingredients."],
      ["Do your blends contain fillers or artificial colour?", "No. Monarch Flavor blends contain no added fillers and no artificial colours."],
      TRADE_FAQ,
    ],
  },
  organic: {
    title: "Naturally grown.",
    emphasis: "Mindfully packed.",
    intro: "Our Organic range is created for customers who want naturally cultivated spices, with the same care in cleaning, testing and packing as every Monarch Flavor pack.",
    storyTitle: "Cleaner farming,",
    storyEmphasis: "authentic flavour.",
    story: "Spices such as turmeric, cumin, cardamom, cinnamon and clove have been grown and traded in India for centuries. Our Organic collection focuses on cleaner and more mindful farming practices, without compromising on aroma or colour.",
    storyEnd: "Each organic spice is sorted, cleaned and batch-checked for moisture, purity, colour and aroma, then packed fresh in glass jars, refill pouches and boxes.",
    image: spiceImg.plate("clean"),
    imageAlt: "Organic spices being cleaned and sorted",
    pack: spiceImg.pouch("w06"),
    packName: "Monarch Flavor Organic Green Cardamom",
    basics: [
      ["Naturally cultivated.", "Produced with a focus on cleaner and more mindful farming practices."],
      ["Same regal standard.", "Organic spices go through the same cleaning, testing and packing steps as our Heritage range."],
      ["Whole and ground.", "Choose whole cardamom, cinnamon, clove, cumin and pepper, or ground turmeric, red chilli and amchur."],
      ["Sweet and savoury.", "Cardamom and cinnamon belong in chai and desserts as much as in biryani and curries."],
    ],
    storage: STORAGE,
    faqs: [
      ["What makes the Organic range different?", "It is made from naturally cultivated spices, produced with a focus on cleaner and more mindful farming practices. Export orders can include the relevant organic documentation on request."],
      ["How do I use green cardamom?", "Lightly crush pods to release the seeds’ aroma. Add them to chai, rice, biryani and sweets."],
      ["What is amchur?", "Amchur is dry mango powder. It adds a tangy, fruity sourness to chaats, curries and marinades without adding liquid."],
      ["Are organic spices packed differently?", "No. They come in the same glass jars, refill pouches and boxes, designed to protect freshness, aroma and quality."],
      TRADE_FAQ,
    ],
  },
};
