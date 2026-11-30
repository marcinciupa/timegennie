// TimeGennie: the reusable building blocks a user mixes into their own preset. Draft, 29.11.2026.
// Research: docs/research/02-analog-photography.md §3 and docs/research/03-digital.md (b).
//
// Three kinds (types.ts): RECORDERS live in each era (they are the era's device), FILTERS and OVERLAYS live here and
// are shared across eras. A filter or overlay is offered in an era when the era lists it; "Mix your own" can also show
// everything from the same band.
//
// Cost rule (research 02 §3): one AI edit at most per picture (the recorder's light, the tonality, the wardrobe); every
// code block is free and runs live while the user drags the timeline. Text (dates, captions, studio names) is always
// drawn in code, never by the model.
import type { Filter, Overlay, Setting } from './types';

const sw = (...colors: string[]) => ({ kind: 'swatch' as const, colors });
const ic = (glyph: string) => ({ kind: 'icon' as const, glyph });
const ex = { kind: 'example' as const };

// ── SETTINGS EVERY ERA SHARES ──────────────────────────────────────────────────────────────────────────────────────
export const GLOBAL_SETTINGS: Setting[] = [
  {
    id: 'preservation',
    name: 'Condition',
    default: 'museum',
    options: [
      { id: 'fresh', name: 'As made', prompt: 'freshly made, as it looked on the day it was finished, no aging' },
      { id: 'museum', name: 'Aged', prompt: 'naturally aged as a surviving original, gentle wear typical of the medium' },
      { id: 'fragment', name: 'Worn', prompt: 'heavily worn and damaged, losses and repairs typical of the medium, the face still intact' },
    ],
  },
  {
    id: 'frame',
    name: 'Show',
    default: 'flat',
    options: [
      { id: 'flat', name: 'Just the picture', prompt: 'the image fills the frame, seen flat and straight on' },
      { id: 'object', name: 'The object', prompt: 'show the whole object it was made on (the vase, panel, card, case or print) on a neutral background' },
      { id: 'museum', name: 'On a museum wall', prompt: 'displayed in a quiet museum gallery, softly lit, seen slightly from the side' },
    ],
  },
  {
    id: 'wardrobe',
    name: 'Clothes and hair',
    default: 'era',
    options: [
      { id: 'mine', name: 'Keep mine', prompt: 'keep the person\'s own clothes and hairstyle' },
      { id: 'era', name: 'Of the time', prompt: 'dress the person in typical generic clothing and hairstyle of the period' },
      { id: 'hair', name: 'Hair only', prompt: 'keep the clothes, give the hairstyle of the period' },
    ],
  },
  {
    id: 'expression',
    name: 'Expression',
    default: 'mine',
    options: [
      { id: 'mine', name: 'Keep mine', prompt: 'keep the person\'s expression' },
      { id: 'period', name: 'As then', prompt: 'the still, composed expression typical of portraits of the period' },
    ],
  },
];

// ── FILTERS ───────────────────────────────────────────────────────────────────────────────────────────────────────
export const FILTERS: Filter[] = [
  // spectral (the tell a LUT cannot fake: before about 1906 film saw blue light only)
  { id: 'blue-sensitive', name: 'Blue-sensitive', show: sw('#E8E4DA', '#3A332C'), via: 'ai', look: 'Pale eyes, dark lips and cheeks, stronger freckles.', prompt: 'blue-sensitive emulsion: blue eyes rendered pale, lips and rosy cheeks a little darker, freckles slightly more visible' },
  { id: 'orthochromatic', name: 'Orthochromatic', show: sw('#DDD8CC', '#2E2924'), via: 'both', look: 'Reds go dark, skies go white.' },
  // toning
  { id: 'salt-brown', name: 'Salt brown', show: sw('#D8C7A0', '#6B4A3A'), via: 'code', look: 'Matte warm red-brown on fibrous paper.' },
  { id: 'albumen', name: 'Albumen', show: sw('#E9D9B0', '#4A2E2A'), via: 'code', look: 'Glossy purple-brown, yellowed highlights.' },
  { id: 'sepia', name: 'Sepia', show: sw('#EADFC6', '#704F32'), via: 'code', look: 'Warm brown monochrome.' },
  { id: 'selenium', name: 'Selenium', show: sw('#E6E3DD', '#2A2A30'), via: 'code', look: 'Cool purple-black monochrome.' },
  { id: 'platinum', name: 'Platinum', show: sw('#E8E2D4', '#3B3833'), via: 'code', look: 'Matte, long scale of silvery greys.' },
  { id: 'palladium', name: 'Palladium', show: sw('#EDE2CF', '#4E3A2C'), via: 'code', look: 'Matte, warm brown greys.' },
  { id: 'cyanotype', name: 'Blueprint', show: sw('#E6EEF5', '#1F3F7A'), via: 'code', look: 'Prussian blue and white.' },
  { id: 'gum-pigment', name: 'Pigment print', show: sw('#A0523D', '#3F5A7A', '#6B6A3E'), via: 'both', look: 'Red chalk, blue-grey or olive pigment, brush marks.' },
  { id: 'mono-neutral', name: 'Black and white', show: sw('#F2F2F2', '#1A1A1A'), via: 'code', look: 'Neutral gelatin silver greys.' },
  { id: 'mono-hard', name: 'Hard mono', show: sw('#FFFFFF', '#000000'), via: 'code', look: 'High-contrast black and white.' },
  // color
  { id: 'hand-tint', name: 'Hand-tinted', show: sw('#D98C82', '#A9C2D6', '#E8D9B5'), via: 'both', look: 'Rosy cheeks and lips, pale washes slightly off the edges.', prompt: 'hand-colored with transparent paints: rosy cheeks and lips, pale tinted eyes and clothing, slightly imprecise color edges' },
  { id: 'gilding', name: 'Gold dabs', show: sw('#C9A24B'), via: 'code', look: 'Gold dabbed on jewelry and buttons.' },
  { id: 'starch-grain', name: 'Color dots', show: sw('#C8553D', '#5E8C4A', '#6A5AA8'), via: 'both', look: 'Pastel color built from red, green and violet grains.' },
  { id: 'slide-warm', name: 'Warm slide', show: sw('#C1272D', '#F2C230', '#2F5DA8'), via: 'code', look: 'Saturated reds and yellows, deep blue sky, dense shadows.' },
  { id: 'slide-cool', name: 'Cool slide', show: sw('#3E8FB0', '#D9D2C2', '#8C3B52'), via: 'code', look: 'Cooler, cyan-leaning color.' },
  { id: 'fade-magenta', name: 'Magenta fade', show: sw('#C77A8E', '#F1E3C8'), via: 'code', look: 'Cyan gone: pink skies, orange-pink skin.' },
  { id: 'fade-cyan', name: 'Green fade', show: sw('#7FA89A', '#F1E3C8'), via: 'code', look: 'Magenta and yellow gone: cyan-green.' },
  { id: 'amber-70s', name: 'Amber', show: sw('#E8B867', '#8A5A2B'), via: 'code', look: 'Warm amber-orange cast, muted greens.' },
  { id: 'instant-golden', name: 'Golden instant', show: sw('#C9A37A', '#3E6B66'), via: 'code', look: 'Creamy, warm highlights, teal shadows, bloom.' },
  { id: 'cross-process', name: 'Cross-processed', show: sw('#F3E36B', '#1E6F6A'), via: 'code', look: 'Yellow-green highlights, teal shadows, crushed blacks.' },
  { id: 'ccd-color', name: 'Early digital color', show: sw('#D9343A', '#E7ECEF', '#3A6EA5'), via: 'code', look: 'Cool crisp color with punchy reds.' },
  { id: 'oversaturate', name: 'Oversaturated', show: sw('#FF2E7E', '#00C2FF'), via: 'code', look: 'Saturation and contrast pushed hard.' },
  { id: 'selective-color', name: 'One color', show: sw('#1A1A1A', '#E8E8E8', '#E0245E'), via: 'code', look: 'Black and white with one color kept.' },
  { id: 'faded-warm', name: 'Faded warm', show: sw('#E9C48A', '#5A4A3A'), via: 'code', look: 'Lifted blacks, yellow-orange highlights.' },
  { id: 'sunburst', name: 'Sunburst', show: sw('#F2A93B', '#3A2A1A'), via: 'code', look: 'Warm, high contrast, strong vignette.' },
  { id: 'pastel-fade', name: 'Pastel fade', show: sw('#F3D3DA', '#D8E8EC'), via: 'code', look: 'Milky and pink-tinted.' },
  { id: 'retro-70s', name: 'Washed red', show: sw('#D9644A', '#E9D3B0'), via: 'code', look: 'Red-orange and washed out.' },
  { id: 'tonemap', name: 'Tone-mapped', show: sw('#4A6B8C', '#C9A45E', '#2A2A2A'), via: 'both', look: 'Exaggerated local contrast, halos, surreal skies.' },
  { id: 'pastel-duotone', name: 'Pastel duotone', show: sw('#F6B6D2', '#7FE0E0'), via: 'code', look: 'Pink and turquoise, milky blacks.' },
  { id: 'matte-peach', name: 'Matte peach', show: sw('#F2C4A8', '#7A8A6A'), via: 'code', look: 'Faded matte blacks, peachy skin, muted greens.' },
  { id: 'cool-fade', name: 'Cool fade', show: sw('#C8D6DE', '#3E4A52'), via: 'code', look: 'Cool, faded, low clarity.' },
  { id: 'moody-green', name: 'Moody green', show: sw('#5E6F55', '#D8C8B0'), via: 'code', look: 'Deep greens, warm skin, dark.' },
  { id: 'soft-negative', name: 'Soft negative', show: sw('#F0D2B8', '#9AB0A0'), via: 'code', look: 'Soft, warm, gentle portrait film.' },
  { id: 'classic-negative', name: 'Classic negative', show: sw('#2E5B5E', '#E8C9A0'), via: 'code', look: 'Teal shadows, warm highlights, real grain.' },
  { id: 'pink-grain', name: 'Pink grain', show: sw('#F4A6C0', '#FFD9C2'), via: 'code', look: 'Pink, grainy, saturated old-feed grade.' },
  { id: 'skin-smooth', name: 'Smooth skin', show: ic('a sparkle over a face oval'), via: 'code', look: 'Airbrushed skin; never reshapes the face.' },
  { id: 'high-key', name: 'High key', show: sw('#FFFFFF', '#FBE9E7'), via: 'code', look: 'Bright, flat, lifted skin.' },
  // optics
  { id: 'soft-glow', name: 'Soft focus', show: ic('a lens with a halo'), via: 'code', look: 'Glow around highlights, lost midtones.' },
  { id: 'petzval-swirl', name: 'Swirly edges', show: ic('a swirl'), via: 'code', look: 'Sharp center, soft swirling edges.' },
  { id: 'edge-blur', name: 'Cheap lens', show: ic('a lens with soft corners'), via: 'code', look: 'Fixed-focus softness toward the corners.' },
  { id: 'vignette-dark', name: 'Dark corners', show: ic('a rectangle with dark corners'), via: 'code', look: 'Dark vignette.' },
  { id: 'vignette-white', name: 'White oval', show: ic('an oval fading to white'), via: 'code', look: 'A bust fading to white or cream.' },
  { id: 'long-exposure', name: 'Long exposure', show: ic('a blurred head'), via: 'both', look: 'Slight movement blur from seconds of exposure.' },
  { id: 'barrel', name: 'Wide bulge', show: ic('a bulging grid'), via: 'code', look: 'Barrel distortion of a cheap or wide lens.' },
  { id: 'purple-fringe', name: 'Purple edges', show: sw('#9B4DCA'), via: 'code', look: 'Purple fringing on bright edges.' },
  { id: 'portrait-blur', name: 'Background blur', show: ic('an aperture'), via: 'code', look: 'Synthetic blur with a cutout edge.' },
  { id: 'halation', name: 'Halation', show: sw('#FF6A3D'), via: 'code', look: 'Red glow around bright highlights.' },
  // light (the AI pass)
  { id: 'direct-flash', name: 'Direct flash', show: ic('a lightning bolt'), via: 'ai', look: 'Flat bright face, hard shadow behind, background falling to black.', prompt: 'lit by a harsh direct on-camera flash' },
  { id: 'red-eye', name: 'Red eye', show: sw('#D0202E'), via: 'code', look: 'Red pupils from an on-axis flash (placed from face landmarks).' },
  { id: 'butterfly-light', name: 'Studio glamour light', show: ic('a spotlight'), via: 'ai', look: 'High key light, small shadow under the nose, glowing hair light.', prompt: 'lit by a high butterfly key light' },
  { id: 'squint-sun', name: 'Bright sun', show: ic('a sun'), via: 'ai', look: 'Midday sun, squinting eyes, hard shadows.', prompt: 'bright midday sun behind the photographer, squinting eyes, hard short shadows' },
  { id: 'monitor-glow', name: 'Screen glow', show: ic('a glowing monitor'), via: 'ai', look: 'Lit only by a bluish screen in a dark room.', prompt: 'lit only by a bluish computer monitor glow in a dark room' },
  // texture and compression
  { id: 'grain-fine', name: 'Fine grain', show: ic('fine dots'), via: 'code', look: 'Fine film grain.' },
  { id: 'grain-coarse', name: 'Coarse grain', show: ic('coarse dots'), via: 'code', look: 'Heavy, muddy grain.' },
  { id: 'halftone', name: 'Newsprint dots', show: ic('a halftone dot grid'), via: 'code', look: 'Halftone reproduction on newsprint.' },
  { id: 'low-res', name: 'Low resolution', show: ic('big pixels'), via: 'code', look: 'Down-sampled and blocky.' },
  { id: 'jpeg-block', name: 'Compression blocks', show: ic('an 8 by 8 block grid'), via: 'code', look: 'Heavy JPEG blocking and smear.' },
  { id: 'sensor-noise', name: 'Sensor noise', show: ic('colored speckles'), via: 'code', look: 'Blotchy luma and chroma noise.' },
  { id: 'oversharpen', name: 'Crunchy edges', show: ic('a jagged edge'), via: 'code', look: 'In-camera sharpening halos.' },
  { id: 'dither-256', name: '256 colors', show: ic('a dithered gradient'), via: 'code', look: 'Dithered to a web palette.' },
  { id: 'glitch-rgb', name: 'RGB glitch', show: sw('#FF0040', '#00FFD0'), via: 'code', look: 'Channel split and glitch bars.' },
  { id: 'interlace', name: 'Video lines', show: ic('horizontal scan lines'), via: 'code', look: 'Interlace combing, chroma bleed, tracking noise.' },
];

// ── OVERLAYS ──────────────────────────────────────────────────────────────────────────────────────────────────────
export const OVERLAYS: Overlay[] = [
  // the museum (painting eras)
  { id: 'museum-label', name: 'Museum label', show: ic('a small wall label'), look: 'A small caption card: the era, the medium and the user\'s name.', input: 'text' },
  // cases and sleeves
  { id: 'velvet-case', name: 'Velvet case', show: ex, look: 'A hinged case, velvet pad in red, green or purple, brass mat and preserver.' },
  { id: 'brass-mat', name: 'Brass mat', show: ic('an oval brass mat'), look: 'Oval, octagonal or rounded brass mat.' },
  { id: 'paper-sleeve', name: 'Paper sleeve', show: ic('an oval window in a sleeve'), look: 'A printed paper sleeve with an oval window.' },
  { id: 'snipped-corners', name: 'Snipped plate', show: ic('a plate with cut corners'), look: 'The bare plate with uneven snipped corners.' },
  // cards and mounts
  { id: 'visiting-card', name: 'Small card', show: ex, look: 'A thin cream card with ruled lines; studio imprint on the back.', input: 'text' },
  { id: 'cabinet-mount', name: 'Studio mount', show: ex, look: 'A thick card in cream, black and gilt or maroon, an embossed studio name the user types.', input: 'text' },
  { id: 'stereo-card', name: 'Twin card', show: ic('two arches side by side'), look: 'Two arched views on a buff, grey, yellow or orange card; a wiggle animation.' },
  { id: 'layered-mount', name: 'Layered mount', show: ic('layered rectangles'), look: 'Tissue over grey and cream card layers.' },
  { id: 'deep-mat', name: 'Deep mat', show: ic('a wide margin'), look: 'A wide paper margin and a deep mat.' },
  { id: 'postcard-back', name: 'Postcard back', show: ic('a postcard with a stamp box'), look: 'A divided back, stamp box and handwriting.', input: 'text' },
  { id: 'glass-slide', name: 'Glass and tape', show: ic('a glass plate with taped edges'), look: 'Black tape around a glass plate, a handwritten label.', input: 'text' },
  { id: 'slide-mount', name: 'Slide mount', show: ic('a slide mount'), look: 'A card or plastic mount with a processing month printed on it.', input: 'date' },
  { id: 'projector', name: 'Projector screen', show: ic('a beam on a screen'), look: 'Projected on a screen: light falloff and keystone.' },
  // borders
  { id: 'circle-mask', name: 'Round print', show: ic('a circle in a square'), look: 'A circular image on a brown card.' },
  { id: 'white-border', name: 'White border', show: ic('a thin white frame'), look: 'A plain white print border.' },
  { id: 'deckle-edge', name: 'Scalloped edge', show: ic('a scalloped frame'), look: 'A deckled white border.' },
  { id: 'rounded-corners', name: 'Rounded corners', show: ic('a rounded square'), look: 'A borderless print with rounded corners and a silk texture.' },
  { id: 'instant-frame', name: 'Instant frame', show: ic('a square with a thick bottom border'), look: 'A generic white instant frame (no stripes, own proportions), a marker caption.', input: 'text' },
  { id: 'peel-edge', name: 'Peel-apart edge', show: ic('a half-peeled print'), look: 'Rough chemical edges, reagent streaks, a missing corner.' },
  { id: 'strip-4', name: 'Booth strip', show: ic('a vertical strip of four frames'), look: 'Four frames in a vertical strip, rounded corners.' },
  { id: 'sticker-grid', name: 'Sticker sheet', show: ic('a sticker with a heart'), look: 'A sticker grid with die-cut lines and cute frames.' },
  { id: 'sprocket-border', name: 'Film edge', show: ic('sprocket holes'), look: 'A full-negative scan with sprocket holes (no maker names).' },
  { id: 'panorama-crop', name: 'Panorama', show: ic('three nested rectangles'), look: 'A 3:1 or 16:9 print crop (AI widens the scene).' },
  { id: 'yearbook-grid', name: 'Yearbook page', show: ex, look: 'A yearbook grid with a name strip.', input: 'text' },
  { id: 'folder-oval', name: 'Card folder', show: ic('an oval window in a folder'), look: 'A cardboard folder with an oval window.' },
  { id: 'square-crop', name: 'Square', show: ic('a square'), look: 'A 1:1 crop.' },
  { id: 'white-rounded', name: 'Rounded white border', show: ic('a rounded white frame'), look: 'A rounded white border, square crop.' },
  { id: 'film-rebate', name: 'Scratched film border', show: ic('a black scratched frame'), look: 'A scratched black film rebate.' },
  { id: 'brush-border', name: 'Brush edge', show: ic('a rough brush frame'), look: 'A rough painted edge.' },
  // stamps and text (always code, never the model)
  { id: 'lab-date', name: 'Lab date', show: ic('"MAR 62" on a margin'), look: 'A printed month and year in the margin.', input: 'date' },
  { id: 'date-stamp', name: 'Date stamp', show: ic('glowing orange seven-segment digits'), look: 'Orange seven-segment date, lower right (\'97 3 14).', input: 'date' },
  { id: 'handwriting', name: 'Handwriting', show: ic('a pen'), look: 'Ink or pencil writing on the back or the margin.', input: 'text' },
  { id: 'crop-marks', name: 'Crop marks', show: ic('grease-pencil corners'), look: 'Grease-pencil crop lines and a caption slip.', input: 'text' },
  { id: 'camcorder-osd', name: 'Tape screen', show: ic('a tape cassette'), look: 'A blocky white date and "REC" on the screen.', input: 'date' },
  { id: 'file-name', name: 'File name', show: ic('a file icon'), look: 'A thumbnail and an early file name.' },
  { id: 'camera-lcd', name: 'Camera screen', show: ic('a camera back with a battery icon'), look: 'The photo shown on the back of a camera, a battery icon, a frame number.' },
  { id: 'phone-screen', name: 'Phone screen', show: ic('a clamshell phone'), look: 'A tiny phone screen with signal bars and battery.' },
  { id: 'chat-window', name: 'Chat window', show: ic('a window with a title bar'), look: 'An early chat window frame with pixel icons.' },
  { id: 'glitter-text', name: 'Glitter text', show: ic('a sparkle star'), look: 'Animated sparkle words and star stamps the user types.', input: 'text' },
  { id: 'profile-frame', name: 'Profile page', show: ex, look: 'An early social profile frame (generic, no real site).' },
  { id: 'clipart-border', name: 'Clip-art border', show: ic('a border of stars and hearts'), look: 'Stars, hearts or a film strip; a 3D gradient headline the user types.', input: 'text' },
  { id: 'lens-flare', name: 'Lens flare', show: ic('a four-point star'), look: 'A starburst flare from an early editor.' },
  { id: 'scanner-skew', name: 'Scanned print', show: ic('a tilted print on glass'), look: 'A print scanned slightly crooked, dust, a lid shadow.' },
  { id: 'booth-fx', name: 'Booth effects', show: ic('a countdown 3 in a circle'), look: 'Bulge, twirl, thermal or a 2 by 2 pop grid; a 4-up strip.' },
  { id: 'ar-lens', name: 'Face sticker', show: ic('a dog ear'), look: 'Puppy ears, a flower crown or deer ears placed on face landmarks.' },
  { id: 'caption-bar', name: 'Caption bar', show: ic('a bar across a photo'), look: 'A translucent caption bar the user types.', input: 'text' },
  { id: 'live-badge', name: 'Live badge', show: ic('concentric circles'), look: 'A live-photo badge (a loop needs video: an upsell).' },
  { id: 'dual-inset', name: 'Two cameras', show: ic('two overlapping rounded rectangles'), look: 'A small selfie inset over a rear view, a time-ago label.' },
  { id: 'vertical-ui', name: 'Vertical video UI', show: ic('a music note'), look: 'A generic side rail of icons, a handle and a caption (no real app\'s UI).', input: 'text' },
  { id: 'carousel-dots', name: 'Carousel', show: ic('three dots'), look: 'A "1/10" counter and dots.' },
  { id: 'exif-line', name: 'Camera data', show: ic('a line of small mono text'), look: 'A small line of shutter, aperture and focal length.' },
  { id: 'retro-window', name: 'Retro window', show: ic('a pixel window'), look: 'A retro operating system window frame.' },
  // the future and the never-came lane (future.ts, never-came.ts): generic chrome of imagined worlds, drawn in code with
  // our own fonts and words, never a real product's or a work's interface
  { id: 'hud', name: 'Visor HUD', show: ic('corner brackets and a thin arc'), look: 'Thin heads-up lines, corner brackets, a few numeric readouts.' },
  { id: 'id-card', name: 'ID card', show: ic('a card with a photo square'), look: 'An identity card of that world: photo, generic fields, a stamp.', input: 'text' },
  { id: 'mesh-scan', name: 'Scan mesh', show: ic('a wireframe face'), look: 'A wireframe face mesh and scanning rings.' },
  { id: 'frost-visor', name: 'Frost', show: ic('frost crystals in a corner'), look: 'Frost creeping in from the edges, a cold readout.' },
  { id: 'crt-bezel', name: 'Screen bezel', show: ic('a rounded screen'), look: 'A rounded old screen with scan lines and dials.' },
  { id: 'wanted-poster', name: 'Wanted print', show: ic('a poster with a dotted border'), look: 'A bounty printout: halftone, a reward in Moments, a case number.', input: 'text' },
  { id: 'terminal-green', name: 'Green terminal', show: ic('a green monospace screen'), look: 'A green phosphor terminal frame with our own monospace text.' },
  { id: 'holo-foil', name: 'Holo foil', show: sw('#7FE0E0', '#F6B6D2', '#FFD23F'), look: 'An iridescent holographic foil sheen.' },
  { id: 'memory-glitch', name: 'Memory glitch', show: ic('a face breaking into blocks'), look: 'A recalled image that glitches and rebuilds at the edges.' },
  { id: 'gilt-frame', name: 'Gilt frame', show: ic('an ornate frame'), look: 'An ornate gilt frame, worn at the corners.' },
  { id: 'halftone-cover', name: 'Magazine cover', show: ic('a cover with a circle'), look: 'A printed magazine cover: our own masthead, the portrait in a circle, halftone dots.', input: 'text' },
  // damage
  { id: 'tarnish', name: 'Tarnish', show: sw('#3A5A8C', '#8E4A7E', '#B8863B'), look: 'An iridescent halo creeping in from the edges.' },
  { id: 'foxing', name: 'Foxing', show: sw('#B58A55'), look: 'Rust-brown dots on paper.' },
  { id: 'crackle', name: 'Crackle', show: ic('a crack web'), look: 'Fine surface crackle.' },
  { id: 'rust', name: 'Rust', show: sw('#7A3E1E'), look: 'Rust blooms through the image.' },
  { id: 'silvering', name: 'Silvering', show: sw('#9DA3A8'), look: 'A silver mirror sheen in the shadows.' },
  { id: 'scratches', name: 'Scratches', show: ic('fine scratch lines'), look: 'Scratches through the emulsion.' },
  { id: 'dust', name: 'Dust', show: ic('specks'), look: 'Dust and hair specks.' },
  { id: 'light-leak', name: 'Light leak', show: sw('#FF5A1F', '#FFB03A'), look: 'Orange and red light leaks from the edge.' },
  { id: 'chem-streaks', name: 'Chemical streaks', show: ic('streaks'), look: 'Uneven development streaks.' },
  { id: 'album-glare', name: 'Album sleeve', show: ic('a glare on plastic'), look: 'A magnetic album page with plastic glare.' },
  { id: 'crease', name: 'Crease', show: ic('a fold line'), look: 'A fold or a wallet crease.' },
];

export const filterById = (id: string) => FILTERS.find((f) => f.id === id);
export const overlayById = (id: string) => OVERLAYS.find((o) => o.id === id);
