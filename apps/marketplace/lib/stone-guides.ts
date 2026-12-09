/**
 * Buying guides for each stone category: general trade information shown on
 * /categories/[slug], plus FAQs (also emitted as FAQPage JSON-LD).
 *
 * Rules: typical values only, never a spec or a price for any listing. The
 * "popular variety" is a well-known stone of that type, not a supplier
 * listing; it links to the requirement form. Only use a photo that really
 * shows that stone — leave `image` empty rather than use a wrong one.
 */

export interface StoneFaq {
  q: string;
  a: string;
}

export interface PopularVariety {
  name: string;
  origin: string;
  about: string;
  formats: string[];
  /** Must actually show this stone. Leave out if we have no true photo. */
  image?: string;
}

export interface StoneGuide {
  overview: string;
  origin: string;
  finishes: string[];
  thicknesses: string[];
  uses: string[];
  popular: PopularVariety;
  faqs: StoneFaq[];
}

const PRICE_FAQ = (stone: string, unit = "square foot"): StoneFaq => ({
  q: `How is ${stone} priced?`,
  a: `Suppliers usually quote ${stone} per ${unit} for slabs and tiles, and per ton or cubic metre for blocks. The price depends on the variety, grade, size, thickness, finish and delivery city, so post your requirement and compare quotes from suppliers.`,
});

export const STONE_GUIDES: Record<string, StoneGuide> = {
  marble: {
    overview:
      "Marble is a metamorphic stone made of recrystallised calcite, known for its veining and the high polish it takes. India's main marble belt is in Rajasthan — Makrana, Rajsamand, Kishangarh and Udaipur — with more deposits in Gujarat. It is mostly used indoors for floors, walls, bathrooms and temples.",
    origin: "Makrana, Rajsamand, Udaipur, Kishangarh (Rajasthan); Ambaji (Gujarat)",
    finishes: ["Polished", "Honed", "Leather", "Brushed"],
    thicknesses: ["16 mm", "18 mm", "20 mm", "30 mm"],
    uses: ["Indoor flooring", "Wall cladding", "Bathrooms and vanities", "Temples and monuments"],
    popular: {
      name: "Makrana White Marble",
      origin: "Makrana, Rajasthan",
      about:
        "Fine-grained white marble from Makrana, the quarry town known for supplying the marble of the Taj Mahal. Chosen for flooring, wall cladding, temples and inlay work.",
      formats: ["Slabs", "Tiles", "Blocks"],
      image: "/images/products/makrana-white-marble.jpg",
    },
    faqs: [
      {
        q: "Is marble good for kitchen counters?",
        a: "Marble is softer than granite and can etch with acidic food such as lemon or vinegar. Many buyers use granite or quartzite for kitchen counters and keep marble for floors, walls and vanities. If you choose marble, ask the supplier about sealing.",
      },
      {
        q: "What thickness of marble is used for flooring?",
        a: "16–18 mm is common for floors and 18–20 mm for slabs and counters; tiles can be thinner. Confirm the exact thickness with the supplier before ordering.",
      },
      PRICE_FAQ("marble"),
    ],
  },
  granite: {
    overview:
      "Granite is a hard igneous stone made mainly of quartz and feldspar. It resists scratches and heat, which makes it a good choice for kitchen counters, steps and busy floors. India's large granite regions are in the south — Andhra Pradesh, Telangana and Karnataka — plus Jalore in Rajasthan.",
    origin: "Chimakurthy and Ongole (Andhra Pradesh), Khammam (Telangana), Jalore (Rajasthan), Karnataka",
    finishes: ["Polished", "Flamed", "Leather", "Lappato", "Shot blasted"],
    thicknesses: ["18 mm", "20 mm", "30 mm"],
    uses: ["Kitchen counters", "High-traffic flooring", "Steps and risers", "Exterior cladding"],
    popular: {
      name: "Black Galaxy Granite",
      origin: "Chimakurthy, Andhra Pradesh",
      about:
        "Black granite with small gold-coloured specks, one of India's best-known granites. Popular for kitchen counters, flooring and wall cladding.",
      formats: ["Slabs", "Tiles", "Counters"],
      image: "/images/products/black-galaxy-granite.jpg",
    },
    faqs: [
      {
        q: "Granite or marble — which is better for a kitchen?",
        a: "Granite is harder and handles heat, knives and spills better, so it is the usual choice for kitchen counters. Marble is chosen more for its look on floors and walls.",
      },
      {
        q: "Which granite finish is less slippery?",
        a: "Flamed, leather and shot-blasted finishes give more grip than polished granite. They are used for steps, outdoor areas and around pools.",
      },
      PRICE_FAQ("granite"),
    ],
  },
  sandstone: {
    overview:
      "Sandstone is a sedimentary stone of cemented sand grains. Its natural surface gives good grip and stays relatively cool, so it is widely used outdoors for paving, cladding and carving. Rajasthan is India's main source, and Indian sandstone is exported to many countries.",
    origin: "Dholpur, Jodhpur, Bundi, Bijolia, Karauli (Rajasthan); Gwalior (Madhya Pradesh)",
    finishes: ["Natural", "Honed", "Sandblasted", "Tumbled", "Bush hammered"],
    thicknesses: ["18 mm", "20 mm", "25 mm", "30 mm", "50 mm"],
    uses: ["Exterior cladding", "Paving", "Jaali and carving", "Pool coping"],
    popular: {
      name: "Dholpur Beige Sandstone",
      origin: "Dholpur, Rajasthan",
      about:
        "Fine-grained beige sandstone that cuts and carves cleanly. Used for building facades, jaali screens, steps and paving.",
      formats: ["Slabs", "Tiles", "Carvings"],
      image: "/images/products/dholpur-beige-sandstone.jpg",
    },
    faqs: [
      {
        q: "Is sandstone good for outdoor paving?",
        a: "Yes. Natural, tumbled and sandblasted sandstone give good grip outdoors. Sealing helps reduce stains from leaves, oil and water.",
      },
      {
        q: "Which sandstone is used for jaali and carving?",
        a: "Fine-grained, even sandstones such as Dholpur beige and red sandstone are commonly used for jaali screens, columns and carved panels.",
      },
      PRICE_FAQ("sandstone"),
    ],
  },
  limestone: {
    overview:
      "Limestone is a sedimentary stone made mostly of calcium carbonate. India's best-known limestone is Kota stone from the Kota region of Rajasthan — a dense, hard-wearing and economical stone used for floors in homes, offices, schools and factories. Jaisalmer yellow, Tandur and Cuddapah stone are other Indian limestones.",
    origin: "Kota and Jaisalmer (Rajasthan), Tandur (Telangana), Cuddapah (Andhra Pradesh)",
    finishes: ["Polished", "Honed", "Natural", "Tumbled"],
    thicknesses: ["20 mm", "22 mm", "25 mm", "30 mm"],
    uses: ["Commercial flooring", "Corridors", "Pathways", "Courtyards"],
    popular: {
      name: "Kota Blue Limestone",
      origin: "Kota region, Rajasthan",
      about:
        "Blue-green limestone, better known as Kota stone. Sold rough, honed or polished; a practical choice for large floor areas, corridors and outdoor paths.",
      formats: ["Tiles", "Slabs"],
      image: "/images/products/kota-blue-limestone.jpg",
    },
    faqs: [
      {
        q: "What is Kota stone?",
        a: "Kota stone is a fine-grained limestone from the Kota region of Rajasthan, usually blue-green or brown. It is valued for being hard-wearing and economical for large floors.",
      },
      {
        q: "Is polished Kota stone slippery?",
        a: "Polished Kota can be slippery when wet. For outdoor areas, ramps and wet zones, buyers usually choose a natural or rough finish.",
      },
      PRICE_FAQ("limestone"),
    ],
  },
  slate: {
    overview:
      "Slate is a fine-grained metamorphic stone that splits into thin, flat layers. It is used for roofing, wall cladding and rustic floors. India produces slate in Himachal Pradesh, Haryana, Rajasthan and Andhra Pradesh in shades of black, grey, rust and multicolour.",
    origin: "Himachal Pradesh, Kund and Rewari (Haryana), Rajasthan, Andhra Pradesh",
    finishes: ["Natural split", "Honed", "Brushed"],
    thicknesses: ["10 mm", "12 mm", "15 mm", "20 mm"],
    uses: ["Roofing", "Accent walls", "Pool decks", "Rustic flooring"],
    popular: {
      name: "Indian Black Slate",
      origin: "Himachal Pradesh and Haryana",
      about:
        "Dark grey to black slate with a natural split surface. Used for wall cladding, flooring, steps and landscaping.",
      formats: ["Tiles", "Wall panels", "Slabs"],
      image: "/images/categories/slate-macro.jpg",
    },
    faqs: [
      {
        q: "Can slate be used outdoors?",
        a: "Yes. Natural split slate gives grip and is used for patios, walls and garden paths. Ask the supplier for a dense variety for wet or high-traffic areas.",
      },
      {
        q: "What sizes does slate come in?",
        a: "Slate is commonly sold as tiles and wall panels in sizes such as 300 × 300 mm and 600 × 300 mm, and in random flagstones for landscaping. Sizes vary by supplier.",
      },
      PRICE_FAQ("slate"),
    ],
  },
  quartzite: {
    overview:
      "Quartzite forms when sandstone is changed by heat and pressure, so it is very hard and dense. It handles weather well and is used for exterior paving, wall cladding and counters. Indian quartzite comes mainly from Rajasthan, Himachal Pradesh and Andhra Pradesh.",
    origin: "Himachal Pradesh, Rajasthan, Andhra Pradesh",
    finishes: ["Natural", "Honed", "Polished", "Flamed"],
    thicknesses: ["15 mm", "20 mm", "30 mm"],
    uses: ["Exterior paving", "Driveways", "Wall cladding", "Fireplace surrounds"],
    popular: {
      name: "Silver White Quartzite",
      origin: "Indian quarries",
      about:
        "Light silver-white quartzite with a fine sparkle. Used for wall cladding, paving and counters where a hard, bright stone is needed.",
      formats: ["Slabs", "Tiles", "Wall panels"],
      image: "/images/products/silver-white-quartzite.jpg",
    },
    faqs: [
      {
        q: "Is quartzite the same as quartz?",
        a: "No. Quartzite is a natural stone cut from a quarry. Engineered quartz is a factory-made slab of crushed quartz bound with resin.",
      },
      {
        q: "Is quartzite good for kitchen counters?",
        a: "Yes. Quartzite is harder than marble and handles daily use well. Some varieties are porous, so ask the supplier about sealing.",
      },
      PRICE_FAQ("quartzite"),
    ],
  },
  onyx: {
    overview:
      "Onyx, as it is sold in the stone trade, is a banded stone that is often translucent and glows when lit from behind. It is used as a feature material — backlit walls, bar counters, reception desks — rather than for busy floors. Much of the onyx sold in India is imported.",
    origin: "Mostly imported; some Indian varieties",
    finishes: ["Polished", "Backlit panels"],
    thicknesses: ["16 mm", "18 mm", "20 mm"],
    uses: ["Backlit bar counters", "Feature walls", "Reception desks", "Vanity tops"],
    popular: {
      name: "Honey Onyx",
      origin: "Imported and Indian",
      about:
        "Translucent honey-coloured onyx, usually cut into thin slabs for backlit panels, bar fronts and counters.",
      formats: ["Slabs", "Backlit panels"],
    },
    faqs: [
      {
        q: "Can onyx be used on floors?",
        a: "Onyx is softer and more brittle than marble or granite, so it is better for walls, counters and feature panels than for busy floors.",
      },
      {
        q: "How is backlit onyx installed?",
        a: "Thin onyx slabs are fixed in front of an even LED light source, sometimes backed with glass or resin for strength. Your fabricator and supplier can advise on thickness.",
      },
      PRICE_FAQ("onyx"),
    ],
  },
  travertine: {
    overview:
      "Travertine is a kind of limestone formed around mineral springs, with natural holes that are either left open or filled. It has a warm, matte look and is popular for pool decks, walls and floors. Most travertine sold in India is imported.",
    origin: "Mostly imported (beige, walnut, silver)",
    finishes: ["Filled and polished", "Unfilled and honed", "Brushed", "Tumbled"],
    thicknesses: ["18 mm", "20 mm", "30 mm"],
    uses: ["Pool and spa decks", "Wall cladding", "Flooring"],
    popular: {
      name: "Classic Beige Travertine",
      origin: "Imported",
      about:
        "Cream-beige travertine with its typical linear texture. Sold filled and honed for floors, or unfilled and tumbled for pool decks and walls.",
      formats: ["Slabs", "Tiles", "Pavers"],
      image: "/images/products/classic-travertine-slab.jpg",
    },
    faqs: [
      {
        q: "What is the difference between filled and unfilled travertine?",
        a: "Filled travertine has its natural holes filled with resin or cement for a smoother surface, usually for indoor floors. Unfilled travertine keeps the holes for a rustic look, often used outdoors.",
      },
      {
        q: "Is travertine good around pools?",
        a: "Tumbled or brushed travertine pavers are a common choice around pools because they give grip and stay comfortable underfoot.",
      },
      PRICE_FAQ("travertine"),
    ],
  },
  "natural-stone-slabs": {
    overview:
      "Natural stone slabs are large single pieces cut from quarry blocks, used where you want few joints — large floors, book-matched walls and counters. India supplies marble, granite, quartzite and sandstone slabs in many sizes and finishes.",
    origin: "Makrana, Kishangarh, Ongole, Jalore, Dholpur",
    finishes: ["Polished", "Honed", "Flamed", "Leather"],
    thicknesses: ["16 mm", "18 mm", "20 mm", "30 mm"],
    uses: ["Large-format flooring", "Book-matched walls", "Counters"],
    popular: {
      name: "White Marble Gangsaw Slabs",
      origin: "Rajasthan",
      about:
        "Large white marble slabs cut on a gang saw, used for seamless floors, feature walls and counters.",
      formats: ["Gangsaw slabs", "Cutter slabs"],
      image: "/images/categories/natural-stone-slabs.jpg",
    },
    faqs: [
      {
        q: "What is the difference between gangsaw and cutter slabs?",
        a: "Gangsaw slabs are large slabs cut from a full block on a gang saw. Cutter slabs are smaller pieces cut on a block cutter, usually cheaper and easier to handle.",
      },
      {
        q: "What does book-matched mean?",
        a: "Book-matched slabs are cut one after another from the same block and laid side by side so the veining mirrors like an open book.",
      },
      PRICE_FAQ("stone slabs"),
    ],
  },
  "stone-tiles": {
    overview:
      "Stone tiles are natural stone cut and calibrated to standard sizes, so they are quick to lay on floors and walls. Kota stone, marble, granite, slate and sandstone are all commonly sold as tiles.",
    origin: "Kota, Tandur, Makrana, Kund, Ongole",
    finishes: ["Polished", "Honed", "Natural", "Flamed"],
    thicknesses: ["10 mm", "12 mm", "15 mm", "20 mm"],
    uses: ["Flooring", "Bathroom walls", "Walkways", "Pool decks"],
    popular: {
      name: "Kota Stone Tiles",
      origin: "Kota region, Rajasthan",
      about:
        "Calibrated Kota stone tiles in standard sizes, used for floors in homes, schools, offices and factories.",
      formats: ["Tiles"],
      image: "/images/products/kota-blue-limestone.jpg",
    },
    faqs: [
      {
        q: "What does calibrated mean for stone tiles?",
        a: "Calibrated tiles are ground to an even thickness so they sit level and lay faster, with less adhesive.",
      },
      {
        q: "Which tile sizes are common?",
        a: "Common sizes include 300 × 300, 600 × 300, 600 × 600 and 2 × 2 ft, though suppliers cut to order. Mention your size in the requirement.",
      },
      PRICE_FAQ("stone tiles"),
    ],
  },
  "stone-blocks": {
    overview:
      "Stone blocks are large pieces taken straight from the quarry, either rough or wire-saw dressed. Processors cut them into slabs and tiles; sculptors and monument makers use them whole.",
    origin: "Quarries in Andhra Pradesh, Rajasthan and Karnataka",
    finishes: ["Wire-saw dressed", "Rough dressed"],
    thicknesses: ["Block sizes vary by quarry"],
    uses: ["Gangsaw slab cutting", "Sculpture", "Monuments"],
    popular: {
      name: "Quarry Blocks",
      origin: "Indian quarries",
      about:
        "Dressed blocks of granite, marble or sandstone for processing plants, sold by volume. Size and grade vary by quarry.",
      formats: ["Rough blocks", "Dressed blocks"],
      image: "/images/products/raw-quarry-granite-blocks.jpg",
    },
    faqs: [
      {
        q: "How are stone blocks measured and sold?",
        a: "Blocks are usually measured by volume in cubic metres (or by weight) and priced by grade, colour consistency and size.",
      },
      {
        q: "Can I inspect a block before buying?",
        a: "Yes. Buyers usually ask for photos and measurements of each block or visit the quarry before confirming. Mention this in your requirement.",
      },
    ],
  },
  "custom-stone-products": {
    overview:
      "Custom stone products are made to your drawing or size: carved jaali screens, temple work, inlay, sinks, tables, columns and CNC-cut pieces. Rajasthan has many carving workshops working in sandstone and marble.",
    origin: "Workshops in Rajasthan, Gujarat and Uttar Pradesh",
    finishes: ["Hand carved", "CNC cut", "Polished", "Natural"],
    thicknesses: ["Made to order"],
    uses: ["Jaali screens", "Temple work", "Inlay", "Sinks and tables", "Columns"],
    popular: {
      name: "Carved Sandstone Jaali",
      origin: "Rajasthan workshops",
      about:
        "Hand or CNC carved sandstone screens made to your pattern and size, used for facades, boundary walls and interiors.",
      formats: ["Made to order"],
    },
    faqs: [
      {
        q: "How do I order custom stone work?",
        a: "Post a requirement with a drawing or photo, the size, stone, finish and quantity. Suppliers reply with price and time to make.",
      },
      {
        q: "How long does custom stone work take?",
        a: "It depends on size and detail. Simple CNC pieces can take days, while large hand-carved work can take weeks. Confirm the timeline with the supplier.",
      },
    ],
  },
  "semi-precious-stone": {
    overview:
      "Semi-precious stone surfaces are panels and slabs made from stones such as agate, amethyst, lapis and petrified wood, set in resin. They are used as statement pieces — backlit walls, bar fronts, table tops and inlay.",
    origin: "Workshops in Rajasthan and Gujarat",
    finishes: ["Polished", "Backlit panels"],
    thicknesses: ["18 mm", "20 mm"],
    uses: ["Feature walls", "Bar counters", "Furniture tops", "Inlay work"],
    popular: {
      name: "Agate Panels",
      origin: "Rajasthan and Gujarat workshops",
      about:
        "Panels of sliced agate set in resin, often backlit, for feature walls, bar fronts and table tops.",
      formats: ["Panels", "Slabs"],
    },
    faqs: [
      {
        q: "Can semi-precious panels be backlit?",
        a: "Many agate and quartz panels are translucent and are made to be backlit. Ask the supplier whether the panel you choose suits backlighting.",
      },
      {
        q: "Are semi-precious panels made to size?",
        a: "Yes. Panels are usually made to order, so share the size and quantity in your requirement.",
      },
    ],
  },
  basalt: {
    overview:
      "Basalt is a dense, dark volcanic stone. Large parts of central and western India sit on basalt of the Deccan plateau. It is tough and slip-resistant when flamed, so it is used for paving, steps, cobbles and heavy-duty exterior work.",
    origin: "Deccan plateau (Maharashtra, Karnataka, Madhya Pradesh)",
    finishes: ["Flamed", "Honed", "Natural", "Bush hammered"],
    thicknesses: ["20 mm", "30 mm", "50 mm"],
    uses: ["Paving", "Steps", "Cobbles", "Exterior cladding"],
    popular: {
      name: "Black Basalt Cobbles",
      origin: "Deccan plateau",
      about: "Dark basalt cut into cobbles and setts for driveways, courtyards and heavy-use paths.",
      formats: ["Cobbles", "Tiles", "Slabs"],
    },
    faqs: [
      {
        q: "Is basalt good for driveways?",
        a: "Yes. Basalt is dense and hard, and cobbles or thick flamed slabs handle vehicle traffic well.",
      },
      PRICE_FAQ("basalt"),
    ],
  },
  "pebbles-and-cobbles": {
    overview:
      "Pebbles and cobbles are small rounded or cut stones for landscaping — garden beds, paths, water features and driveways. They come as river pebbles, tumbled marble pebbles and cut cobbles in many colours.",
    origin: "Rajasthan, Gujarat and river beds across India",
    finishes: ["Natural", "Tumbled", "Polished"],
    thicknesses: ["Sold by size grade (for example 10–20 mm, 20–40 mm)"],
    uses: ["Landscaping", "Garden paths", "Water features", "Driveways"],
    popular: {
      name: "River Pebbles",
      origin: "India",
      about: "Smooth natural pebbles in mixed or single colours for gardens, planters and water features.",
      formats: ["Bags", "Bulk"],
    },
    faqs: [
      {
        q: "How are pebbles sold?",
        a: "Pebbles are sold by weight in bags or in bulk, graded by size. Share the size grade, colour and quantity in your requirement.",
      },
    ],
  },
};

STONE_GUIDES["semi-precious-stones"] = STONE_GUIDES["semi-precious-stone"]!;
STONE_GUIDES["slate-stone"] = STONE_GUIDES.slate!;
