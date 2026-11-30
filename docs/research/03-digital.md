# Time machine research: the digital era (1990 to 2026)

## Scope and how to read this

- **Order:** stops run oldest to newest. "Code" means a LUT, curve, noise, blur, JPEG re-encode, resample, crop or overlay done client-side or with sharp/ffmpeg. "AI" means the image-edit model is needed: a new optic, lighting, pose, clothing, background or face geometry.
- **Prompt rules:** every prompt fragment is brand-free and starts from a shared identity guard: *"Keep the same person, face, identity, expression and pose."* A suffix also applies to all of them: *"no text, no logos, no watermark"*. Code draws stamps and UI chrome, not the model; models draw bad text.
- **Real names** (products, apps, filters) appear only in `notes`.
- **Pipeline order:** where both are used, the AI pass comes first (optics, lighting, styling). The code pass comes after: down-sample, color grade, sensor noise, JPEG re-encode, then overlays. The model tends to "clean up" any degradation done before it, so degradation goes last.

---

## Stops

### 1. `glamour-studio`: Mall glamour portrait (1990 to 1998)
- **Notes:** Glamour Shots, a US mall chain with about 350 locations at its peak in the 1990s: hair and makeup, feather boas, sequins, signature soft focus. A print, later scanned.
- **Recorder:** medium-format or 35 mm studio camera, diffusion filter (fog or soft-focus), big softbox plus hair light, colored gel backdrop.
- **Signature:** heavy halation glow on highlights, low contrast, warm skin, mottled blue or purple backdrop. Typical poses: hand under chin, over-the-shoulder look. Print sizes: 4:5 or 8x10.
- **Filters:** diffusion glow, vignette-to-white, sepia or hand-tint option.
- **Overlays:** oval cameo vignette, studio embossed corner mark, cardboard folio mount.
- **Settings:**
  - softness: light / dreamy / Vaseline
  - backdrop: mottled blue / pink cloud / black
  - styling: none / big-hair-and-boa / denim-and-pearls
- **Prompt:** "Restage as a 1990s mall glamour studio portrait: teased voluminous hair, bold makeup, feather boa and satin wrap, hand posed near chin, mottled blue painted backdrop, strong soft key light with rim light, heavy soft-focus diffusion glow, creamy low-contrast film print."
- **Code vs AI:** glow and vignette in code. Styling, pose and backdrop need AI.
- **Icon:** a feather boa, or an oval portrait frame.
- **Sources:** https://fstoppers.com/historical/rise-and-fall-mall-portrait-studio-904066 , https://www.mentalfloss.com/article/78455/22-glamorous-facts-about-glamour-shots

### 2. `scanned-print`: Flatbed-scanned snapshot (1992 to 2002)
- **Recorder:** a 35 mm print run through an early flatbed scanner at 150 to 300 dpi, then 8-bit color. Optional dithering to 256 colors for the web (GIF).
- **Signature:** dust and hair specks, a slight skew, a moiré or paper texture, scanner banding, clipped blacks, a magenta or green shift. Sometimes the print's white border shows, and there may be a lid shadow on one edge.
- **Filters:** "auto-levels gone wrong", oversharpening, 256-color dither.
- **Overlays:** rotated 1 to 3 degrees on white, a scanner-glass edge, and an orange film-date stamp ('97 3 14) burned into the print.
- **Settings:**
  - dpi: 72 / 150 / 300
  - palette: true color / 256 web-safe
  - damage: clean / dusty / creased
- **Prompt:** none; this stop is code only. An optional AI pass can add the film-camera look of the original print: "1990s point-and-shoot 35 mm print, on-camera flash, slightly soft lens, warm consumer color film".
- **Code vs AI:** 100% code.
- **Icon:** a flatbed scanner lid.
- **Source:** https://en.wikipedia.org/wiki/Image_scanner

### 3. `desktop-edit-90s`: Early photo-editing makeover (1994 to 2001)
- **Recorder:** a scanned or digicam image, decorated in early home photo software, office-suite art text and clip-art packs.
- **Signature:** a lens-flare starburst, a drop-shadowed beveled frame, a rainbow-gradient 3D headline, clip-art (balloons, stars, hearts), a "Happy Birthday" banner, a "soft edges" vignette, a "sepia" or "emboss" effect.
- **Filters:** emboss, posterize, sepia, solarize, "watercolor" artistic filter.
- **Overlays:** lens flare, curvy 3D gradient text, clip-art borders (crayons, film strip, hearts), tiled marble or cloud background.
- **Settings:**
  - effect: lens flare / emboss / watercolor
  - border: hearts / film strip / marble bevel
  - headline text: free input
- **Prompt:** none needed; code only. If anything, the AI pass is the 35 mm print look from stop 2.
- **Code vs AI:** 100% code. Ship 3D gradient text presets as SVG with arc warp.
- **Icon:** a four-point lens-flare star.
- **Notes:** Kai's Power Tools, Microsoft WordArt, Corel clip-art. Brand-free display name: "Home edit".
- **Source:** https://en.wikipedia.org/wiki/WordArt

### 4. `first-digicam`: First consumer digital camera (1995 to 1998)
- **Notes:** Casio QV-10 (1994/95): 250K-pixel CCD, 320×240 output, 1.8-inch LCD. Also Apple QuickTake 100 (1994, 640×480) and Kodak DC20/DC40.
- **Recorder:** 0.25 to 0.4 MP CCD, fixed-focus plastic lens, no flash or a weak flash, 320×240 or 640×480, heavy JPEG.
- **Signature:** shown upscaled with blocky pixels and 8×8 JPEG blocking. Smeared fine detail, posterized skin, blown windows, crushed noisy shadows, magenta or green tint, chroma bleed. Frame is 4:3.
- **Filters:** none; the look is the sensor.
- **Overlays:** a thumbnail grid as on early software, a filename like "PIC00012.JPG", a 4:3 file preview window.
- **Settings:**
  - resolution: 320×240 / 640×480
  - JPEG quality: fine / normal / economy
  - lighting: daylight / indoor tungsten
- **Prompt:** "Recreate as a mid-1990s first-generation consumer digital camera photo: very low resolution, soft fixed-focus plastic lens, flat dull color with a slight green-magenta cast, blown-out bright areas, dark noisy shadows, indoor tungsten yellow light, unflattering straight-on framing, everyday room behind."
- **Code vs AI:** the down-sample to 320 px, a nearest-neighbor upscale, a quality 30 JPEG re-encode and a gamma crush are all code. AI is optional, for lighting and background.
- **Icon:** a chunky camera with a swivel lens.
- **Source:** https://petapixel.com/2012/09/05/casio-qv-10-the-first-digital-camera-that-offered-an-lcd-screen-and-live-view

### 5. `megapixel-digicam`: Early megapixel digicam with timestamp (1998 to 2002)
- **Recorder:** a 1 to 2 MP CCD compact on SmartMedia or CompactFlash, 3x zoom. Small built-in flash, slow autofocus.
- **Signature:** purple fringing on high-contrast edges, blown highlights with hard clipping, strong in-camera sharpening halos, blotchy chroma noise above ISO 200. A cool white balance indoors with flash. Frame is 4:3.
- **Filters:** in-camera "sepia" and "B&W" modes.
- **Overlays:** an orange 7-segment date stamp, bottom right ('00 7 21 or 2001/07/21).
- **Settings:**
  - flash: off / on / red-eye reduce
  - stamp: none / date / date+time
  - megapixels: 0.8 / 1.3 / 2
- **Prompt:** "Late 1990s one-megapixel compact digital camera snapshot: small built-in flash, purple fringing along bright edges, blown white highlights, crisp-but-crunchy oversharpened edges, mild blotchy color noise in shadows, slightly cool flash-lit skin, plain indoor party background falling into darkness."
- **Code vs AI:** fringing (chromatic offset on edge masks), sharpening, noise and the stamp are all code. AI handles flash falloff and the background.
- **Icon:** the 7-segment digits "00".
- **Source:** https://www.bhphotovideo.com/explora/photography/features/a-look-back-at-the-best-digital-cameras-of-1995

### 6. `webcam-chat`: Webcam and early chat (1997 to 2007)
- **Notes:** Connectix QuickCam (1994), Logitech, ICQ/MSN/AIM/Yahoo video.
- **Recorder:** CIF 352×288 or VGA CMOS, fixed focus. Lit by the monitor glow, framed from below at desk level, auto-exposure pumping.
- **Signature:** heavy luma noise, a green, cyan or blue cast from the CRT, smearing and motion blur. Skin is washed and posterized, shadows crushed. Video-codec blocking with macroblocks and frame tearing. 4:3.
- **Filters:** grayscale (early black-and-white cams), "night mode" grain.
- **Overlays:** a chat window frame with title bar, pixel buddy icons, a "connecting..." bar, a low-res timestamp, 15 fps stutter (on video).
- **Settings:**
  - camera: grayscale / color CIF / VGA
  - light: monitor glow / desk lamp
  - frame: none / chat window / cam-site banner
- **Prompt:** "Recreate as an early 2000s desktop webcam still: viewed from slightly below at desk height, lit only by a bluish computer monitor glow in a dark bedroom, heavy grainy noise, smeared soft detail, washed-out posterized skin, greenish cast, cluttered desk and posters dimly behind."
- **Code vs AI:** noise, cast, down-sample, blocking and the window chrome are code. Lighting and camera angle need AI.
- **Icon:** a ball webcam on a stand.
- **Source:** https://en.wikipedia.org/wiki/Webcam

### 7. `vga-cameraphone`: First camera phone (2000 to 2004)
- **Notes:** Sharp J-SH04 (2000, 0.11 MP). In the US: Sanyo SCP-5300 (Nov 2002, VGA 640×480, $399, a "flash" that was a small light).
- **Recorder:** 0.1 to 0.3 MP CMOS, a pinhole lens, a white-LED "flash" or none. Saved small for MMS (160×120 to 640×480).
- **Signature:** smeared watercolor detail, magenta or green noise, rolling white balance, a dim grey cast indoors. Strong vignetting, crushed blacks, heavy JPEG. Selfies were taken blind with the rear camera in the flip phone's outer mirror.
- **Overlays:** a tiny 128×160 phone-screen frame with signal bars and battery, "Picture Mail sent", a pixel frame (stars, hearts) from the phone's built-in themes.
- **Settings:**
  - size: 160×120 / 320×240 / 640×480
  - light: LED / none
  - frame: none / phone screen / pixel hearts
- **Prompt:** "Early 2000s flip-phone camera picture: tiny VGA sensor, pinhole lens, smeary low-detail rendering, dim greyish indoor color with a faint magenta tint, dark vignetted corners, weak white LED light from the front, arm's-length crooked selfie, nondescript room behind."
- **Code vs AI:** mostly code (down-sample, LED falloff mask, noise, JPEG). AI handles the arm's-length crooked selfie framing.
- **Icon:** a clamshell phone.
- **Sources:** https://www.phonearena.com/news/Sprint-Sanyo-offer-first-US-camera-phone_id149 , https://www.digitaltrends.com/mobile/camera-phone-history/

### 8. `y2k-flash-digicam`: Y2K compact digicam, harsh flash (2002 to 2009)
- **Notes:** Canon PowerShot/IXUS, Sony Cyber-shot, Nikon Coolpix, Kodak EasyShare, Fujifilm FinePix. This is the digicam revival: NPR (Jul 2026) reports Canon PowerShot sales up nearly 7x from 2022 to 2025. On TikTok it shows up as #digicam and "digicam dumps".
- **Recorder:** a 3 to 8 MP 1/2.5-inch CCD, 3x zoom, a hard on-axis flash.
- **Signature:** the flash flattens the face and blows out the forehead and nose shine. Hard shadows on the wall behind, and a background falling to black (flash falloff). Red-eye, cool-neutral CCD color with punchy reds, a slight overall softness, and a 4:3 frame.
- **Filters:** in-camera "vivid", "sepia", "B&W", "positive film".
- **Overlays:** an orange date stamp, an LCD "back of camera" frame with a battery icon, "IMG_0234", and a REC/playback icon.
- **Settings:**
  - flash: strong / bounce / off
  - red-eye: none / some
  - stamp: date style ('07 6 15, 2007/06/15, Jun 15 2007)
  - MP: 3 / 5 / 8
- **Prompt:** "Mid-2000s compact CCD digital camera party snapshot: harsh direct on-camera flash, bright shiny highlights on forehead and nose, hard dark shadow on the wall behind, background dropping into darkness, slight red-eye, cool crisp CCD color with saturated reds, slightly soft lens, candid tilted framing."
- **Code vs AI:** AI is needed for flash relighting and the shadow. CCD color is a LUT; the stamp and LCD frame are code.
- **Icon:** a lightning bolt over a compact camera.
- **Sources:** https://www.npr.org/2026/07/18/nx-s1-5896117/retro-digital-camera-analog-reboot , https://www.slashgear.com/1588702/old-digital-cameras-dig-cams-tiktok-craze-are-they-worth-it

### 9. `megapixel-phone`: 1 to 3 MP phone and mirror selfie (2004 to 2009)
- **Notes:** Motorola RAZR (VGA), Nokia N-series (2 to 5 MP, Carl Zeiss), Sony Ericsson Cyber-shot phones, Sidekick, first iPhone (2 MP, 2007).
- **Recorder:** a 1.3 to 3.2 MP fixed-focus CMOS, no flash or an LED.
- **Signature:** soft fixed focus, a yellow cast under tungsten, motion blur. Mirror selfies show the flash bloom on the mirror and the phone covering part of the face. The aspect is 4:3, with a 3:4 "upload" crop.
- **Overlays:** the phone held in frame, a bathroom-mirror bloom spot, a camera-app viewfinder in skeuomorphic chrome.
- **Settings:**
  - shot: arm's length / mirror
  - flash: LED bloom / none
  - MP: 1.3 / 2 / 3.2
- **Prompt:** "Mid-2000s phone mirror selfie: subject holding a small slider phone up in front of a bathroom mirror, bright flash bloom reflected in the glass, yellowish indoor light, soft fixed-focus image, mild motion blur, smeary detail, slightly crooked framing."
- **Code vs AI:** AI handles the mirror composition and the phone in hand. The grade, softness and noise are code.
- **Icon:** a hand mirror with a phone.
- **Source:** https://www.digitaltrends.com/mobile/camera-phone-history/

### 10. `scene-profile`: Social profile angle, the "scene" look (2005 to 2009)
- **Notes:** MySpace angles. *MySpace: The Movie* (Feb 2006); the first Urban Dictionary entry for "MySpace angles" is dated Feb 10, 2006. Also the scene/emo aesthetic, Photobucket glitter GIFs, the Hello Kitty and "rawr" culture.
- **Recorder:** a digicam or phone held high above the head, sometimes the webcam.
- **Signature:** an extreme high angle with the chin down and eyes up, a heavy side fringe and eyeliner. Overcooked saturation, high contrast, a blown flash. Usually a peace sign or duck face. Square-ish profile crop.
- **Filters:** saturation +60, contrast push, "glow" or Orton blend, B&W with selective color (one red or pink element).
- **Overlays:** animated glitter text ("xoxo", "rawr", the name in sparkle font), star and heart stamps, a pixel cursor, a "Top 8" profile frame, "Online Now!" badge, a username watermark in a corner.
- **Settings:**
  - angle: high / extreme high
  - grade: oversaturated / selective color / B&W
  - glitter: none / text / full sparkle
- **Prompt:** "Mid-2000s high-angle self-portrait taken from far above at arm's length, chin tipped down and eyes looking up into the lens, choppy side-swept fringe with dark eyeliner, compact camera flash, oversaturated colors and punchy contrast, bedroom wall with band posters behind."
- **Code vs AI:** AI handles the angle (a strong geometric change; flag identity drift) and the optional hair. Saturation, selective color and glitter GIF overlays (animated WebP/APNG) are code.
- **Icon:** a sparkle star.
- **Sources:** https://knowyourmeme.com/memes/myspace-angles , https://www.nylon.com/entertainment/oral-history-of-scene-queens-myspace

### 11. `photobooth-fx`: Built-in webcam effects (2005 to 2010)
- **Notes:** Apple Photo Booth (2005, on iSight Macs).
- **Recorder:** a 640×480 laptop webcam, the screen flashing white as the flash.
- **Signature:** clean but soft VGA, the white screen flash bleaching the skin. Mirrored image.
- **Filters:** fisheye bulge, pinch, twirl, mirror split, thermal camera, X-ray, comic book (halftone posterize), pop-art 2x2 grid, color pencil, glow.
- **Overlays:** a 4-up contact strip, a 3-2-1 countdown, a brushed-metal UI bar.
- **Settings:**
  - distortion: bulge / pinch / twirl / mirror
  - color: thermal / x-ray / pop-art grid / comic
  - layout: single / 4-up strip
- **Prompt:** none; code only (WebGL mesh warps and color maps). Optionally, AI adds the laptop-webcam framing: "front laptop webcam, white screen glow".
- **Code vs AI:** 95% code.
- **Icon:** a countdown "3" in a circle.
- **Source:** https://en.wikipedia.org/wiki/Photo_Booth

### 12. `toy-film-app`: Toy-camera app, square (2009 to 2012)
- **Notes:** Hipstamatic (late 2009, simulated "lenses, films, flashes"; Apple's App of the Year 2010). Early Instagram (Oct 2010: square 612 px, borders; filters like Earlybird, X-Pro II, Nashville, Toaster, Lo-fi, 1977, Kelvin, Valencia). Hide all of these names.
- **Recorder:** an iPhone 3GS/4 at 3 to 5 MP, shared as a square of about 612 px.
- **Signature:** a 1:1 crop, heavy vignette, faded blacks, color crosses.
- **Filter names (brand-free):**
  - "Faded warm": lifted blacks, yellow-orange highlights, low saturation.
  - "Cross-process": cyan shadows, yellow highlights, high contrast, green skin.
  - "Sunburst": warm, strong vignette, high contrast.
  - "Pastel fade": milky, pink-tinted.
  - "Retro 70s": red-orange, washed out.
  - "Hard mono": high-contrast black and white.
- **Overlays:** a rounded white border, a scratched black film border, a rough brush-edge frame, a cream "instant" border, light leaks.
- **Settings:**
  - filter: the 6 above
  - border: none / white rounded / film rebate / brush / instant
  - vignette: 0 to 3
- **Prompt:** none; code only (LUTs plus a square crop). An optional AI pass adds the "early smartphone lens: soft corners, mild flare" look.
- **Code vs AI:** 100% code. This is the cheapest high-nostalgia preset.
- **Icon:** a square with rounded white border.
- **Sources:** https://en.wikipedia.org/wiki/Hipstamatic , https://techcrunch.com/2010/09/20/instagram/

### 13. `hdr-craze`: Tone-mapped HDR (2010 to 2013)
- **Notes:** Photomatix, Trey Ratcliff, iPhone HDR (iOS 4.1, 2010).
- **Recorder:** 3-exposure bracketing, tone-mapped.
- **Signature:** grungy micro-contrast, halos around the subject against the sky, grey-flat highlights, oversaturated skies, a crunchy skin texture.
- **Filters:** "grunge HDR", "painterly HDR", "natural HDR".
- **Overlays:** none (maybe a watermark-style signature, which we avoid).
- **Settings:**
  - strength: natural / painterly / grunge
  - halos: subtle / heavy
  - saturation: 0 to +80
- **Prompt:** "Early 2010s tone-mapped HDR photo: exaggerated local contrast, glowing halos around the person's outline against a dramatic over-detailed cloudy sky, gritty textured skin and clothes, flattened highlights, oversaturated surreal colors."
- **Code vs AI:** a local-contrast (CLAHE) filter, a halo via a large-radius unsharp mask and saturation are code. A dramatic sky needs AI.
- **Icon:** a sun with layered rings.
- **Source:** https://en.wikipedia.org/wiki/High-dynamic-range_imaging

### 14. `selfie-stick-era`: Front-camera selfie and selfie stick (2013 to 2015)
- **Notes:** "Selfie" was Oxford's word of the year in 2013, and the Oscars group selfie came in 2014. Front cameras went from 1.2 to 5 MP.
- **Recorder:** a 1.2 to 5 MP front camera with a wide 28 mm-equivalent lens, mirrored. Often a stick at 1 m.
- **Signature:** wide-angle nose enlargement at arm's length, soft front cam, smeared noise reduction indoors, warm overexposed skin. Usually a duck or fish-gaze pout. Frame is 4:3 or 1:1.
- **Filters:** warm fade, "Valencia-ish" warm, early "beauty" smoothing.
- **Overlays:** the stick visible at a frame edge, a square crop, an @handle caption with hashtags.
- **Settings:**
  - distance: arm / stick
  - pose: pout / peace / group
  - square: on / off
- **Prompt:** "Mid-2010s smartphone front-camera selfie: wide-angle lens close to the face with slight nose enlargement, soft low-detail rendering with smeary noise reduction, warm slightly overexposed skin, subject holding the phone up at arm's length, cheerful pose, bright casual setting."
- **Code vs AI:** AI handles the wide distortion and pose. Softness and grade are code.
- **Icon:** a phone on a stick.
- **Source:** https://en.wikipedia.org/wiki/Selfie

### 15. `face-lens-ar`: AR face lenses: dog ears, flower crown (2015 to 2017)
- **Notes:** Snapchat Lenses (launched Sept 2015); flower crown and dog were among the top lenses of 2016. In January 2026 Snap's "2016 Flashback" reported Dog Lens searches up 352% and "2016" lens searches up 613%. Also the rainbow vomit lens.
- **Recorder:** a 5 MP front cam, 9:16 vertical.
- **Signature:** a smoothed, brightened face, enlarged eyes, a slightly slimmed jaw. Lightly cartoonish AR elements tracked to the head.
- **Overlays:** dog ears, nose and tongue; a flower crown with butterflies; deer ears; caption bar text; a geofilter strip; a timer ring.
- **Settings:**
  - lens: puppy / flower crown / deer / heart eyes
  - smoothing: on / off
  - caption: free input
- **Prompt:** "Mid-2010s vertical phone selfie with an augmented-reality face effect: soft cartoon puppy ears and nose on the person, skin lightly smoothed and brightened, eyes subtly enlarged, flat bright front-camera look, casual indoor background slightly soft."
- **Code vs AI:** mostly code. Face-mesh tracking (MediaPipe) plus PNG/SVG stickers placed on landmarks; the caption bar is code. AI is only needed for the "lit by phone" look. Code placement is precise and keeps identity better.
- **Icon:** a dog ear.
- **Sources:** https://newsroom.snap.com/2026-is-the-new-2016-snapchat?lang=en-US , https://uk.news.yahoo.com/snapchats-10-most-popular-lenses-192438944.html

### 16. `pastel-grunge`: Pastel grunge and vaporwave blog look (2012 to 2016)
- **Notes:** Tumblr aesthetics, soft grunge, vaporwave.
- **Recorder:** a phone or webcam, reblogged and re-compressed.
- **Signature:** pastel pink and cyan duotone, lifted blacks, grain. Repeated recompression. Glitch RGB split, VHS lines. Classical bust and palm motifs (vaporwave).
- **Overlays:** glitch bars, a Japanese-style katakana caption (avoid real words, or use generic phrases), a pixel window frame, checkered grids, a sunset gradient, sparkles, "aesthetic" spaced lettering.
- **Settings:**
  - mood: pastel grunge / vaporwave / dark grunge
  - glitch: 0 to 3
  - frame: none / retro OS window
- **Prompt:** "Mid-2010s blog-style edit: dreamy pink and turquoise duotone grade, lifted milky blacks, soft film grain, faint RGB channel split glitch, slightly washed out overexposed light, sunset gradient sky behind the person."
- **Code vs AI:** mostly code. AI is used for the background.
- **Icon:** a sunset half-circle with stripes.
- **Source:** https://en.wikipedia.org/wiki/Vaporwave

### 17. `film-preset-app`: Film-emulation presets (2014 to 2019)
- **Notes:** VSCO (presets A6, C1, M5, HB1, the "Kodak Portra" packs). The "VSCO girl" peak was 2019. Hide all names.
- **Recorder:** an iPhone 6 to X class, 12 MP.
- **Signature:** faded matte blacks, muted greens, warm or peach skin, low clarity, soft grain, white balance pulled warm. Square or 4:5.
- **Filter names (brand-free):**
  - "Matte peach"
  - "Cool fade"
  - "Moody green"
  - "Soft portra" (rename: "Soft negative")
  - "Clean bright"
- **Overlays:** a thin white border on 4:5, a minimal handle caption. Props for a stylized pose: scrunchies, a shell necklace, an insulated bottle (AI, optional).
- **Settings:**
  - preset: 5 above
  - grain: 0 to 3
  - fade: 0 to 3
  - "Effortless outfit" styling: on / off
- **Prompt:** "Late 2010s film-emulation phone edit: matte faded blacks, soft peachy skin tones, muted desaturated greens, gentle warm white balance, low clarity, fine film grain, bright natural daylight, relaxed candid pose outdoors."
- **Code vs AI:** 100% code for the grade. Styling props are AI, optional.
- **Icon:** a film canister.
- **Source:** https://en.wikipedia.org/wiki/VSCO

### 18. `beauty-smooth`: Beauty filter and face tuning (2016 to 2021)
- **Notes:** FaceTune (2013, peaking from 2016), Meitu, Snapchat and Instagram beauty filters, the "Instagram face".
- **Recorder:** a phone front cam plus retouch.
- **Signature:** porcelain skin with pores removed, enlarged eyes, a narrowed nose and jaw, fuller lips. Brightened eyes and teeth, a high-key glow, warm-pink skin.
- **Filters:** smooth 0 to 100, slim, eye size, glow.
- **Overlays:** a "before and after" split slider, sparkles, a beauty-cam UI.
- **Settings:**
  - smoothing: light / heavy
  - reshaping: off / subtle (identity risk; default off)
  - glow: on / off
- **Prompt:** "Late 2010s beauty-app retouched selfie: very smooth airbrushed skin with no visible pores, bright clean eyes and teeth, soft glowing high-key light, warm pink skin tone, flawless makeup look, keep the person's real face shape and features unchanged."
- **Code vs AI:** smoothing (bilateral or frequency separation on a skin mask) and glow are code. Do not reshape faces; it is a body-image risk (see the Bold Glamour backlash). Keep reshaping off, or limited to "subtle".
- **Icon:** a sparkle over a face oval.
- **Source:** https://www.makeuseof.com/why-tiktoks-bold-glamour-filter-controversial/

### 19. `portrait-bokeh`: Phone portrait mode (2016 to 2020)
- **Notes:** iPhone 7 Plus portrait mode (2016), stage light mode (2017).
- **Recorder:** a dual-camera telephoto with a depth map.
- **Signature:** a synthetic background blur with mask errors around hair and glasses (cutout halo). Studio lighting modes: contour, stage light (subject on black), mono stage.
- **Overlays:** a yellow "Portrait" UI chip, an f-number slider (f/1.4 to f/16).
- **Settings:**
  - blur: f/1.4 / f/2.8 / f/5.6
  - lighting: natural / studio / contour / stage black / stage mono
  - edge errors: clean / authentic halo
- **Prompt:** "Late 2010s smartphone portrait mode photo: sharp subject with an artificial creamy background blur, slight unnatural cutout edge around the hair, short telephoto framing from chest up, natural daylight, clean computational color."
- **Code vs AI:** code, with segmentation (MediaPipe selfie segmentation) plus depth blur. Stage light is a mask on black.
- **Icon:** an aperture with "f".
- **Source:** https://en.wikipedia.org/wiki/Portrait_mode

### 20. `live-loop`: Live photo, loop and bounce (2015 to 2019)
- **Notes:** Apple Live Photos (2015), Instagram Boomerang (2015).
- **Recorder:** 1.5 s of 12 fps frames around a still.
- **Signature:** a ping-pong loop, a slight motion blur, lower-res video frames.
- **Overlays:** a "LIVE" concentric-circle badge, an infinity loop badge.
- **Settings:**
  - loop: bounce / loop / long exposure
  - length: 1 / 2 s
- **AI / code:** AI image-to-video is needed to create motion from a still; it is costly, so offer it as an upsell. Without video, a "long exposure" blend of slightly jittered AI frames is possible.
- **Icon:** concentric circles.
- **Source:** https://en.wikipedia.org/wiki/Live_Photos

### 21. `vertical-video-fx`: Short-video effects: green screen, aged, anime (2019 to 2023)
- **Notes:** TikTok green screen; "Aged" and "Teenage" filters (2022); the "Anime"/AI Manga filter (2022–23); "Bold Glamour" (Feb–Mar 2023, #boldglamour at 214M+ views).
- **Recorder:** a 9:16, 1080p front cam.
- **Signature:** a vertical frame, a soft beautified face, harsh auto-exposure.
- **Overlays:** the side UI rail (heart, comment, share icons), a @handle, a caption, a music ticker, a progress bar, a green-screen backdrop with the cutout subject.
- **Settings:**
  - effect: green screen / aged +40 / youth / anime / glam
  - UI rail: on / off
- **Prompt (aged):** "Show the same person about forty years older: natural wrinkles, grey thinning hair, slightly sagging skin, age spots, same identity, bone structure, expression and lighting, vertical phone front-camera look, soft beauty-mode rendering."
- **Code vs AI:** green screen is code (segmentation). Aging and anime need AI. The UI rail is code (generic icons, not a copy of any app's UI).
- **Icon:** a music note.
- **Sources:** https://www.npr.org/2023/03/10/1162286785/does-the-bold-glamour-filter-push-unrealistic-beauty-standards-tiktokkers-think- , https://www.goodmorningamerica.com/wellness/story/tiktok-face-filters-rack-up-millions-of-views-while-stirring-up-controversy-97443381

### 22. `ultrawide-05`: 0.5x ultrawide selfie and photo dump (2019 to 2024)
- **Notes:** iPhone 11 ultrawide (2019); the trend peaked in 2022–23 (PetaPixel, CNBC). Photo dumps are carousels of 10.
- **Recorder:** a 13 mm-equivalent ultrawide, rear cam held overhead or low.
- **Signature:** strong barrel and edge stretch, a big head and tiny body, or a huge foreground hand. Soft corners, smeared corner detail, purple corner fringing.
- **Overlays:** a carousel dot indicator, "1/10", a lowercase deadpan caption.
- **Settings:**
  - angle: overhead / low / group squeeze
  - distortion: mild / strong
- **Prompt:** "2020s ultra-wide 0.5x phone selfie taken from very close above: exaggerated wide-angle perspective with a larger head and forehead, small body below, arm stretching toward the lens, curved edges, softer smeared corners, candid playful expression, bright everyday setting."
- **Code vs AI:** a barrel warp in code is fake but cheap. Real perspective (big hand, small body) needs AI.
- **Icon:** "0.5x" in a lens circle.
- **Source:** https://petapixel.com/2022/07/15/the-0-5-selfie-is-the-latest-photo-trend-taking-over-instagram/

### 23. `dual-cam-daily`: Dual-camera daily snap (2022 to 2024)
- **Notes:** BeReal (Apple iPhone App of the Year 2022). Instagram Dual (Jul 2022).
- **Recorder:** simultaneous rear and front captures, unedited, with a 2-minute window.
- **Signature:** unflattering from-below front-cam framing, a blurry rear scene. No filter.
- **Overlays:** a small rounded inset (the selfie) at the top left over the main image, a "2 min late" label, a time-ago label.
- **Settings:**
  - main: the user's photo as the inset, or the rear view generated
  - lateness label: on time / late
- **Prompt (rear scene):** "Generate the matching rear-camera view of what this person is looking at: an ordinary unposed scene such as a desk with a laptop or a street, slightly blurry and badly framed, flat unedited phone color."
- **Code vs AI:** the layout is code. The rear scene needs AI, optional.
- **Icon:** two overlapping rounded rectangles.
- **Source:** https://en.wikipedia.org/wiki/BeReal

### 24. `film-sim-mirrorless`: Mirrorless film simulation (2021 to 2026)
- **Notes:** Fujifilm X100V/X100VI, which TikTok drove into shortage (2023–24), plus the "recipe" culture and the Ricoh GR.
- **Recorder:** an APS-C, 23 mm f/2 fixed lens, straight out of camera.
- **Signature:** a classic-negative-like grade (teal shadows, warm highlights), real grain, highlight halation, clean detail without phone HDR. Frame is 3:2.
- **Filter names (brand-free):**
  - "Classic negative"
  - "Slide chrome"
  - "Soft cinema"
  - "Mono grain"
- **Overlays:** none, or a thin black rebate border, plus an optional EXIF line in small mono type.
- **Settings:**
  - sim: 4 above
  - grain: weak / strong
  - halation: on / off
- **Prompt:** "Shot on a compact APS-C camera with a fixed 23mm lens at f/2: natural shallow depth, true optical rendering without phone processing, gentle highlight rolloff, film-like color with teal shadows and warm highlights, fine organic grain, 3:2 frame."
- **Code vs AI:** the grade is code. Optics and perspective benefit from AI.
- **Icon:** a rangefinder silhouette.
- **Sources:** https://www.techradar.com/cameras/compact-cameras/heres-why-fujifilm-x100vi-preorders-are-off-the-charts-and-its-a-lesson-for-other-camera-companies , https://fstoppers.com/business/why-still-cant-buy-fujifilm-x100vi-or-ricoh-gr-iv-real-story-behind-shortages-717649

### 25. `ai-stylize`: AI restyle trends (2023 to 2025)
- **Notes:** The Epik AI yearbook (Oct 2023, #1 on the App Store). The Ghibli-style GPT-4o images (Mar 2025, "our GPUs are melting"); avoid the studio's style and name. Nano Banana 3D figurines (Sep 2025, 200M+ images).
- **Variants:**
  - **"Retro yearbook":** laser-blue backdrop, a 1990s school portrait, a 4:5 crop. A 1990s stop, but it is a 2023 trend.
  - **"Hand-painted animation still":** generic painted cel style, soft watercolor background, no studio reference.
  - **"Collectible figurine":** a 1/7 scale figure on a desk with a box.
- **Settings:**
  - variant: 3 above
  - background: studio / scene
- **Prompt (yearbook):** "1990s school yearbook portrait of the same person: mottled laser-blue studio backdrop, soft even flash lighting, period hairstyle and clothes, head-and-shoulders pose turned slightly, slightly soft film print look, keep identity."
- **Code vs AI:** AI.
- **Icon:** a mortarboard.
- **Sources:** https://petapixel.com/2023/10/05/epik-apps-ai-90s-yearbook-photo-trend-is-taking-over-the-internet , https://www.nbcnews.com/tech/tech-news/studio-ghibli-chatgpt-inspired-memes-portraits-rcna198273 , https://petapixel.com/2025/09/10/google-can-turn-your-photos-into-a-toy-action-figure/

### 26. `computational-now`: Today's computational phone, the "too clean" look (2024 to 2026): the 0 point
- **Notes:** Smart HDR, Night mode (2019+), Deep Fusion, AI enhancement. Backlash: Digital Trends (2025), MKBHD (2023), Android Authority's "less AI photos in 2026". Xiaomi added an AI-enhance off toggle.
- **Recorder:** a 48 to 200 MP stacked sensor, a multi-frame merge, a 24 mm-equivalent main lens.
- **Signature:** shadows lifted flat, everything sharp, skin smoothed with textures oversharpened. Night is turned into day; HDR gives flat, crunchy skies. Frame is 4:3 or 3:4.
- **Use:** the neutral original. An "exaggerate" variant can parody the 2026 look: "AI too clean".
- **Settings:**
  - mode: as shot / night mode / AI enhanced
- **Prompt (night mode):** "Modern smartphone night mode: a dark scene rendered unnaturally bright and clean, flattened shadows, very low noise, slightly waxy smoothed textures, crisp over-sharpened edges, neutral cool white balance."
- **Icon:** a moon with sparkle.
- **Sources:** https://www.digitaltrends.com/phones/iphone-camera-overprocessing/ (via search), https://www.androidauthority.com/less-ai-photos-phones-2026-3631398/

---

## (a) Presets per period

| Period | Preset (display name) | Recorder | Filters | Overlays |
|---|---|---|---|---|
| **1990s** | Mall glamour | glamour-studio | diffusion-glow, vignette-white | cameo-oval, folio-mount |
| | First pixels | first-digicam (320×240) | jpeg-block-hard, gamma-crush | file-thumbnail-grid |
| | Home edit | scanned-print | auto-levels-bad, sepia | lens-flare, gradient-3d-text, clipart-border |
| | Retro yearbook | ai-stylize (yearbook) | soft-print | none |
| | Print in a drawer | scanned-print (300 dpi) | film-print-warm | film-date-stamp, scanner-dust, skew |
| **2000–2004** | Dial-up cam | webcam-chat | crt-cast, sensor-noise-heavy | chat-window, timestamp-pixel |
| | Millennium snapshot | megapixel-digicam | purple-fringe, oversharpen | date-stamp-orange |
| | Flip phone | vga-cameraphone | led-falloff, jpeg-mms | phone-screen-frame, pixel-hearts |
| | Party flash | y2k-flash-digicam | ccd-color, red-eye | date-stamp-orange, lcd-back-frame |
| **2005–2009** | Profile angle | scene-profile | oversaturate, selective-color | glitter-text, sparkle-stamps, profile-frame |
| | Mirror selfie | megapixel-phone | tungsten-cast, soft-fixed-focus | led-mirror-bloom |
| | Booth effects | photobooth-fx | bulge/thermal/pop-grid | 4-up-strip, countdown |
| | Digicam night out | y2k-flash-digicam (8 MP) | ccd-color, flash-falloff | date-stamp, battery-icon |
| | Toy camera | toy-film-app (2009) | cross-process | film-rebate-border |
| **2010–2014** | Faded square | toy-film-app | faded-warm, vignette | white-rounded-border, square-crop |
| | Cross-processed | toy-film-app | cross-process | brush-border |
| | Grunge HDR | hdr-craze | tonemap-grunge, halo | none |
| | Arm's-length selfie | selfie-stick-era | warm-fade | square-crop, handle-caption |
| | Pastel blog | pastel-grunge | pastel-duotone, glitch-rgb | retro-os-window |
| **2015–2019** | Puppy lens | face-lens-ar | beauty-smooth-light | ar-puppy, caption-bar |
| | Flower crown | face-lens-ar | beauty-smooth, glow | ar-flower-crown |
| | Matte peach | film-preset-app | matte-peach, grain | thin-white-border-45 |
| | Portrait mode | portrait-bokeh | stage-light-mono | portrait-chip |
| | Airbrushed | beauty-smooth | skin-smooth-heavy, glow | before-after-split |
| | Bounce loop | live-loop | none | live-badge |
| **2020–2026** | 0.5 selfie | ultrawide-05 | ultrawide-soft-corners | carousel-dots |
| | Dual snap | dual-cam-daily | none | dual-inset, late-label |
| | Classic negative | film-sim-mirrorless | classic-negative, halation, grain | exif-line |
| | Vertical glam | vertical-video-fx | beauty-smooth | vertical-ui-rail |
| | 2016 again | face-lens-ar + film-preset-app | pink-grain-2016 | ar-flower-crown |
| | Now (0) | computational-now | none | none |

## (b) Reusable building blocks (ids)

**Recorders:**
- glamour-studio
- scanned-print
- first-digicam
- megapixel-digicam
- webcam-chat
- vga-cameraphone
- y2k-flash-digicam
- megapixel-phone
- laptop-webcam
- early-smartphone (3GS/4)
- front-cam-2014
- vertical-front-cam
- dual-tele-portrait
- ultrawide-05
- dual-cam
- apsc-fixed-23
- computational-now

**Filters (code):**
- downsample-res
- jpeg-block (quality)
- gamma-crush
- highlight-clip
- purple-fringe
- chroma-noise
- luma-noise
- oversharpen-halo
- ccd-color-lut
- tungsten-cast
- crt-cast
- led-falloff
- flash-falloff (AI-assisted)
- red-eye
- diffusion-glow
- vignette (dark/white)
- sepia
- mono-hard
- selective-color
- oversaturate
- emboss
- posterize
- dither-256
- auto-levels-bad
- faded-warm
- cross-process
- sunburst
- pastel-fade
- retro-70s
- tonemap-hdr
- matte-peach
- cool-fade
- moody-green
- soft-negative
- classic-negative
- slide-chrome
- halation
- film-grain
- pastel-duotone
- glitch-rgb
- vhs-lines
- skin-smooth
- glow
- portrait-blur
- stage-light
- barrel-warp
- mesh-warp (bulge/pinch/twirl/mirror)
- thermal
- xray
- pop-grid
- pink-grain-2016

**Overlays (code):**
- date-stamp-orange (formats: '07 6 15 / yyyy/mm/dd / Mon dd yyyy)
- film-date-stamp
- file-thumbnail-grid
- lcd-back-frame
- battery-icon
- rec-dot
- phone-screen-frame
- pixel-hearts
- chat-window
- cam-banner
- glitter-text (animated)
- sparkle-stamps
- profile-frame
- online-badge
- lens-flare
- gradient-3d-text
- clipart-border
- cameo-oval
- folio-mount
- scanner-dust
- skew-on-white
- countdown
- 4-up-strip
- white-rounded-border
- film-rebate-border
- brush-border
- instant-border
- light-leak
- square-crop
- handle-caption
- ar-puppy
- ar-flower-crown
- ar-deer
- caption-bar
- portrait-chip
- live-badge
- loop-badge
- before-after-split
- retro-os-window
- vertical-ui-rail
- carousel-dots
- dual-inset
- late-label
- exif-line

**AI modules** (each is a prompt fragment appended to the identity guard):
- relight-flash
- relight-monitor
- angle-high
- angle-ultrawide-close
- mirror-selfie-compose
- styling-era (hair/makeup/clothes, per decade)
- backdrop-studio (mottled blue, laser)
- backdrop-era-room
- aged
- youth
- painted-animation
- figurine
- rear-scene

## (c) The strongest nostalgia trends for marketing (2024 to 2026)

1. **"2026 is the new 2016" (strongest right now).** It started on TikTok in January 2026.
   - TikTok's "2016" filter (a pink, grainy, saturated old-feed grade) is reportedly used in 200M+ videos (AOL, secondary).
   - Google searches for "2016" were up about 450%, with an all-time high in mid-January.
   - Snap's 2016 Flashback (Jan 16, 2026): "2016" lens searches +613%, Dog Lens searches +352%.
   - Maps to: face-lens-ar, film-preset-app, toy-film-app.
   - Sources: https://petapixel.com/2026/01/25/gen-z-is-nostalgic-for-the-photo-aesthetic-of-2016/ , https://www.forbes.com.au/life/lifestyle/why-is-the-internet-obsessed-with-2016/ , https://newsroom.snap.com/2026-is-the-new-2016-snapchat?lang=en-US
2. **The Y2K CCD digicam revival.** NPR covered it in July 2026: PowerShot sales up nearly 7x from 2022 to 2025, plus "digicam dumps" and a festival culture. This is the most durable trend (2022 to 2026).
   - Maps to: y2k-flash-digicam with the date stamp, the hero preset.
   - Source: https://www.npr.org/2026/07/18/nx-s1-5896117/retro-digital-camera-analog-reboot
3. **Film simulation and "unprocessed" photos.** The X100V/VI shortages were driven by TikTok. In 2025–26 the backlash against over-processed, AI-smoothed phone photos grew: "camera apps without AI" searches are rising and Xiaomi added an AI-enhance off toggle.
   - Pitch: "make your phone photo look like a real camera, or like the old one".
   - Sources: https://www.androidauthority.com/less-ai-photos-phones-2026-3631398/ , https://theappwhisperer.com/2026/05/how-to-stop-iphone-photos-looking-overprocessed/
4. **AI era-restyles as a proven viral format.**
   - The yearbook (Oct 2023) went to #1 on the App Store.
   - Painted-animation portraits (Mar 2025) drove record demand.
   - Figurines (Sep 2025): 200M+ images.
   - Lesson: "you, in another era" is a repeatable viral hook, and the yearbook stop is the best 1990s marketing image.
5. **Frutiger Aero / Y2K UI nostalgia** (2023 to 2025, glossy optimistic mid-2000s UI). This is commentary-level evidence; no hard numbers were found. It is useful for app chrome on the 2005–2009 stops (glossy bubbles, aqua). Source: https://www.dazeddigital.com/life-culture/article/58103/1/what-is-frutiger-aero-aesthetic-tiktok-msn-messenger-windows-vista-noughties
6. **Ongoing:** the 0.5 selfie and photo dumps (2022–24, fading into the default). Mall glamour shots also come back periodically (Texas Monthly, Latino glamour shots).

Suggested marketing hero order:
1. Party flash (Y2K digicam)
2. 2016 again (puppy/crown plus pink grain)
3. Retro yearbook
4. Faded square
5. Classic negative

## (d) The present as 0, and the future side

The 0 point is the user's upload, rendered as `computational-now`: today's flagship phone at 4:3, with Smart-HDR-flat shadows, clean noise and slight skin smoothing. The timeline should snap to 0 with a small detent, labeled "Now" (2026), so that "as shot" never costs a generation.

Moving left, quality is taken away step by step:
- resolution
- dynamic range
- color accuracy
- lens quality
- the UI chrome of each era

Moving right should feel like the reverse: degradation stops and *mediation* rises. Images become more synthetic and more "rendered" than captured: perfect volumetric light, depth-aware relighting, a holographic or spatial depth sheen, then the AR glasses HUD overlay. Eventually it is fully generated; no texture comes from a sensor.

Visually, the past side is warm, grainy, framed and stamped; the future side should be cool, lucent, frameless and overly clean. The 2024–26 "too clean AI look" is the first step across the line. The transition at 0 can be a short shimmer: noise dissolving into a smooth gradient, the opposite of the grain that builds up moving left.

## Main caveats

- Several figures come from secondary coverage and were not verified at the original source: the 200M "2016" filter videos and the +450% search spike. Snap's own numbers are primary.
- Lens launch dates differ between sources: Lenses arrived in September 2015, and the flower crown and dog peaked in 2016.
- Instagram's launch details (Oct 2010, 612 px) are from memory and a pre-launch TechCrunch report, not a post-launch source.
- Stops that change the face's geometry carry identity-drift risk and should get extra review: the high angle, the ultrawide and beauty reshaping. Face reshaping should stay off by default given the body-image backlash against Bold Glamour.
- No sources were found for a 2025 "Polaroid hug" trend, so it is excluded.
