# "timemachine" research report (29.11.2026)

Note on sources: revenue and download numbers from Appfigures, Adapty, Sensor Tower and electroiq are third-party estimates. A few items I'm recalling from memory rather than from a source I re-checked are marked *(unverified)*.

---

## 1. Competitors and adjacent apps

### 1a. Aging apps and filters

**FaceApp** (FaceApp Technology, St. Petersburg roots)
- **What it does:** GAN-based face edits: old, young, gender, smile, hair, beard. The "old" filter is what made it famous.
- **Pricing:** Freemium. Pro features are paywalled, with weekly, yearly or lifetime plans.
- **Scale:** About $80M revenue in 2022 and more than $200M lifetime (Business of Apps). US revenue was about $849K in Q3 2025 and Europe about $1.6–1.8M a month, both falling (Sensor Tower). Its viral peaks were 2019 and 2020.
- **Main screen:** Pick a photo, then a row of category chips (Age, Gender, Hair…). One tap gives one result. Age comes in fixed steps, not a slider.
- **Why it spread:** The 2019 #FaceAppChallenge: celebrities posted their "old" selves.
- **Weaknesses:** A privacy scandal (Russian origin, cloud processing, broad terms of service), an aggressive paywall, and a dated, plasticky look next to diffusion results.
- **Sources:** https://www.businessofapps.com/?p=52461, https://sensortower.com/blog/2025-q3-unified-top-5-photography%20apps-revenue-us-600a8192241bc16eb890d396, https://fortune.com/2019/07/17/faceapp-safe-privacy-russian-old-face-app/

**Snapchat Time Machine lens** (November 2019)
- A live AR lens with a **slider to age or de-age in real time**. This is the closest existing pattern to our age slider: continuous, live and playful.
- It is free and built into Snapchat. Its artifacts were called "nightmare" quality.
- **Sources:** https://www.engadget.com/2019/11/21/snapchats-lens-time-machine-aging-selfie/, https://www.inverse.com/input/tech/snapchats-newest-filter-is-an-aging-and-deaging-nightmare

**TikTok "Aged" effect** (July 2023)
- A free in-app effect used in more than 9M videos.
- Its hook was emotional: Gen Z facing mortality, and "you look like your mom."
- **Sources:** https://www.nbcnews.com/news/us-news/tiktok-aged-filter-mixed-reactions-rcna94547, https://fortune.com/2023/07/15/gen-z-millennials-aged-tiktok-filter/

**Instagram:** Meta removed all third-party AR effects on 14.01.2025. This left a gap for aging and retro filters on Instagram (https://www.atlascloud.ai/ko/blog/tips/old-age-filter).

**Oldify and AgingBooth:** Cheap single-purpose 2010s apps that warp the face. They are ad-funded or under $2 and look dated. They show the demand, not a threat.

### 1b. AI portrait and "trend" apps

**Remini** (Bending Spoons)
- **What it does:** Enhance and restore, plus trend packs: the 2023 AI yearbook and "AI photos," and since 2025 Gemini "Nano Banana" edits.
- **Pricing:** A weekly subscription, which is notoriously expensive.
- **Scale:**
  - In mid-2023 it reached 23M downloads in one month, with daily revenue jumping from $90K to $567K.
  - Run rate is about $93M a year after store fees (Appfigures).
  - After adding Nano Banana it hit 1.16M weekly installs and more than 100M monthly users (company press release, November 2025).
  - Bending Spoons' Q2 2026 results mention a *decline* in Remini revenue.
- **Lesson:** Remini rides model launches. Its moat is distribution, and the trends burn out.
- **Sources:** https://appfigures.com/resources/insights/the-company-squeezing-money-from-apps-you-used-to-love, https://www.googlecloudpresscorner.com/2025-11-14-Bending-Spoons-Remini-App-Hits-1-16-Million-Weekly-Installs-Following-Integration-of-Googles-Nano-Banana-AI-Model, https://finviz.com/news/381628/bending-spoons-announces-q2-2026-results

**Epik** (Snow Corp)
- **What it does:** The "AI Yearbook": upload 8–12 selfies and get '90s US yearbook portraits. It hit #1 on the US App Store in October 2023.
- **Pricing:** Paid packs (60 photos), with a long wait or a paid fast lane.
- **Scale:** Daily downloads went from about 90K to 600K and daily revenue from $15K to $340K, with about $1.7M net in two weeks (Appfigures). iOS spending approached $7M (data.ai).
- **Why it spread:** One era that everyone recognizes, a shareable grid, and celebrities posting it.
- **Weaknesses:** It faded fast once clones arrived. Users complained about the wait and the uneven likeness.
- **Sources:** https://techcrunch.com/2023/10/06/ai-app-epik-hits-no-1-on-the-app-store-for-its-viral-yearbook-photo-feature, https://appfigures.com/resources/insights/20231006/5-viral-features-=-runaway-success-for-epik-photo-editor

**Lensa Magic Avatars** (Prisma Labs, late November 2022)
- **What it does:** Fine-tunes a model on 10–20 selfies and returns 50–200 stylized avatars.
- **Scale:** $8.2M in 5 days and 5.8M users in its first week.
- **Weaknesses:** Sexualized and topless outputs, worst for Asian women: 16 of 100 avatars in one MIT Technology Review test. Also artist-theft and privacy backlash.
- **Lesson for us:** Output moderation and fixed prompts are not optional.
- **Sources:** https://www.technologyreview.com/2022/12/12/1064751/the-viral-ai-avatar-app-lensa-undressed-me-without-my-consent/, https://www.businessinsider.nl/sex-art-theft-and-privacy-lensa-exploded-overnight-and-now-the-avatar-app-is-dealing-with-public-backlash-heres-what-you-should-know/

**MyHeritage**
- **AI Time Machine™** (November 2022): you trained on your selfies (Stable Diffusion licensed via Astria), then picked themes such as Viking or Victorian. It is reported **discontinued (January 2026)**.
- **Deep Nostalgia** (D-ID): animates old portraits. Five free, unlimited with a subscription.
- **LiveMemory** (November 2024): photo-to-video, 20 a year on the Photo plan. Colorize and Enhance are also in the plan.
- **Lesson:** Heritage and genealogy is a strong emotional angle (ancestors, deceased relatives). Note that "AI Time Machine" was their trademarked name, so it's a conflict for our working name.
- **Sources:** https://www.aixploria.com/en/?p=7725, https://blog.myheritage.com/2022/11/introducing-ai-time-machine-transform-yourself-into-a-historical-figure-using-everyday-photos/, https://techcrunch.com/2021/02/26/myheritage-now-lets-you-animate-old-family-photos-using-deepfakery

**Time Travel by Photomyne (2026): the closest direct competitor**
- **What it does:** A **year slider from 1850 to 2026** with a "Create Photo" button. It adds an intensity setting (Subtle, Balanced, Significant), toggles for which parts adapt (hair, clothing, accessories, makeup, background, lighting, film look), a before/after slider and a History tab. It runs on OpenAI image generation and asks for explicit consent to AI processing at first use.
- **Pricing:** Credits. 1,000 free, 100 per photo, 240 per High Quality photo, $3.99 for 5,000.
- **Status:** v1.0 shipped 14 May and v2.0 on 3 June. It has only about 132 ratings.
- **Gaps:** It covers **photography years only**, with no painting eras, no prehistory, no future and no age. It validates our core interaction (a time slider plus per-part toggles) and leaves our differentiators open.
- **Source:** https://apps.apple.com/us/app/-/id6766200794

**Other 2025–2026 "decades" clones**
- Past Forward (six decade portraits), Flashback AI (15+ eras), Time Mirror (pharaoh, knight, cyberpunk), Portt, EraFace, Janera (re-imagines a *place* at a target time; $6.99 a week or $49.99 a year).
- All of them work as "pick a chip, get a picture." None has a continuous timeline or an age control.
- **Sources:** https://apps.apple.com/us/app/id6752363232, https://apps.apple.com/ph/app/flashback-ai/id6775838700, https://apps.apple.com/us/app/id6753218390, https://apps.apple.com/us/app/-/id6762127797

**Google Arts & Culture: Art Selfie 2 and Art Transfer 2** (January 2024)
- **What they do:** Generative restyling of your selfie into about 25 art-historical scenes and styles. Google says the face is kept while hair, clothing and jewelry may change. Art Transfer 2 does the same for any photo and *explains* the style afterwards.
- **Pricing:** Free.
- **Lesson:** An educational frame ("why this looks like 1880") adds depth. A one-line "about this era" caption works for us too.
- **Sources:** https://blog.google/outreach-initiatives/arts-culture/art-selfie-is-back-this-time-with-generative-ai/, https://9to5google.com/2024/01/24/google-art-selfie-2/

**Crown & Paw** (and "royal portrait" sellers in general)
- Custom 19th-century and Renaissance portraits of pets (and people), sold as prints from about $50.
- **Lesson:** The money is in physical prints and gifts, not only the image. A print or upsell route fits the "painting eras."
- **Sources:** https://dogster.com/lifestyle/crown-paw-pet-portraits-review, https://www.apartmenttherapy.com/crown-and-paw-pet-portraits-36805381

**ChatGPT image generation** (Ghibli trend, from 25.03.2025)
- More than 130M users made more than 700M images in the first week; servers were overloaded and rate-limited.
- **Lesson:** One recognizable *style* applied to *your own photo* is the most viral format there is. It is also a copyright and brand trap: our rules say evoke, never copy.
- **Source:** https://the-decoder.com/chatgpts-image-generation-explodes-with-700m-creations-in-first-week/

**Gemini "Nano Banana" trends** (September–December 2025)
- 3D figurine (a 1/7 collectible), retro saree portraits (India, a vintage Bollywood look), "polaroid with celebrity," "hug my younger self," and photos with deceased relatives.
- More than 500M images in the first weeks. Output carries a visible watermark plus SynthID.
- **Lessons:**
  - A **retro era + identity preserved + a shareable prompt** is the 2025 viral formula.
  - "Me with my younger self" is a native fit for an age slider.
- **Sources:** https://blog.google/intl/en-in/company-news/india-goes-bananas-for-google-gemini/, https://blog.google/products-and-platforms/products/gemini/nano-banana-google-trends-2025/, https://gulfnews.com/world/offbeat/ai-trends-on-instagram-from-celebrity-polaroids-to-vintage-sarees-but-at-what-cost-1.500270899

### 1c. Analog camera and filter apps: the "recorder" category

**Dazz Cam** (DAZZ PTE)
- Dozens of emulated cameras: film, CCD, VHS, instant.
- **Pricing:** Pay per camera or Pro.
- **Scale:** About $500K a month in revenue and about 1M downloads a month (Adapty estimate, October 2026).
- **Main screen:** A skeuomorphic viewfinder with a **camera carousel**. You pick a device, not a filter.
- **Lesson:** The best proof that "recorders" (choosing the capture device) sell.
- **Source:** https://adapty.io/paywall-library/dazz-cam-vintage-camera/

**Huji Cam:** Imitates a 1998 disposable with a date stamp and light leaks. It's mostly a one-off purchase; Adapty estimates 80K downloads a month and tiny revenue. Iconic, but monetized badly. https://adapty.io/paywall-library/huji-cam/

**Gudak Cam:** A $0.99 Kodak-style disposable with a tiny viewfinder, 24 shots a day and a **3-day "development" wait**. Scarcity used as a feature. https://engadget.com/2017/07/14/gudak-turns-your-1-000-iphone-into-a-20-disposable-camera

**NOMO, Kuji and 1998 Cam:** The same "camera as product" model: buy camera packs, use a skeuomorphic UI, add date stamps *(no fresh numbers found; based on store knowledge)*.

**VSCO, Retrica and Prequel:** Filter subscriptions.
- Prequel ("aesthetic" filters such as Y2K, Kidcore, VHS) charges $34.99 a year, earns about $2M a month and gets about 160K installs a month (screensdesign estimate). Reviews complain that old free filters moved behind the paywall.
- Hypic (ByteDance) and CapCut bundle AI filters for free, which caps what pure filters can charge.
- **Source:** https://screensdesign.com/discover/apps/prequel-photo-video-editor/

### 1d. Gaps nobody fills

1. **One continuous timeline from about 45,000 BCE to the future.** Everyone else offers either decade chips (Past Forward, Epik) or a photography-only slider (Photomyne, 1850–2026). Cave painting, fresco, mosaic, illuminated manuscript, Renaissance oil, daguerreotype, tintype, Kodachrome, Polaroid, CCD, iPhone and "2070" on one gesture is unclaimed.
2. **Age and era combined.** Nobody lets you set "me at 70, as a 1920s photograph" or "me at 8, as a Polaroid from 1989." Aging apps don't do eras, and era apps don't do age.
3. **Authentic period technology.** Most clones paint a 2025 face in period clothing. Few model the *medium*: daguerreotype mirror sheen and long exposure (no smile), tintype collodion edges, Autochrome starch grains, Kodachrome palette, halation, VHS chroma bleed, early-phone JPEG blocking. Dazz proves people pay for the device itself, and nobody combines it with AI edits.
4. **"Recorders" as a mixable layer.** Capture device + subject styling + overlay (frame, date stamp, dust) as independent, combinable choices. Photomyne's per-part toggles are the only hint of this.
5. **Inclusive history.** Era renders tend to Europeanize faces and clothing. "Period-true for the subject's own culture" is a real differentiator, and the retro saree trend showed regional eras go viral.
6. **The future side.** Barely anyone renders a plausible future medium (holographic print, neural-capture artifacts), and none ties it to aging.

---

## 2. Age transformation

### 2a. How it's done today

- **GAN era (2019–2022):**
  - **SAM** ("Only a Matter of Style," Alaluf et al. 2021) is a StyleGAN encoder conditioned on target age. It ages continuously without optimizing each image. https://arxiv.org/pdf/2102.02754
  - **LATS** (Lifespan Age Transformation Synthesis, Or-El et al. 2020) injects an age code into a StyleGAN2-style decoder.
  - **HRFAE** is a high-resolution face age editing autoencoder.
  - All three work on aligned, cropped faces only, show artifacts outside the face, and are weak on children and very old ages.
- **Diffusion era:**
  - **FADING** (Chen and Lathuilière 2023) specializes a text-to-image diffusion model for aging, then edits with null-text inversion and attention control. Its known weakness is overfitting to the input outside the training age range. https://arxiv.org/pdf/2309.11321
  - **MyTimeMachine** (2024) personalizes aging using about 50 photos of the same person. https://arxiv.org/pdf/2411.14521
  - **TimeMachine** (2025) does fine-grained age editing with identity preservation. Its benchmark finds SAM and FADING "relatively good but still unnatural." https://arxiv.org/pdf/2508.11284
- **General instruction-edit models** (Nano Banana, GPT-image, Seedream/Qwen-Image-Edit, FLUX Kontext): one prompt, the whole frame (hair, clothes, background) and good identity hold for moderate jumps. **This is the practical route for us via deAPI.** It needs no training per user, and the timeline edit and the age edit can be done in one call.

### 2b. Prompt patterns that keep identity

Structure every prompt as: identity statement → preservation list → allowed changes → forbidden changes. That works better than one line of "keep the same face" (https://json-prompt-generator.vercel.app/blog/how-to-lock-the-same-face-in-ai-images).

```
Edit this photo: show the same person at about {AGE} years old.
Keep identity exactly: same eye shape and color, nose, lips, ears, face shape and
bone structure, skin tone and ethnicity, moles/freckles/scars, gender presentation.
Keep pose, head angle, framing, expression, lighting direction and background.
Change only age cues: {AGE_CUES}.
Do not beautify, do not smooth skin, do not change makeup, no text, no logos.
Photorealistic.
```

Age cues by bracket. Name **physical markers**, not just the number:

| Target | Cues to request |
|---|---|
| Child (6–10) | Rounder cheeks, shorter lower face, smaller nose, proportionally larger eyes, baby teeth, softer jaw, hair in a child's style. Head-and-shoulders, fully clothed, school-portrait framing. |
| Teen (14–17) | Slightly fuller face, light skin texture, adolescent jaw, no wrinkles. Same framing limits as the child row. |
| Young adult (20–30) | Firm skin, defined jaw, natural texture (say "keep pores"). |
| Middle (45–55) | Faint forehead lines, crow's feet, deeper nasolabial folds, slight jowl softening, some gray at the temples, natural hairline recession if male-presenting. |
| Elderly (70–85) | Gray or white thinning hair, deep wrinkles, age spots, thinner lips, drooping eyelids, looser neck skin, larger ears and nose (true to biology). |

Phrasing:
- Use "about 70 years old" plus the cues. Edit models can't resolve 1-year steps, so **snap the age slider to 5-year steps** (2 years under 18 is pointless).
- For jumps over 30 years, go in two hops or state "the same person, recognizable, as if photographed 40 years later." Big jumps lose identity (https://martini.art/en/prompts/image/consistent-character-prompts).
- Avoid beauty words such as "glamorous" or "flawless"; they pull the face toward a generic model face.

### 2c. Known failure modes

- **Identity drift.** It grows with the size of the age jump and with strong styles (an oil painting or cave art hides the likeness). **Mitigation: a two-stage pipeline.** First age the face photorealistically and cache that "aged base" per age step. Then render the era or medium from that base. When the user scrubs the timeline at a fixed age, only stage two runs. This costs two calls per new age but makes era hopping cheaper and far more consistent.
- **Children.** A generic "baby face" that doesn't look like the person. Adult hairstyles or makeup carry over. Body proportions are wrong when the shot is wider than a head-and-shoulders crop.
- **Skin smoothing.** De-aging tends toward beauty-filter plastic skin; counter it with "keep natural skin texture and pores."
- **Hair.** Gray remains when de-aging, the hairline doesn't recede when aging, facial hair appears or vanishes, glasses get added or dropped. Hats and hair in period styles replace the real hair (Art Selfie 2 accepts this).
- **Demographic drift.** Era prompts (Renaissance, Victorian) whiten or Europeanize faces. Explicitly pin "same skin tone and ethnicity," and offer culture-appropriate variants of each era.
- **Expression lock.** Daguerreotypes really had no smiles. Decide per preset whether authenticity beats keeping the user's smile; make it a toggle.

### 2d. Ethics and safety

**Minors**
- The IWF documented offenders using AI to "de-age" adult celebrities into children (https://iwf.org.uk/news-media/iwf-in-the-news/paedophiles-are-using-ai-to-de-age-female-film-stars-into-kids/).
- One audit found 70% of face-swap apps had no safeguard against nude output (https://arxiv.org/pdf/2605.24735).
- Recommended defaults (Marcin and legal decide):
  1. **No free-text prompts at all when the target age or the estimated source age is under 18.** Presets only, with a locked template: head and shoulders, fully clothed, school or family-portrait context.
  2. **Moderate every output** for nudity and sexualization (the deAPI model's own filter plus a classifier). Block, don't blur.
  3. **Age floor for de-aging:** about 5 years (no babies or toddlers). Think twice before allowing aging up a photo detected as a minor.
  4. **Users 18+ only on the web; store rating 17+/18+ or "Teen" with features limited accordingly.**
  5. Log refusals; offer in-app reporting (Google Play requires it).

**Consent for other people's photos**
- Show a checkbox at first upload: "This is me, or I have this person's permission." Also add a terms of service clause and a report flow.
- Never offer "upload anyone" marketing. Google may ban an app over ad copy alone (https://support.google.com/googleplay/android-developer/answer/14094294).

**Deepfakes and store policies**
- Apple's App Review Guidelines revision of 16.10.2026: guideline 1.2 now covers non-consensual intimate imagery, including AI-generated imagery, and new guideline 2.5.19 bans hidden or undocumented features (https://developer.apple.com/news?id=vvzx6cul).
- Apple's 5.1.2(i) (November 2025) requires **clear disclosure and explicit permission before sharing personal data with third-party AI.** Uploading a face to deAPI and its model providers counts, so show a consent screen at first generation, like Photomyne's (https://techcrunch.com/2025/11/13/apples-new-app-review-guidelines-clamp-down-on-apps-sharing-personal-data-with-third-party-ai).
- Google Play's AI-Generated Content policy bans non-consensual sexual deepfakes and child-exploitative output, and requires in-app reporting.

**EU AI Act Article 50** (applies from 02.08.2026)
- **Providers** of systems that generate images must mark outputs in a machine-readable, detectable way (Art. 50(2)): C2PA content credentials or metadata, plus a watermark where feasible. **Deployers** must disclose deepfakes (Art. 50(4)).
- The voluntary Code of Practice on Transparency of AI-Generated Content was published 10.06.2026, with about 190 signatories.
- **What we'd do:** write C2PA/IPTC "AI-generated" metadata on every export, and put a small visible "AI" corner mark on shared images (optional on private saves). Label our own demos and ads.
- Check whether the Digital Omnibus changes the 50(2) timing for apps already on the market *(unverified; it was proposed in late 2025)*.
- **Sources:** https://www.orrick.com/en/insights/2026/08/eu-ai-act-transparency-obligations-for-ai-generated-content-article-50, https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content

**GDPR**
- A face photo becomes *biometric* (special category, Art. 9) only when processed "through specific technical means allowing unique identification" (Recital 51). Editing a photo is not identification, and **age estimation is "soft biometrics"; it is unclear whether it falls in scope.** (https://www.thomashelbing.com/en/wissen/dsgvo-hub/begriffe-und-definitionen/1.2.14-biometrische-daten, https://www.pinsentmasons.com/out-law/news/guidelines-facial-recognition-technology-clearview-ai)
- Safe course:
  - Run detection and age estimation **in the browser or on the device**; never send or store embeddings.
  - Never build face templates or match across users.
  - Get explicit consent anyway, do a DPIA, and sign a DPA with deAPI and its sub-processors.
  - Set short retention for uploads and keep results in `MEDIA_DIR` under the family rules.
  - Never use photos for training.

---

## 3. Age estimation

### 3a. Options

| Option | Where it runs | Accuracy (MAE) | Notes |
|---|---|---|---|
| **face-api.js** (age-gender net) | Browser (TF.js) | README reports about 4.5 yr on UTK *(unverified number)*; worse for children and elderly | Old and unmaintained, about 400 KB. Fork: `@vladmandic/face-api`. |
| **Human** (vladmandic) | Browser, WebGL/WASM | Similar class, about 5–6 yr *(unverified)* | One package: detector, mesh, head pose, age/gender. Maintained. |
| **MediaPipe Face Landmarker** | Browser and mobile | No age estimate | Use it for the **face check**: face count, 478 landmarks, a transform matrix for yaw, pitch and roll, and blendshapes for eyes-open. https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker/web_js |
| **InsightFace genderage** | Server or ONNX | Coarse (about 6–8 yr *(unverified)*) | Licensing restricts commercial use of the models. |
| **ViT age classifier** (nateraw, FairFace) | ONNX/transformers.js | 9 age buckets; 0.836 bucket accuracy (self-reported) | Buckets (20–29, 30–39), not years. https://huggingface.co/ibombonato/vit-age-classifier |
| **MiVOLO** | Server or heavy ONNX | About 5.1 yr in the 2026 VLM benchmark | Best open specialized model. Also uses the body. |
| **Yoti and similar vendors** | Their cloud | About 1.2–1.5 yr for ages 6–12; good for ages 13–24 (self-reported, NIST-tested) | Built for age *assurance* (gating), priced per check. Overkill for us. https://www.yoti.com/wp-content/uploads/2025/07/Yoti-Age-Estimation-White-Paper-July-2025-PUBLIC-v1.pdf |
| **Multimodal LLM** (Gemini, GPT, Claude vision) | API | **Gemini 3 Flash: 4.32 yr MAE**, the best of 34 models. Zero-shot vision models averaged 5.65 yr against 9.88 for specialized models. GPT-4o: 4.93 on UTKFace. | Beats specialized models, but sends the face to another processor. Some models refuse photos of people. https://www.arxiv.org/pdf/2602.07815, https://arxiv.org/html/2603.26015 |

Bias:
- Every estimator is worse at the extremes: under 10 and over 70, where it tends to regress toward 30–40.
- NIST FATE (IR 8525) and the 2025 roadmap document disparities by sex, ethnicity and age; darker skin tones and women are often over- or under-estimated more. https://nvlpubs.nist.gov/nistpubs/ir/2024/NIST.IR.8525.pdf, https://arxiv.org/pdf/2505.22401

### 3b. Recommendation

- **Primary:** on-device or in-browser. MediaPipe (or Human) does the face check, and Human's or face-api's age net gives an instant estimate. Nothing leaves the device and there's no extra cost. It's accurate enough to set the slider's start, which is all we need.
- **Optional refinement:** if a vision LLM is reachable through deAPI or the platform, ask for the age **in the same server round trip as the first paid edit** (the photo is uploaded then anyway). Return only a number; never store it. Don't add a separate upload just for estimation.
- **Presentation:** a chip on the age slider that says **"About 30 · tap to change"**. Drop the middle dot in UI copy (family rule): "About 30. Tap to change." The user's value always wins and is used as the source age in prompts ("this person is about 34; show them at about 70").
  - Never show decimals or "confidence."
  - Never say "you look older than you are."
  - The mascot owns the line ("I'd guess about 30. Am I close?").
- **Minors:** if the estimate is under 18, apply the limited-preset mode silently, plus a "Not right? Set the age" control. Don't block the user over an estimate alone, but a user-entered age under 18 *also* triggers the mode.

### 3c. Face check before spending credits (all client-side, about 50 ms)

1. **Exactly one face** (no faces: "I can't find a face"; two or more: "Pick one person" with a crop tool).
2. **Face size:** at least about 15% of the frame height and at least 256 px across.
3. **Head pose:** yaw within ±30°, pitch within ±20°, from the transform matrix.
4. **Eyes open, face not heavily covered:** blendshapes `eyeBlink` under 0.5, and landmark visibility.
5. **Blur and exposure:** Laplacian variance and histogram.
6. Soft warnings for sunglasses or masks.

Show it as checkmarks around the photo slot, and keep the main button disabled until checks 1–3 pass. This avoids paid failures, a frequent complaint in Epik and Remini reviews.

---

## 4. Timeline UX

### 4a. Reference patterns

- **Video editors (CapCut, iMovie, IMG.LY):** a **fixed center playhead** while the strip scrolls underneath with momentum. Haptics fire when you snap to points, and only snap points in the viewport count (https://img.ly/blog/designing-a-timeline-for-mobile-video-editing/).
- **Snapchat Time Machine:** one continuous slider with live preview. Direct manipulation beats chips for "feel."
- **Google Earth historical imagery:** a slider with tick marks only where imagery *exists*. The equivalent for us is ticks only where presets exist.
- **iOS Photos Years/Months and the scroll-bar year scrubber:** a large floating year label while dragging. Labels gain detail as you zoom (years, then months).
- **macOS Time Machine:** a vertical receding stack of windows plus a right-hand date ruler where **recent dates are spread out and old ones compressed.** That is a log scale in a shipping product.
- **ChronoZoom** (Berkeley and Microsoft, Big History): continuous zoom over 13.8 billion years. It later switched to about a dozen fixed panels "homing in on the present," because pure continuous zoom disoriented users (https://sociostudies.org/almanac/articles/from_concept_to_reality_developing_a_zoomable_timeline_for_big_history).
- **Apple Watch time travel:** the crown scrub snaps to meaningful moments (sunrise, noon). Snapping to *meaning*, not uniform ticks, is what we want for eras.

### 4b. Scale for 45,000 years

A pure log of years-before-now (log10(1+ybn)) gives:

| Span | Share of the past track |
|---|---|
| 1900–2026 | About 45% |
| Years 0–1900 | About 25% |
| Prehistory (45,000 BCE to 0) | About 30% |

That's good but jumpy at "now." **Recommended: a piecewise "era-anchored" scale.** Each era gets *equal or weighted width*, set by how many presets it has (an ordinal scale, as in ChronoZoom's panels). Interpolation inside an era is linear in years. Roughly:

| Segment | Span | Track width |
|---|---|---|
| Prehistory | 45,000–3,000 BCE | 10% |
| Ancient | 3,000 BCE–500 CE | 10% |
| Medieval | 500–1400 | 8% |
| Painting eras | 1400–1839 | 12% |
| Early photography | 1839–1900 | 10% |
| Film | 1900–1990 | 22%, decade ticks |
| Digital and phone | 1990–2026 | 13%, yearly ticks |
| Future | 2026–2100+ | 15% |

Era names float above the track, and when the segments get dense the year labels collapse into decade labels.

- **"Now":** a distinct notch with a pulse dot labeled "Today." It's the default position on load: the photo appears as-is, so value is shown before any spend.
- **Future side:** a different track texture (dashed or holographic) and a different color. Dragging past now shows "Future: imagined." Offer a **"Age with time" lock** (off by default): when on, moving the timeline into the future adds years to the age slider, so 2066 means +40. The same works in reverse for the past, within the subject's lifetime. This is the "age + era" link nobody has.
- **Snapping:** while dragging, the strip glides freely. On release it snaps to the nearest preset. Era boundaries produce a stronger detent.
- **Haptics:**
  - Expo: `Haptics.selectionAsync()` on every preset tick, `impactAsync(Medium)` on an era boundary, `notificationAsync(Success)` at "Today."
  - Web: `navigator.vibrate(10)` on Android Chrome only; iOS Safari has no vibration, so use a visual and optional audio tick.
- **Scrubbing must be free:** while dragging, show a **cached sample thumbnail** for each preset (our demos) or a CSS/WebGL approximation of the medium (grain, sepia, vignette) over the user's photo. Credits are spent only on "Develop," never on drag. Each preset shows its price on the button.
- **Accessibility:** arrow keys step through presets, PageUp/PageDown jump eras, Home goes to "Today." `role="slider"` with `aria-valuetext="1925, Silver gelatin portrait"`.

### 4c. Recommended layout

**Desktop 1366 × 768** (about 650 px of usable height after browser chrome)

```
┌─────────────────────────────────────────── header 56 ─┐
│ [era caption + mascot line]                            │
│      ┌──────────────┐  ┃ AGE                            │
│      │  PHOTO SLOT  │  ┃ 85 ─                           │  photo about 340×420
│      │   (4:5)      │  ┃ ●  About 30. Tap to change      │  vertical age rail
│      │              │  ┃ 5 ─                            │  beside it, about 56 wide
│      └──────────────┘  [Develop · 120 ✦]               │  main button beside or under
│ ◂ presets row: 6–8 tiles (generated example thumbs) ▸   │  about 96
│ ════ timeline full width, fixed center playhead ═══════ │  about 88 (labels + track)
│ Prehistory  Ancient  …  Film   Digital  │Today│ Future  │
└────────────────────────────────────────────────────────┘
```

- A left side panel (glass, per the family rule) holds "Mix your own": recorder, filter and overlay tabs. Its long lists scroll inside the panel.
- A right panel holds history and results.
- The center stays unblurred.

**Phone 390 × 844** (Expo, about 760 px usable)

| Area | Size |
|---|---|
| Top bar | 44 |
| Era caption + mascot | 40 |
| Photo slot | 300 × 375 |
| Age rail | Vertical, overlaid inside the photo's right edge, 44 px touch width |
| Age chip | Under the photo |
| Presets row | 84 tall, horizontal scroll, tiles about 72 × 72 |
| Timeline | 88, full bleed, playhead centered |
| Main button | 52 |

- Total is about 760, so it fits above the fold.
- "Mix your own" opens as a bottom sheet.
- Swiping horizontally on the photo itself also moves the timeline by one preset, which is a big target for thumbs.
- Labeled buttons that don't fit become icon buttons (family rule).

Show each list as icons or generated examples:
- presets: generated example thumbs;
- recorders: drawn device icons (camera obscura, daguerreotype box, Brownie, Polaroid, camcorder, flip phone);
- filters: swatches;
- overlays: thumbnail frames.

---

## 5. Naming

Avoid **"Time Machine."** It's Apple's macOS feature name and MyHeritage's "AI Time Machine™," and several store apps already use "Time Machine" or "Time Travel."

### With "Gennie"

| Name | Rationale | Search check |
|---|---|---|
| **TimeGennie** | The most direct family name: the genie that grants travel through time. | No hits found. |
| **EraGennie** | "Era" is the core noun (eras, presets). Reads well as eragennie.app. | No hits found. |
| **Gennerations** | A pun on generations: age and eras in one word, plus the "Gennie" root. | Brandable. Watch for confusion with the generic word in search. |
| **ChronoGennie** | A sci-fi tint for the future side. | No hits found. Longer. |
| **YesterGennie** | Nostalgia first ("yesterday"), playful. | No hits found. |

### Without "Gennie"

| Name | Rationale | Search check |
|---|---|---|
| **Erascope** | A scope for looking through eras; also fits "recorders." | No exact app found. "EraScopia" (a history-quiz app) is close. |
| **Yesteryou** | "You, yesterday and tomorrow": age and time in one word. | No exact app found ("Yesterscape" is an AR app). Strong SEO hook. |
| **Epochly** | Short and friendly. "Epoch" also spans prehistory. | No app found. |
| **Eraly** | Five letters, easy as eraly.app or .ai. | Not searched. |
| **Thenlens** | "Then" plus "lens": camera and medium authenticity. | Not searched. |
| **Timeslip** | The time-slip trope; the gesture is slipping along the bar. | No photo app found. A common phrase, so trademark strength is weak. |
| **Chronolens** | Lens through time. | A family-history photo-dating prototype "ChronoLens" exists; **flag**. |
| **Agelapse** | Age plus timelapse. | **Taken** (an open-source face time-lapse iOS app). Avoid. |
| **Strata** | Layers of time, from cave to phone. | A crowded generic name. Weak as a trademark. |
| **Lifelapse** | Age slider plus timeline = a lifetime lapse. | Not searched. Likely used by small apps. |
| **Olden** | Warm and short, "the olden days." | Not searched. Future side is less evident. |
| **Eon & Me** / **EonMe** | From prehistory (an eon) to me. | Not searched. |
| **Wayback** | Instantly understood. | **Avoid**: the Internet Archive's Wayback Machine. |
| **Rewind** | Instantly understood. | **Avoid**: Rewind AI and many others. |

My shortlist: **TimeGennie** (family fit), **Yesteryou** (SEO and emotion), **Erascope** (fits the product's mechanics). All three need a USPTO/EUIPO search, a domain check and an App Store search before Marcin chooses.

---

## Key takeaways for the build

1. The closest competitor is Photomyne's Time Travel (a year slider from 1850 to 2026, credits, OpenAI). Our moats are the 45,000-year span with authentic media, the age + era link ("Age with time"), and recorders as a mixable layer.
2. Pipeline: free client-side face check and age estimate, then a cached "aged base" (one edit call per 5-year step), then era renders from that base. Scrubbing is free; only "Develop" spends credits.
3. Safety by default:
   - locked templates for anything under 18, no free text;
   - output moderation;
   - consent screens (Apple 5.1.2(i), GDPR);
   - C2PA metadata plus an "AI" mark (AI Act Art. 50);
   - culture-true era variants to avoid Europeanizing faces.
4. Viral formats to build presets around, without copying: a shareable "through the ages" grid (Epik), "me with my younger or older self" (Nano Banana), and one strong era look on your own photo (the Ghibli and saree effect).
