// TimeGennie: futures added on 30.11.2026, after Marcin asked what had been left out. The research agents had benched
// these between their ranges (Fifth Element, Logan's Run and others) or never reached them. Same rules as future.ts and
// never-came.ts: own names, the look described, never the work; the real titles live only in docs/ (titles.json).
import type { Stop } from './future';

export const MORE_FUTURE: Stop[] = [
  {
    "id": "candy-sky-traffic",
    "name": "Candy-color sky traffic",
    "line": "Stacked flying lanes, a tiny capsule flat",
    "when": {
      "year": 2263
    },
    "certainty": "stated",
    "mood": "comic space opera",
    "glyph": "a canyon of towers with stacked lanes",
    "palette": [
      "#F28C28",
      "#FFD23F",
      "#2E6FD9",
      "#1B1B2F",
      "#E8E4DA"
    ],
    "medium": [
      "Capsule-flat door cam",
      "A cramped wake-up frame",
      "A door-camera frame from a capsule apartment, warm and slightly wide."
    ],
    "people": "Bold graphic couture, sculpted collars, cropped jackets, bright makeup over the person's own features.",
    "prompt": "Late-1990s pop space-opera film still, head and shoulders: hyper-saturated tangerine, lemon and electric blue palette, warm amber smog haze, a bold graphic designer jacket in one strong color with a sculpted high collar, the person's own hair, a canyon of art-deco skyscrapers falling away far below with endless stacked lanes of flying traffic lights receding into the haze, the signs only blurred blocks of colored light, glossy comic energy, crisp 35mm film",
    "setting": [
      "place",
      "Place",
      [
        [
          "canyon",
          "Sky canyon"
        ],
        [
          "capsule",
          "Capsule flat",
          "a cramped capsule apartment of white molded plastic with fold-away pods, a steel shutter and warm strip lights"
        ],
        [
          "liner",
          "Space-liner hall",
          "a lavish concert hall on a space liner in gold and deep blue, with a curved window onto a blue planet"
        ]
      ]
    ],
    "overlays": [
      "hud"
    ],
    "filters": [
      "cross-process"
    ],
    "care": "Vibe only: the saturated color, the stacked traffic, the couture energy. Never the orange hair, the white strap outfit, the flying cab, the blue singer, the four stones, the leopard-print radio host, the villain's hairdo or a designer's name.",
    "sources": [
      "https://en.wikipedia.org/wiki/The_Fifth_Element"
    ]
  },
  {
    "id": "dome-of-youth",
    "name": "Domed city of the young",
    "line": "Pastel tunics, fountains, nobody over thirty",
    "when": {
      "year": 2274
    },
    "certainty": "stated",
    "mood": "hedonist dystopia",
    "glyph": "a dome over a fountain",
    "palette": [
      "#E9C8D8",
      "#9FD3C7",
      "#F2E6C9",
      "#C0C0C8",
      "#6B4E9B"
    ],
    "medium": [
      "Dome census portrait",
      "Soft 1970s gauze",
      "A census portrait shot through a soft 1970s diffusion filter."
    ],
    "people": "Flowing pastel tunics and short draped capes, feathered hair, untroubled faces.",
    "prompt": "Mid-1970s glossy sci-fi film still, head and shoulders: soft gauzy diffusion and warm blooming highlights, a flowing pastel tunic in one soft color with a short draped cape, feathered 1970s hair, a sealed domed city like a gleaming indoor shopping mall behind, chrome, smoked mirror glass, indoor fountains and potted palms, pink and aqua neon, dreamy hedonist calm, 35mm grain",
    "setting": [
      "place",
      "Place",
      [
        [
          "dome",
          "Inside the dome"
        ],
        [
          "ruin",
          "Overgrown capital",
          "an overgrown marble capital city outside the dome, ivy over white columns and wide steps, soft daylight and long grass"
        ],
        [
          "ice",
          "Ice cave",
          "a cave of blue ice with frosted light and silver cold mist"
        ]
      ]
    ],
    "overlays": [
      "id-card"
    ],
    "filters": [
      "halation"
    ],
    "care": "Never the glowing crystal in the palm or its color changes, the floating ritual arena, the hunters' black uniforms and guns, the silver robot of the ice cave or the old man with cats; no likenesses.",
    "sources": [
      "https://en.wikipedia.org/wiki/Logan%27s_Run_(film)"
    ]
  },
  {
    "id": "gel-light-frontier",
    "name": "Sixties TV space frontier",
    "line": "Gel-colored walls, a painted alien sky",
    "when": {
      "year": 2265
    },
    "certainty": "stated",
    "mood": "optimistic space adventure",
    "glyph": "a ringed planet on a painted sky",
    "palette": [
      "#C2185B",
      "#2E8B57",
      "#E0B23A",
      "#1A2A6C",
      "#EDE6D8"
    ],
    "medium": [
      "Ship log frame",
      "A 1960s TV color frame",
      "A scanned frame of 1960s broadcast color film, soft at the edges."
    ],
    "people": "Mod knit tops and shift dresses in jewel tones, neat side parts and lacquered 1960s hair.",
    "prompt": "1960s television space-adventure portrait, head and shoulders: saturated vintage broadcast color, a soft glamour diffusion glow around the face, dramatic key light, a mod knit top in olive green, neat lacquered 1960s hair, a painted alien sky in violet and orange behind over smooth sculpted foam rocks, the backdrop washed in magenta and green colored gel light, earnest hopeful expression, soft film grain",
    "setting": [
      "place",
      "Place",
      [
        [
          "planet",
          "Painted planet"
        ],
        [
          "corridor",
          "Gel-lit corridor",
          "a curved starship corridor of grey panels and small blinking colored lights, its walls washed in magenta and teal gel light"
        ],
        [
          "deck",
          "Push-button deck",
          "a round starship deck with banks of chunky blinking colored push buttons and a large blank screen"
        ]
      ]
    ],
    "overlays": [
      "crt-bezel"
    ],
    "filters": [
      "grain-fine"
    ],
    "care": "Never the insignia, the gold, blue and red tunic cut, pointed ears, the ship or its silhouette, the hand greeting, the beam-in sparkle, the hand weapons or flip communicators. Distinct from the 24th-century bridge stop: 1960s color and painted sets, not beige consoles.",
    "sources": [
      "https://memory-alpha.fandom.com/wiki/23rd_century"
    ]
  },
  {
    "id": "prism-immortals",
    "name": "Prism-lit immortals",
    "line": "Veils, mirrors and rainbows in misty green hills",
    "when": {
      "year": 2293
    },
    "certainty": "stated",
    "mood": "psychedelic dystopia",
    "glyph": "a prism splitting light",
    "palette": [
      "#7FA35B",
      "#E8D9B0",
      "#B23A48",
      "#5A7FB5",
      "#F2F0F5"
    ],
    "medium": [
      "Crystal memory frame",
      "Refracted, multiplied",
      "A frame seen through cut crystal, the light split into rainbows."
    ],
    "people": "Flowing pale draped tunics, gauzy veils over the shoulders, loose natural hair, serene bored faces.",
    "prompt": "Early-1970s psychedelic sci-fi film still, head and shoulders: soft hazy light, refracted rainbow prism flares and mirror reflections scattered across the face and background, a flowing pale draped tunic with a gauzy veil over the shoulders, loose natural hair, misty green Irish hills and a still lake behind, warm faded 1970s color, dreamy serene mood, 35mm grain",
    "setting": [
      "place",
      "Place",
      [
        [
          "hills",
          "Misty hills"
        ],
        [
          "crystal",
          "Crystal hall",
          "a translucent hall of hanging crystals and mirrors filled with refracted rainbow light"
        ],
        [
          "commune",
          "Glass commune",
          "a cozy country commune of glass-walled houses, lace curtains, wildflowers and bread on a wooden table"
        ]
      ]
    ],
    "overlays": [
      "lens-flare"
    ],
    "filters": [
      "halation"
    ],
    "care": "Vibe only: the prisms, the veils, the Irish hills. Never the giant flying stone head, the red loincloth and bandoliers, the guns, the long braid and mustache or a likeness of the star.",
    "sources": [
      "https://en.wikipedia.org/wiki/Zardoz"
    ]
  },
  {
    "id": "machine-war-night",
    "name": "Night of the machine war",
    "line": "Searchlights over rubble, the war after the fall",
    "when": {
      "year": 2029
    },
    "certainty": "stated",
    "mood": "post-apocalyptic war",
    "glyph": "a searchlight beam over ruins",
    "palette": [
      "#0B1530",
      "#2C4A8A",
      "#7A8FB8",
      "#C9D4E8",
      "#E86A2B"
    ],
    "medium": [
      "Resistance ID photo",
      "Shot by flashlight in a bunker",
      "A resistance ID photo taken by flashlight underground, worn and creased."
    ],
    "people": "Ragged olive fatigues, torn scarves, soot on the skin, short practical hair.",
    "prompt": "Mid-1980s low-budget sci-fi war film still, head and shoulders: cold blue-violet night with harsh smoky backlight, drifting smoke and falling ash, ragged olive fatigues and a torn scarf, soot smeared on the cheeks, short practical hair, a burnt-out city of skeletal buildings and rubble far behind, pale searchlight beams sweeping the smoky sky, an orange glow of distant fires on the horizon, grim watchful expression, grainy 35mm",
    "setting": [
      "place",
      "Place",
      [
        [
          "ruins",
          "Rubble field"
        ],
        [
          "bunker",
          "Bunker",
          "an underground bunker of raw concrete and dripping pipes, a flickering bare bulb and a barrel fire"
        ],
        [
          "tunnel",
          "Flooded tunnel",
          "a flooded drainage tunnel with orange firelight glinting on black water"
        ]
      ]
    ],
    "overlays": [
      "crease"
    ],
    "filters": [
      "grain-coarse",
      "vignette-dark"
    ],
    "care": "Vibe only: the blue night, the smoke, the searchlights. Never the metal skeletons, red eyes, skulls under treads, flying gunships, tanks, laser rifles, the leader's scar, the barcode tattoo or any likeness. The 1997 judgment day is left out on purpose.",
    "sources": [
      "https://en.wikipedia.org/wiki/The_Terminator"
    ]
  },
  {
    "id": "red-mars-colony",
    "name": "Red-sky Mars colony",
    "line": "A domed mining town under a blood-red sky",
    "when": {
      "year": 2084
    },
    "certainty": "stated",
    "mood": "action sci-fi",
    "glyph": "a dome on a red horizon",
    "palette": [
      "#8E1B12",
      "#D9542B",
      "#F2A65A",
      "#2A2A30",
      "#4FB3BF"
    ],
    "medium": [
      "Memory-trip brochure photo",
      "A vacation you never took",
      "A glossy brochure portrait for an implanted vacation memory, too perfect to trust."
    ],
    "people": "Early-90s work shirts over tank tops, a sheen of sweat, tousled hair.",
    "prompt": "Early-1990s Mars-colony action film still, head and shoulders: everything lit deep red and orange through a pressure dome, a hard sweaty sheen on the skin, an open utility shirt over a plain sleeveless top, tousled hair, a seedy colony street of corrugated metal and steam behind, pink and teal neon only as plain glowing circles, stripes and zigzag tubes, soft and far out of focus, a blood-red Martian sky and craggy red mountains through the curved glass, practical miniature-set realism, punchy 35mm color",
    "setting": [
      "place",
      "Place",
      [
        [
          "colony",
          "Colony quarter"
        ],
        [
          "surface",
          "Red surface",
          "the open Martian surface of red rock and dust under a red sky, a cluster of glass domes far away"
        ],
        [
          "clinic",
          "Memory clinic",
          "a clean early-1990s memory clinic of white padded reclining chairs, beige plastic and soft blue light"
        ]
      ]
    ],
    "overlays": [
      "id-card"
    ],
    "filters": [
      "cross-process"
    ],
    "care": "Vibe only: the red light, the dome, the seedy colony neon. Never the X-ray wall, the mutants, swelling eyes in thin air, the alien reactor, the three-breasted woman, the robot cab driver, the man in the belly or a likeness of the star.",
    "sources": [
      "https://en.wikipedia.org/wiki/Total_Recall_(1990_film)"
    ]
  },
  {
    "id": "glow-jungle",
    "name": "Glowing rainforest moon",
    "line": "Bioluminescent jungle, a giant planet in the sky",
    "when": {
      "year": 2154
    },
    "certainty": "stated",
    "mood": "eco space adventure",
    "pair": "ring-elite",
    "glyph": "a glowing fern frond",
    "palette": [
      "#0A1A2F",
      "#1FB5A8",
      "#7B4FE0",
      "#9BE564",
      "#F25FA8"
    ],
    "medium": [
      "Field-lab specimen photo",
      "Taken at night by the plants' light",
      "A field biologist's night portrait on an alien moon, lit by the forest itself."
    ],
    "people": "Faded khaki field shirts and cargo vests of a research station, damp hair, faces lit from below by glowing plants.",
    "prompt": "Late-2000s glossy 3D sci-fi portrait, head and shoulders, the person fully human with their own natural skin tone: night in a towering alien rainforest, giant ferns, mosses and vines glowing cyan, violet and pink with bioluminescence, tiny glowing spores drifting in the air, soft colored plant light on the face, a faded khaki field shirt with rolled sleeves, damp hair, a huge banded gas giant glowing through the canopy, lush wonder, crisp digital cinema",
    "setting": [
      "place",
      "Place",
      [
        [
          "jungle",
          "Night rainforest"
        ],
        [
          "peaks",
          "Floating peaks",
          "sheer stone peaks floating in mist above a green jungle, draped in vines and thin waterfalls, in soft daylight"
        ],
        [
          "station",
          "Research station",
          "a cramped research lab of grey composite panels, specimen jars and glowing monitors at night"
        ]
      ]
    ],
    "overlays": [
      "hud"
    ],
    "filters": [
      "halation"
    ],
    "care": "Keep the person human with their own skin tone: never blue skin, cat-like features, a tall slim body, a tail or tendril braids. Never the six-legged horses, the flying beasts, the great tree, the walking mech suits, the gunships or the breathing mask, which would hide the face.",
    "sources": [
      "https://en.wikipedia.org/wiki/Avatar_(2009_film)"
    ]
  },
  {
    "id": "sky-ring-marine",
    "name": "Marine under a sky ring",
    "line": "Olive fatigues, alien blue light, a ring in the sky",
    "when": {
      "year": 2552
    },
    "certainty": "stated",
    "mood": "military space opera",
    "glyph": "a ring arching over a horizon",
    "palette": [
      "#3F4A2E",
      "#7C8B5A",
      "#5BC0EB",
      "#9B5DE5",
      "#E8E3D3"
    ],
    "medium": [
      "Service record image",
      "From a troop-ship camera",
      "A service-record image from a troop-ship camera, with faint tactical lines."
    ],
    "people": "Olive fatigues under padded vests, short military hair, a scuffed tag chain.",
    "prompt": "Early-2000s military space-opera game cinematic portrait, head and shoulders, bareheaded: olive drab fatigues under a scuffed padded vest, short military haircut, clean heroic rim light, a lush green alpine valley behind where an immense silver-blue band rises from the horizon and arches up across the whole sky, sleek ancient alien architecture of smooth grey metal glowing with soft blue light lines nearby, a violet energy glow at the edge of frame, polished game-render realism",
    "setting": [
      "place",
      "Place",
      [
        [
          "valley",
          "Valley under the ring"
        ],
        [
          "bay",
          "Troop bay",
          "the cramped steel troop bay of a military starship with red warning lights and webbing seats"
        ],
        [
          "vault",
          "Ancient vault",
          "a vast hall of ancient smooth grey alien metal with glowing blue light lines and a bottomless shaft"
        ]
      ]
    ],
    "overlays": [
      "hud"
    ],
    "care": "Vibe only: the sky ring, the olive fatigues, the ancient blue-lit metal. Never the green armor, the gold visor or any helmet, the guns, the purple alien ships or warriors, the blue hologram woman, the jeep, the energy sword or faction emblems.",
    "sources": [
      "https://en.wikipedia.org/wiki/Halo:_Combat_Evolved"
    ]
  },
  {
    "id": "trash-mountain-city",
    "name": "Garish couch-comfort city",
    "line": "Trash mountains, loud colors, nobody reads",
    "when": {
      "year": 2505
    },
    "certainty": "stated",
    "mood": "satirical dystopia",
    "glyph": "a recliner on a trash heap",
    "palette": [
      "#FF3D7F",
      "#39D353",
      "#FFD400",
      "#7A6A58",
      "#4CC9F0"
    ],
    "medium": [
      "Vending-kiosk photo",
      "Bright, loud, overexposed",
      "A vending-kiosk photo in blown-out cartoon colors."
    ],
    "people": "Shiny tracksuits in clashing colors, messy hair, cheerful dazed faces.",
    "prompt": "Mid-2000s satirical comedy film still, head and shoulders: blown-out overbright daylight, clashing neon pink, lime and yellow, a shiny tracksuit jacket in clashing plain colors, messy uncombed hair, a cheerful dazed expression, a crumbling city behind with towering mountains of garbage, half-collapsed glass skyscrapers propped up with ropes, every storefront bare and blank, cheap glossy look",
    "setting": [
      "place",
      "Place",
      [
        [
          "heaps",
          "Garbage mountains"
        ],
        [
          "store",
          "Warehouse superstore",
          "an endless warehouse superstore of towering shelves, wide dusty aisles and flickering fluorescent lights"
        ],
        [
          "fields",
          "Dead brown fields",
          "dead brown crop fields under a hazy sky, dust blowing over a dry irrigation ditch"
        ]
      ]
    ],
    "overlays": [
      "crt-bezel"
    ],
    "filters": [
      "tonemap"
    ],
    "care": "Affectionate, never mocking the person. Never the sports-drink brand, the game show, the president's wrestling look, the wrist barcode, real store or restaurant brands, crude words or likenesses.",
    "sources": [
      "https://en.wikipedia.org/wiki/Idiocracy"
    ]
  },
  {
    "id": "green-ruin-tribes",
    "name": "Tribes of the green ruins",
    "line": "Leather, copper wire and moss over dead towers",
    "when": {
      "year": 3040
    },
    "certainty": "about",
    "mood": "post-post-apocalyptic adventure",
    "glyph": "a feather tied with wire",
    "palette": [
      "#4E7A3A",
      "#C8743A",
      "#E9D8B4",
      "#3B4A5A",
      "#4FC3F7"
    ],
    "medium": [
      "Old-world scanner frame",
      "Found in a sealed bunker",
      "A frame from an ancient bunker scanner, clean blue lines over a wild face."
    ],
    "people": "Hand-stitched leather and woven cloth laced with salvaged wire and metal plates, wooden beads, a few small braids.",
    "prompt": "Late-2010s open-world game portrait, head and shoulders: golden morning light through mist, a hand-stitched tribal outfit of tanned leather and woven cloth laced with salvaged copper wire, small polished metal plates and wooden beads, a few small beaded braids in the person's own hair, a lush green mountain forest behind swallowing the mossy skeletons of ancient skyscrapers, a snowy peak far away, crisp painterly game-render realism, hopeful wild mood",
    "setting": [
      "place",
      "Place",
      [
        [
          "ruins",
          "Green ruins"
        ],
        [
          "bunker",
          "Sealed bunker",
          "a clean sterile underground bunker of white panels and soft blue holographic light, untouched for a thousand years"
        ],
        [
          "pass",
          "Snowy pass",
          "a snowy mountain pass with a lone wooden watchtower and pine smoke"
        ]
      ]
    ],
    "overlays": [
      "lens-flare"
    ],
    "care": "Vibe only: the leather and wire craft, the green ruins. Never the machine animals or long-necked giants, the bow, the heroine's red braids and fur shoulders, the triangle device at the temple, tribe names or tribal face paint.",
    "sources": [
      "https://en.wikipedia.org/wiki/Horizon_Zero_Dawn"
    ]
  },
  {
    "id": "white-mountain-city",
    "name": "White city in the mountain",
    "line": "Broad shoulders, glass lifts, a city carved in rock",
    "when": {
      "year": 2036
    },
    "certainty": "stated",
    "mood": "technocratic utopia",
    "glyph": "a glass lift in a white shaft",
    "palette": [
      "#F2F0EA",
      "#C9C6BC",
      "#8C8A84",
      "#2B2B2B",
      "#E0D7B8"
    ],
    "medium": [
      "1930s silver-screen still",
      "Black and white, gleaming",
      "A 1930s black-and-white studio still of the city of tomorrow."
    ],
    "people": "Pale wide-shouldered tunics with smooth high collars, neatly swept hair.",
    "prompt": "Mid-1930s black-and-white science-fiction film still, head and shoulders: gleaming silver nitrate tones, a pale wide-shouldered tunic with a smooth high collar, neatly swept hair, a vast white underground city carved inside a mountain behind, terraced white galleries, transparent glass lift tubes and streamlined balconies, soft even artificial daylight, grand optimistic calm, fine film grain",
    "setting": [
      "place",
      "Place",
      [
        [
          "city",
          "White city"
        ],
        [
          "ruin",
          "Bombed town",
          "a bombed 1930s English town square of rubble and broken shop fronts under grey smoke"
        ],
        [
          "gantry",
          "Launch gantry",
          "a colossal streamlined launch gantry against a night sky full of stars"
        ]
      ]
    ],
    "overlays": [
      "film-rebate"
    ],
    "filters": [
      "grain-fine"
    ],
    "care": "Treat as protected. Never the giant space gun, the airmen's black helmets and winged badge, the plague walkers, the town's name or the novel's words.",
    "sources": [
      "https://en.wikipedia.org/wiki/Things_to_Come"
    ]
  },
  {
    "id": "glass-roof-london",
    "name": "Glass-roofed London",
    "line": "A London under one glass roof, drawn in 1899",
    "when": {
      "year": 2100
    },
    "certainty": "about",
    "mood": "Victorian dystopia",
    "glyph": "a wind vane over a glass roof",
    "palette": [
      "#2F3A40",
      "#6E8C93",
      "#C9BFA6",
      "#E8DFC8",
      "#3E5E9E"
    ],
    "medium": [
      "Serial magazine plate",
      "An 1899 wood engraving",
      "A wood-engraved plate from an illustrated 1899 magazine serial."
    ],
    "people": "Workers in coarse blue canvas, the rich in silken robes and capes, high Victorian collars.",
    "prompt": "Late-1890s illustrated magazine plate of an imagined London two centuries on, head and shoulders: fine wood-engraving lines in black ink with a faded blue wash, a coarse blue canvas worker's smock with a high collar, a colossal city under one continuous glass roof behind, moving walkways, giant wind vanes and small flapping aeroplanes in the hazy light above, solemn wondering expression, aged paper",
    "setting": [
      "place",
      "Place",
      [
        [
          "roof",
          "Under the glass roof"
        ],
        [
          "vanes",
          "Wind-vane ridge",
          "a windswept rooftop ridge of giant turning wind vanes high above a glass-roofed city, aeroplane landing stages in the distance"
        ],
        [
          "hall",
          "Marble great hall",
          "a vast pale marble hall with tall bronze doors and tiers of balconies"
        ]
      ]
    ],
    "overlays": [
      "dust"
    ],
    "filters": [
      "vignette-dark"
    ],
    "care": "Public domain (the 1899 text). Never the leader's or the sleeper's name or the book's names for its places; keep the aeroplanes generic and the hall free of colossal statues.",
    "sources": [
      "https://www.gutenberg.org/ebooks/12163"
    ]
  },
  {
    "id": "pastel-hatchery",
    "name": "Pastel engineered paradise",
    "line": "Everyone happy, everyone made to order",
    "when": {
      "year": 2540
    },
    "certainty": "stated",
    "mood": "engineered utopia",
    "glyph": "a flask with a sunburst",
    "palette": [
      "#F4C7C3",
      "#BFD8D2",
      "#F2E3BC",
      "#7FA7C9",
      "#2D3142"
    ],
    "medium": [
      "Hatchery registry print",
      "Shot under rosy lamps",
      "A registry print from a hatchery, tinted by its rosy lamps."
    ],
    "people": "Neat color-coded tunics, smooth groomed hair, gentle untroubled smiles.",
    "prompt": "Streamlined 1930s vision of an engineered pleasure society, head and shoulders: soft rosy pink light, pastel blush, mint and cream palette, a neat color-coded tunic with a soft rounded collar, smooth groomed hair, a gentle untroubled smile, a gleaming modernist hatchery behind with endless conveyor racks of glass bottles glowing pink, airy rooftop landing pads in the distance, glossy painted finish",
    "setting": [
      "place",
      "Place",
      [
        [
          "hatchery",
          "Hatchery"
        ],
        [
          "roof",
          "Rooftop landing pad",
          "a sunny skyscraper rooftop garden with small personal aircraft and a pastel city of towers"
        ],
        [
          "mesa",
          "Desert mesa",
          "a sunbaked red-rock desert mesa under a harsh blue sky"
        ]
      ]
    ],
    "overlays": [
      "id-card"
    ],
    "filters": [
      "grain-fine"
    ],
    "care": "Never the book's caste letters, its happy drug, its carmaker religion and calendar, its words for births or any character. No real carmaker; no indigenous people as props in the desert option. Keep it apart from the 2032 pastel utopia: rosy hatchery glass, not shadowless white.",
    "sources": [
      "https://en.wikipedia.org/wiki/Brave_New_World"
    ]
  },
  {
    "id": "tower-block-sprawl",
    "name": "Smog-choked tower-block city",
    "line": "Tower blocks to the clouds, the law on every corner",
    "when": {
      "year": 2099
    },
    "certainty": "about",
    "mood": "satirical dystopia",
    "glyph": "a gavel over a tower block",
    "palette": [
      "#1E1E24",
      "#D7263D",
      "#F2C14E",
      "#2E86AB",
      "#9AA0A6"
    ],
    "medium": [
      "Weekly comic panel",
      "Hard ink, flat color",
      "A late-1970s British weekly comic panel: hard ink lines and flat bold color."
    ],
    "people": "Garish citizen fashions, padded shoulders, loud collars, odd hats.",
    "prompt": "Late-1970s British weekly comic panel of a sprawling 22nd-century city, head and shoulders: bold hard black ink lines and crosshatching, flat punchy color in red, yellow and steel blue, a garish citizen outfit with padded shoulders and a loud collar, the person's own hair, colossal brutalist tower blocks rising into smog behind with roads looping between them, a radioactive desert glimpsed past the city wall, gritty satirical energy, drawn in ink, not photographed",
    "setting": [
      "place",
      "Place",
      [
        [
          "towers",
          "Tower-block canyon"
        ],
        [
          "desert",
          "Radioactive desert",
          "a cracked radioactive desert of rusted ruins under a sickly green-yellow sky"
        ],
        [
          "hall",
          "Tower-block hall",
          "a grimy communal hall inside a vast tower block, shuttered kiosks under harsh strip lights"
        ]
      ]
    ],
    "overlays": [
      "halftone-cover"
    ],
    "care": "The person is an ordinary citizen, never the lawman. Never the helmet, the badge, the eagle shoulder pad, the gun, the motorbike, the scowling chin, the city's name or the comic's coined words (for the blocks, the judges, the desert).",
    "sources": [
      "https://en.wikipedia.org/wiki/Judge_Dredd"
    ]
  },
  {
    "id": "borrowed-body-noir",
    "name": "Borrowed-body neon noir",
    "line": "Neon rain below, mansions above the clouds",
    "when": {
      "year": 2384
    },
    "certainty": "stated",
    "mood": "cyber-noir",
    "glyph": "a small disk at the nape",
    "palette": [
      "#0A0F1F",
      "#FF2E63",
      "#08D9D6",
      "#EAEAEA",
      "#5C4B8A"
    ],
    "medium": [
      "Body-storage intake scan",
      "A tag for a borrowed body",
      "A body-storage intake portrait with a faint scan line."
    ],
    "people": "Long dark coats, wet hair, glossy fabrics, a stranger's calm.",
    "prompt": "Late-2010s prestige cyber-noir series portrait, head and shoulders: heavy rain, deep blue night pierced by magenta and teal neon, wet skin and hair, a long dark wool coat with the collar up, a dense vertical San Francisco of stacked towers far behind in deep soft focus, every sign and screen a smooth glowing panel of plain color melting into round bokeh, gleaming white mansions floating above the clouds in the far sky, cold controlled expression, glossy digital cinema with a shallow depth of field",
    "setting": [
      "place",
      "Place",
      [
        [
          "street",
          "Neon street"
        ],
        [
          "sky",
          "Mansion above the clouds",
          "a sunlit white marble mansion terrace high above a sea of clouds, with orchids"
        ],
        [
          "vault",
          "Body vault",
          "a cold storage vault of rows of glass body tanks lit pale blue"
        ]
      ]
    ],
    "overlays": [
      "mesh-scan"
    ],
    "filters": [
      "glitch-rgb"
    ],
    "care": "Vibe only: rain, neon, the rich above the clouds. Never the device at the neck by its name, the AI hotel and its poet host, the soldier order, the city's name or the coined words for bodies and the rich. Apart from the 2019 acid rain and the 2049 haze: magenta and teal, not orange.",
    "sources": [
      "https://en.wikipedia.org/wiki/Altered_Carbon"
    ]
  },
  {
    "id": "frontier-park",
    "name": "Frontier park, made to order",
    "line": "Golden prairie light, a white lab beneath",
    "when": {
      "year": 2052
    },
    "certainty": "about",
    "mood": "tech western",
    "glyph": "a wide-brim hat with a circuit line",
    "palette": [
      "#C98B4B",
      "#8C4A2F",
      "#F2E2C4",
      "#FFFFFF",
      "#2F3B40"
    ],
    "medium": [
      "Diagnostic studio frame",
      "White light, perfect stillness",
      "A behavior-diagnostic frame in a white lab, every pore lit evenly."
    ],
    "people": "Prairie blouses, waistcoats, dusty hats and neckerchiefs, every detail a little too perfect.",
    "prompt": "Late-2010s prestige western sci-fi series portrait, head and shoulders: low golden-hour sun, warm dust in the air, a period frontier outfit of a cotton prairie blouse or a waistcoat with a loose neckerchief, a dusty wide-brim hat pushed back, sweeping red mesas and a frontier town of weathered boardwalks behind, everything uncannily clean and perfect, a stillness like a figure waiting to be switched on, crisp digital cinema",
    "setting": [
      "place",
      "Place",
      [
        [
          "town",
          "Frontier town"
        ],
        [
          "lab",
          "White lab",
          "a sterile white laboratory of glass walls, soft shadowless light and a single steel chair"
        ],
        [
          "mesa",
          "Red mesa",
          "a high red mesa over an endless desert at sunset, wind in the dry grass"
        ]
      ]
    ],
    "overlays": [
      "film-rebate"
    ],
    "filters": [
      "halation"
    ],
    "care": "The person stays dressed. Never the blue dress and blond braid, the black hat, the maze, the player piano, the white skeleton being printed, the park's name, the company or any character.",
    "sources": [
      "https://en.wikipedia.org/wiki/Westworld_(TV_series)"
    ]
  },
  {
    "id": "scorched-highway",
    "name": "Sunburnt highway wasteland",
    "line": "Bleached desert, a hot wind and the last fuel",
    "when": {
      "year": 2035
    },
    "certainty": "style",
    "mood": "post-apocalyptic",
    "glyph": "a fuel drop on a road",
    "palette": [
      "#E07A1F",
      "#F2C14E",
      "#2BA3A6",
      "#6B4423",
      "#E8DCC0"
    ],
    "medium": [
      "Dashboard snapshot",
      "Sun-bleached, dust on the lens",
      "A snapshot from a dusty dashboard camera, sun-bleached and grainy."
    ],
    "people": "Scavenged canvas with scraps of rubber and leather, goggles at the neck, dust and sweat.",
    "prompt": "Post-collapse desert road portrait, head and shoulders: a blazing orange sky against teal shadow, heat haze and swirling dust, scavenged patched canvas clothing with scraps of rubber, old dust goggles hanging at the neck, sweat and grit on the skin, the person's own hair blown by hot wind, an empty cracked highway running into endless red-orange desert behind, a rusted fuel tower on the horizon, high-contrast saturated grade, raw handheld energy",
    "setting": [
      "place",
      "Place",
      [
        [
          "road",
          "Desert highway"
        ],
        [
          "yard",
          "Scrap fortress",
          "a scrapyard fortress of welded car hulks and oil drums at dusk"
        ],
        [
          "storm",
          "Sandstorm",
          "a towering orange sandstorm swallowing the desert, lightning flickering inside it"
        ]
      ]
    ],
    "overlays": [
      "scratches"
    ],
    "filters": [
      "tonemap",
      "grain-coarse"
    ],
    "care": "No dated year: a style chip. Never the black police jacket with one sleeve, the knee brace, the muzzle mask, steering-wheel totems, chalk-white body paint, shaved cult heads, the metal arm, the war rigs, the cars or any character.",
    "sources": [
      "https://en.wikipedia.org/wiki/Mad_Max"
    ]
  },
  {
    "id": "ember-parlor",
    "name": "Embers and wall screens",
    "line": "Pages burning, a parlor of wall screens",
    "when": {
      "year": 2050
    },
    "certainty": "style",
    "mood": "censorship dystopia",
    "glyph": "a burning page",
    "palette": [
      "#C0392B",
      "#F39C12",
      "#1C1C1C",
      "#E8E1D4",
      "#5D7B8C"
    ],
    "medium": [
      "Wall-screen family frame",
      "Taken by the parlor wall",
      "A frame captured by a parlor wall screen, a little too bright."
    ],
    "people": "Neat mid-century clothes, tidy hair, bright empty smiles.",
    "prompt": "Mid-1960s European art-film vision of a book-burning future, a film still on saturated 1960s color stock, head and shoulders: bright even interior light with crisp primary reds and creamy whites, warm flickering firelight on one side of the face, glowing embers and charred paper flakes drifting through the air, a neat mid-century wool jacket in one bold solid color buttoned to the collar, tidy hair, a sleek bright modernist living room behind whose walls glow as giant pale screens, a fixed polite smile that does not reach the eyes",
    "setting": [
      "place",
      "Place",
      [
        [
          "parlor",
          "Wall-screen parlor"
        ],
        [
          "street",
          "Night bonfire",
          "a quiet night street of modernist houses with a bonfire of paper in the middle, orange sparks rising into the dark"
        ],
        [
          "woods",
          "Snowy river woods",
          "a misty winter forest by a river, campfires glowing far among the trees"
        ]
      ]
    ],
    "overlays": [
      "crt-bezel"
    ],
    "filters": [
      "halation",
      "grain-fine"
    ],
    "care": "No dated year: a style chip. Never the fire crew's uniform, helmet, badge or number, the mechanical hound, the fire engine, the number in the title, a flamethrower in the person's hands or any character.",
    "sources": [
      "https://en.wikipedia.org/wiki/Fahrenheit_451"
    ]
  },
  {
    "id": "pageant-capital",
    "name": "Pageant capital couture",
    "line": "Candy couture, hot lights, a lottery nobody wants",
    "when": {
      "year": 2250
    },
    "certainty": "style",
    "mood": "spectacle dystopia",
    "glyph": "a spark over a laurel",
    "palette": [
      "#E0479E",
      "#F2C14E",
      "#3A3A3A",
      "#6B7F55",
      "#D9D9D9"
    ],
    "medium": [
      "Pageant broadcast close-up",
      "On every screen in the land",
      "A pageant broadcast close-up, lit like a glossy talk show."
    ],
    "people": "Sculpted candy-colored couture and glitter in the capital, worn grey cotton and coal dust in the towns.",
    "prompt": "Glossy 2010s dystopian blockbuster portrait, head and shoulders: dazzling capital pageant styling, a sculpted avant-garde outfit in candy pink and gold with dramatic shoulders, glittering period makeup over the person's own features, the person's own hair swept into a sculpted shape, hot studio spotlights and colored lights blurred far behind, a gleaming city of pastel towers and plazas beyond, poised wary expression, crisp digital cinema",
    "setting": [
      "place",
      "Place",
      [
        [
          "stage",
          "Pageant stage"
        ],
        [
          "coal",
          "Coal town",
          "a grey coal-mining town of tin-roofed shacks and pine woods under an overcast sky"
        ],
        [
          "arena",
          "Wild arena",
          "a dense wild forest at dusk under a sky that looks faintly artificial, like a vast screen"
        ]
      ]
    ],
    "overlays": [
      "holo-foil"
    ],
    "filters": [
      "tonemap"
    ],
    "care": "No dated year: a style chip. Never the side braid, the bird pin, the bow, the burning dress, the three-finger salute, the blue-haired host, the country's name, its districts and numbers or any likeness.",
    "sources": [
      "https://en.wikipedia.org/wiki/The_Hunger_Games"
    ]
  },
  {
    "id": "glass-lodge-test",
    "name": "Glass lodge in the woods",
    "line": "Concrete, glass and a waterfall, a test in progress",
    "when": {
      "year": 2030
    },
    "certainty": "style",
    "mood": "techno-thriller",
    "glyph": "a glass box in a forest",
    "palette": [
      "#2F3A2F",
      "#8FA38A",
      "#D9D4C7",
      "#B03A2E",
      "#F2F0EB"
    ],
    "medium": [
      "Observation-room camera",
      "Through glass, very still",
      "A frame from an observation-room camera, seen through a pane of glass."
    ],
    "people": "Quiet knitwear, simple dark clothes, calm careful faces.",
    "prompt": "Mid-2010s minimalist techno-thriller film still, head and shoulders, the person fully human: cool soft daylight, a quiet grey knit sweater, a careful still expression, a remote modernist lodge of raw concrete, oak and floor-to-ceiling glass behind, a lush green Norwegian forest and a mossy waterfall outside, a faint reflection in the glass between viewer and person, muted greens and greys, clean digital cinema",
    "setting": [
      "place",
      "Place",
      [
        [
          "lodge",
          "Glass lodge"
        ],
        [
          "red",
          "Red-light corridor",
          "a narrow raw-concrete corridor flooded with deep red emergency light"
        ],
        [
          "valley",
          "Glacier valley",
          "a green glacier valley with a river and steep rock walls under a pale sky"
        ]
      ]
    ],
    "overlays": [
      "light-leak"
    ],
    "filters": [
      "monitor-glow"
    ],
    "care": "No dated year: a style chip. Keep the person human: never a mesh body, a see-through torso, visible wiring or a machine skull. Never the dance, the key card, the search company, the characters or likenesses.",
    "sources": [
      "https://en.wikipedia.org/wiki/Ex_Machina_(film)"
    ]
  },
  {
    "id": "gene-perfect-modern",
    "name": "Gene-perfect retro modern",
    "line": "Amber-green light, sharp suits, a rocket at noon",
    "when": {
      "year": 2045
    },
    "certainty": "style",
    "mood": "genetic dystopia",
    "glyph": "a double helix with a rocket",
    "palette": [
      "#B59A3C",
      "#5E6B3A",
      "#2A2A28",
      "#D8C9A3",
      "#7C8C8E"
    ],
    "medium": [
      "Genetic profile portrait",
      "Taken at the entry gate",
      "A clean ID portrait from a genetic-check gate, washed in amber-green."
    ],
    "people": "Sharp mid-century suits and narrow ties, tailored jackets, slicked flawless hair, perfect poise.",
    "prompt": "Late-1990s retro-modern genetic-dystopia film still, head and shoulders: a heavy amber and olive-green grade, sharp sculptural shadows, a sleek charcoal mid-century suit with a narrow tie or a tailored jacket, slicked flawless hair, poised cool expression, a vast hall of modernist architecture with endless rows of identical desks behind, a thin rocket trail climbing a pale sky through tall windows, quiet perfection",
    "setting": [
      "place",
      "Place",
      [
        [
          "hall",
          "Modernist hall"
        ],
        [
          "launch",
          "Launch field",
          "an open desert launch field at noon, a thin rocket trail rising into the bleached sky"
        ],
        [
          "solar",
          "Solar mirror field",
          "a vast field of tilted solar mirrors glowing gold in the low sun"
        ]
      ]
    ],
    "overlays": [
      "id-card"
    ],
    "filters": [
      "tonemap"
    ],
    "care": "No dated year: a style chip. Never the character names, the swimming race, the blood and hair checks as a scene, the spiral stair shot, the company name or likenesses. Keep the person's own hair color.",
    "sources": [
      "https://en.wikipedia.org/wiki/Gattaca"
    ]
  },
  {
    "id": "neon-grid",
    "name": "Inside the glowing grid",
    "line": "A black void, circuit lines, a 1982 glow",
    "when": {
      "year": 2040
    },
    "certainty": "style",
    "mood": "digital frontier",
    "glyph": "a glowing grid square",
    "palette": [
      "#000000",
      "#00E5FF",
      "#FF6A00",
      "#0B1E3F",
      "#E8F7FF"
    ],
    "medium": [
      "Backlit animation frame",
      "Light painted on black film",
      "A frame of 1982 backlit animation, glowing lines on black."
    ],
    "people": "Smooth dark bodysuits traced with glowing circuit lines, short neat hair.",
    "prompt": "Early-1980s backlit-animation computer-world portrait, head and shoulders: a deep black void, a smooth dark bodysuit with a high collar traced by thin glowing cyan circuit lines, the face softly lit in cool cyan with high-contrast glow, the person's own hair, a vast glowing grid floor stretching to a horizon of luminous geometric towers behind, hand-tinted light with soft bloom around every line, early computer graphics",
    "setting": [
      "place",
      "Place",
      [
        [
          "grid",
          "The grid"
        ],
        [
          "tower",
          "Data spire",
          "a towering spire of glowing red and blue light beams rising into a black digital sky"
        ],
        [
          "sea",
          "Sea of light",
          "a calm black digital sea reflecting a sky of floating glowing polygons"
        ]
      ]
    ],
    "overlays": [
      "crt-bezel"
    ],
    "filters": [
      "halation"
    ],
    "care": "No dated year: a style chip. Never the glowing disc, the light cycles and their walls, the red villain's face, the helmet, the program names, the company or any character.",
    "sources": [
      "https://en.wikipedia.org/wiki/Tron"
    ]
  }
];
export const MORE_NEVER_CAME: Stop[] = [
  {
    "id": "quake-island-2013",
    "name": "Quake-island Los Angeles 2013",
    "line": "Los Angeles cut off as an island, imagined in 1996",
    "when": {
      "year": 2013
    },
    "madeIn": 1996,
    "certainty": "stated",
    "mood": "urban dystopia",
    "glyph": "a palm tree on a cracked island",
    "palette": [
      "#0E1424",
      "#FF6B35",
      "#F7C59F",
      "#2E86AB",
      "#3D2B56"
    ],
    "medium": [
      "Deportation mugshot",
      "Taken at the island gate",
      "A deportation mugshot taken at the island gate, in cheap 1990s video color."
    ],
    "people": "Faded denim, bandanas, sun-bleached surf wear, grime.",
    "prompt": "Mid-1990s action film still of a Los Angeles cut off as an island after a great earthquake, head and shoulders: hot orange sunset sliding into deep purple night, sodium streetlights, a faded denim jacket over a dirty plain T-shirt, sweat and grime, a ruined boulevard of tilted palms behind with dead neon as bare bent glass tubes in plain loops and zigzags on blank rusted boards, flooded streets and surf breaking between wrecked buildings, a cheap early-CG glow in the sky, gritty 35mm grain",
    "setting": [
      "place",
      "Place",
      [
        [
          "boulevard",
          "Ruined boulevard"
        ],
        [
          "surf",
          "Flooded beach",
          "a flooded beach street where huge waves break over sunken cars and leaning lifeguard towers at dusk"
        ],
        [
          "wall",
          "Island wall",
          "a towering concrete sea wall with searchlights and razor wire at night"
        ]
      ]
    ],
    "overlays": [
      "id-card"
    ],
    "filters": [
      "grain-coarse"
    ],
    "care": "Never the eye patch, the hero, the hang glider, the surfing chase, the basketball game, the sign on the hill or any likeness. Sibling of the 1997 walled-island stop: keep the colors apart (sunset orange and purple, not night blue).",
    "sources": [
      "https://en.wikipedia.org/wiki/Escape_from_L.A."
    ]
  },
  {
    "id": "dust-scavenger-2024",
    "name": "Desert scavenger 2024",
    "line": "A dusty wasteland over a buried town, imagined in 1975",
    "when": {
      "year": 2024
    },
    "madeIn": 1975,
    "certainty": "stated",
    "mood": "post-apocalyptic satire",
    "glyph": "a paw print in dust",
    "palette": [
      "#C9A46C",
      "#8B6B43",
      "#5A4632",
      "#E8DCC0",
      "#6E7F80"
    ],
    "medium": [
      "Faded drive-in frame",
      "Washed out by the sun",
      "A faded 1970s low-budget film frame, sun-washed and scratched."
    ],
    "people": "Scavenged layers of dusty denim and canvas, a scarf against the dust, unwashed hair.",
    "prompt": "Mid-1970s low-budget post-apocalyptic film still, head and shoulders: bleached harsh desert sun, washed-out beige and khaki color, scavenged layers of dusty denim and canvas with a scarf at the neck, unwashed hair, dust on the skin, a flat desert of half-buried rubble with the rusted skeleton of a city far behind, a scruffy shaggy mutt sitting at the person's side, faded scratched film",
    "setting": [
      "place",
      "Place",
      [
        [
          "waste",
          "Rubble desert"
        ],
        [
          "town",
          "Buried town",
          "an eerie underground town of neat lawns, picket fences and painted fake daylight under a low concrete sky"
        ],
        [
          "bunker",
          "Gutted bunker",
          "a gutted concrete bunker with a hole in the roof and a shaft of dusty light"
        ]
      ]
    ],
    "overlays": [
      "scratches"
    ],
    "filters": [
      "grain-coarse"
    ],
    "care": "The story is grim: keep the picture plain. Never the white face paint and painted smiles of the underground town, the dog's voice, the cannibal joke or any likeness. Bring the buried-town option to Marcin if it reads too close.",
    "sources": [
      "https://en.wikipedia.org/wiki/A_Boy_and_His_Dog_(1975_film)"
    ]
  }
];

// The past as fiction portrays it in hindsight (Marcin, 30.11.2026; docs/research/08-fiction-past.md): the setting's
// year in `when`, the year the work came out in `madeIn` ("imagined in 2000"), hanging below the axis as imagined.
export const MORE_PAST_FICTION: Stop[] = [
  {
    "id": "ember-valley",
    "name": "Ember valley hunters",
    "line": "A firelit stone-age valley at the end of the ice",
    "when": {
      "year": -10000
    },
    "madeIn": 2016,
    "certainty": "about",
    "mood": "survival epic",
    "glyph": "a campfire under a pine",
    "palette": [
      "#2E3B2C",
      "#6B7F4E",
      "#C9772F",
      "#E8C9A0",
      "#3A2A22"
    ],
    "medium": [
      "Game photo mode",
      "A paused open-world frame",
      "A photo-mode capture from a modern open-world game: 16:9, shallow depth of field, a faint vignette."
    ],
    "people": "Layered hide and fur wraps, sinew lacing, bone and shell beads, a light smudge of red ochre.",
    "prompt": "Modern open-world game photo-mode portrait at the end of the last ice age, head and shoulders: layered hide and fur wraps with sinew lacing, a string of bone and shell beads clearly visible at the neck, a soft smudge of red ochre on the cheekbones, hair loose and windblown, a campfire's warm orange light on one side of the face and cold blue morning mist on the other, tall redwoods and a glacial valley blurred behind, crisp game-engine realism with shallow depth of field",
    "setting": [
      "place",
      "Place",
      [
        [
          "valley",
          "Misty valley"
        ],
        [
          "cave",
          "Cave mouth",
          "the mouth of a dark cave lit by a low fire, wet rock and hanging moss"
        ],
        [
          "snow",
          "Snowy ridge",
          "a windswept snowy ridge under a pale sky, distant glaciers and a frozen lake far below"
        ]
      ]
    ],
    "filters": [
      "vignette-dark"
    ],
    "care": "Vibe only: fur, fire and redwood mist. Never the riding beasts, the owl, the named tribes or the invented language. The hero's face paint and hair are marks, so the ochre stays a light smudge. Prehistoric styling never borrows living Indigenous dress.",
    "sources": [
      "https://en.wikipedia.com/wiki/Far_Cry_Primal",
      "https://www.ancientworldmagazine.com/articles/far-cry-primal-tutorial-land/",
      "https://www.pcgamer.com/far-cry-primal-dev-blog-digs-into-the-creation-of-a-pre-historic-world"
    ],
    "hindsight": true
  },
  {
    "id": "tinted-babylon",
    "name": "Tinted silent Babylon",
    "line": "Babylon as a hand-tinted silent film epic",
    "when": {
      "year": -539
    },
    "madeIn": 1916,
    "certainty": "stated",
    "mood": "silent spectacle",
    "glyph": "a stepped wall inside an iris circle",
    "palette": [
      "#8C9A6E",
      "#C7B98A",
      "#4A4A36",
      "#E6DDB8",
      "#A8743A"
    ],
    "medium": [
      "Tinted silent frame",
      "Orthochromatic film, dyed green and amber",
      "A 1.33 silent film frame on orthochromatic stock, the whole frame tinted, with an iris vignette."
    ],
    "people": "Fringed and tasseled wool robes, beaded headbands, theatrical stage makeup.",
    "prompt": "Frame from a 1910s silent film epic of ancient Mesopotamia, head and shoulders: a fringed and tasseled wool robe and a beaded headband, the whole frame tinted a soft olive green fading to amber, orthochromatic rendering with pale luminous skin and dark lips over the person's own features, flat bright open-air daylight, colossal painted plaster walls with stepped terraces far behind, fine scratches, dust and a soft round iris vignette at the corners",
    "setting": [
      "place",
      "Place",
      [
        [
          "walls",
          "Painted walls"
        ],
        [
          "gate",
          "Great gate",
          "a towering painted plaster city gate with crenellated tops in flat daylight"
        ],
        [
          "terrace",
          "Hanging terrace",
          "a stepped garden terrace with palms and hanging vines high above a plaster city"
        ]
      ]
    ],
    "overlays": [
      "film-rebate",
      "scratches",
      "dust"
    ],
    "filters": [
      "grain-coarse",
      "vignette-dark"
    ],
    "care": "Public domain in the US, still drawn as our own. The giant elephant statues on the set are the famous composition: leave them out. No intertitle cards (text). Code adds tint drift, flicker and the gate weave.",
    "sources": [
      "https://wikipedia.com/wiki/Intolerance_(film)",
      "https://ebsco.com/research-starters/film/intolerance-film",
      "https://www.silentera.com/PSFL/data/I/Intolerance1916.html",
      "https://catalog.afi.com/Catalog/moviedetails/16253",
      "https://www.sensesofcinema.com/2018/feature-articles/four-years-of-the-nitrate-picture-show-part-1-beautiful-colour-tinting-and-toning/"
    ],
    "hindsight": true
  },
  {
    "id": "bronze-stand",
    "name": "Bronze-sky last stand",
    "line": "A sea pass under a bronze sky, painted like a comic",
    "when": {
      "year": -480
    },
    "madeIn": 2006,
    "certainty": "stated",
    "mood": "mythic war epic",
    "glyph": "a sun behind storm clouds over a pass",
    "palette": [
      "#3B2A1A",
      "#8A6A3E",
      "#D9B77A",
      "#F1E2B8",
      "#7E1F17"
    ],
    "medium": [
      "Graphic-novel film still",
      "Blue-screen sky, crushed blacks",
      "A 2.39 widescreen still graded bronze-sepia, the clouds painted like a comic panel."
    ],
    "people": "Plain undyed wool cloaks pinned at the shoulder, skin with a warm bronze sheen.",
    "prompt": "Live-action mid-2000s graphic-novel film still of ancient Greece, a film still, photographed, not drawn, head and shoulders, the person's own jaw, hair and freckles exactly as in the photo: a plain undyed wool cloak pinned at one shoulder, real skin with a warm oiled bronze sheen, a hard low sun behind towering digital storm clouds styled like a comic panel, the sky glowing pale gold with one deep crimson band near the horizon, crushed blacks, high-contrast desaturated bronze-sepia color grade, drifting ash and heavy film grain, a rocky sea pass softly out of focus behind",
    "setting": [
      "place",
      "Place",
      [
        [
          "pass",
          "Sea pass"
        ],
        [
          "cliff",
          "Storm cliff",
          "a sheer sea cliff with waves breaking far below under a boiling gold sky"
        ],
        [
          "wheat",
          "Burnt plain",
          "a scorched plain of ash and dry grass under a glowing crimson dusk"
        ]
      ]
    ],
    "overlays": [
      "dust"
    ],
    "filters": [
      "grain-coarse",
      "vignette-dark"
    ],
    "care": "The hardest call in 08a. The red cape, the crested bronze helmet, the lettered round shield, the bare sculpted torso, the slow-motion kick and the shouted line are the film: none of them, so the cloak is undyed and the red lives only in the sky. No muscle or body words. The opposing army never appears (the film's Persians were criticized as racist).",
    "sources": [
      "https://en.wikipedia.com/wiki/300_(film)",
      "https://theasc.com/articles/few-against-many-300",
      "https://nofilmschool.com/iconic-film-color-grades",
      "https://www.cgw.com/Publications/CGW/2007/Volume-30-Issue-3-March-2007-/The-Art-Of-WAR.aspx"
    ],
    "hindsight": true
  },
  {
    "id": "aegean-sun",
    "name": "Aegean sunlit voyager",
    "line": "Classical Greece in bright open-world sunlight",
    "when": {
      "year": -431
    },
    "madeIn": 2018,
    "certainty": "stated",
    "mood": "sunlit adventure",
    "glyph": "a sail over a wave",
    "palette": [
      "#1C8FB5",
      "#7FD0D8",
      "#F4EFE3",
      "#C9A35A",
      "#6E7F3A"
    ],
    "medium": [
      "Game photo mode",
      "A sunlit open-world frame",
      "A photo-mode capture from a modern open-world game: 16:9, saturated, shallow depth of field."
    ],
    "people": "Sand or saffron linen chitons, a leather shoulder strap, a small bronze brooch, sun-browned skin.",
    "prompt": "Modern open-world game photo-mode portrait in classical Greece, head and shoulders: a sand-colored linen chiton with a plain leather strap across one shoulder and a small bronze brooch clearly visible, a light sea breeze in the hair, bright high Mediterranean sun with warm bounce light from white stone, a turquoise bay with a small harbor and olive trees blurred behind, a temple painted in bright colors far in the distance, crisp saturated game-engine realism, shallow depth of field",
    "setting": [
      "place",
      "Place",
      [
        [
          "harbor",
          "Turquoise harbor"
        ],
        [
          "agora",
          "Painted agora",
          "a busy marble marketplace with brightly painted statues and colonnades in high sun, the stalls blurred"
        ],
        [
          "grove",
          "Olive hills",
          "terraced olive groves on a hillside above a deep blue sea at golden hour"
        ]
      ]
    ],
    "filters": [
      "vignette-dark"
    ],
    "care": "Ordinary clothes only. Never the hood, the hidden blade, the eagle companion, the broken spear-tip pendant, the hero outfit, the frame story's glitch effects or the series emblem.",
    "sources": [
      "https://www.wikipedia.org/wiki/Assassin%27s_Creed_Odyssey",
      "https://warwick.ac.uk/fac/arts/classics/warwickclassicsnetwork/reviews-copy/games/odyssey",
      "https://news.ubisoft.com/en-us/article/4FMb4TjIOvy3DB4WlLfLGE/assassins-creed-odyssey-the-secrets-of-ancient-greece-uncovered-video-series"
    ],
    "hindsight": true
  },
  {
    "id": "hue-chapters",
    "name": "Five-color sword tale",
    "line": "Warring States China, each chapter one color",
    "when": {
      "year": -227
    },
    "madeIn": 2002,
    "certainty": "about",
    "mood": "lyrical wuxia",
    "glyph": "a swirl of leaves in a circle",
    "palette": [
      "#B3121B",
      "#E2402F",
      "#F4A259",
      "#3A0A0C",
      "#F7E1C4"
    ],
    "medium": [
      "Color-chapter film still",
      "One hue floods the frame",
      "A 2.35 widescreen martial-arts film still where one saturated color fills costume, set and air."
    ],
    "people": "Flowing silk robes in the chapter's color, long loose hair moving in the wind.",
    "prompt": "Early-2000s Chinese martial-arts epic film still, head and shoulders, the person's own skin tone unchanged: flowing deep red silk robes and hair lifted by the wind, a grove of trees with red and orange leaves swirling through the air around them, soft diffused light, every color but the skin pulled into one saturated red, calm intense gaze, wide anamorphic framing, fine film grain",
    "setting": [
      "place",
      "Place",
      [
        [
          "grove",
          "Red grove"
        ],
        [
          "lake",
          "Still blue lake",
          "a mirror-still mountain lake under mist, water, sky and hills all in deep cool blue"
        ],
        [
          "desert",
          "White desert",
          "pale wind-carved desert dunes under a white sky, sand drifting like smoke"
        ]
      ]
    ],
    "overlays": [
      "film-rebate"
    ],
    "filters": [
      "grain-fine"
    ],
    "care": "Color and silk only. No calligraphy (text and a plot device), no swords in frame, no named roles, no palace hall with banners, never the arrow storm. The film was read as praising authoritarian unification: no politics in copy. The four chapter colors (red, blue, white, green) could become a color chip later.",
    "sources": [
      "https://en.wikipedia.com/wiki/Hero_(2002_film)",
      "https://www.theasc.com/magazine/sept03/cover/index.html",
      "https://popmatters.com/hero-2004-2496245331.html",
      "https://screenmusings.org/movie/blu-ray/Hero/pages/Hero-266.htm"
    ],
    "hindsight": true
  },
  {
    "id": "ochre-republic",
    "name": "Painted-wall Republic",
    "line": "The late Roman Republic, grimy and painted ochre",
    "when": {
      "year": -52
    },
    "madeIn": 2005,
    "certainty": "stated",
    "mood": "street-level drama",
    "glyph": "a stained wall with an awning",
    "palette": [
      "#A23B24",
      "#D08A2E",
      "#E6C35C",
      "#4E5A3A",
      "#2B211B"
    ],
    "medium": [
      "Prestige TV still",
      "A 35mm-feel drama frame",
      "A 16:9 still from a big-budget historical TV drama, shallow depth of field and film grain."
    ],
    "people": "Worn wool tunics in madder red or ochre, rough cloaks, a plain bronze ring.",
    "prompt": "Mid-2000s prestige historical TV drama still of an ancient Roman street, head and shoulders: a worn wool tunic in madder red with a rough ochre cloak, a plain bronze ring, hair as in the photo, dusty warm afternoon sun slanting into a narrow lane, walls of painted plaster in red, ochre and yellow, peeling and stained, a market awning and smoke blurred behind, rich earthy color, slight grime on the skin, shallow depth of field, cinematic film grain",
    "setting": [
      "place",
      "Place",
      [
        [
          "street",
          "Painted street"
        ],
        [
          "tavern",
          "Lamp-lit tavern",
          "a smoky tavern interior with oil lamps, clay jars and red-painted walls"
        ],
        [
          "forum",
          "Crowded forum",
          "a sunlit forum of columns and steps with a blurred crowd far off"
        ]
      ]
    ],
    "overlays": [
      "dust"
    ],
    "filters": [
      "grain-fine"
    ],
    "care": "Wall graffiti is the show's look but it is text: plain stains and peeling paint instead. No legion standards, no lettered shields, no laurel wreath (it reads as one famous dictator), no named soldiers. The series has strong sex and violence: keep it to the street. The series' title is an ordinary place word: read the copy by hand.",
    "sources": [
      "https://en.wikipedia.com/wiki/Rome_(TV_series)",
      "https://www.denofgeek.com/tv/rome-long-road-original-hbo-epic",
      "https://www.foxnews.com/story/hbo-series-offers-roman-history-via-ordinary-men.amp",
      "https://italymagazine.com/featured-story/cinecittas-film-studios-boosted-rise-rome-tv-drama"
    ],
    "hindsight": true
  },
  {
    "id": "nile-technicolor",
    "name": "Technicolor Nile court",
    "line": "Ptolemaic Egypt as a gold-and-color Hollywood epic",
    "when": {
      "year": -48
    },
    "madeIn": 1963,
    "certainty": "stated",
    "mood": "opulent spectacle",
    "glyph": "a lotus column",
    "palette": [
      "#C9A227",
      "#1F8A8A",
      "#8E2B2B",
      "#F2E6C8",
      "#2A3D66"
    ],
    "medium": [
      "Roadshow lobby still",
      "65mm color, glossy print",
      "A 2.20 roadshow epic still on 65mm color film, printed glossy for the lobby."
    ],
    "people": "Finely pleated white linen, broad beaded collars of turquoise and gold, slim gold cuffs, light period makeup.",
    "prompt": "Lavish early-1960s Hollywood widescreen epic still of a Ptolemaic court, head and shoulders, the person's own nose, lips, brow, jaw and the exact skin tone of the photo: a finely pleated white linen garment, a broad beaded collar of turquoise, carnelian and gold, slim gold cuffs, the person's own hair, light period makeup over the person's own features, bright even studio light with glossy highlights on the gold, a columned palace hall with painted lotus capitals and a still pool behind, saturated 1960s 65mm color, crisp and clean",
    "setting": [
      "place",
      "Place",
      [
        [
          "hall",
          "Lotus hall"
        ],
        [
          "barge",
          "River barge",
          "the gilded deck of a royal river barge on a calm blue river at sunset, palms on the far bank"
        ],
        [
          "terrace",
          "Harbor terrace",
          "a white marble terrace above a busy ancient harbor with a tall lighthouse far off"
        ]
      ]
    ],
    "overlays": [
      "film-rebate"
    ],
    "filters": [
      "halation"
    ],
    "care": "The gold phoenix-wing cape, the vulture and cobra headdresses and the winged cat-eye kohl are one star's image: none, and makeup stays light. Nothing Giza-like on the horizon (round 1). The film cast white actors as Egyptians: the prompt keeps the user's own skin tone and never shifts it.",
    "sources": [
      "https://www.wikipedia.org/wiki/Cleopatra_(1963_film)",
      "https://fashionhistory.fitnyc.edu/1963-mankiewicz-cleopatra/",
      "https://catalog.afi.com/Catalog/moviedetails/23209",
      "https://frockflicks.com/iconic-historical-movie-costumes-of-the-1960s"
    ],
    "hindsight": true
  },
  {
    "id": "dust-gold-empire",
    "name": "Dust-gold empire",
    "line": "The Roman empire through gold dust and cold steel",
    "when": {
      "year": 180
    },
    "madeIn": 2000,
    "certainty": "about",
    "mood": "weary heroism",
    "glyph": "a stone arch in a sun haze",
    "palette": [
      "#C99A4B",
      "#E8C27A",
      "#5B4632",
      "#4E6470",
      "#1E2326"
    ],
    "medium": [
      "Bleach-toned epic still",
      "Gold dust, steel shadows",
      "A 2.39 widescreen film still, partly bleached, gold highlights against teal-gray shadows."
    ],
    "people": "Plain linen tunics, rough brown wool cloaks, dust and sweat on the skin.",
    "prompt": "Turn-of-the-millennium Roman epic film still, head and shoulders: a plain linen tunic under a rough brown wool cloak, a light sheen of dust and sweat on the skin, low golden afternoon sun cutting through thick floating dust, warm gold highlights against cool steel-gray shadows, partly bleached contrast, a weathered stone arch and sunlit sand haze blurred behind, steady weary gaze, wide anamorphic framing, fine grain",
    "setting": [
      "place",
      "Place",
      [
        [
          "arch",
          "Sunlit arch"
        ],
        [
          "forest",
          "Frozen frontier",
          "a cold blue-gray northern forest in winter mist, smoke from distant fires"
        ],
        [
          "market",
          "Desert market",
          "a sun-baked North African market town of mud walls and striped awnings in orange haze"
        ]
      ]
    ],
    "overlays": [
      "dust"
    ],
    "filters": [
      "grain-fine",
      "halation"
    ],
    "care": "The hand brushing through a wheat field is the film's most famous image: no wheat, no field, no hand in frame. No ornate cuirass with a horse or wolf, no lion-head armor, no tiger, no thumb gesture, no famous lines. The arena framing is the film's: a blurred arch only. The title is an ordinary word: read the copy by hand.",
    "sources": [
      "https://theasc.com/articles/gladiator-death-or-glory",
      "https://wolfcrow.com/why-gladiator-still-looks-like-a-billion-bucks/",
      "https://nofilmschool.com/2016/10/lessons-gladiator-dp-john-mathieson-can-teach-you-about-cinematography",
      "https://wikiwand.com/en/articles/Gladiator_(2000_film)"
    ],
    "hindsight": true
  },
  {
    "id": "silla-gold",
    "name": "Golden-crown court drama",
    "line": "The Silla court as a long-running Korean saga",
    "when": {
      "year": 632
    },
    "madeIn": 2009,
    "certainty": "about",
    "mood": "courtly intrigue",
    "glyph": "a dangling gold leaf spangle",
    "palette": [
      "#2F6E5E",
      "#D9A441",
      "#C0566A",
      "#F3EAD3",
      "#3B2F4A"
    ],
    "medium": [
      "K-drama HD still",
      "Soft bloom, broadcast clean",
      "A 16:9 HD broadcast still from a Korean historical drama, high-key with a soft bloom."
    ],
    "people": "Layered wrap-front silk robes in jade and saffron, a rose sash, small gold-leaf spangles in an updo or topknot.",
    "prompt": "Korean historical TV drama still of an ancient royal court, head and shoulders, the person's own features and skin tone: seventh-century court dress: one single long silk robe from the neck to the ankles, its front edges crossing at the chest, wide trailing sleeves and a broad sash tied low at the waist, in jade green and saffron, a tall openwork gold crown with branching uprights, hanging gold-leaf spangles and small curved jade beads clearly visible on the person's own hair, bright soft high-key daylight with a gentle bloom, a timber pavilion with richly painted green and red eaves and a lotus pond blurred behind, clean HD broadcast look, composed poised expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "pavilion",
          "Lotus pavilion"
        ],
        [
          "hills",
          "Autumn hills",
          "rolling hills of red and gold autumn trees with a stone pagoda far off in clear light"
        ],
        [
          "hall",
          "Lantern hall",
          "a long palace hall at night lit by paper lanterns, painted beams fading into shadow"
        ]
      ]
    ],
    "filters": [
      "halation"
    ],
    "care": "Render one first (Marcin). A full gold crown reads as the queen herself: small spangles only. Silla dress, never later Joseon clichés (the wide skirt, the black horsehair hat). Korea and China dispute parts of early history: no copy that claims territory. No named villainess.",
    "sources": [
      "https://www.wikipedia.com/wiki/Queen_Seon_Deok",
      "https://www.viki.com/tv/281c",
      "https://tv.apple.com/us/show/hwarang/umc.cmc.49lb4d3u5jy083ig77k9y4hz2",
      "https://www.soompi.com/article/1219871wpp/best-historical-k-dramas-watch-time-period"
    ],
    "hindsight": true
  },
  {
    "id": "ash-fjord",
    "name": "Ash and firelit north",
    "line": "The Viking age in natural light and fire",
    "when": {
      "year": 914
    },
    "madeIn": 2022,
    "certainty": "stated",
    "mood": "grim saga",
    "glyph": "a flame on a dark shore",
    "palette": [
      "#3E4247",
      "#8B8F8A",
      "#C9C3B4",
      "#E07B2E",
      "#1A1C1E"
    ],
    "medium": [
      "Natural-light film still",
      "Fog, ash and one fire",
      "A 2.0 film still lit only by overcast daylight and fire, near monochrome, natural grain."
    ],
    "people": "Undyed gray wool tunics, coarse dark cloaks with a plain iron ring pin, rain-damp hair.",
    "prompt": "2020s Norse-age film still lit only by nature and fire, head and shoulders: an undyed gray wool tunic and a coarse dark cloak fastened with a plain iron ring pin, rain-damp hair, cold overcast light from one side and a fire's orange glow on the other cheek, the skin the only warm color, a black volcanic shore and a turf-roofed house dissolving into sea fog behind, near-monochrome slate-gray grade, natural texture, still and severe",
    "setting": [
      "place",
      "Place",
      [
        [
          "shore",
          "Black shore"
        ],
        [
          "hall",
          "Turf longhouse",
          "the smoky inside of a turf longhouse lit by a central hearth, timber posts in shadow"
        ],
        [
          "moor",
          "Rain moor",
          "a bare green-gray moor under driving rain with low clouds on the hills"
        ]
      ]
    ],
    "overlays": [
      "dust"
    ],
    "filters": [
      "grain-coarse",
      "vignette-dark"
    ],
    "care": "No wolf-pelt headdress, no bear or wolf ritual, no volcano duel, no seeress masks, no runes (text). Norse symbols are misused by hate groups: never in a prompt, a tile or an icon. No shaved-side braids (a TV hero's mark).",
    "sources": [
      "https://en.wikipedia.com/wiki/The_Northman",
      "https://www.rollingstone.com/movies/movie-reviews/the-northman-review-1339796/",
      "https://www.insidehook.com/?p=605594",
      "https://www.bworldonline.com/arts-and-leisure/2022/04/08/440990/the-northman-aims-to-tell-viking-tale-with-accuracy-and-action"
    ],
    "hindsight": true
  },
  {
    "id": "chola-lamps",
    "name": "Lamp-lit southern empire",
    "line": "Tenth-century South India in brass lamplight",
    "when": {
      "year": 969
    },
    "madeIn": 2022,
    "certainty": "about",
    "mood": "regal intrigue",
    "glyph": "a small brass oil lamp",
    "palette": [
      "#7A1F1A",
      "#D9902B",
      "#F2C14E",
      "#2E4A3A",
      "#1A120D"
    ],
    "medium": [
      "Warm digital epic still",
      "A hundred lamps, deep blacks",
      "A 2.39 widescreen digital cinema still lit by many small oil lamps."
    ],
    "people": "Hand-woven maroon silk drapes with gold borders, gold earrings, layered gold necklaces, white jasmine in the hair.",
    "prompt": "Lavish 2020s South Indian historical epic film still, head and shoulders, the person's own features and skin tone exactly: a hand-woven maroon silk drape with a wide gold border, gold earrings and a layered gold necklace, a string of white jasmine clearly visible in the hair, warm amber light from many small brass oil lamps, carved granite pillars glowing softly and falling into deep shadow behind, rich warm polished digital cinema look with deep blacks",
    "setting": [
      "place",
      "Place",
      [
        [
          "corridor",
          "Lamp-lit corridor"
        ],
        [
          "river",
          "River at dusk",
          "a wide calm river at dusk with palm groves and monsoon-green banks under a violet sky"
        ],
        [
          "ship",
          "Harbor at dawn",
          "a busy wooden-ship harbor at dawn, sails and rigging soft in sea haze"
        ]
      ]
    ],
    "overlays": [
      "gilt-frame"
    ],
    "filters": [
      "halation",
      "vignette-dark"
    ],
    "care": "Render one first and show Marcin (round 8: temple imagery became an idol). No deity sculpture, no sanctum, no sacred forehead marks, no caste markers. Describe the craft, not a dynasty claim. No named princes or queens.",
    "sources": [
      "https://en.wikipedia.org/wiki/Ponniyin_Selvan:_I",
      "https://en.wikipedia.com/wiki/Ponniyin_Selvan:_II",
      "https://scroll.in/reel/1048154/ponniyin-selvan-part-2-review-mesmerising-visuals-and-memorable-characters",
      "https://www.tribuneindia.com/news/movie-review/royal-tale-told-royally-436902"
    ],
    "hindsight": true
  },
  {
    "id": "saga-cel",
    "name": "Seafarer saga in cel",
    "line": "Danes in England, drawn as a painterly anime",
    "when": {
      "year": 1013
    },
    "madeIn": 2019,
    "certainty": "stated",
    "mood": "restless saga",
    "glyph": "a longship prow on a wave",
    "palette": [
      "#5F7486",
      "#A8B8B9",
      "#D6C29A",
      "#6E4B32",
      "#2B3036"
    ],
    "medium": [
      "TV anime cel",
      "Line art over painted skies",
      "A 16:9 TV anime frame: clean line art, soft cel shading, hand-painted backgrounds."
    ],
    "people": "Plain woolen tunics with a simple belt, rough cloaks, hair tied back, wind-flushed cheeks.",
    "prompt": "Late-2010s historical TV anime frame, drawn, not photographed, the person recognizable in the drawing, head and shoulders: clean detailed line art with soft cel shading, a plain woolen tunic and a rough cloak, hair tied back and lifted by sea wind, pale low sun through northern clouds, a longship's wooden rail and gray sea with misty green fields behind, hand-painted background in muted blue, green and leather brown, thoughtful distant gaze",
    "setting": [
      "place",
      "Place",
      [
        [
          "deck",
          "Longship deck"
        ],
        [
          "farm",
          "Wheat farm",
          "a wide golden wheat farm under a soft summer sky with a timber farmhouse far off, hand-painted"
        ],
        [
          "hall",
          "Firelit hall",
          "a timber mead hall lit by a long hearth fire, carved posts in warm shadow, hand-painted"
        ]
      ]
    ],
    "overlays": [
      "crt-bezel"
    ],
    "care": "Never the twin daggers, a scar across the face, the hero's hair, the mercenary leader's look or the prince. Violence stays out. Faces in this style drift: check likeness on the first render.",
    "sources": [
      "https://en.wikipedia.org/wiki/Vinland_Saga_(manga)",
      "https://en.wikipedia.com/wiki/Vinland_Saga_(TV_series)",
      "https://brightlightsfilm.com/borderwalker-the-homelands-of-vinland-saga/",
      "https://www.cbr.com/real-viking-lore-inspired-vinland-saga/"
    ],
    "hindsight": true
  },
  {
    "id": "steppe-sky",
    "name": "Endless steppe sky",
    "line": "A young khan's steppe under a vast sky",
    "when": {
      "year": 1190
    },
    "madeIn": 2007,
    "certainty": "about",
    "mood": "epic endurance",
    "glyph": "a round felt tent under a wide sky",
    "palette": [
      "#5C7FA6",
      "#B9C9D6",
      "#A8935A",
      "#5E4632",
      "#E9DCC0"
    ],
    "medium": [
      "Wide epic film still",
      "Sky over grass to the horizon",
      "A 2.35 widescreen film still in natural, slightly cool color."
    ],
    "people": "Thick brown wool wrap-over robes with a colored sash, fur-trimmed felt caps, wind-chapped cheeks.",
    "prompt": "2000s epic film still of the 12th-century Central Asian steppe, head and shoulders, the person's own features and skin tone exactly: a thick brown wool wrap-over robe with a colored sash, a fur-trimmed felt cap, wind-chapped cheeks and windblown hair, clear cold light under an immense blue sky with racing cloud shadows on yellow-brown grass, a small round white felt tent far on the horizon, natural slightly cool color, wide cinematic framing",
    "setting": [
      "place",
      "Place",
      [
        [
          "steppe",
          "Open steppe"
        ],
        [
          "snow",
          "Winter steppe",
          "a snow-covered steppe under a low white sky, a frozen river winding to the horizon"
        ],
        [
          "camp",
          "Felt-tent camp",
          "a camp of round white felt tents at dusk, smoke rising from their roofs into an orange sky"
        ]
      ]
    ],
    "overlays": [
      "film-rebate"
    ],
    "filters": [
      "grain-fine"
    ],
    "care": "Never name the khan, no horsehair war banners, no portraits of him. Sky worship is living religion: no ritual objects. The film was criticized in Mongolia for casting and accuracy: keep the look, claim nothing. The title is an ordinary word for a people: read the copy by hand.",
    "sources": [
      "https://en.wikipedia.org/wiki/Mongol_(film)",
      "https://empireonline.com/movies/reviews/mongol-review",
      "https://europeanfilmawards.eu/en_EN/film/mongol.5107",
      "https://www.medievalists.net/?p=1145"
    ],
    "hindsight": true
  },
  {
    "id": "wind-pampas",
    "name": "Wind through silver grass",
    "line": "Island Japan in wind, red leaves and silver grass",
    "when": {
      "year": 1274
    },
    "madeIn": 2020,
    "certainty": "stated",
    "mood": "melancholy honor",
    "glyph": "grass stalks bending in wind",
    "palette": [
      "#E8E4D8",
      "#C9B27C",
      "#B3261E",
      "#E5C04A",
      "#2D2A2E"
    ],
    "medium": [
      "Game photo mode",
      "Leaves streaming across the frame",
      "A photo-mode capture from a modern open-world game, shallow depth of field and a low golden rim light."
    ],
    "people": "Plain dark indigo jackets and hakama, a woven straw hat hanging on the back, hair tied back.",
    "prompt": "Modern game photo-mode portrait of 13th-century island Japan, head and shoulders: a plain dark indigo jacket and hakama of that era with a woven straw hat hanging on the back, hair tied back and lifted by strong wind, a hillside of tall silver pampas grass bending in waves, crimson maple leaves streaming across the frame, low golden-hour sun behind giving a bright rim light, the sea far below, painterly saturated game-engine realism, shallow depth of field",
    "setting": [
      "place",
      "Place",
      [
        [
          "pampas",
          "Silver grass hill"
        ],
        [
          "ginkgo",
          "Ginkgo shrine path",
          "a stone path under huge golden ginkgo trees, yellow leaves carpeting the ground and drifting in the air"
        ],
        [
          "coast",
          "Storm coast",
          "a dark rocky coast under heavy storm clouds, wind-bent pines and white surf"
        ]
      ]
    ],
    "filters": [
      "vignette-dark",
      "grain-fine"
    ],
    "care": "Never the hero's armor or white mask, the clan crest, the sword-draw standoff, the golden bird guide or the director-named mode, and no director's name in copy. No blade in frame. Invaders never shown. The mono look waits for the code black-and-white toggle.",
    "sources": [
      "https://www.yahoo.com/entertainment/ghost-tsushima-sucker-punch-built-200513734.html",
      "https://blog.playstation.com/?p=345372",
      "https://blog.playstation.com/?p=342594",
      "https://www.thewrap.com/ghost-of-tsushima-art-director-says-yes-you-can-play-entire-game-in-kurosawa-mode/",
      "https://gamesradar.com/ghost-of-tsushima-kurosawa-mode-explained-how-it-changes-the-game-and-why"
    ],
    "hindsight": true
  },
  {
    "id": "plague-mono",
    "name": "Plague-year black and white",
    "line": "A plague-year traveler in 1950s Nordic mono",
    "when": {
      "year": 1349
    },
    "madeIn": 1957,
    "certainty": "about",
    "mood": "existential",
    "glyph": "a bare tree on a gray shore",
    "palette": [
      "#0E0E0E",
      "#3C3C3C",
      "#7A7A7A",
      "#BDBDBD",
      "#F2F2F2"
    ],
    "medium": [
      "Academy-ratio art-film still",
      "35mm black and white",
      "A 1.37 black-and-white 35mm still from a 1950s art film, crisp grain and a pale sky."
    ],
    "people": "Coarse gray wool hoods pushed back, rough tunics, worn dull chainmail at the collar.",
    "prompt": "Still from a 1950s Scandinavian art film set in the 14th century, head and shoulders: a coarse gray wool hood pushed back and a rough tunic with worn dull chainmail at the collar, hard bright overcast sky and a strong single light carving the face, deep shadows, crisp black-and-white 35mm grain, a pale stony shore and a flat gray sea far behind, a grave searching expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "shore",
          "Stony shore"
        ],
        [
          "forest",
          "Dark forest",
          "a dark forest of tall bare trunks with a pale sky through the branches, in black and white"
        ],
        [
          "inn",
          "Window-lit inn",
          "a dim timber inn lit by one small window, rough tables in deep shadow, in black and white"
        ]
      ]
    ],
    "overlays": [
      "scratches",
      "dust"
    ],
    "filters": [
      "grain-coarse",
      "vignette-dark"
    ],
    "care": "The white-faced robed figure, the chess game on the beach and the dance of figures on the ridge are the film and among cinema's most quoted images: none of them, and no board, scythe or hourglass. Flagellants, crosses and church paintings are religious imagery: none.",
    "sources": [
      "https://en.wikipedia.com/wiki/The_Seventh_Seal",
      "https://bfi.org.uk/features/7-reasons-seventh-seal-ingmar-bergman",
      "https://www.criterion.com/current/posts/21",
      "https://sfstudios.se/100years/films/the-seventh-seal"
    ],
    "hindsight": true
  },
  {
    "id": "rooftop-renaissance",
    "name": "Rooftops of the Renaissance",
    "line": "Italy at dusk, seen from a climbing game's rooftops",
    "when": {
      "year": 1503
    },
    "madeIn": 2010,
    "certainty": "about",
    "mood": "rooftop conspiracy",
    "glyph": "a bell tower against a sun disk",
    "palette": [
      "#C2703D",
      "#E8C27A",
      "#6E3B2A",
      "#8FA3B5",
      "#F4E6CC"
    ],
    "medium": [
      "Game photo mode",
      "A rooftop shot at dusk",
      "A photo-mode capture from a late-2000s open-world game, slight vignette, the city far below."
    ],
    "people": "Wine-red or russet wool doublets, plain linen collars, a leather shoulder strap, bare heads.",
    "prompt": "Renaissance Italy as a late-2000s open-world game shows it, photo-mode portrait on a rooftop at dusk, head and shoulders: low warm sun raking across terracotta tiles, bell towers and a great ribbed dome in blue haze far behind, a wine-red wool doublet with a plain linen collar and a leather shoulder strap, bare head, wind in the hair, warm sepia-gold grade with soft bloom, crisp game-engine realism",
    "setting": [
      "place",
      "Place",
      [
        [
          "rooftop",
          "Dusk rooftop"
        ],
        [
          "canal",
          "Lantern canal",
          "a Venetian canal at night with lanterns reflected in dark water and arched bridges"
        ],
        [
          "ruin",
          "Sunlit ruin",
          "a sunlit ancient Roman ruin overgrown with grass, broken columns in warm haze"
        ]
      ]
    ],
    "filters": [
      "vignette-dark"
    ],
    "care": "The look never leans on the hero: never the hood, the white robe with the red sash, the wrist blade, the eagle or the order's crest, and never the series' coined words. The domes are real buildings and fine as shapes. The real ruling family of the time is never named.",
    "sources": [
      "https://en.wikipedia.org/wiki/Assassin%27s_Creed:_Brotherhood",
      "https://en.wikipedia.com/wiki/Assassin%27s_Creed_2",
      "https://www.historyhit.com/gaming/assassins-creed-games-in-order/"
    ],
    "hindsight": true
  },
  {
    "id": "candle-tudor",
    "name": "Candle-only Tudor court",
    "line": "A Tudor court lit by real candles, prestige TV",
    "when": {
      "year": 1533
    },
    "madeIn": 2015,
    "certainty": "about",
    "mood": "quiet danger",
    "glyph": "a single candle",
    "palette": [
      "#1A1410",
      "#5A3B22",
      "#C98A3E",
      "#F2C46D",
      "#2F3A2E"
    ],
    "medium": [
      "Candlelit TV still",
      "Wide-open lens, real flames",
      "A 16:9 still from a prestige TV drama shot by candlelight alone at a wide-open aperture."
    ],
    "people": "Dark wool and velvet, a white linen collar showing at the neck, a plain gold chain.",
    "prompt": "Tudor England as a prestige British TV drama shows it, lit only by real candles, head and shoulders: warm pools of candlelight on the face fading into near-black, dark oak paneling and tapestries lost in shadow behind, a dark wool and velvet doublet with a white linen collar showing, a plain gold chain, very shallow focus at a wide-open lens, deep crushed blacks, quiet watchful expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "chamber",
          "Paneled chamber"
        ],
        [
          "garden",
          "Dawn garden",
          "a gray-green walled garden at dawn seen through soft mist, clipped hedges and a leaded window"
        ],
        [
          "gallery",
          "Torchlit gallery",
          "a long stone gallery lit by torches, the far end falling into darkness"
        ]
      ]
    ],
    "filters": [
      "vignette-dark",
      "grain-fine",
      "halation"
    ],
    "care": "No real king or queen, no regalia, and no layout of the famous court portraits (they are real art and already a painting stop): describe light, not a pose. Never the fur-collared black gown of the famous minister's portrait.",
    "sources": [
      "https://britishcinematographer.co.uk/gavin-finney-bsc-wolf-hall/",
      "https://www.fdtimes.com/2015/06/17/gavin-finney-bsc-wolf-hall-candlelit-summilux-c-t1-4/",
      "https://www.rte.ie/entertainment/2015/0210/679230-bbc-spent-bbc-l20-000-on-candles-for-wolf-hall"
    ],
    "hindsight": true
  },
  {
    "id": "frost-joseon",
    "name": "Frost-bound Joseon court",
    "line": "Joseon after the war, in a cold and uneasy winter",
    "when": {
      "year": 1601
    },
    "madeIn": 2019,
    "certainty": "about",
    "mood": "cold dread",
    "glyph": "a snowflake on a curved roof",
    "palette": [
      "#1F2A33",
      "#6F7E88",
      "#D8DEE0",
      "#7A1F1F",
      "#2B2622"
    ],
    "medium": [
      "Streaming drama still",
      "Cold blue, crisp and wide",
      "A widescreen still from a dark Korean streaming drama, steel-blue and crisp."
    ],
    "people": "Padded robes in muted indigo or undyed white, a plain topknot band, a fur-lined winter collar.",
    "prompt": "Joseon Korea around 1600 as a dark Korean streaming drama shows it, head and shoulders: cold blue dawn light and snow glare, frost in the air, curved palace roofs heavy with snow behind, a padded robe in muted indigo with a fur-lined collar, hair in a neat topknot with a plain band, pale tense face, a single dark red accent, steel-blue desaturated grade, crisp widescreen look, uneasy stillness",
    "setting": [
      "place",
      "Place",
      [
        [
          "palace",
          "Snowy palace"
        ],
        [
          "marsh",
          "Frozen reed marsh",
          "a frozen reed marsh at dawn, pale ice and bent brown reeds under a low blue sky"
        ],
        [
          "gate",
          "Torchlit village gate",
          "a wooden village gate at dusk lit by torches, snow on the thatched roofs beyond"
        ]
      ]
    ],
    "filters": [
      "grain-fine",
      "vignette-dark"
    ],
    "care": "The series' hook is never shown, named or hinted: the dread lives in light and expression only. No crown prince's mourning white with the royal emblem, no blood, no wounds. The black horsehair hat is real Joseon dress but became the show's sign: left out, the topknot band and fur collar instead. No enemy soldiers (the war memory with Japan). The title is an ordinary word: read the copy by hand.",
    "sources": [
      "https://en.wikipedia.com/wiki/Kingdom:_The_Blood",
      "https://www.koreajoongangdaily.com/korea/breaking-down-the-hats-and-hairstyles-of-kingdom-the-hit-netflix-series-has-viewers-curious-about-joseonera-accessories/11475945",
      "https://variety.com/2019/artisans/production/netflix-south-korea-zombie-series-kingdom-1203123242"
    ],
    "hindsight": true
  },
  {
    "id": "ink-dark-shogunate",
    "name": "Low-lit warlord intrigue",
    "line": "Japan in 1600, low top light, muted browns and gold",
    "when": {
      "year": 1600
    },
    "madeIn": 2024,
    "certainty": "stated",
    "mood": "patient menace",
    "glyph": "a folded paper screen",
    "palette": [
      "#1B1A16",
      "#4A4A33",
      "#6B5236",
      "#B8913E",
      "#D9D2C2"
    ],
    "medium": [
      "Top-lit prestige TV still",
      "Eyes in soft shadow",
      "A dark prestige-TV still with low-exposure top light and restrained filmic grain."
    ],
    "people": "Layered kimono in charcoal, deep brown or slate gray with a plain obi, hair tied back neatly.",
    "prompt": "Japan in 1600 as a dark prestige TV drama shows it, head and shoulders: low-exposure top light leaving the eyes in soft shadow, muted greens and browns, a layered kimono in plain charcoal and deep brown fabric with a plain obi, hair tied back neatly, sliding paper screens and a dim gold-leaf panel catching the light behind, rain light from the side, restrained filmic grain, calm unreadable expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "castle",
          "Gold-leaf room"
        ],
        [
          "village",
          "Rainy fishing village",
          "a fishing village in heavy rain, wet wooden houses and boats pulled up on a gray beach"
        ],
        [
          "pines",
          "Misty pine slope",
          "a steep slope of dark pines dissolving into white mist"
        ]
      ]
    ],
    "filters": [
      "grain-fine",
      "vignette-dark"
    ],
    "care": "Never a family crest on clothes or screens: plain fabric. No characters' looks (the lady's pale robes, the warlord's armor), no sword raised. Keep the title word out of the app entirely, it is ordinary in English. Samurai dress on any user is costume, kept respectful: no ritual poses.",
    "sources": [
      "https://petapixel.com/2024/09/17/inside-shoguns-emmy-award-winning-cinematography/",
      "https://britishcinematographer.co.uk/?p=107845",
      "https://www.awardsdaily.com/2024/08/16/emmy-nominee-cinematography-christopher-ross-equates-shogun-to-the-godfather-set-in-medieval-japan"
    ],
    "hindsight": true
  },
  {
    "id": "northern-frontier",
    "name": "Flowers of the far north",
    "line": "The wild north of Japan, painted like a woodblock",
    "when": {
      "year": 1603
    },
    "madeIn": 2025,
    "certainty": "stated",
    "mood": "solitary revenge",
    "glyph": "a cone volcano with a petal",
    "palette": [
      "#C7362B",
      "#F2E6C8",
      "#3E5C4A",
      "#E9A23B",
      "#26303A"
    ],
    "medium": [
      "Game photo mode",
      "Petals blowing across the frame",
      "A photo-mode capture from a 2020s open-world game, saturated and painterly."
    ],
    "people": "Travel-worn layered kimono in faded indigo, a fur-trimmed vest, a scarf against the wind.",
    "prompt": "Japan's wild northern frontier in 1603 as a 2020s open-world game shows it, photo-mode portrait, head and shoulders: crisp golden late-afternoon sun, wind carrying red and white petals across the frame, a vast field of red flowers and a snow-capped cone volcano far behind, a travel-worn layered kimono in faded indigo with a fur-trimmed vest and a scarf, hair moving in the wind, saturated painterly color, distant hills flattened like a woodblock print",
    "setting": [
      "place",
      "Place",
      [
        [
          "flowers",
          "Red flower field"
        ],
        [
          "birch",
          "First snow in birches",
          "a birch wood in the first snowfall, white trunks and soft flakes in pale light"
        ],
        [
          "plain",
          "Golden grass plain",
          "a wide golden grass plain at sunset with low hills flattened like a woodblock print"
        ]
      ]
    ],
    "filters": [
      "vignette-dark"
    ],
    "care": "No wolf companion, no masks, no straw hat with a cloth veil, no blade in frame (the model adds hero gear on its own: check the first render). Never Ainu robes or sacred motifs: the user stays a traveler. Never name the mountain.",
    "sources": [
      "https://www.inverse.com/gaming/ghost-of-yotei-review",
      "https://automaton-media.com/en/news/how-does-ghost-of-yotei-feel-so-japanese-even-to-japanese-people-we-talk-to-the-devs-about-the-responsibility-of-making-games-outside-your-own-culture/",
      "https://www.japantimes.co.jp/life/2025/10/11/digital/ghost-of-yotei-review-game-hokkaido-tsushima"
    ],
    "hindsight": true
  },
  {
    "id": "salt-swashbuckle",
    "name": "Salt-spray pirate summer",
    "line": "The 1720s Caribbean as a pirate blockbuster sees it",
    "when": {
      "year": 1720
    },
    "madeIn": 2003,
    "certainty": "about",
    "mood": "swashbuckling adventure",
    "glyph": "a coil of rope with a sun",
    "palette": [
      "#0F5E6B",
      "#3FA7A3",
      "#E9C46A",
      "#7A4E2D",
      "#1A2433"
    ],
    "medium": [
      "Blockbuster still",
      "Teal sea, gold skin, a soft flare",
      "A widescreen summer-blockbuster still with a teal-and-gold grade and an anamorphic flare."
    ],
    "people": "Salt-stained linen shirts open at the collar, faded waistcoats, a cloth sash, windblown hair.",
    "prompt": "The early-1700s Caribbean as a 2000s pirate blockbuster shows it, head and shoulders: hard golden tropical sun, sweat and sea-spray sheen on the person's own skin, a salt-stained linen shirt open at the collar and a faded waistcoat with a cloth sash, windblown hair, a tall ship's rigging and coiled ropes behind, turquoise shallows and a whitewashed fort in the distance, teal-and-gold blockbuster grade with a soft anamorphic flare",
    "setting": [
      "place",
      "Place",
      [
        [
          "deck",
          "Sunlit deck"
        ],
        [
          "cove",
          "Moonlit cove",
          "a quiet cove at night under a full moon, teal water, pale sand and black palms"
        ],
        [
          "tavern",
          "Lantern tavern",
          "a lantern-lit port tavern of rough timber and barrels, warm and empty, the room blurred"
        ]
      ]
    ],
    "filters": [
      "halation",
      "grain-fine"
    ],
    "care": "Demo first: the look is mostly one character. Never the red bandana, beaded dreadlocks, dark kohl, the tricorn, the compass or gold teeth, no skeletons in moonlight, no skull flag, no ship names or coined sea monsters. The 1720s Caribbean was a slave economy: no shackles, no enslaved figures, no costume that mocks Caribbean people.",
    "sources": [
      "https://en.wikipedia.com/wiki/Pirates_of_the_Caribbean:_Curse_of_the_Black_Pearl",
      "https://d23.com/a-to-z/pirates-of-the-caribbean-the-curse-of-the-black-pearl-film",
      "https://www.ubisoft.com/en-gb/game/assassins-creed/IV-black-flag"
    ],
    "hindsight": true
  },
  {
    "id": "mirror-palace",
    "name": "A thousand candles in mirrors",
    "line": "An Indian epic's mirror hall in crimson and gold",
    "when": {
      "year": 1730
    },
    "madeIn": 2015,
    "certainty": "about",
    "mood": "operatic romance",
    "glyph": "a mirror tile with a flame",
    "palette": [
      "#7B1C1C",
      "#C9962E",
      "#F3D27A",
      "#2B1A12",
      "#3D5A80"
    ],
    "medium": [
      "Hindi epic still",
      "Golden haze, a 2.35 frame",
      "A lavish widescreen still from a Hindi historical epic, glowing gold and deep shadow."
    ],
    "people": "Heavy brocade in crimson or deep teal, gold-thread borders, layered gold jewelry with uncut stones.",
    "prompt": "Early-1700s India as a lavish Hindi historical epic shows it, head and shoulders, the person's own features and skin tone exactly: hundreds of tiny candle flames multiplied in walls of convex mirror mosaic, warm golden haze and deep shadow beyond, heavy brocade in crimson with gold-thread borders, layered gold jewelry with uncut stones, the person's own hair, carved arches behind, glowing saturated color, operatic longing in the eyes",
    "setting": [
      "place",
      "Place",
      [
        [
          "mirrors",
          "Mirror hall"
        ],
        [
          "rampart",
          "Fort at sunset",
          "a sandstone fort rampart at sunset, hills and a hazy plain far below in orange light"
        ],
        [
          "courtyard",
          "Rain courtyard",
          "a palace courtyard in monsoon rain lit by rows of small oil lamps, carved arches dripping"
        ]
      ]
    ],
    "overlays": [
      "gilt-frame"
    ],
    "filters": [
      "halation"
    ],
    "care": "The director's films drew protests and court cases, and this one mixes two faiths in a real family. Never a religious mark on the forehead, no temple, mosque or deity, no real person's name or likeness (no shaved warrior head with a tuft, no armored princess). Jewelry stays generic, never bridal regalia. The turban and the veil are left out (08 index decision).",
    "sources": [
      "https://en.wikipedia.org/wiki/Bajirao_Mastani",
      "https://www.bollywoodhungama.com/news/bollywood/bajirao-mastanis-aena-mahal-inspired-by-mughal-e-azam",
      "https://www.indiatvnews.com/entertainment/bollywood/sanjay-leela-bhansali-recreates-sheesh-mahal-for-bajirao-mastani-23865.html"
    ],
    "hindsight": true
  },
  {
    "id": "muted-palace-silk",
    "name": "Muted silk of the inner court",
    "line": "A Qing palace drama in soft, dusty, muted silks",
    "when": {
      "year": 1745
    },
    "madeIn": 2018,
    "certainty": "about",
    "mood": "composed intrigue",
    "glyph": "a plum blossom on a lattice",
    "palette": [
      "#8FA9A3",
      "#C9A9A6",
      "#A7A9AC",
      "#D8CBB3",
      "#6F5B57"
    ],
    "medium": [
      "Palace-drama still",
      "Soft north light on silk",
      "A Chinese palace-drama still in even diffused light and grayed pastels."
    ],
    "people": "Court robes in dusty teal or smoky rose with an embroidered collar band, a winged hair board with velvet flowers and small pearls.",
    "prompt": "An 18th-century Qing palace as a Chinese palace drama shows it, head and shoulders: soft even diffused daylight, low-saturation grayed pastels of dusty teal, smoky rose and pearl gray, a court robe in dusty teal silk with a fine embroidered collar band, a winged hair board decorated with velvet flowers and small pearls clearly visible, muted red palace walls and gray-green glazed tiles behind, a plum branch, calm composed expression, gentle contrast",
    "setting": [
      "place",
      "Place",
      [
        [
          "courtyard",
          "Palace courtyard"
        ],
        [
          "lattice",
          "Lattice chamber",
          "a quiet chamber with a carved lattice window, soft light falling on pale wood and silk cushions"
        ],
        [
          "pavilion",
          "Spring pavilion",
          "a garden pavilion over a pond in spring, willows and pale blossoms in soft haze"
        ]
      ]
    ],
    "filters": [
      "grain-fine"
    ],
    "care": "No imperial yellow dragon robe, no throne: the user is never dressed as a ruler by default. No real person's name. Chinese state media criticized palace dramas in 2019: keep it aesthetic, never political. Manchu dress belongs to a living minority: present it as court costume, not as generic \"Chinese\".",
    "sources": [
      "https://en.wikipedia.com/wiki/Story_of_Yanxi_Palace",
      "https://www.chinadaily.com.cn/a/202109/04/WS6132d2eda310efa1bd66d4f3_2.html",
      "https://apollo-magazine.com/?p=961730",
      "https://www.harpersbazaar.com.sg/life/story-of-yanxi-palace-guide/"
    ],
    "hindsight": true
  },
  {
    "id": "candle-georgian",
    "name": "Lit by candles alone",
    "line": "An 18th-century art film lit only by candles",
    "when": {
      "year": 1765
    },
    "madeIn": 1975,
    "certainty": "about",
    "mood": "melancholy elegance",
    "glyph": "a candelabra",
    "palette": [
      "#2A1E14",
      "#7A5530",
      "#D9A55B",
      "#EBD9B4",
      "#5E6B5A"
    ],
    "medium": [
      "Candlelit art-film still",
      "Like a candlelit oil painting",
      "A 1970s art-film still shot by candlelight on a very fast lens, pushed grain, extremely shallow focus."
    ],
    "people": "Powdered pale hair tied back, period powder over the face, silk coats in muted green or fawn with a lace jabot.",
    "prompt": "The 1760s as a 1970s European art film shows it, lit only by candles, head and shoulders: warm amber glow on the face and everything around falling into soft brown darkness, extremely shallow focus, pushed film grain, powdered pale hair tied back, light period powder over the person's own features and skin tone, a silk coat in muted green with a lace jabot, a candelabra glowing out of focus behind, still melancholy gaze, the softness of an old oil portrait",
    "setting": [
      "place",
      "Place",
      [
        [
          "cardroom",
          "Candlelit card room"
        ],
        [
          "park",
          "Misty parkland",
          "misty English parkland at dawn, great trees and a still lake fading into pale haze"
        ],
        [
          "drawing",
          "Window drawing room",
          "a pale drawing room by a tall window in soft daylight, like a Georgian portrait"
        ]
      ]
    ],
    "overlays": [
      "gilt-frame"
    ],
    "filters": [
      "grain-coarse",
      "vignette-dark"
    ],
    "care": "No soldier's red coat by default, no duel. The title is a name: keep it out. Period powder sits over the person's own features (round 1, lesson 8).",
    "sources": [
      "https://theasc.com/article/flashback-barry-lyndon/",
      "https://www.criterion.com/current/posts/5059-kubricks-candle-tricks-in-barry-lyndon",
      "https://nofilmschool.com/natural-light-kubrick-barry-lyndon",
      "https://en.wikipedia.org/wiki/Barry_Lyndon"
    ],
    "hindsight": true
  },
  {
    "id": "rose-shoujo",
    "name": "Roses before the revolution",
    "line": "Versailles as a 1970s shoujo anime, roses and sparkle",
    "when": {
      "year": 1785
    },
    "madeIn": 1979,
    "certainty": "about",
    "mood": "doomed romance",
    "glyph": "a rose with a glint",
    "palette": [
      "#F4C6CF",
      "#E04F6A",
      "#FBF3E4",
      "#7FA7D9",
      "#C9A54A"
    ],
    "medium": [
      "Shoujo anime cel",
      "A painted pastel freeze frame",
      "A late-1970s TV anime cel, or the pastel-chalk freeze frame that ends a scene."
    ],
    "people": "Ivory and rose silk coats or gowns, a lace jabot or fichu, flowing hair.",
    "prompt": "Versailles in the 1780s as a late-1970s Japanese shoujo anime draws it, drawn, not photographed, head and shoulders: hand-painted cel with soft pastel chalk shading, large luminous eyes with layered star-shaped highlights and long fine lashes over the person's own face shape, the person's own hair flowing, ivory and rose silk with a lace jabot, rose petals and glints floating in soft backlight, a rose garden with a fountain behind, the frame freezing like a painted postcard",
    "setting": [
      "place",
      "Place",
      [
        [
          "roses",
          "Rose garden"
        ],
        [
          "mirrors",
          "Mirrored hall",
          "a long hall of mirrors and crystal chandeliers glittering in pastel light, hand-painted"
        ],
        [
          "storm",
          "Storm sky",
          "a stormy night sky split by lightning over dark palace gardens, hand-painted"
        ]
      ]
    ],
    "overlays": [
      "lens-flare",
      "crt-bezel"
    ],
    "filters": [
      "halation"
    ],
    "care": "The heroine is the look: never the blond mane, the white and gold guard's uniform with epaulettes, a sword or the red officer's coat. No real queen's name or likeness. Keep the silk and lace free of gender (the work is loved for its gender play). Large anime eyes cost likeness: check the first render.",
    "sources": [
      "https://www.Wikipedia.org/wiki/Lady_Oscar",
      "https://animenewsnetwork.com/encyclopedia/anime.php?id=26294",
      "https://about.netflix.com/news/the-rose-of-versailles-streams-april-30"
    ],
    "hindsight": true
  },
  {
    "id": "candy-regency",
    "name": "Candy-colored ballroom season",
    "line": "The Regency as a candy-colored streaming romance",
    "when": {
      "year": 1813
    },
    "madeIn": 2020,
    "certainty": "stated",
    "mood": "sugared romance",
    "glyph": "a wisteria cluster",
    "palette": [
      "#A9C8E8",
      "#F2B8C6",
      "#C8B6E2",
      "#F7EBD0",
      "#B7C9A8"
    ],
    "medium": [
      "Streaming romance still",
      "Glossy 4K, high key",
      "A glossy 4K still from a streaming period romance, bright and shadowless."
    ],
    "people": "Empire-waist gowns in powder blue with beading, or high-collared tailcoats over silk waistcoats, flowers in the hair or a neat cravat.",
    "prompt": "Regency London as a glossy streaming romance paints it, head and shoulders: bright high-key daylight with a soft glossy sheen, saturated sugared pastels of powder blue, blush and lilac, an empire-waist gown in powder blue with fine beading or a high-collared tailcoat over a silk waistcoat, flowers or a neat cravat to match, the person's own skin tone glowing, a wisteria arch and a pale stone townhouse behind, flirtatious knowing smile, polished 4K clarity",
    "setting": [
      "place",
      "Place",
      [
        [
          "wisteria",
          "Wisteria arch"
        ],
        [
          "ballroom",
          "Chandelier ballroom",
          "a pastel ballroom under crystal chandeliers, the lights blurred into soft glowing circles and the room empty"
        ],
        [
          "maze",
          "Garden maze",
          "a clipped green hedge maze at golden hour with roses along the paths"
        ]
      ]
    ],
    "filters": [
      "halation"
    ],
    "care": "Never the queen's towering wigs, the family crest, the gossip sheet or its writer's name. The look fits every skin tone: no powdered pale here.",
    "sources": [
      "https://collider.com/bridgerton-netflix-costumes-interview-ellen-mirojnick/",
      "https://www.thezoereport.com/culture/how-bridgerton-uses-color-to-send-a-secret-message-according-to-its-costume-designer-54335482",
      "https://www.netflix.com/tudum/articles/a-guide-to-the-regency-inspiration-for-bridgerton-costumes"
    ],
    "hindsight": true
  },
  {
    "id": "sun-scorched-duel",
    "name": "Sun-scorched desert close-up",
    "line": "A 1960s Italian Western: grit, sun and a close-up",
    "when": {
      "year": 1862
    },
    "madeIn": 1966,
    "certainty": "stated",
    "mood": "tense standoff",
    "glyph": "a sun over a mesa",
    "palette": [
      "#C88A4A",
      "#E8C99A",
      "#7F4A2A",
      "#9DB4C0",
      "#3A2A1E"
    ],
    "medium": [
      "Widescreen Western frame",
      "Faded color, an extreme close-up",
      "A 1960s widescreen Western frame on faded color film, cropped to an extreme close-up."
    ],
    "people": "Sweat-stained cotton shirts, dusty neckerchiefs, wide hats with a battered brim.",
    "prompt": "The 1860s American Southwest as a 1960s Italian Western shows it, extreme close-up from the brow to the chin: harsh high sun and a bleached sky, dust and sweat glazed on the skin, the battered brim of a wide hat casting a hard shadow across the forehead, a sweat-stained cotton shirt and a dusty neckerchief, an empty ochre desert and a far mesa behind, faded 1960s color film with coarse widescreen grain, the person's own expression held still and tense",
    "setting": [
      "place",
      "Place",
      [
        [
          "desert",
          "Noon desert flat"
        ],
        [
          "adobe",
          "Adobe town",
          "a sun-bleached whitewashed adobe town, empty street and hard shadows at noon"
        ],
        [
          "dusk",
          "Dusty dusk",
          "a dusty desert circle at the end of the day, long shadows and the sky turning orange"
        ]
      ]
    ],
    "overlays": [
      "film-rebate",
      "scratches"
    ],
    "filters": [
      "grain-coarse"
    ],
    "care": "Never the poncho, the thin cigar or the famous stubble-and-squint as a template: the user keeps their own face and expression. No gun in frame. No Confederate flag or uniform. Name no actor, composer or theme.",
    "sources": [
      "https://en.wikipedia.org/wiki/The_Good,_the_Bad_and_the_Ugly",
      "https://m.imdb.com/title/tt0060196/technical",
      "https://slashfilm.com/2213736/the-good-the-bad-and-the-ugly-filming-locations-explained"
    ],
    "hindsight": true
  },
  {
    "id": "meiji-wanderer",
    "name": "Gaslamps of the new Meiji",
    "line": "Meiji Tokyo as a 1990s TV anime draws it",
    "when": {
      "year": 1878
    },
    "madeIn": 1996,
    "certainty": "stated",
    "mood": "gentle nostalgia",
    "glyph": "a gas lamp with a petal",
    "palette": [
      "#3D4F7A",
      "#E7B58E",
      "#9C3D3D",
      "#F3E6CF",
      "#6C8B5A"
    ],
    "medium": [
      "1990s TV anime cel",
      "4:3, a soft film transfer",
      "A mid-1990s TV anime cel: clean ink lines, two-tone shading, painted watercolor backgrounds."
    ],
    "people": "Indigo kimono under a Western waistcoat, or a striped kimono and a bare head, the old and the new mixed.",
    "prompt": "Tokyo of the early Meiji era as a mid-1990s Japanese TV anime draws it, drawn, not photographed, head and shoulders: clean ink lines and two-tone cel shading over the person's own face shape, a painted watercolor background of early brick buildings, wooden shops and a gas lamp, cherry petals drifting, an indigo kimono worn under a Western waistcoat, warm late-afternoon light, gentle nostalgic expression, slightly soft 4:3 film transfer",
    "setting": [
      "place",
      "Place",
      [
        [
          "street",
          "Gaslamp street"
        ],
        [
          "dojo",
          "Dojo yard",
          "a wooden dojo yard at sunset with a tiled roof and a well, painted in watercolor"
        ],
        [
          "river",
          "Cherry riverbank",
          "a riverbank under cherry trees in full bloom with a small wooden bridge, painted in watercolor"
        ]
      ]
    ],
    "overlays": [
      "crt-bezel"
    ],
    "filters": [
      "grain-fine"
    ],
    "care": "The hero's design is the look, so it is out: never long red hair in a low tail, a cross-shaped scar, a magenta top or a sword, and none of his catchwords. Keep the fight out: the vibe is the Meiji street itself.",
    "sources": [
      "https://Www.wikipedia.org/wiki/Rurouni_Kenshin_(TV_series)",
      "https://wikiwand.com/EN/Rurouni_Kenshin",
      "https://www.ebsco.com/research-starters/literature-and-writing/rurouni-kenshin-meiji-swordsman-romantic-story"
    ],
    "hindsight": true
  },
  {
    "id": "drought-village",
    "name": "Before the rains came",
    "line": "A village under the Raj, waiting for rain",
    "when": {
      "year": 1893
    },
    "madeIn": 2001,
    "certainty": "stated",
    "mood": "hopeful defiance",
    "glyph": "a cloud over a cracked field",
    "palette": [
      "#E9D9B0",
      "#C47A3A",
      "#2F4A7A",
      "#A3302A",
      "#8C7A5B"
    ],
    "medium": [
      "Hindi epic still",
      "Sun-baked widescreen",
      "A sun-baked widescreen still from a 2000s Hindi epic, bright skies and high contrast."
    ],
    "people": "Block-printed and tie-dyed cotton in indigo and madder red, simple silver jewelry, homespun and practical.",
    "prompt": "A Gujarat village in 1893 as a 2000s Hindi epic shows it, head and shoulders, the person's own features and skin tone exactly: a blazing white drought sky, dust hanging in warm air, cracked ochre fields and whitewashed mud walls behind, block-printed and tie-dyed cotton in indigo and madder red, simple silver jewelry, the person's own hair, a hopeful upward gaze, the first dark rain clouds on the horizon, warm sun-baked high-contrast color",
    "setting": [
      "place",
      "Place",
      [
        [
          "field",
          "Cracked field"
        ],
        [
          "clouds",
          "First rain clouds",
          "a village edge under towering dark monsoon clouds, the first drops darkening the dust"
        ],
        [
          "courtyard",
          "Lantern courtyard",
          "a whitewashed village courtyard at night lit by small lanterns, a banyan tree in shadow"
        ]
      ]
    ],
    "overlays": [
      "dust"
    ],
    "filters": [
      "grain-fine"
    ],
    "care": "Told from the colonized side: never a British officer's red coat by default, no flag, no bat or ball (the film's one prop). No caste words, no roles. Regional dress belongs to living communities: plain and respectful. The turban and the veil are left out (08 index decision, a turban can be religious).",
    "sources": [
      "https://en.wikipedia.com/wiki/Lagaan",
      "https://www.hollywoodreporterindia.com/features/insight/through-the-lens-anil-mehta-on-lagaan-once-upon-a-time-in-india",
      "https://thewire.in/film/why-lagaan-survives-at-25",
      "https://www.eastman.org/blog/lagaan-once-upon-time-india"
    ],
    "hindsight": true
  },
  {
    "id": "crimson-gothic",
    "name": "Crimson gaslight gothic",
    "line": "Victorian gothic as a 1990s operatic horror film",
    "when": {
      "year": 1897
    },
    "madeIn": 1992,
    "certainty": "stated",
    "mood": "operatic dread",
    "glyph": "a gaslamp with a red glow",
    "palette": [
      "#6E0F14",
      "#B3202A",
      "#C9A13B",
      "#0E0B0C",
      "#3E4A3A"
    ],
    "medium": [
      "Gothic 35mm still",
      "In-camera double exposure",
      "A 1990s 35mm horror still with a faint in-camera double exposure over the shadows."
    ],
    "people": "High Victorian lace collars in blood red, or black frock coats with gold mosaic-like embroidery.",
    "prompt": "Victorian London in the 1890s as a 1990s operatic gothic film shows it, head and shoulders: flickering gaslight and deep shadow, saturated crimson, antique gold and black, a high Victorian lace collar in blood red or a black frock coat with gold embroidery in a mosaic-like pattern, the person's own skin tone in warm candlelight, a soft in-camera double exposure of drifting shadow over the background, a gaslit drawing room behind, intense yearning gaze, soft 35mm film",
    "setting": [
      "place",
      "Place",
      [
        [
          "drawing",
          "Crimson drawing room"
        ],
        [
          "stair",
          "Castle stair",
          "a stone castle stair climbing into darkness, lit by guttering candles in iron holders"
        ],
        [
          "fog",
          "Foggy gaslit street",
          "a foggy cobbled London street at night with gas lamps glowing in the mist"
        ]
      ]
    ],
    "overlays": [
      "film-rebate"
    ],
    "filters": [
      "halation",
      "vignette-dark",
      "grain-fine"
    ],
    "care": "The costumes are the look, so the famous ones are out: never the red armor, the scarlet robe with a long train, the lace bridal ruff, the double-bun white wig, the top hat and blue glasses. No fangs, bats, wolves or blood. Never the count's name or the creature word in a prompt (it draws the full kit). Gold mosaic patterns recall a famous Viennese painter: describe the pattern, never the painter.",
    "sources": [
      "https://www.oscars.org/news/how-apocalypse-now-poster-led-oscar-winning-costumes-bram-stokers-dracula",
      "https://www.academymuseum.org/en/content/article/bram-stokers-dracula-eiko-ishioka-and-francis-ford-coppola",
      "https://www.denofgeek.com/movies/bram-stoker-dracula-visual-effects-francis-ford-coppola/"
    ],
    "hindsight": true
  },
  {
    "id": "frontier",
    "name": "Last outlaw summer",
    "line": "The frontier's last summer, golden and fading",
    "when": {
      "year": 1899
    },
    "madeIn": 2018,
    "certainty": "stated",
    "mood": "elegiac western",
    "glyph": "a wide-brimmed hat against a low sun",
    "palette": [
      "#C98A3D",
      "#E9C88A",
      "#5B6B4E",
      "#3A2C22",
      "#9DB4C8"
    ],
    "medium": [
      "Game photo-mode shot",
      "Warm filter, soft vignette",
      "An in-game photo-mode portrait with a warm filter and a soft vignette."
    ],
    "people": "Weathered felt hats, faded wool vests over collarless shirts, high-necked prairie blouses with shawls.",
    "prompt": "Late-1890s American frontier portrait as a modern open-world game paints it, head and shoulders, painterly game-engine realism, low golden-hour sun raking across the face through dust and pine haze, soft volumetric light, a weathered felt hat with a wide brim or loose pinned-up hair, a faded wool vest over a collarless cotton shirt or a high-necked prairie blouse with a shawl, a few days of trail dust on the person's own skin tone, a mountain meadow camp with distant snowy peaks softly out of focus behind, quiet elegiac mood",
    "setting": [
      "place",
      "Place",
      [
        [
          "meadow",
          "Mountain meadow camp"
        ],
        [
          "boomtown",
          "Muddy boomtown",
          "a muddy boomtown street of false-front timber shops in hazy afternoon light"
        ],
        [
          "bayou",
          "Bayou at dawn",
          "a misty bayou at dawn with mossy cypress trees and pale gold light on still water"
        ]
      ]
    ],
    "overlays": [
      "dust"
    ],
    "filters": [
      "tonemap",
      "vignette-dark"
    ],
    "care": "Vibe only: the golden raking light, the dust, the worn period clothes. Never the gang's or the hero's look: the satchel, a hat with a cord, journal sketches, the horse, a red slow-motion tint, a revolver, wanted posters with names or any gang name. Native American dress is never a costume.",
    "sources": [
      "https://en.wikipedia.org/wiki/Red_Dead_Redemption_2",
      "https://www.pcgamer.com/red-dead-redemption-2-photo-mode",
      "https://www.gtabase.com/red-dead-redemption-2/photo-mode/"
    ],
    "hindsight": true
  },
  {
    "id": "hanseong",
    "name": "Hanseong dawn",
    "line": "Old Seoul between hanbok and Western coats",
    "when": {
      "year": 1902
    },
    "madeIn": 2018,
    "certainty": "about",
    "mood": "romantic period drama",
    "glyph": "a curved tiled roof at sunrise",
    "palette": [
      "#E8DCC6",
      "#7A8C8A",
      "#3D3A36",
      "#B5523B",
      "#C9A86A"
    ],
    "medium": [
      "Drama still",
      "Widescreen, gentle bloom",
      "A 16:9 Korean period-drama still with gentle bloom."
    ],
    "people": "Silk hanbok under Western wool overcoats, high-collared three-piece suits, black horsehair hats, lace blouses with long skirts.",
    "prompt": "Early-1900s Seoul as a lavish Korean period drama photographs it, a film still, photographed, not drawn, head and shoulders, soft hazy dawn light backlighting the hair, muted jade, ivory and slate palette with one warm rust accent, a silk hanbok worn under a Western wool overcoat, or a high-collared Western suit, or a traditional black horsehair hat, a tiled-roof alley with curved eaves and a stone gate softly out of focus behind, shallow depth of field, gentle bloom, dignified wistful expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "alley",
          "Tiled-roof alley"
        ],
        [
          "hotel",
          "Hotel bar",
          "a Western-style hotel bar of the 1900s with dark wood, brass lamps and lace curtains"
        ],
        [
          "gate",
          "Stone city gate",
          "a great stone city gate with a tiled pavilion roof in morning mist"
        ]
      ]
    ],
    "overlays": [
      "light-leak"
    ],
    "filters": [
      "halation"
    ],
    "care": "The eve of colonization and the independence struggle: never armies, uniforms, flags, executions or battles, and no nationality shown as a villain. Never a lead's marine uniform or a sniper rifle. The horsehair hat is real dress: an option in the prompt, never forced.",
    "sources": [
      "https://en.wikipedia.org/wiki/Mr._Sunshine_(2018_TV_series)",
      "https://asiasociety.org/australia/korea-mr-sunshine-television"
    ],
    "hindsight": true
  },
  {
    "id": "haveli",
    "name": "Chandelier haveli",
    "line": "A Bengal mansion lit by a thousand lamps",
    "when": {
      "year": 1905
    },
    "madeIn": 2002,
    "certainty": "about",
    "mood": "grand tragic romance",
    "glyph": "a small oil lamp under a chandelier",
    "palette": [
      "#8E1B1B",
      "#D4A12A",
      "#F3E2B3",
      "#1F4E5A",
      "#2A1A12"
    ],
    "medium": [
      "Widescreen film still",
      "Warm lamp flare",
      "A widescreen Hindi film still with warm flare from the lamps."
    ],
    "people": "Heavy silk saris with wide gold borders and fine gold jewelry, cream silk kurtas with embroidered shawls.",
    "prompt": "Early-1900s Bengal as a lavish Hindi period film paints it, a film still, photographed, not drawn, head and shoulders, the face lit by the warm flicker of hundreds of small oil lamps, crystal chandeliers glittering behind in a hall of colored glass, deep crimson and gold palette with touches of teal from the glass, a heavy silk sari with a wide gold border and fine gold jewelry, or a cream silk kurta with an embroidered shawl, rich saturated color, soft lens flare, yearning expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "hall",
          "Hall of colored glass"
        ],
        [
          "courtyard",
          "Courtyard of lamps",
          "an open courtyard at night lined with rows of small flickering oil lamps on stone steps"
        ],
        [
          "ghat",
          "River ghat at dusk",
          "wide stone river steps at dusk with the water glowing pink and gold"
        ]
      ]
    ],
    "overlays": [
      "lens-flare",
      "gilt-frame"
    ],
    "filters": [
      "halation"
    ],
    "care": "The story turns on drink and a courtesan: neither appears (no glass, no dance pose, no courtesan framing). Never the leads' own saris or the lamp-carrying dance. Sindoor and a bindi are religious and marital signs: never added by default, kept where the user's photo has them.",
    "sources": [
      "https://en.wikipedia.org/wiki/Devdas_(2002_Hindi_film)",
      "https://www.outlookindia.com/art-entertainment/23-years-of-devdas-what-survives-of-the-iconic-film",
      "https://indiancinema.sites.uiowa.edu/devdas"
    ],
    "hindsight": true
  },
  {
    "id": "maiden-voyage",
    "name": "Maiden voyage",
    "line": "First days on a great liner, warm and new",
    "when": {
      "year": 1912
    },
    "madeIn": 1997,
    "certainty": "stated",
    "mood": "hopeful romance",
    "glyph": "a deck railing with a ribbon",
    "palette": [
      "#F4E6CC",
      "#C8A15A",
      "#2E4A5E",
      "#8B2F3A",
      "#EDEBE6"
    ],
    "medium": [
      "35 mm film still",
      "Widescreen, golden highlights",
      "A widescreen 35 mm film still with warm golden highlights."
    ],
    "people": "Edwardian lace and silk with upswept hair, high wing collars and morning coats, wool flat caps and waistcoats.",
    "prompt": "1912 ocean liner portrait as a big 1990s period film photographs it, a film still, photographed, not drawn, head and shoulders, warm amber afternoon sun on a white promenade deck with white railings, glints of polished brass, Edwardian lace and silk with an upswept hairdo, or a high wing collar and dark morning coat, or a wool flat cap and waistcoat, bright hazy daylight beyond the railing softly out of focus, warm golden highlights against cool blue shadow, hopeful bright-eyed expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "deck",
          "Sunlit promenade deck"
        ],
        [
          "stair",
          "Grand stair",
          "a carved oak grand staircase under a glass dome full of soft daylight, with gilded lamps"
        ],
        [
          "hall",
          "Lively third-class hall",
          "a warm wood-paneled third-class hall in lamplight with a fiddle and long tables blurred behind"
        ]
      ]
    ],
    "overlays": [
      "postcard-back",
      "film-rebate"
    ],
    "filters": [
      "grain-fine"
    ],
    "care": "A real disaster in which more than 1,500 people died. The stop is the voyage before: never ice, night, cold water, lifeboats, a tilt, the ship's name or flag, funnels shown whole, or ship-name text on life rings. Never the bow pose with arms out, the blue diamond necklace, the drawing scene or the car scene.",
    "sources": [
      "https://theasc.com/magazine/dec97/titanic/ahod/pg2.htm",
      "https://theasc.com/podcast/titanic-20th-anniversary-russell-carpenter-asc/",
      "https://en.wikipedia.org/wiki/Titanic_(1997_film)"
    ],
    "hindsight": true
  },
  {
    "id": "flare-ruins",
    "name": "Flare-lit ruins",
    "line": "A night of falling flares in a burning town",
    "when": {
      "year": 1917
    },
    "madeIn": 2019,
    "certainty": "stated",
    "mood": "tense war drama",
    "glyph": "a falling flare over a broken arch",
    "palette": [
      "#E8742A",
      "#F6C26B",
      "#2A2522",
      "#5E5A4E",
      "#8C9A8A"
    ],
    "medium": [
      "Large-format film still",
      "Wide, deep blacks",
      "A wide large-format film still with deep blacks."
    ],
    "people": "Khaki wool tunics with plain collars, plain steel helmets, canvas straps, grime and sweat.",
    "prompt": "Great War portrait as a modern long-take war film lights it, a film still, photographed, not drawn, head and shoulders, night in the ruins of a stone town, a falling flare overhead throwing a hard swinging orange light across one side of the face while the rest falls into deep shadow, embers drifting, a khaki wool tunic with a plain collar and a plain steel helmet, grime and sweat on the skin, broken arches glowing far behind, tense exhausted wide-eyed expression, large-format clarity with deep blacks",
    "setting": [
      "place",
      "Place",
      [
        [
          "ruins",
          "Flare-lit ruins"
        ],
        [
          "orchard",
          "Orchard in blossom",
          "a quiet cherry orchard in full white blossom under a soft overcast sky, petals drifting"
        ],
        [
          "trench",
          "Chalk trench at dawn",
          "a chalk-walled trench at dawn in flat green-grey overcast light, pale mud and sandbags"
        ]
      ]
    ],
    "overlays": [
      "dust"
    ],
    "filters": [
      "vignette-dark"
    ],
    "care": "War and millions of real dead. No wounds, blood, bodies, rats, gas masks or weapons, no regimental badges, flags or poppies (remembrance symbols are not decoration). Never the long run across the line, the river or the singing soldier. The research asks for the gentler orchard first: it is the first other place here, since option one must be the prompt's own ruins (Marcin may prefer the orchard as the hero).",
    "sources": [
      "https://britishcinematographer.co.uk/exclusive-interview-roger-deakins-cbe-bsc-asc-on-1917-bc97/",
      "https://afcinema.com/The-Theatre-of-Operations.html",
      "https://studiobinder.com/blog/1917-one-shot-cinematography",
      "https://en.wikipedia.org/wiki/1917_(2019_film)"
    ],
    "hindsight": true
  },
  {
    "id": "taisho-lantern",
    "name": "Taisho lantern night",
    "line": "Lantern-lit Tokyo nights, as a hit anime draws",
    "when": {
      "year": 1918
    },
    "madeIn": 2019,
    "certainty": "about",
    "mood": "wonder with a shiver",
    "glyph": "a paper lantern with a swirl of light",
    "palette": [
      "#141A33",
      "#E8A33D",
      "#C2364A",
      "#5C7DB8",
      "#F2E6D0"
    ],
    "medium": [
      "Anime cel",
      "Widescreen, luminous glow",
      "A 16:9 TV anime cel with luminous digital compositing."
    ],
    "people": "Plain kimono under Western wool coats, hakama with lace-up boots and hair ribbons, dark high-collared student jackets with brass buttons, bowler hats.",
    "prompt": "Taisho-era Japan as a modern TV anime draws it, an anime cel, head and shoulders, crisp clean line art with cel shading and luminous digital glow, warm paper lanterns and gaslamps against a deep indigo night, soft rim light on the hair, tiny glowing particles drifting, a plain solid-color kimono under a Western wool coat, or a hakama with a hair ribbon, or a high-collared dark student jacket with brass buttons, a lantern-lined entertainment street softly painted behind, flowing swirls of light like ukiyo-e water, determined gentle expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "street",
          "Lantern street"
        ],
        [
          "path",
          "Moonlit mountain path",
          "a quiet mountain path of tall cedars under a huge full moon, soft painted mist"
        ],
        [
          "train",
          "Night steam train",
          "a steam train platform at night with warm carriage windows and drifting steam"
        ]
      ]
    ],
    "overlays": [
      "light-leak"
    ],
    "filters": [
      "halation"
    ],
    "care": "The hardest silhouette in the set. Never a checked pattern, a flame-edged cloak, card-shaped earrings, a bamboo muzzle, an animal-head mask, swords or blade colors, a uniform with lettering, a forehead scar, demons or claws. Wisteria is a plot device: kept out (a reviewed option at most). Never the fighting forms or their name. Demo first: does a checked pattern appear?",
    "sources": [
      "https://www.cbr.com/when-demon-slayer-takes-place-and-why-the-time-period-matters-to-the-story/",
      "https://gamerant.com/demon-slayer-taisho-era-history/",
      "https://sportskeeda.com/anime/when-demon-slayer-takes-place-time-period-era-explained"
    ],
    "hindsight": true
  },
  {
    "id": "jazz-lawn",
    "name": "Gilded jazz lawn",
    "line": "A Long Island party in champagne and glitter",
    "when": {
      "year": 1922
    },
    "madeIn": 2013,
    "certainty": "stated",
    "mood": "euphoric excess",
    "glyph": "a deco fan with a spark",
    "palette": [
      "#D9B45A",
      "#F5E7C4",
      "#1C1C1C",
      "#7FA6A0",
      "#E9D5D0"
    ],
    "medium": [
      "Glossy film still",
      "Widescreen, gold flare",
      "A glossy widescreen film still with gold flare."
    ],
    "people": "Beaded drop-waist dresses with long pearl strands, finger-waved bobs and jeweled headbands, cream tailored suits with slicked hair.",
    "prompt": "Jazz-age 1920s party portrait as a dazzling modern film gilds it, a film still, photographed, not drawn, head and shoulders, warm gold light, falling confetti and soft bokeh of a thousand party lights, glossy champagne, black and pale jade palette with geometric gold deco lines behind, a beaded drop-waist dress with a long strand of pearls and finger-waved hair, or a cream tailored suit with slicked hair, glitter catching the light, euphoric dreamy expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "lawn",
          "Mansion lawn party"
        ],
        [
          "ballroom",
          "Deco ballroom",
          "a vast art deco ballroom of mirrored gold walls and geometric chandeliers"
        ],
        [
          "road",
          "Dusty summer road",
          "a dusty country road in hot hazy summer light with gold fields"
        ]
      ]
    ],
    "overlays": [
      "gilt-frame",
      "lens-flare"
    ],
    "filters": [
      "halation"
    ],
    "care": "Never the green light across the water, the billboard eyes, the yellow car, the raised-glass toast with fireworks (a meme pose), the shirt-throwing or a champagne tower. Never the host's or the house's name. The gangster and bootlegging side stays out.",
    "sources": [
      "https://screendaily.com/features/catherine-martin-the-great-gatsby/5065722.article",
      "https://www.collectorsweekly.com/articles/?p=46864",
      "https://en.wikipedia.org/wiki/The_Great_Gatsby_(2013_film)"
    ],
    "hindsight": true
  },
  {
    "id": "lantern-court",
    "name": "Red lantern courtyard",
    "line": "Red lanterns glowing in a grey stone court",
    "when": {
      "year": 1925
    },
    "madeIn": 1991,
    "certainty": "about",
    "mood": "beautiful and trapped",
    "glyph": "a round silk lantern",
    "palette": [
      "#C21E1E",
      "#F08A3E",
      "#5E6166",
      "#2B2D31",
      "#E7E1D6"
    ],
    "medium": [
      "Symmetric film still",
      "Saturated red on grey",
      "A symmetric 1.85:1 art-film still."
    ],
    "people": "Padded silk jackets with mandarin collars and knot buttons, dark scholar's robes, hair neatly in a low knot.",
    "prompt": "1920s northern China as a celebrated early-1990s Chinese art film frames it, a film still, photographed, not drawn, head and shoulders, the face washed in warm red-orange light from many glowing red silk lanterns, a walled stone courtyard at night with cold grey walls and tiled eaves behind in strict symmetry, a padded silk jacket with a mandarin collar and knot buttons or a dark scholar's robe, hair neatly in a low knot, saturated red against slate grey, still composed expression with something held back",
    "setting": [
      "place",
      "Place",
      [
        [
          "court",
          "Lantern courtyard"
        ],
        [
          "roof",
          "Snowy rooftop",
          "grey tiled rooftops under fresh snow in cold pale daylight"
        ],
        [
          "room",
          "Lattice room",
          "a dim room with carved lattice screens and one red lantern glowing"
        ]
      ]
    ],
    "overlays": [
      "film-rebate"
    ],
    "filters": [
      "grain-fine"
    ],
    "care": "The story is about concubinage, cruelty to women and a death: never a wife-number framing, the foot massage, burned lanterns, kneeling in the snow or the locked tower, and no husband figure. The lanterns are a generic Chinese object.",
    "sources": [
      "https://www.wikipedia.org/wiki/Raise_the_Red_Lantern",
      "https://deepfocusreview.com/definitives/raise-the-red-lantern/",
      "https://encyclopedia.com/arts/culture-magazines/raise-red-lantern"
    ],
    "hindsight": true
  },
  {
    "id": "pink-hotel",
    "name": "Pink mountain hotel",
    "line": "A pastel grand hotel framed dead center",
    "when": {
      "year": 1932
    },
    "madeIn": 2014,
    "certainty": "stated",
    "mood": "whimsical melancholy",
    "glyph": "a pink hotel facade on a peak",
    "palette": [
      "#E8A1B0",
      "#F3D7DE",
      "#7A3E6E",
      "#C9302C",
      "#E9C46A"
    ],
    "medium": [
      "Square-ish film still",
      "A 4:3 frame, dead center",
      "A 4:3 film still, framed in strict symmetry."
    ],
    "people": "Fitted wool jackets in jewel tones with neat buttons, thin mustaches or neat bobs, fur stoles, cream blouses with small brooches.",
    "prompt": "1930s central European grand hotel as a whimsical symmetric modern film frames it, a film still, photographed, not drawn, head and shoulders, the person dead center facing the camera in a strict symmetrical frame, flat even frontal light, pastel pink and rose with deep plum and a crisp red accent, a fitted wool jacket in a jewel tone with neat buttons, or a cream blouse with a small brooch clearly visible, a pink hotel facade on a snowy mountain behind like a diorama, deadpan composed expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "facade",
          "Pink hotel facade"
        ],
        [
          "lobby",
          "Red lobby",
          "a symmetrical red-carpeted hotel lobby with a brass elevator door dead center"
        ],
        [
          "pastry",
          "Pastel pastry shop",
          "a tiny pastel pastry shop with rows of iced cakes on a mint counter"
        ]
      ]
    ],
    "overlays": [
      "postcard-back"
    ],
    "filters": [
      "grain-fine"
    ],
    "care": "Never the purple bellboy uniform with its pillbox cap, the pink pastry box or the shop's name, the painted boy with an apple, the hotel's name or the funicular as signage. Never the black-uniformed militia. Letterboxing to 1.37:1 is code.",
    "sources": [
      "https://www.nofilmschool.com/grand-budapest-hotel-aspect-ratios",
      "https://www.postmagazine.com/Publications/Post-Magazine/2014/March-1-2014/Wes-Andersons-Grand-Budapest-Hotel.aspx",
      "https://en.wikipedia.org/wiki/The_Grand_Budapest_Hotel"
    ],
    "hindsight": true
  },
  {
    "id": "precinct-noir",
    "name": "Precinct noir",
    "line": "Postwar Los Angeles in sun haze and shadow",
    "when": {
      "year": 1947
    },
    "madeIn": 2011,
    "certainty": "stated",
    "mood": "postwar noir",
    "glyph": "venetian blinds across a face",
    "palette": [
      "#D9B26F",
      "#7C6A4E",
      "#2C2A28",
      "#9EA7A6",
      "#B03A2E"
    ],
    "medium": [
      "In-game frame",
      "Captured faces, a mono mode",
      "A detective-game frame with finely captured faces."
    ],
    "people": "Double-breasted wool suits with wide lapels and wide ties, felt hats, tailored skirt suits with padded shoulders and victory curls.",
    "prompt": "1947 Los Angeles as a detective game renders it, a game render, head and shoulders, game-engine realism with every small facial muscle captured in fine detail, slatted light from venetian blinds falling across the face in a bare interrogation room, warm hazy gold and smoky brown with one red accent, a double-breasted wool suit with wide lapels and a wide patterned tie, or a tailored skirt suit with padded shoulders and victory curls, searching guarded expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "room",
          "Interrogation room"
        ],
        [
          "boulevard",
          "Palm boulevard",
          "a palm-lined boulevard in hazy golden California sun with a streetcar passing"
        ],
        [
          "club",
          "Jazz club",
          "a smoky jazz club lit by warm neon and small table lamps"
        ]
      ]
    ],
    "overlays": [
      "id-card"
    ],
    "filters": [
      "vignette-dark",
      "grain-fine"
    ],
    "care": "The game's cases include real murders of the era: never a victim, a crime scene, a body or a real case name. No badge numbers, police insignia or handgun. Never the detective's name or his shield. The black-and-white mode is a code toggle.",
    "sources": [
      "https://en.wikipedia.org/wiki/L.A._Noire",
      "https://support.rockstargames.com/articles/46UuMuZDHX1suxMHFJShI0/accessing-black-and-white-mode-in-l-a-noire",
      "https://www.engadget.com/2011-05-19-are-you-playing-l-a-noire-in-black-and-white.html"
    ],
    "hindsight": true
  },
  {
    "id": "color-seeps",
    "name": "Color seeping in",
    "line": "A black-and-white sitcom town turning to color",
    "when": {
      "year": 1958
    },
    "madeIn": 1998,
    "certainty": "about",
    "mood": "wonder and awakening",
    "glyph": "a grey apple turning red",
    "palette": [
      "#1A1A1A",
      "#8C8C8C",
      "#EDEDED",
      "#E2524A",
      "#F2B6A0"
    ],
    "medium": [
      "Selective-color film still",
      "Grey world, warm face",
      "A film still where only the person has turned to color."
    ],
    "people": "Pastel cardigans with pleated skirts and ponytails, letterman sweaters, Oxford shirts and crew cuts.",
    "prompt": "1950s TV-sitcom small town as a late-1990s film shows it waking into color, a film still, photographed, not drawn, head and shoulders, the background and clothes in crisp hard-lit black and white like an old television show, while the person's face, lips and eyes glow in warm natural full color with soft light, a cardigan and a ponytail or an Oxford shirt and a neat crew cut, a picket-fenced street with a diner behind in grey, a single bright red apple clearly visible in the frame, wide-eyed wondering expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "street",
          "Picket-fence street"
        ],
        [
          "diner",
          "Soda-fountain diner",
          "a soda-fountain diner with chrome stools and a checkered floor, all in grey"
        ],
        [
          "lane",
          "Lovers' lane",
          "a quiet tree-lined lane at dusk, all in grey, with blossoms beginning to turn pink"
        ]
      ]
    ],
    "overlays": [
      "crt-bezel"
    ],
    "filters": [
      "grain-fine"
    ],
    "care": "The film's segregation allegory and its book burning: never signs, crowds or fires. The selective color is partly code (desaturate the background over a color edit): the model often turns everything grey or everything color. Never the TV repairman or a remote control as a prop. Demo first: does the split hold?",
    "sources": [
      "https://theasc.com/articles/pleasantville-black-and-white-in-color",
      "https://beforesandafters.com/2019/04/22/going-back-to-pleasantville-when-doing-a-di-wasnt-so-easy/",
      "https://en.wikipedia.org/wiki/Pleasantville_(film)"
    ],
    "hindsight": true
  },
  {
    "id": "drowned-deco",
    "name": "Drowned deco city",
    "line": "An art deco city under the sea, leaking",
    "when": {
      "year": 1960
    },
    "madeIn": 2007,
    "certainty": "stated",
    "mood": "glamour gone wrong",
    "glyph": "a round porthole with a fish",
    "palette": [
      "#1E4A4F",
      "#3E8C86",
      "#C08A3E",
      "#E8C07A",
      "#151A1C"
    ],
    "medium": [
      "In-game frame",
      "Widescreen, light grain",
      "A moody widescreen game frame with light film grain."
    ],
    "people": "Slightly worn 1950s cocktail dresses with long gloves, wide-lapel suits with bow ties.",
    "prompt": "1960 alternate-history art deco city at the bottom of the sea as an atmospheric game renders it, a game render, head and shoulders, warm amber light from geometric bronze sconces on one side and cold sea-green light through a huge round porthole on the other, rippling water caustics across the face, beads of condensation, a slightly worn 1950s cocktail dress with long gloves or a wide-lapel suit with a bow tie, a vast window with drifting kelp and a school of fish behind, decayed glamour, haunted watchful expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "atrium",
          "Porthole atrium"
        ],
        [
          "ballroom",
          "Flooded ballroom",
          "a flooded art deco ballroom, water ankle-deep and glinting, bronze columns and dripping chandeliers"
        ],
        [
          "tunnel",
          "Seabed glass tunnel",
          "a curved glass tunnel on the seabed with blue-green water and fish all around"
        ]
      ]
    ],
    "overlays": [
      "halftone-cover"
    ],
    "filters": [
      "grain-fine",
      "vignette-dark"
    ],
    "care": "Never the armored diving suit with a drill, the little girl with a syringe, masked mutants, a glowing power hand, the lighthouse entry, the city's name, the founder or his slogans. A party mask is the mutants' sign: left out. Horror violence and drug themes stay out.",
    "sources": [
      "https://en.wikipedia.org/wiki/Rapture_(BioShock)",
      "https://whatculture.com/amp/gaming/art-perspective-bioshock-art-deco",
      "https://blog.lareviewofbooks.org/post/return-rapture-celebrating-legacy-bioshock-10-year-anniversary/"
    ],
    "hindsight": true
  },
  {
    "id": "madison-smoke",
    "name": "Madison Avenue smoke",
    "line": "An ad agency of 1960 in warm haze and teak",
    "when": {
      "year": 1960
    },
    "madeIn": 2007,
    "certainty": "stated",
    "mood": "cool confidence",
    "glyph": "a teak desk lamp",
    "palette": [
      "#2F3A40",
      "#B88B4A",
      "#D9C9A8",
      "#6E2E2A",
      "#8FA6A3"
    ],
    "medium": [
      "Period-drama still",
      "Widescreen, warm haze",
      "A 16:9 period-drama still with a warm haze."
    ],
    "people": "Narrow-lapel charcoal suits with thin dark ties, fitted sheath dresses with pointed collars, pearl strands, bouffants and sleek flips.",
    "prompt": "1960 Madison Avenue as an acclaimed period drama series films it, a film still, photographed, not drawn, head and shoulders, soft daylight through tall office windows with a faint haze in the air, a corner office of warm teak and mid-century modern furniture behind, muted charcoal, caramel and cream palette with one deep red accent, a narrow-lapel charcoal suit with a thin dark tie and a white shirt, or a fitted sheath dress with a pointed collar, a strand of pearls and a bouffant, cool composed expression with a hint of melancholy",
    "setting": [
      "place",
      "Place",
      [
        [
          "office",
          "Corner office"
        ],
        [
          "bar",
          "Low-lit bar",
          "a low-lit wood-paneled bar with amber lamps and a faint haze"
        ],
        [
          "kitchen",
          "Suburban kitchen",
          "a sunny early-1960s suburban kitchen in pale yellow and turquoise"
        ]
      ]
    ],
    "overlays": [
      "id-card"
    ],
    "filters": [
      "grain-fine"
    ],
    "care": "Never the falling silhouette, the lead's hat with a folded pocket square, the agency's name or a real brand pitch. No cigarette or glass in hand (haze and an ashtray in the background at most). The show's sexism stays out of any copy.",
    "sources": [
      "https://en.wikipedia.org/wiki/Mad_Men_season_1",
      "https://interiordesign.net/projects/welcome-to-1969-mad-men-s-award-winning-set-design/",
      "https://docomomo-us.org/news/is-mad-men-good-for-preservation"
    ],
    "hindsight": true
  },
  {
    "id": "rain-corridor",
    "name": "Rain-lit corridor",
    "line": "A narrow Hong Kong stair, rain, and slow time",
    "when": {
      "year": 1962
    },
    "madeIn": 2000,
    "certainty": "stated",
    "mood": "longing and restraint",
    "glyph": "a streetlamp in slanting rain",
    "palette": [
      "#8E1C1F",
      "#2F5B45",
      "#D8A24A",
      "#1A1414",
      "#E9D8BF"
    ],
    "medium": [
      "35 mm film still",
      "Deep red and green",
      "A rich saturated 1.66:1 film still."
    ],
    "people": "High-collared fitted dresses in one plain deep color, slim dark suits, slick side-parted hair.",
    "prompt": "Early-1960s Hong Kong as a celebrated 2000 romance film photographs it, a film still, photographed, not drawn, head and shoulders, seen through a narrow doorway, a single warm streetlamp in falling rain, deep crimson walls and dark green tiles, glowing round paper lanterns and plain blank weathered wooden boards along the alley, clearly visible, soft haze, a high-collared fitted dress in one plain solid deep color with neatly set hair, or a slim dark suit with slick side-parted hair, a narrow stone stair glistening in the rain behind, rich saturated color with heavy shadow, quiet longing expression, as if time has slowed",
    "setting": [
      "place",
      "Place",
      [
        [
          "stair",
          "Rainy stair"
        ],
        [
          "corridor",
          "Red-walled corridor",
          "a cramped corridor with deep red walls and one warm bare bulb"
        ],
        [
          "curtains",
          "Red-curtained room",
          "a dim hotel room with heavy red curtains and a single warm lamp"
        ]
      ]
    ],
    "overlays": [
      "film-rebate"
    ],
    "filters": [
      "grain-fine",
      "halation"
    ],
    "care": "The fitted high-collared dress is common 1960s Hong Kong dress, but the film's sequence of patterned dresses is its signature: plain colors only, never a print, never the pose against the wall, the noodle thermos, the clock, the temple wall or the waltz. Smoking stays out of the hands. Step-printed slow motion is code. Demo first: does a print appear?",
    "sources": [
      "https://www.criterion.com/films/198-in-the-mood-for-love",
      "https://www.filmcomment.com/article/of-love-and-the-city-wong-kar-wais-in-the-mood-for-love/",
      "https://en.wikipedia.com/wiki/Fa_yeung_nin_wa"
    ],
    "hindsight": true
  },
  {
    "id": "silver-court",
    "name": "Silver courtyard",
    "line": "A Mexico City home in crisp silver monochrome",
    "when": {
      "year": 1971
    },
    "madeIn": 2018,
    "certainty": "stated",
    "mood": "tender memory",
    "glyph": "a laundry line over a tiled roof",
    "palette": [
      "#0E0E0E",
      "#4A4A4A",
      "#9A9A9A",
      "#D6D6D6",
      "#F7F7F7"
    ],
    "medium": [
      "Monochrome 65 mm still",
      "Wide, silver, grainless",
      "A wide 2.39:1 digital black-and-white film still."
    ],
    "people": "Simple cotton dresses with cardigans, short-sleeved shirts of 1970, plain braids or neatly combed hair.",
    "prompt": "1970s Mexico City as a modern memory film photographs it, a film still, photographed, not drawn, head and shoulders, crisp clean digital black and white with a long smooth tonal scale and no visible grain, bright soft daylight from an open sky, deep focus, a simple cotton dress with a cardigan or a short-sleeved shirt of the period, hair in a plain braid or neatly combed, a tiled courtyard and rooftop laundry lines softly behind, calm tender dignified expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "court",
          "Tiled courtyard"
        ],
        [
          "avenue",
          "Busy avenue",
          "a busy 1970s city avenue with old cinema facades and rounded cars, all in silver monochrome"
        ],
        [
          "beach",
          "Beach at dusk",
          "a wide calm beach at dusk with soft silver light on gentle waves"
        ]
      ]
    ],
    "overlays": [
      "film-rebate"
    ],
    "filters": [
      "tonemap"
    ],
    "care": "The film depicts the 1971 massacre: never a crowd, riot, gun or street violence. The birth scene and the beach rescue stay out (the beach option is calm and empty). Never a domestic worker's uniform as the default, never the user's ethnicity framed as a role. Never the airplane reflected in floor water.",
    "sources": [
      "https://theasc.com/articles/roma-memories-of-mexico",
      "https://www.bfi.org.uk/sight-and-sound/reviews/film-week-roma-reframes-alfonso-cuarons-boyhood-through-eyes-his-familys-maid",
      "https://www.criterion.com/films/30124-roma",
      "https://www.wikipedia.org/wiki/Roma_(2018_film)"
    ],
    "hindsight": true
  },
  {
    "id": "flashlight",
    "name": "Flashlight suburb",
    "line": "Autumn dusk in a Midwest town, flashlights up",
    "when": {
      "year": 1983
    },
    "madeIn": 2016,
    "certainty": "stated",
    "mood": "nostalgia with a chill",
    "glyph": "a flashlight beam through trees",
    "palette": [
      "#1F2B3A",
      "#C7652E",
      "#E3B35C",
      "#5A6B4A",
      "#B83A3A"
    ],
    "medium": [
      "Streaming-series still",
      "Wide 2:1, soft halation",
      "A 2:1 streaming-series still with soft halation."
    ],
    "people": "Puffy down vests over plaid flannel shirts, corduroy jackets, striped turtlenecks, feathered hair or bowl cuts.",
    "prompt": "Early-1980s small-town Midwest as a nostalgic 2010s streaming series remembers it, a film still, photographed, not drawn, head and shoulders, blue autumn dusk on a wooded road, the warm beam of a handheld flashlight crossing the face through light fog, orange sodium streetlamp glow behind, muted early-1980s film look with soft halation and fine grain, a puffy down vest over a plaid flannel shirt or a corduroy jacket, feathered hair, curious brave expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "road",
          "Wooded road at dusk"
        ],
        [
          "den",
          "Wood-paneled den",
          "a cozy wood-paneled basement den lit by warm table lamps, with a plaid couch"
        ],
        [
          "arcade",
          "Small-town arcade",
          "a small-town arcade of glowing cabinet screens in a dark room with colored light"
        ]
      ]
    ],
    "overlays": [
      "lens-flare"
    ],
    "filters": [
      "halation",
      "grain-fine"
    ],
    "care": "Never the pink dress with a buzz cut and a nosebleed, a wall of letters with string lights, a walkie-talkie bike gang, red title type, a red-sky other world, the monster or the lab. A child's look comes from the user's own photo only (the app's age rules hold).",
    "sources": [
      "https://awardsdaily.com/?p=111504",
      "https://www.studiobinder.com/blog/stranger-things-cinematography/",
      "https://www.looper.com/1033608/how-stranger-things-manages-to-get-that-signature-80s-look",
      "https://en.wikipedia.org/wiki/Stranger_Things"
    ],
    "hindsight": true
  },
  {
    "id": "neon-bay",
    "name": "Neon bay",
    "line": "A Florida bay city in magenta and teal neon",
    "when": {
      "year": 1986
    },
    "madeIn": 2002,
    "certainty": "stated",
    "mood": "hot neon glamour",
    "glyph": "a palm against a striped sunset",
    "palette": [
      "#FF4FA3",
      "#29D3C8",
      "#FFB15C",
      "#3B1F5E",
      "#F6E7D7"
    ],
    "medium": [
      "In-game frame",
      "Heavy bloom",
      "An early-2000s game frame with heavy bloom and hazy light."
    ],
    "people": "Loose plain pastel linen shirts open at the collar with thin gold chains, big permed hair, bright one-shoulder tops, hoop earrings.",
    "prompt": "Mid-1980s Florida beach city as a neon-soaked open-world game paints it, a game render, head and shoulders, magenta, orange and violet sunset sky, teal and pink neon tubes glowing on pastel art deco hotels behind, the neon running only in plain horizontal bands, stripes and curved waves along the facades, palm silhouettes, warm hazy bloom and glossy reflections, a loose plain solid-color pastel linen shirt open at the collar with a thin gold chain, or big permed hair with a bright one-shoulder top and hoop earrings, warm sunset light on the person's own skin tone, cool confident half-smile",
    "setting": [
      "place",
      "Place",
      [
        [
          "drive",
          "Deco beach drive"
        ],
        [
          "causeway",
          "Palm causeway",
          "a palm-lined causeway over still water at dusk, the sky striped magenta and orange"
        ],
        [
          "club",
          "Mirrored nightclub",
          "a mirrored nightclub with pink and teal light bouncing off chrome and glass"
        ]
      ]
    ],
    "overlays": [
      "postcard-back"
    ],
    "filters": [
      "halation",
      "cross-process"
    ],
    "care": "The biggest call in the set. Never a floral shirt, a pastel jacket over a T-shirt with rolled sleeves, painted cover tiles with black borders, pink script lettering, a speedboat, a helicopter, specific cars, a gun or the city's name. Crime and drugs stay out of the hint. Keep the neon 1980s, never a modern Florida: the 2026 premiere of the series' next game makes this look crowded. Demo first: does the shirt stay plain?",
    "sources": [
      "https://gamesradar.com/with-gta-6-taking-us-back-to-miami-heres-how-the-original-gta-vice-city-came-to-life",
      "https://gta.fandom.com/wiki/Grand_Theft_Auto:_Vice_City",
      "https://www.ggrecon.com/articles/vice-city-older-than-its-80s-setting/"
    ],
    "hindsight": true
  },
  {
    "id": "green-gold-cafe",
    "name": "Green-gold Montmartre",
    "line": "A storybook Paris café in green and red-gold",
    "when": {
      "year": 1997
    },
    "madeIn": 2001,
    "certainty": "stated",
    "mood": "playful and tender",
    "glyph": "a café cup with a leaf",
    "palette": [
      "#2F6B3A",
      "#9BBF4E",
      "#C8321F",
      "#E9A93A",
      "#F4E3B8"
    ],
    "medium": [
      "Graded film still",
      "Wide 2.35:1, green and gold",
      "A 2.35:1 film still in a green, red and gold grade."
    ],
    "people": "Knitted cardigans over simple dresses, wool waistcoats over shirts with rolled sleeves.",
    "prompt": "Late-1990s Paris as a whimsical French film paints it, a film still, photographed, not drawn, head and shoulders, a slightly wide lens close to the face, warm golden light with saturated emerald greens and deep reds, every other color pulled toward them, a knitted cardigan over a simple dress or a wool waistcoat over a shirt, a small café with green walls and a zinc bar softly behind, storybook glow, a secret mischievous half-smile",
    "setting": [
      "place",
      "Place",
      [
        [
          "cafe",
          "Green-walled café"
        ],
        [
          "grocer",
          "Corner grocer",
          "a corner fruit and vegetable shop with crates of red apples and green leaves under an awning"
        ],
        [
          "steps",
          "Steps below the basilica",
          "long stone steps climbing to a white domed basilica in golden late-summer light"
        ]
      ]
    ],
    "overlays": [
      "film-rebate"
    ],
    "filters": [
      "halation",
      "grain-fine"
    ],
    "care": "Never the short black bob with straight bangs (the heroine's sign), a garden gnome, a photo-booth album, a custard spoon, skipping stones or the café's name. The plot is set off by a real princess's death: never mention it.",
    "sources": [
      "https://nofilmschool.com/iconic-film-color-grades",
      "https://apollo-magazine.com/?p=1040501",
      "https://en.wikipedia.org/wiki/Am%C3%A9lie"
    ],
    "hindsight": true
  },
  // Marcin, 30.11.2026: "add the witcher" (a Polish dark fantasy: placed in its in-world year as a style stop)
  {
    "id": "misty-marches",
    "name": "Monster-hunter marches",
    "line": "Bogs, crows and mist over war-torn kingdoms",
    "when": {
      "year": 1272
    },
    "madeIn": 2015,
    "hindsight": true,
    "certainty": "style",
    "mood": "dark Slavic fantasy",
    "glyph": "a crow on a bare birch",
    "palette": [
      "#3E4A3D",
      "#7A6A4F",
      "#B8A27A",
      "#2A2D2F",
      "#8C2F23"
    ],
    "medium": [
      "Game photo mode",
      "A still from a dark fantasy role-playing game",
      "A paused open-world game frame in photo mode, painterly realistic."
    ],
    "people": "Worn leather jerkins over padded gambesons, travel cloaks, road grime.",
    "prompt": "Dark fantasy role-playing game portrait in a war-torn northern kingdom, head and shoulders, the person's own features, hair and skin tone: a worn dark leather jerkin over a padded gambeson, a heavy travel cloak, road grime, muted autumn light through low mist, a bog of dead birches and a wattle-and-daub village behind, crows in bare trees far off, painterly realistic game render with soft volumetric fog, a grim weary expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "bog",
          "Misty bog"
        ],
        [
          "harbor",
          "Free city harbor",
          "a quiet free city harbor at dusk with timber cranes, red-tiled gables and lanterns on the water, the quays empty"
        ],
        [
          "isles",
          "Northern isles",
          "windswept northern isles of standing stones, heather and a grey sea under low clouds"
        ],
        [
          "vineyard",
          "Sunny wine country",
          "a sunlit southern wine country of vineyards, cypress hills and a white fairy-tale castle far off, warm golden afternoon"
        ],
        [
          "keep",
          "Snowbound keep",
          "a ruined stone keep high in snowy mountains, wind and drifting snow, a cold blue dusk, the courtyard empty"
        ],
        [
          "tavern",
          "Roadside tavern",
          "a smoky timber roadside tavern lit by a hearth fire and candles, empty benches and tankards on rough tables"
        ]
      ]
    ],
    "filters": [
      "halation"
    ],
    "overlays": [],
    "care": "Marcin asked for it (30.11.2026). Fantasy placed at the in-world year as a style stop. Vibe only: the mist, the bogs, the crows, the Slavic villages and the worn leather. Never the hero's white hair or cat eyes, the two swords on the back, the wolf medallion, the magic signs, the school armor, the scar over the eye, or any monster near the person.",
    "sources": [
      "https://en.wikipedia.org/wiki/The_Witcher_3:_Wild_Hunt"
    ]
  },
  // Marcin, 30.11.2026: "maybe the lord of the rings too?" (a mythic past, placed at about -4000 as a style stop)
  {
    "id": "fellowship-hills",
    "name": "Long road through green hills",
    "line": "Misty mountains, golden halls, a long quest",
    "when": {
      "year": -4000
    },
    "madeIn": 2001,
    "hindsight": true,
    "certainty": "style",
    "mood": "epic high fantasy",
    "glyph": "a winding road over green hills",
    "palette": [
      "#4F6B45",
      "#C9A55A",
      "#2F4A4E",
      "#8A7A5C",
      "#E3D7B5"
    ],
    "medium": [
      "Epic fantasy film still",
      "A frame from a sweeping early-2000s trilogy",
      "A 35mm widescreen film still with a green and gold grade."
    ],
    "people": "Weathered wool cloaks, hand-stitched linen and leather, braided or windswept hair.",
    "prompt": "Epic fantasy film still, head and shoulders, the person's own features, hair and skin tone: a weathered wool travel cloak over hand-stitched linen and leather, windswept hair, golden-hour light with a cool green-teal grade, vast green rolling hills and jagged misty mountains far behind under a dramatic sky, 35mm film grain, a resolute far-seeing expression",
    "setting": [
      "place",
      "Place",
      [
        [
          "hills",
          "Green hills"
        ],
        [
          "hall",
          "Golden mead hall",
          "a timber mead hall with carved gilded beams, woven tapestries and warm firelight"
        ],
        [
          "falls",
          "Valley of falls",
          "a quiet valley of tall waterfalls and pale stone terraces in soft morning haze"
        ]
      ]
    ],
    "filters": [
      "grain-fine"
    ],
    "overlays": [],
    "care": "Marcin asked for it (30.11.2026). A mythic past: Tolkien set it some six thousand years ago, placed at about -4000 as a style stop. Vibe only: the hills, the mountains, the green and gold grade, the wool and leather. Never the ring, pointed ears, bare hairy feet, a pointed grey hat or staff, the leaf brooch, the burning eye, any creature, or a famous character's look.",
    "sources": [
      "https://en.wikipedia.org/wiki/The_Lord_of_the_Rings_(film_series)"
    ]
  }
];
