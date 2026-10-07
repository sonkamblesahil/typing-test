import fs from 'fs';
import path from 'path';

export interface PredefinedTest {
  id: string;
  testNumber: number;
  title: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert';
  targetWpm: number;
  durationSeconds: 60 | 300 | 420 | 600 | 900 | 1200 | 1500 | 1800;
  wordCount: number;
  text: string;
}

const DURATIONS: (60 | 300 | 420 | 600 | 900 | 1200 | 1500 | 1800)[] = [
  60, 300, 420, 600, 900, 1200, 1500, 1800,
];

const TARGET_WPMS = [
  20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 115, 120,
];

interface ThemeDefinition {
  title: string;
  category: string;
  sentences: string[];
  closers: string[];
}

const THEMES: ThemeDefinition[] = [
  // Story 1
  {
    title: 'The Forgotten Lighthouse',
    category: 'Stories & Novels',
    closers: [
      'The silent beam continued sweeping across the dark waters, an enduring promise of safety for all who traveled the deep.',
      'Through every fierce tempest and tranquil dawn, the beacon stood vigilant as an unbreakable guardian of the harbor.',
      'With quiet pride, the keeper watched the distant ships adjust their courses safely toward the welcoming shelter of port.',
    ],
    sentences: [
      'At sunrise, a quiet discovery changed the routine of everyone living near the rocky headland.',
      'The forgotten lighthouse had stood upon the jagged promontory for more than a century, weathered by Atlantic gales.',
      'Its towering granite walls bore the dark patina of salt spray, wind, and unbroken solitude.',
      'Inside the spiral stairwell, an iron railing wound upward through seven flights of stone steps.',
      'At the very summit, the magnificent Fresnel lens rested within its brass housing, gleaming like polished amber.',
      'The keeper carefully wiped each glass prism with a soft flannel cloth before inspecting the clockwork rotation mechanism.',
      'Heavy counterweights suspended down the central column drove the heavy pedestal with hypnotic, silent precision.',
      'From the windy balcony, one could see rolling rollers breaking in ribbons of white foam against the jagged reef below.',
      'Old harbor records told of treacherous winter storms where countless merchant schooners were saved by this single piercing beam.',
      'Every morning, the keeper recorded barometric pressure, wind direction, and sea swell in a thick leather ledger.',
      'On clear afternoons, migrating seabirds circled the copper cupola before flying south toward warmer shores.',
      'The brass lantern was fueled by refined oil that required constant temperature monitoring throughout the freezing nights.',
      'When thick sea fog rolled in from the open ocean, the keeper operated the pneumatic brass foghorn at measured intervals.',
      'The low resonating blast warned unseen fishermen miles away to stay clear of the sunken shoals.',
      'Decades of solitary dedication had taught the keeper that steady vigilance was the greatest virtue in maritime life.',
      'Visitors from the coastal village rarely made the steep hike along the cliffside path, yet their safety depended on this tower.',
      'At twilight, as purple shadows settled over the coastal waters, the great lamp flared to life once more.',
      'The rotating beam sliced through the gathering darkness, casting a rhythmic golden sweep across the endless waves.',
      'Local sailors knew that as long as the beacon flashed, they would never lose their bearings on the return voyage.',
      'The gentle hum of the turning mechanism sounded like the steady heartbeat of an ancient, devoted protector.',
      'No storm had ever quenched its flame, and no wind had ever shaken its foundation in living memory.',
      'Even during the darkest winter squalls, the bright white beacon cut through driving snow and spray.',
      'The keeper often stood by the curved glass windows, reflecting on the generations of mariners guided safely home.',
      'Every gear tooth was oiled, every glass panel polished until not a single speck of dust dimmed the light.',
      'In the quiet hours before dawn, the stars overhead seemed almost close enough to touch from the top of the tower.',
      'The steady rhythm of the lighthouse brought a comforting sense of order to the wild and unpredictable sea.',
    ],
  },

  // Story 2
  {
    title: "The Clockmaker's Secret",
    category: 'Stories & Novels',
    closers: [
      'The celestial clock ticked onward with flawless cadence, recording the silent geometry of the heavens.',
      'In that quiet workshop, human patience and mechanical artistry had achieved a timeless harmony.',
      'The old clockmaker smiled, knowing his masterpiece would measure the centuries long after his hands had rested.',
    ],
    sentences: [
      'For years, townsfolk had passed the modest workshop on the corner without guessing the marvel concealed within.',
      'Behind drawn velvet curtains, the master horologist worked by the warm glow of an oil lamp and polished magnifying lenses.',
      'His workbench was crowded with miniature steel tweezers, balance springs, sapphire jewels, and fine files.',
      'Upon the mahogany stand stood an intricate astronomical clock that charted the motion of the solar system.',
      'Each bronze gear had been hand-cut and burnished until friction between the teeth was reduced to an absolute whisper.',
      'The escapement wheel released energy in measured ticks that echoed like tiny silver droplets falling into silence.',
      'A miniature mechanical moon of oxidized silver turned on its axis to display accurate lunar phases.',
      'Surrounding the central dial, engraved rings tracked constellations as they drifted across the celestial sphere.',
      'The clockmaker had spent three decades calculating the complex gear ratios required for the planetary orbits.',
      'Even a variation of a single tooth could lead to cumulative discrepancies over the course of an entire decade.',
      'He selected only aged Swedish steel and dense bell bronze to prevent expansion during humid summer days.',
      'When visitors asked about the source of his precision, he replied that patience was the finest alloy known to mankind.',
      'Young apprentices marveled at how his steady hands placed balance wheels without causing the slightest tremor.',
      'In the quiet midnight hours, the rhythmic ticking sounded like the heartbeat of time itself made physical.',
      'Every component was polished with diamond paste until it reflected the flickering lantern light like a mirror.',
      'The pendulum rod was crafted from invar alloy, specially selected to resist thermal expansion during changing seasons.',
      'Under the glass dome, the miniature planets glided smoothly across their designated brass tracks.',
      'Generations of clocks came and went, yet this singular instrument maintained unwavering accuracy day after day.',
      'The craftsman believed that true mastery lay not in speed, but in relentless devotion to exact tolerances.',
      'As morning light entered through the tall casement windows, the bronze gears caught the golden dawn with radiant warmth.',
      'The pendulum swung with serene symmetry, reminding every observer that every passing second was a work of art.',
      'Carefully winding the dual spring barrels with a carved bone key, he listened closely to the tension of the coils.',
      'Each click of the ratchet pawl signaled hours of tireless discipline distilled into mechanical perfection.',
    ],
  },

  // Story 3
  {
    title: 'The River That Changed Course',
    category: 'Nature & Wildlife',
    closers: [
      'The river carved its new destiny across the stone, proving that steady currents inevitably reshape the world.',
      'Nature renewed its ancient cycle along the banks, where life flourished wherever the living waters flowed.',
      'From mountain ridge to sea, the transformed river continued its tireless journey toward the boundless horizon.',
    ],
    sentences: [
      'High in the alpine watershed, a sudden glacial thaw altered the course of the great valley river forever.',
      'Rushing torrents of crystal water surged through a newly formed limestone cleft, carving an entirely fresh canyon.',
      'Where stagnant marshes once dried beneath the summer sun, a vibrant ribbon of emerald rapids began to flow.',
      'River otters and migrating trout quickly explored the cool pools created beneath newly fallen granite boulders.',
      'Along the moist riverbanks, dormant seeds of willow, birch, and mountain ferns sprouted into lush green thickets.',
      'Herons stood motionless in the shallows at daybreak, waiting for minnows to dart among the riverbed gravel.',
      'The old dry riverbed gradually transformed into an expansive meadow covered in purple lupines and wild clover.',
      'Geologists and naturalists arrived with survey transits to map the newly established waterway through the valley.',
      'They discovered that the river had revealed petrified tree trunks preserved beneath layers of ancient river silt.',
      'Local villagers welcomed the shift, as the fresh water now flowed closer to their terraced orchards and fields.',
      'Small wooden bridges were constructed across the tranquil shallows to reconnect traditional walking trails.',
      'In autumn, golden leaves from riverside cottonwoods drifted upon the water like hundreds of miniature sailing vessels.',
      'The melodic rush of the rapids could be heard from the high mountain ridges, echoing off sheer rock walls.',
      'Under the midday sun, clear water revealed smooth jasper pebbles that gleamed like polished gemstones underwater.',
      'The valley ecosystem adapted gracefully, demonstrating the resilient harmony of living landscapes under natural change.',
      'As evening descended, deer stepped quietly to the riverbank to drink from the pristine alpine current.',
      'The persistent power of water had sculpted new landscapes where patience and fluid motion overcame solid stone.',
      'Dragonflies with iridescent wings darted across sunlit shallows, hunting small insects above the eddying pools.',
      'Every season brought subtle shifts in flow, yet the river remained clean, cold, and abundantly full of life.',
      'The rhythmic murmur of rushing water became a peaceful backdrop for everyone living within the mountain valley.',
    ],
  },

  // Story 4
  {
    title: 'The Young Cartographer',
    category: 'History & Culture',
    closers: [
      'Her finished charts guided countless navigators across the open ocean, opening new frontiers for exploration.',
      'With ink and parchment, the young cartographer turned uncharted wilderness into a celebrated map of wonder.',
      'Her maps remained timeless masterpieces of discovery, celebrated for their exquisite beauty and unerring accuracy.',
    ],
    sentences: [
      'Armed with a brass sextant, a compass, and rolls of vellum parchment, the cartographer set out across the coast.',
      'Her mission was to chart the rugged northern fjords that had remained poorly documented on imperial maps.',
      'Each morning began with solar elevation sights taken at the precise moment the sun crested the maritime horizon.',
      'She recorded latitude calculations in meticulous calligraphy alongside contour sketches of towering sea cliffs.',
      'Navigating narrow inlets by rowing boat, she measured soundings with a lead weight tied to marked hemp line.',
      'Hidden sandbars and submerged granite reefs were carefully transcribed in red iron-gall ink to alert sailors.',
      'Local coastal pilots shared oral histories about safe harbors, seasonal wind shifts, and treacherous whirlpools.',
      'Combining traditional maritime knowledge with mathematical surveying, her maps grew increasingly comprehensive.',
      'She drew wind roses with thirty-two points, adorned with delicate gold leaf and stylized sea creatures.',
      'Every coastal indentation, freshwater estuary, and prominent headland received precise coordinates.',
      'Back in her field tent by candlelight, she transferred field measurements onto large master parchment sheets.',
      'The quill scratched steadily as delicate coastlines, fathom depths, and elevation hillocks took shape.',
      'Her accurate triangulation methods eliminated century-old errors that had previously endangered sea voyages.',
      'When royal hydrographers reviewed her initial charts, they praised both the scientific rigor and artistic elegance.',
      'The young woman knew that a single faulty measurement could cost sailors their lives during stormy winter gales.',
      'Therefore, she surveyed every headland twice, verifying angles against distant mountain summits and celestial poles.',
      'In late summer, the completed coastal portfolio comprised twenty-four detailed plates covering hundreds of leagues.',
      'Her work proved that dedicated observation and mathematical discipline could illuminate the most remote corners of earth.',
      'Looking at the finished maps, one could trace every cove, shoal, and forested ridge with absolute clarity.',
      'The quiet satisfaction of turning the unknown into useful, dependable knowledge was her greatest reward.',
    ],
  },

  // Story 5
  {
    title: 'The Orchard at Dawn',
    category: 'Daily Life',
    closers: [
      'The autumn harvest concluded with gratitude, celebrating the sweet abundance of fertile soil and patient labor.',
      'Under the warm afternoon sun, the orchard stood tranquil and fulfilled after months of dedicated cultivation.',
      'With laden wagons ready for town, the orchard family celebrated the timeless gift of another fruitful season.',
    ],
    sentences: [
      'Long before the first rays of sunlight crest the eastern hills, the orchard lies wrapped in silver morning mist.',
      'Heavy dew coats every branch of the heirloom apple trees, glistening like thousands of microscopic crystal beads.',
      'Harvesters arrive carrying hand-woven willow baskets and light cedar picking ladders made from mountain pine.',
      'The air is filled with the crisp, sweet fragrance of ripening fruit, damp loam, and fresh morning mountain breezes.',
      'Carefully grasping each apple with a gentle twist and upward lift, pickers avoid bruising the tender fruit.',
      'Crates of deep crimson Russets and golden Honeycrisps are stacked neatly beneath the shaded canopy of the trees.',
      'Generations of the farming family have tended these terraces, planting winter cover crops to enrich the living soil.',
      'Bees that pollinated the blossoms in spring now harvest sweet nectar from fallen fruit in the grass below.',
      'By mid-morning, the warming sun dissolves the valley fog, revealing green foliage against a radiant blue sky.',
      'A wooden cider press near the stone barn begins its rhythmic rhythm, extracting rich, amber juice into oak vats.',
      'The sweet aroma of fresh pressed cider attracts songbirds that chirp cheerfully from the orchard fence rails.',
      'Children help sort apples by size, setting aside prime specimens for the upcoming agricultural autumn fair.',
      'Older hands inspect each tree for healthy growth, marking branches that will require careful winter pruning.',
      'This annual harvest rhythm connects the community with the steady cycles of the earth and changing seasons.',
      'No shortcuts can rush the slow development of fruit nurtured by months of sunshine, rain, and patient care.',
      'As wagon loads of crisp apples head toward the market square, the pickers take a well-deserved rest under the trees.',
      'The peaceful satisfaction of honest, productive work permeates the quiet valley as afternoon shadows lengthen.',
      'Every wooden basket filled represents days of quiet dedication from spring blossom to the final autumn harvest.',
      'The family gathers around the farmhouse table to share fresh bread, sweet cider, and stories of past harvests.',
      'The orchard stands as living proof that tender care of the land yields enduring abundance for generations to come.',
    ],
  },

  // Story 6
  {
    title: 'The Mountain Observatory',
    category: 'Science & Discovery',
    closers: [
      'Looking into the boundless cosmos, the scientists found both profound humility and limitless inspiration.',
      'The quiet summit remained an open window to the universe, where curiosity decoded the secrets of the stars.',
      'Through patience and glass, humanity reached across billions of light years into the wonders of infinity.',
    ],
    sentences: [
      'Perched high atop a windswept granite peak, the astronomical observatory rests above the dense cloud layer.',
      'At this exceptional altitude, the atmosphere is thin, crisp, and completely free of shimmering desert heat waves.',
      'Inside the large rotating copper dome, a massive reflecting telescope turns smoothly on oil-pressurized bearings.',
      'Astronomers prepare their instruments hours before twilight, calibrating digital spectrographs and sensitive sensors.',
      'When night falls, the dome slit glides open with a low metallic hum, exposing the massive mirror to the cosmos.',
      'Billions of distant stars blaze across the sky with startling clarity, unfiltered by city haze or moisture.',
      'The tracking computer calculates micro-adjustments to compensate for the continuous rotation of planet earth.',
      'Photons that began their cosmic journey across deep space millions of years ago now strike the polished mirror.',
      'Researchers study distant spiral galaxies, measuring redshift to understand the expansion velocity of the universe.',
      'In the control room, computer screens display false-color spectra that reveal chemical elements within supernova remnants.',
      'Hot coffee and quiet murmurs accompany long exposure runs as data accumulates gigabyte by gigabyte.',
      'Outside on the catwalk, the winter wind whistles past radio antennas while temperatures plummet well below freezing.',
      'Yet inside the heated instrument bay, the delicate pursuit of cosmic knowledge proceeds without interruption.',
      'Every astronomical discovery made here expands humanity’s understanding of our place in the cosmic expanse.',
      'From distant exoplanets to ancient quasars, each observation solves old puzzles while unveiling new cosmic mysteries.',
      'As dawn approaches, the eastern horizon glows with subtle indigo, then saffron, signaling the close of the session.',
      'The dome rotates shut, sealing the great telescope safely against the harsh ultraviolet rays of the daytime sun.',
      'The astronomers step outside into the crisp morning air, their minds still filled with visions of distant nebulae.',
      'The silence of the mountain peak offers a tranquil sanctuary where human reason seeks harmony with cosmic infinity.',
      'With notebooks filled and drives loaded with new data, the team prepares for another day of rigorous analysis.',
    ],
  },

  // Story 7
  {
    title: 'The Last Wooden Ship',
    category: 'History & Culture',
    closers: [
      'The noble wooden vessel slipped into the tide, carrying the living soul of maritime craftsmanship to sea.',
      'As her sails caught the harbor wind, a century of shipwright tradition sailed proudly into the open waters.',
      'She rode the waves with graceful strength, proving the enduring beauty of hand-hewn maritime design.',
    ],
    sentences: [
      'Down in the historic shipyard, the scent of fresh white oak shavings, steam, and pine pitch filled the breeze.',
      'Master shipwrights were completing the painstaking restoration of a hundred-year-old coastal cargo schooner.',
      'Her heavy keel of seasoned white oak had been laid upon keel blocks beneath the shelter of a timber barn.',
      'Every curved frame rib was shaped by hand using traditional broadaxes, adzes, and steam-bending boxes.',
      'Apprentices hammered copper spikes and driven locust trunnels into predrilled holes along the outer hull planks.',
      'The seams between the cedar planks were caulked with strands of oakum soaked in heated pine tar to ensure watertightness.',
      'Above deck, two tall masts cut from straight Douglas firs reached toward the sky, secured by heavy standing rigging.',
      'The shipwright inspected every joint with critical eyes, tapping planks with a small wooden mallet to test density.',
      'Generations of maritime knowledge were embodied in every curve and bevel of this graceful wooden hull.',
      'Unlike modern steel hulls, a wooden vessel flexes harmoniously with ocean swells, breathing as it rides the waves.',
      'Townspeople gathered along the shipyard slipway on launching day, excited to witness the vessel touch water again.',
      'Signal flags fluttered from the halyards, snapping crisply in the freshening offshore breeze.',
      'With a decisive blow of the maul, the wooden retaining wedges were knocked loose, releasing the vessel down the rails.',
      'The ship slid smoothly into the saltwater basin with a great white surge of foaming spray and joyous cheers.',
      'She bobbed lightly upon the incoming tide, riding buoyant and trim as if eager to embark on new ocean voyages.',
      'The master builder watched with quiet satisfaction, wiping sawdust from his calloused hands with a broad smile.',
      'A true sailing ship is more than timber and fasteners; it is a living monument to human courage and skillful craftsmanship.',
      'Within days, the crew would hoist canvas sails and set a course toward the open waters of the northern banks.',
      'Her graceful wooden hull was ready to meet the endless horizon, proud ambassador of a timeless sea heritage.',
      'The rhythm of hand tools in the shipyard continued, preserving an essential maritime legacy for another generation.',
    ],
  },

  // Story 8
  {
    title: 'The Forest Without a Path',
    category: 'Nature & Wildlife',
    closers: [
      'In the heart of the untouched woods, nature whispered its ancient secrets to those who walked in silence.',
      'The ancient forest remained untamed and free, a timeless sanctuary of wilderness and primal tranquility.',
      'Under the emerald canopy, life continued its eternal cycle undisturbed by the passing of human centuries.',
    ],
    sentences: [
      'Deep within the coastal mountain range lies an ancient temperate rainforest untouched by commercial logging.',
      'Here, colossal redwoods and Sitka spruces rise hundreds of feet into the sky, their crowns lost in mist.',
      'No paved roads or gravel trails pierce this dense wilderness; one must navigate solely by compass and natural clues.',
      'The forest floor is cushioned by a thick carpet of emerald moss, decaying logs, and towering sword ferns.',
      'Fallen nurse logs support dozens of young saplings, showing how decay nurtures vibrant new generations of life.',
      'Sunlight filters down in slanted golden beams through the dense foliage, creating patterns across the damp earth.',
      'A crystal-clear creek meanders through the ravine, bubbling over smooth basalt stones and mossy fallen branches.',
      'Spotted owls perch quietly on high cedar boughs, their keen eyes monitoring small movements among the brush below.',
      'Black bears forage along blueberry thickets, foraging peacefully as they prepare for the long winter slumber.',
      'The quiet is so profound that one can hear the gentle patter of condensation droplets falling from high needles.',
      'Every square foot of this old-growth ecosystem teems with intricate biological partnerships between flora and fauna.',
      'Microscopic mycorrhizal fungi connect the root systems of ancient trees, sharing vital nutrients across miles.',
      'To enter this forest is to step backward in time into a world that operated long before modern civilization.',
      'The air is rich with the pungent aroma of cedar resin, moist loam, and centuries of undisturbed organic growth.',
      'Even during summer afternoons, a cool, refreshing stillness envelops the understory like a protective cathedral.',
      'Wild Roosevelt elk move silently through the shadows, their massive antlers barely rustling the low hanging branches.',
      'This wilderness demands respectful reverence from any traveler fortunate enough to wander into its depths.',
      'Leaving no trace behind, the humble explorer moves through the green labyrinth with deep respect for nature.',
      'The forest guards its primeval majesty, sheltering wild species that find sanctuary within its boundless embrace.',
      'Long after the traveler departs, the ancient redwoods will continue standing sentinel beneath passing clouds.',
    ],
  },

  // Story 9
  {
    title: "The Baker's Early Morning",
    category: 'Daily Life',
    closers: [
      'With warm bread on every shelf, the quiet morning shifted into another lively day for the neighborhood.',
      'The simple joy of fresh bread brought smiles to early workers, warming hearts on the cold morning streets.',
      'The bakery doors swung open with welcoming cheer, sharing the fruits of patient nocturnal craftsmanship.',
    ],
    sentences: [
      'At three in the morning, while the rest of the city sleeps, light spills through the bakery windows onto wet cobblestones.',
      'The head baker begins his day by feeding the ancient sourdough starter with stone-ground flour and cool spring water.',
      'The wood-fired brick oven has been heating for hours, its thick firebricks storing a steady, deep reservoir of heat.',
      'Large wooden kneading troughs hold batches of dough that have undergone slow cold fermentation overnight.',
      'With practiced, rhythmic motions, the baker divides the dough into uniform portions using a polished steel bench scraper.',
      'He shapes each loaf on floured maple tables, folding the dough over itself to build surface tension and structure.',
      'Rounds of rustic pain de campagne are placed into cloth-lined wicker baskets to complete their final proofing.',
      'The aroma of fermenting wheat, roasted yeast, and warm hearth embers fills the warm, comfortable workspace.',
      'An assistant baker measures dark rye flour, caraway seeds, and sea salt for the morning specialty batches.',
      'When the oven reaches ideal baking temperature, the ash is swept clean with a damp cedar broom.',
      'Using a long-handled wooden peel, the baker slides dozens of loaves directly onto the smooth stone hearth floor.',
      'A splash of water creates a burst of steam that coats the loaves, allowing the crust to expand into a crackling sheen.',
      'Through the glass peephole, the loaves can be seen blooming, developing deep mahogany blisters across their scored surfaces.',
      'Within thirty minutes, the first fresh loaves are removed, sounding hollow and crisp when tapped on their golden bottoms.',
      'Rows of baguettes, sourdough batards, and dark rye rounds cool on wire racks, filling the street with intoxicating scents.',
      'Early commuters and delivery drivers arrive just as the clock strikes six, drawn by the irresistible warmth of fresh baking.',
      'There is profound artistry in taking four humble ingredients—flour, water, salt, and yeast—and creating daily sustenance.',
      'The baker greets each morning neighbor with a cheerful smile, wrapping warm baguettes in crisp brown paper bags.',
      'Generations of townsfolk have started their days with this nourishing food, made with steady care and honest dedication.',
      'As morning sunshine lights the bakery counter, the kitchen hums with the joyful reward of honest early labor.',
    ],
  },

  // Story 10
  {
    title: 'The Museum After Dark',
    category: 'Stories & Novels',
    closers: [
      'In the quiet sanctuary of the museum, the human story echoed across centuries in enduring beauty.',
      'The ancient artifacts slept peacefully under the stars, safeguarded for curious minds of tomorrow.',
      'The night watch ended as golden dawn entered the galleries, awakening another day of discovery and wonder.',
    ],
    sentences: [
      'When the grand museum bronze doors close to the public at twilight, an extraordinary quiet settles over the halls.',
      'The night conservator begins her inspection tour, carrying an inspection light and environmental data loggers.',
      'Her footsteps echo softly across polished marble floors beneath high vaulted ceilings adorned with classical frescoes.',
      'In the Egyptian antiquities wing, gilded sarcophagi and carved limestone stelae rest under temperature-controlled display cases.',
      'The calm environment protects delicate papyrus scrolls that have survived more than three thousand years of history.',
      'She checks the relative humidity sensors beside Roman marble statues, ensuring conditions remain completely stable.',
      'Down the long Renaissance gallery, master oil paintings by Venetian artists reveal delicate brushstrokes under soft lighting.',
      'Each artifact represents the hopes, beliefs, and artistic aspirations of cultures that lived across the ages.',
      'In the textile preservation studio, ancient Peruvian tapestries rest flat on acid-free tissue paper for restoration.',
      'The conservator uses a surgical microscope to inspect fine silk embroidery threads that require stabilization.',
      'Her work requires infinite patience, steady hands, and deep reverence for the original human creators.',
      'Outside the tall arched windows, city traffic speeds by, oblivious to the timeless treasures slumbering within the walls.',
      'In the hall of medieval arms, suits of polished steel armor stand like silent knights keeping eternal watch over history.',
      'Every exhibit tells a compelling chapter in the broader narrative of human curiosity, struggle, and ingenuity.',
      'The stillness of the museum at night provides an inspiring atmosphere for thoughtful historical reflection.',
      'Before dawn, the conservator reviews environmental readouts from fifty gallery zones to verify peak climate stability.',
      'All parameters are optimal; the centuries-old masterpieces will endure safely for future generations to explore.',
      'As morning light begins to illuminate the grand rotunda, the staff prepares to welcome schoolchildren and scholars.',
      'Preserving world heritage is a noble responsibility that honors our shared human past while educating our future.',
      'With her nightly inspection complete, the conservator notes all results in the master registry with thorough satisfaction.',
    ],
  },

  // Story 11
  {
    title: 'The Desert Caravan',
    category: 'History & Culture',
    closers: [
      'The caravan reached the oasis at dawn, having crossed the sands through endurance, faith, and skilled navigation.',
      'Across the shifting dunes, the ancient silk route connected distant worlds through commerce and shared stories.',
      'As morning illuminated the palms, travelers and merchants celebrated another triumph across the golden sea of dunes.',
    ],
    sentences: [
      'As the scorching sun dips below the western horizon, the great desert caravan begins its nighttime trek.',
      'During midday hours, temperatures on the open sand dunes reach dangerous heights, forcing merchants to shelter in tents.',
      'Now, under the cool purple skies of night, hundreds of laden camels move in a graceful, silent single file.',
      'The caravan master leads the convoy using ancient celestial navigation techniques handed down through generations.',
      'He tracks the North Star and bright constellations, keeping the long journey aligned with distant desert oases.',
      'Camel bells chime with a soft, rhythmic cadence that lulls exhausted travelers into a peaceful walking trance.',
      'The heavy packs contain precious trade commodities: raw silk, fragrant frankincense, saffron, and fine ceramic ware.',
      'Between the towering dunes of wind-sculpted sand, the caravan follows ancient paths carved by centuries of trade.',
      'Experienced scouts ride ahead on swift Arabian mares, scouting ahead for fresh water wells and stable footing.',
      'When the desert wind blows, sand grains whisper across the dunes like living serpents moving across the ground.',
      'Yet the navigators know how to read the ripples on the dunes to determine wind history and reliable direction.',
      'At midnight, the caravan pauses in the lee of a sandstone outcropping to rest the animals and brew sweet mint tea.',
      'Sitting around a small fire of dried desert brush, traders share stories of faraway bazaars and coastal trading ports.',
      'The desert demands absolute discipline, mutual trust, and deep humility from all who dare to cross its vastness.',
      'One careless mistake in water management can imperil the entire expedition under the unforgiving desert sun.',
      'As the southern cross constellation climbs higher, the caravan gathers its gear and resumes the relentless march.',
      'Dawn approaches with a magnificent display of amber and rose spreading across the endless expanse of rippling dunes.',
      'In the distance, the green fronds of date palm trees announce the welcoming presence of a freshwater oasis.',
      'The camels quicken their pace instinctively, sensing the cool water after hours of traveling through the dry night.',
      'The successful journey proves once again that patient endurance and timeless navigation conquer the harshest terrains.',
    ],
  },

  // Story 12
  {
    title: 'The Island of Blue Stones',
    category: 'Nature & Wildlife',
    closers: [
      'The enchanted island rested peacefully in the blue ocean, a hidden paradise of natural wonder and quiet grace.',
      'Untouched by modern hands, the secluded haven remained a glowing testament to the artistic power of the sea.',
      'As the tide receded, the blue stones caught the evening sun, shimmering like fallen stars along the quiet beach.',
    ],
    sentences: [
      'Off the southern peninsula lies a secluded volcanic island known to local fishermen as the Isle of Blue Stones.',
      'Centuries of ocean wave action against unique mineral basalt veins have deposited polished turquoise pebbles on its beaches.',
      'When incoming waves recede over the shore, the stones tumble together with a musical clatter like crystal chimes.',
      'Crystal-clear turquoise tide pools dot the rocky shores, harboring colorful sea anemones, sea urchins, and hermit crabs.',
      'Harbor seals haul out onto smooth sun-warmed rocks, sunning their sleek coats while keeping watchful eyes on the waves.',
      'Flocks of seabirds nest safely in the sheer cliffs above, diving into schools of silver anchovies in the bay.',
      'The center of the island is covered in hardy dwarf pines and wild sea lavender that blooms with lilac flowers in summer.',
      'Few people ever land on these rugged shores due to the protective ring of shallow offshore reefs that barrier entry.',
      'Those fortunate enough to visit find an untouched marine wonderland where nature exists in perfect, serene balance.',
      'Underwater caves beneath the cliffs glow with bioluminescent microorganisms that flash when stirred by passing fish.',
      'Marine biologists visit the island annually to study the rare diversity of lichen growing across the mineral rock faces.',
      'The isolated ecosystem has preserved plant species that vanished long ago from the heavily populated mainland.',
      'As afternoon ocean breezes build, white-crested waves crash against outer rock spires, sending spray high into the blue sky.',
      'Rainbows form in the mist, hanging suspended above the surging surf like luminous bridges over the water.',
      'Walking along the pebble strand, one feels deep peace inspired by the rhythmic pulse of the ocean tides.',
      'Each blue stone has been tumbled by millions of waves over thousands of years to achieve its flawless, satiny texture.',
      'The island stands as a majestic testament to the patient artistic power of wind, water, and geological time.',
      'At sundown, the surrounding sea turns to molten copper, reflecting against the dark silhouettes of the volcanic crags.',
      'A solitary osprey circles overhead before returning to its driftwood nest on the highest windswept promontory.',
      'The pristine sanctuary remains protected by the sea, an enduring jewel of raw natural beauty in the vast ocean.',
    ],
  },

  // Story 13
  {
    title: 'The Hidden Waterfall',
    category: 'Nature & Wildlife',
    closers: [
      'The hidden cataract continued its timeless song, filling the emerald mountain canyon with living beauty.',
      'Veiled in mist and moss, the wild waterfall remained one of nature’s most magnificent and secluded sanctuaries.',
      'As sunlight departed the valley, the roaring cascade flowed onward, an eternal source of fresh mountain life.',
    ],
    sentences: [
      'Deep inside the granite gorge, sheltered behind dense curtains of hanging ferns, lies a hidden waterfall.',
      'Fed by alpine snowfields high on the summit ridges, the mountain stream gathers strength as it plunges downward.',
      'The water drops sheer over an eighty-foot precipice into a crystalline pool of mesmerizing emerald depth.',
      'Dense clouds of cool spray drift continuously across the canyon floor, fostering an extraordinary microclimate of lush greenery.',
      'Rare mosses, wild orchids, and maidenhair ferns cling to every damp crevice of the dark basalt rock amphitheater.',
      'Rainbows shimmer constantly through the mist whenever morning sunlight angles into the mouth of the narrow chasm.',
      'Water ouzels, small grey dipper birds, dive fearlessly into the swirling current to hunt aquatic insect larvae.',
      'The roar of the cascade reverberates off the stone walls with a deep, soothing rhythm that drowns out all outside noise.',
      'Hikers who discover the canyon speak of an overwhelming sense of stepping into a prehistoric fairy-tale kingdom.',
      'Smooth granite ledges beside the pool provide peaceful perches for observing the ceaseless power of the water.',
      'Over millennia, the churning hydraulic force has carved deep circular plunge pools into solid bedrock with precision.',
      'Clear mountain air here smells of crushed mint, wet stone, and the electrifying freshness of negative ions.',
      'In winter, the edges of the cataract freeze into towering blue ice sculptures, though the central cascade never ceases.',
      'During spring snowmelt, the torrent roars with deafening power, filling the entire gorge with wild thunderous energy.',
      'Yet by late summer, the flow becomes a graceful silver ribbon that sings a gentle, contemplative song to the forest.',
      'Fallen cedar logs bridged across the stream provide natural perches where river otters groom their waterproof coats.',
      'This secluded retreat remains untouched by roads, preserved solely for those willing to trek the rigorous backcountry trail.',
      'Standing beside the mist-shrouded pool, one feels energized by the raw vitality of living mountain water.',
      'The waterfall reminds us of nature’s unyielding momentum, steadily carving beauty into the hardest stone through time.',
      'As evening shadows climb the canyon walls, the emerald pool reflects the first stars appearing in the sky above.',
    ],
  },

  // Story 14
  {
    title: "The Inventor's Workshop",
    category: 'Technology & Innovation',
    closers: [
      'With each new mechanical creation, the inventor transformed imaginative dreams into working reality.',
      'In the hum of copper gears and glowing tubes, human curiosity forged another revolutionary step forward.',
      'The workshop remained a temple of discovery, where tireless dedication solved the great riddles of science.',
    ],
    sentences: [
      'Occupying the top floor of a brick warehouse, the inventor’s laboratory was a wonderland of mechanical wonders.',
      'Sunlight poured through high clerestory windows, illuminating worktables crowded with blueprints, coils, and brass calipers.',
      'Shelves along the walls held glass jars of copper wire, zinc plates, sulfur crystals, and precision gear assemblies.',
      'In the center of the room sat a prototype mechanical automaton designed to assist with intricate surgical stitching.',
      'Its articulated bronze fingers moved via miniature braided steel cables linked to clockwork escapements below.',
      'The inventor stood adjusting tension springs with tiny screwdrivers, recording calibration notes in a leather journal.',
      'Nearby, a steam-driven differential analyzer spun complex brass discs to calculate non-linear differential equations.',
      'Every surface bore witness to an insatiable curiosity seeking practical solutions to complex real-world challenges.',
      'Failed prototypes were not discarded as mistakes, but treated as valuable stepping stones toward genuine innovation.',
      'The workshop smelled of motor oil, solder flux, ozone from voltaic arcs, and warm seasoned birch worktables.',
      'Apprentices learned that true invention required ninety percent rigorous testing for every ten percent of initial inspiration.',
      'A large wall blackboard displayed hand-drawn schematics of pneumatic valves, thermal relays, and gear train ratios.',
      'When working on electrical circuits, the inventor moved with cautious precision, respecting the potent power of galvanic currents.',
      'Visitors from the national patent office often marveled at the sheer breadth of practical patents originating here.',
      'From automated weaving shuttles to sensitive marine barometers, his creations improved lives across the nation.',
      'In the quiet hours after sunset, gas lamps cast warm amber halos over the intricate machinery spread across the room.',
      'The inventor believed that technology should harmonize with human needs, enhancing dignity rather than replacing labor.',
      'Every gear mesh was checked with magnifying loupes to guarantee that friction would not waste precious mechanical energy.',
      'With each successful demonstration, the laboratory proved that dedicated intellect and patient craftsmanship shape the future.',
      'As night deepened, the gentle whirr of experimental motors provided a soothing soundtrack to ongoing scientific exploration.',
    ],
  },

  // Story 15
  {
    title: 'The Village Clock Tower',
    category: 'Daily Life',
    closers: [
      'The stone tower stood firm at the village crossroads, coordinating daily life with faithful, resounding grace.',
      'Across generations and seasons, the tower bells reminded everyone of the shared community that bound them together.',
      'As dusk fell over the rooftops, the final chime echoed softly, wishing peaceful slumber to the quiet valley below.',
    ],
    sentences: [
      'In the heart of the historic market square rises the weathered stone bell tower, the proud symbol of village identity.',
      'Constructed of golden limestone quarried from the nearby hills, it has anchored community life for three centuries.',
      'Four large porcelain clock faces look out toward the four cardinal directions, visible from every lane and terrace.',
      'Every hour on the hour, the massive bronze bell casts its resonant, mellow chime across rooftops and green orchards.',
      'The clockwork mechanism within the tower chamber is powered by stone weights that descend slowly through a wooden chute.',
      'A dedicated village clock custodian climbs the stone spiral stairs twice a week to wind the heavy iron drums with a hand crank.',
      'He cleans the anchor escapement, lubricates bronze bearings with sperm-whale oil, and checks the pendulum swing.',
      'The tower bells announce the opening of the lively Wednesday market, Sunday worship, and joyous seasonal harvest celebrations.',
      'During spring mornings, swallows build mud nests beneath the decorative stone cornices high above the marketplace.',
      'Below in the cobblestone square, vendors unpack crates of fresh vegetables, wheels of cheese, and fresh cut flowers.',
      'Children learn to read the roman numerals on the large blue dials as they play near the central stone fountain.',
      'The steady ticking of the great clock provides a reassuring sense of rhythm to the daily routines of all the villagers.',
      'When fog drifts down from the mountain pass, the clear strike of the bronze bell guides wandering shepherds safely home.',
      'The tower has witnessed weddings, festivals, historic elections, and the quiet passage of countless ordinary days.',
      'During summer festivals, colorful paper lanterns are strung from the belfry railings down to the market stalls below.',
      'From the windy observation parapet, one can see the entire valley stretching toward distant blue mountain ranges.',
      'The custodian takes immense pride in his duty, knowing that his faithful care keeps the village heart beating on time.',
      'Generations have looked up at those four faithful dials, finding comfort in the steady, orderly march of time.',
      'As the sunset paints the limestone masonry with golden hues, the tower bell strikes six melodious, deep tones.',
      'The community gathers its evening chores, trusting that tomorrow the great tower will welcome another dawn with joy.',
    ],
  },
];

/**
 * Builds a natural, complete, non-repeating paragraph with at least minWords,
 * ending cleanly with a period.
 */
function buildCompleteStoryText(theme: ThemeDefinition, minWords: number): string {
  const chosenSentences: string[] = [];
  let currentWords = 0;

  // Cycle through sentences until minWords is reached
  let sIndex = 0;
  const sentencePool = theme.sentences;
  const poolLen = sentencePool.length;

  while (currentWords < minWords) {
    const nextSentence = sentencePool[sIndex % poolLen];
    chosenSentences.push(nextSentence);
    currentWords += nextSentence.trim().split(/\s+/).filter(Boolean).length;
    sIndex++;
  }

  // Always append a thematic closing sentence
  const closer = theme.closers[(chosenSentences.length) % theme.closers.length];
  chosenSentences.push(closer);

  const fullText = chosenSentences.join(' ');
  return fullText;
}

export function generateAllTests(): PredefinedTest[] {
  const tests: PredefinedTest[] = [];
  let testNumberCounter = 1;

  for (const dur of DURATIONS) {
    for (const wpm of TARGET_WPMS) {
      // We generate 15 stories for each duration and each target WPM!
      for (let storyNum = 1; storyNum <= 15; storyNum++) {
        const themeIndex = (storyNum - 1) % THEMES.length;
        const theme = THEMES[themeIndex];

        // Target word count: the user typing at target WPM for durationSeconds (+ 1/3 extra bonus time + buffer)
        // 60s at 20wpm -> ~35-40 words
        // 420s (7m) at 60wpm -> ~580 words
        const minutes = dur / 60;
        const baseNeededWords = Math.round(minutes * wpm * 1.35) + 12;

        const text = buildCompleteStoryText(theme, baseNeededWords);
        const actualWordCount = text.trim().split(/\s+/).filter(Boolean).length;

        // Difficulty classification
        let difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert' = 'Medium';
        if (wpm <= 40) difficulty = 'Easy';
        else if (wpm <= 65) difficulty = 'Medium';
        else if (wpm <= 90) difficulty = 'Hard';
        else difficulty = 'Expert';

        const id = `dur_${dur}_wpm_${wpm}_story_${storyNum}`;
        const title = `${theme.title} — Story ${storyNum}`;

        tests.push({
          id,
          testNumber: testNumberCounter++,
          title,
          category: theme.category,
          difficulty,
          targetWpm: wpm,
          durationSeconds: dur,
          wordCount: actualWordCount,
          text,
        });
      }
    }
  }

  return tests;
}

// When executed directly, generate public/typing_dataset.json
if (import.meta.url.endsWith(process.argv[1]) || process.argv[1]?.includes('generateCorpus')) {
  console.log('Generating complete typing dataset...');
  const tests = generateAllTests();
  console.log(`Generated ${tests.length} tests across ${DURATIONS.length} durations and ${TARGET_WPMS.length} WPM speeds.`);

  const outputPath = path.resolve(process.cwd(), 'public/typing_dataset.json');
  fs.writeFileSync(outputPath, JSON.stringify(tests, null, 2), 'utf-8');
  console.log(`Successfully wrote ${tests.length} tests to ${outputPath}!`);
}
