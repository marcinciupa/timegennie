"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MagicWand } from "@phosphor-icons/react/dist/ssr";
import { clearDraft, readDraft, saveDraft } from "@/lib/draft";
import { MODES, type ModeId } from "@/lib/modes";
import { PriceLine } from "./PriceLine";
import { VOICES, MAX_SCRIPT } from "@/lib/voices";
import type { GenerationDto } from "@/lib/dto";
import { AspectGlyph, ASPECT_NAME } from "./AspectGlyph";
import { FORMAT_OPTIONS, LENGTH_OPTIONS, QUALITY_OPTIONS, type Aspect } from "./formOptions";
import { STANDARD_IMAGE, formModeOf, isSlotModel } from "@/lib/menu";
import { useMenuModels } from "./useMenuModels";
import { ImageSlot, uploadImage, type SlotValue } from "./ImageSlot";
import type { Guest, Me } from "./useGenerations";
import { PhotoRightsNote } from "./PhotoRightsNote";
import { LockedTile, TileGrid, TileSelect, ToggleTile, type TileOption } from "./ValueTile";
import { usePublicPricing } from "./usePublicPricing";

type Role = "person" | "product" | "logo" | "place" | "style";

export interface ComposerIntent {
  nonce: number;
  mode: ModeId;
  prompt?: string;
  first?: SlotValue;
}

const ROLES: { id: Role; label: string }[] = [
  { id: "person", label: "Person" },
  { id: "product", label: "Product" },
  { id: "logo", label: "Logo" },
  { id: "place", label: "Place" },
  { id: "style", label: "Style" },
];

const LABEL: Record<ModeId, string> = {
  image: "Describe the image",
  text: "Describe the video",
  animate: "How should it move?",
  frames: "What happens between the two pictures?",
  ingredients: "Describe the scene",
  talking: "What should they say?",
};

const PLACEHOLDER: Record<ModeId, string> = {
  image: "A lighthouse on a black rock at dusk, violet sky, long exposure clouds",
  text: "A red fox leaping into fresh snow in a pine forest, morning light, slow motion",
  animate: "The camera slowly pushes in, hair moves in the wind, she smiles",
  frames: "The flower slowly blooms, petals opening one by one",
  ingredients: "The person holds the product in a sunny kitchen and smiles, the logo on the wall behind",
  talking: "Hi! I made this video in one minute. Try it yourself.",
};

const SCENE_OPTIONS: TileOption<number>[] = [
  { value: 1, label: "One shot" },
  { value: 2, label: "2 scenes", note: "Premium, 10 sec" },
  { value: 3, label: "3 scenes", note: "Premium, 10 sec" },
];

const IMPROVE_OPTIONS: TileOption<boolean>[] = [
  { value: true, label: "On", note: "We add camera, light and detail" },
  { value: false, label: "Off", note: "Your words as they are" },
];

const CAPTION_OPTIONS: TileOption<boolean>[] = [
  { value: true, label: "On", note: "Big subtitles, burned into the video" },
  { value: false, label: "Off" },
];

const VOICE_OPTIONS: TileOption<string>[] = VOICES.map((v) => ({ value: v.id, label: v.label }));

const MANY_SCENES = "Several scenes use Premium quality and last 10 seconds.";

// From this price on, the button asks for a second click that says the price.
const CONFIRM_FROM = 1000;
const CAN_T = { text: "make a video from text", animate: "animate a photo", frames: "go from a start photo to an end photo" } as const;

// A visitor's form, kept while they sign in.
interface Draft {
  mode: ModeId;
  prompt: string;
  aspect: Aspect;
  quality?: "fast" | "premium"; // drafts from before the model menu
  model?: string;
  resolution?: string | null;
  imageModel?: string; // Image mode's model: Standard (the free images) or one from the menu
  seconds: number;
  enhance: boolean;
  sceneCount: number;
  scenes: string[];
  roles: Role[];
  voiceId: string;
  captions: boolean;
  headline: string;
  cta: string;
}

function useDebounced<T>(value: T, ms = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function Composer({
  me,
  guest,
  mode,
  onModeChange: setMode,
  intent,
  initialPrompt = "",
  initialModel,
  fromLink = false,
  onCreated,
  onBuy,
  onSignIn,
}: {
  me: Me | null;
  guest: Guest | null;
  mode: ModeId;
  onModeChange: (m: ModeId) => void;
  intent: ComposerIntent | null;
  initialPrompt?: string;
  /** A link's model (/create?model=premium, from the footer): the video model the form starts with. */
  initialModel?: string;
  /** Opened from a link that says what to make. That wins over a saved draft. */
  fromLink?: boolean;
  onCreated: (item: GenerationDto, balance: number | null) => void;
  onBuy: (reason: string) => void;
  onSignIn: (title: string) => void;
}) {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [aspect, setAspect] = useState<Aspect>("9:16");
  // The model: Fast and Premium (the places behind them), or one from the menu (lib/menu.ts) with its own lengths.
  const [model, setModel] = useState(initialModel ?? "fast");
  const [resolution, setResolution] = useState<string | null>(null);
  // Image mode's own choice, kept apart so going between Image and a video tab keeps both.
  const [imageModel, setImageModel] = useState(STANDARD_IMAGE);
  const [switched, setSwitched] = useState<string | null>(null);
  const [armed, setArmed] = useState(false);
  const models = useMenuModels(me?.email ?? null);
  const [seconds, setSeconds] = useState<number>(5);
  const [enhance, setEnhance] = useState(true);
  const [sceneCount, setSceneCount] = useState(1);
  const [scenes, setScenes] = useState<string[]>(["", "", ""]);
  const [first, setFirst] = useState<SlotValue | null>(null);
  const [last, setLast] = useState<SlotValue | null>(null);
  const [refs, setRefs] = useState<(SlotValue | null)[]>([null, null, null]);
  const [pics, setPics] = useState<(SlotValue | null)[]>([null, null]);
  const [roles, setRoles] = useState<Role[]>(["person", "product", "logo"]);
  const [voiceId, setVoiceId] = useState(VOICES[0].id);
  const [captions, setCaptions] = useState(true);
  const [headline, setHeadline] = useState("");
  const [cta, setCta] = useState("");
  const [textOpen, setTextOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cost, setCost] = useState<number | null>(null);
  const pricing = usePublicPricing();
  const [dragging, setDragging] = useState(false);
  const [dropBusy, setDropBusy] = useState(false);

  // Commands from outside (Animate from the feed, Reuse prompt).
  useEffect(() => {
    if (!intent) return;
    setMode(intent.mode);
    if (intent.prompt !== undefined) setPrompt(intent.prompt);
    if (intent.first) setFirst(intent.first);
    setError(null);
    document.getElementById("prompt")?.focus();
  }, [intent]);

  // Back from signing in, or a reload: the form comes back as it was.
  const restored = useRef(false);
  useEffect(() => {
    if (restored.current || (!me && !guest)) return;
    restored.current = true;
    const d = readDraft<Draft>();
    if (me && d) clearDraft();
    if (!d || fromLink) return;
    setMode(d.mode);
    setPrompt(d.prompt);
    setAspect(d.aspect);
    setModel(d.model ?? d.quality ?? "fast");
    setResolution(d.resolution ?? null);
    setImageModel(d.imageModel ?? STANDARD_IMAGE);
    setSeconds(d.seconds);
    setEnhance(d.enhance);
    setSceneCount(d.sceneCount);
    setScenes(d.scenes);
    setRoles(d.roles);
    setVoiceId(d.voiceId);
    setCaptions(d.captions);
    setHeadline(d.headline);
    setCta(d.cta);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me, guest]);

  // A visitor's form is kept as they go, so every way through sign-in finds it again.
  useEffect(() => {
    if (!guest || !restored.current) return;
    const worthKeeping = mode !== "image" || !!prompt.trim() || scenes.some((x) => x.trim()) || !!headline.trim() || !!cta.trim();
    const t = setTimeout(() => {
      if (worthKeeping) saveDraft({ mode, prompt, aspect, model, resolution, imageModel, seconds, enhance, sceneCount, scenes, roles, voiceId, captions, headline, cta } satisfies Draft);
      else if (readDraft()) clearDraft();
    }, 300);
    return () => clearTimeout(t);
  }, [guest, mode, prompt, aspect, model, resolution, imageModel, seconds, enhance, sceneCount, scenes, roles, voiceId, captions, headline, cta]);

  const def = MODES.find((m) => m.id === mode)!;
  const multi = (mode === "text" || mode === "ingredients") && sceneCount > 1;

  // What this tab offers: the models that can do it. A model that can't do the new tab gives way to Fast, said in one line.
  const formMode = formModeOf(mode);
  const offered = formMode ? models.filter((m) => m.modes.includes(formMode)) : [];
  const picked = models.find((m) => m.id === model) ?? null;
  const fromMenu = !isSlotModel(model);
  useEffect(() => {
    if (!formMode || !models.length || isSlotModel(model)) return;
    if (!picked) {
      setModel("fast"); // gone from the menu, or not for this account
      return;
    }
    if (!picked.modes.includes(formMode)) {
      setSwitched(`${picked.label} can't ${CAN_T[formMode]}. Switched to Fast.`);
      setModel("fast");
    }
  }, [formMode, models, model, picked]);
  // Image mode: Standard (the free images), then the menu's image models. An edit needs a model that edits and takes as
  // many pictures as there are; one that can't gives way to Standard, said in one line.
  const imageModels = models.filter((m) => m.kind === "image");
  const picCount = pics.filter(Boolean).length;
  const imageNeeds = picCount ? "edit" : "image";
  const imageOffered = imageModels.filter((m) => m.modes.includes(imageNeeds) && (!picCount || (m.maxPictures ?? 2) >= picCount));
  const pickedImage = imageModels.find((m) => m.id === imageModel) ?? null;
  useEffect(() => {
    if (mode !== "image" || imageModel === STANDARD_IMAGE || !models.length) return;
    if (!pickedImage) {
      setImageModel(STANDARD_IMAGE); // gone from the menu, or not for this account
      return;
    }
    if (!pickedImage.modes.includes(imageNeeds)) {
      setSwitched(`${pickedImage.label} can't ${picCount ? "edit pictures" : "make a picture from text"}. Switched to Standard.`);
      setImageModel(STANDARD_IMAGE);
    } else if (picCount > (pickedImage.maxPictures ?? 2)) {
      setSwitched(`${pickedImage.label} starts from one picture. Switched to Standard.`);
      setImageModel(STANDARD_IMAGE);
    }
  }, [mode, models, imageModel, pickedImage, imageNeeds, picCount]);
  // Lengths and resolutions follow the model.
  const lengths = fromMenu && picked ? picked.lengths : [5, 10];
  const resolutions: string[] = fromMenu && picked ? picked.resolutions : [];
  useEffect(() => {
    if (fromMenu && !picked) return; // the menu is still loading: a saved 30 s must not fall back to 5 s
    if (!lengths.includes(seconds)) setSeconds(lengths[0]);
    if (resolutions.length && !resolutions.includes(resolution ?? "")) setResolution(resolutions[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [model, lengths.join(","), resolutions.join(",")]);

  const body = useMemo(() => {
    const pick = multi ? { preset: "premium" } : isSlotModel(model) ? { preset: model } : { model, ...(resolution ? { resolution } : {}) };
    const b: Record<string, unknown> = { kind: def.kind, prompt, aspect, ...(mode === "text" || mode === "animate" || mode === "frames" ? pick : { preset: "fast" }), seconds, enhance };
    if (multi) b.scenes = scenes.slice(0, sceneCount);
    if (mode === "animate" || mode === "frames") {
      if (first?.id.startsWith("gen:")) b.sourceId = first.id.slice(4);
      else if (first) b.firstUploadId = first.id;
      if (mode === "frames" && last) b.lastUploadId = last.id;
    }
    if (mode === "image") {
      b.imageUploadIds = pics.filter(Boolean).map((p) => p!.id);
      if (imageModel !== STANDARD_IMAGE) b.model = imageModel;
    }
    if (mode === "ingredients")
      b.refs = refs.map((r, i) => (r ? { uploadId: r.id, role: roles[i] } : null)).filter(Boolean);
    if (mode === "talking") {
      b.firstUploadId = first?.id;
      b.script = prompt;
      b.scriptChars = prompt.length;
      b.voiceId = voiceId;
      b.prompt = "";
      b.captions = captions;
    }
    if (mode !== "image" && mode !== "talking") {
      b.headline = headline;
      b.cta = cta;
    }
    return b;
  }, [def.kind, prompt, aspect, model, resolution, imageModel, seconds, enhance, multi, scenes, sceneCount, mode, first, last, refs, roles, pics, voiceId, captions, headline, cta]);

  // Price for exactly this request (the prompt text does not change the price, so leave it out of the key).
  const priceKey = useDebounced(
    JSON.stringify({ ...body, prompt: undefined, script: undefined, headline: undefined, cta: undefined, scenes: multi ? sceneCount : 0 }),
  );
  useEffect(() => {
    let alive = true;
    setCost(null);
    fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })
      .then((r) => r.json())
      .then((j) => alive && setCost(typeof j.credits === "number" ? j.credits : null))
      .catch(() => alive && setCost(null));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [priceKey]);

  // One pocket: today's free Moments pays first, the balance pays the rest. A visitor sees the price and signs in on Create.
  const stardust = me?.stardust ?? 0;
  const short = !!me && cost !== null && stardust < cost;
  const askForPhoto = guest ? () => onSignIn("Sign in to add your photo") : undefined;

  const missing =
    (mode === "animate" && !first) ||
    (mode === "frames" && (!first || !last)) ||
    (mode === "ingredients" && refs.every((r) => !r)) ||
    (mode === "talking" && !first);
  // Must match the API's minimums (jobs.ts) so the button never enables a request that will be rejected.
  const textOk = multi
    ? scenes.slice(0, sceneCount).every((s) => s.trim().length >= 3)
    : prompt.trim().length >= (mode === "talking" ? 5 : 3);

  // A big price asks for a second click that says it, so nobody spends thousands of credits by accident.
  const bigPrice = cost !== null && cost >= CONFIRM_FROM;
  useEffect(() => setArmed(false), [priceKey]);

  async function create() {
    if (guest) return onSignIn(mode === "image" ? "Sign in to create your image" : "Sign in to create your video");
    if (short) return onBuy(`This needs ${cost} Moments. You have ${stardust}.`);
    // An expensive video asks twice (Patryk): the first press says the price, the second starts it.
    if (bigPrice && !armed) return setArmed(true);
    setArmed(false);
    setBusy(true);
    setError(null);
    // The server stops the job if the price went up since this quote, and answers with the new one.
    const r = await fetch("/api/generations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, ...(cost !== null ? { expectedCredits: cost } : {}) }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) {
      if (j.priceChanged) setCost(j.credits);
      if (j.buy) onBuy(j.error);
      else setError(j.error ?? "Something went wrong. Try again.");
      return;
    }
    onCreated(j.item, typeof j.balance === "number" ? j.balance : null);
    if (mode !== "talking") setPrompt("");
  }

  // A picture dropped or pasted anywhere on the form goes to the first empty slot of this mode.
  async function takeFile(file: File) {
    if (askForPhoto) return askForPhoto();
    setDropBusy(true);
    setError(null);
    const r = await uploadImage(file);
    setDropBusy(false);
    if (!r.ok) return setError(r.error);
    const v = r.value;
    const fill = (arr: (SlotValue | null)[], set: (x: (SlotValue | null)[]) => void) => {
      const i = arr.findIndex((x) => !x);
      set(arr.map((x, k) => (k === (i === -1 ? arr.length - 1 : i) ? v : x)));
    };
    if (mode === "image") fill(pics, setPics);
    else if (mode === "ingredients") fill(refs, setRefs);
    else if (mode === "frames") {
      if (!first) setFirst(v);
      else setLast(v);
    } else if (mode === "animate" || mode === "talking") setFirst(v);
    else {
      // Text to video: a picture means "animate this"
      setFirst(v);
      setMode("animate");
    }
  }

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const f = Array.from(e.clipboardData?.files ?? []).find((x) => x.type.startsWith("image/"));
      if (f) {
        e.preventDefault();
        takeFile(f);
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  // CTA as on mobile: a plain "Create"; the price sits above the button. An expensive video asks once more.
  let action: React.ReactNode;
  if (busy) action = "Creating…";
  else if (short) action = "Get Moments";
  else if (armed && cost !== null) action = "Yes, create it";
  else action = "Create";

  const showAspect = mode !== "animate" && mode !== "frames";
  const showQuality = mode === "text" || mode === "animate" || mode === "frames";
  const showLength = mode !== "image" && mode !== "talking";
  const showResolution = showQuality && !multi && resolutions.length > 1;
  const showImageModel = mode === "image" && (imageOffered.length > 1 || imageModel !== STANDARD_IMAGE);
  const showScenes = mode === "text" || mode === "ingredients";
  const showImprove = mode === "text" || mode === "animate";
  const showText = mode !== "image" && mode !== "talking";
  const tileCount = [showAspect, showQuality, showImageModel, showLength, showResolution, showScenes, showImprove, showText].filter(Boolean).length;
  // The model list: what each one is for, and what the cheapest video on it costs. Before the menu loads, Fast and Premium.
  const modelOptions: TileOption<string>[] = offered.length
    ? offered.map((m) => ({ value: m.id, label: m.label, note: [m.blurb, m.from !== null ? `from ${m.from.toLocaleString("en-US")} Moments` : null, m.adminsOnly ? "admins only" : null].filter(Boolean).join(", ") }))
    : QUALITY_OPTIONS;
  const lengthOptions: TileOption<number>[] = fromMenu ? lengths.map((s) => ({ value: s, label: `${s} sec` })) : LENGTH_OPTIONS;
  const resolutionOptions: TileOption<string>[] = resolutions.map((r) => ({ value: r, label: r, note: r === "1080p" ? "Full HD, costs more" : undefined }));
  // What each image model is for and what a picture on it costs (after the free ones, on Standard).
  const imageModelOptions: TileOption<string>[] = (imageOffered.some((m) => m.id === imageModel) || !pickedImage ? imageOffered : [...imageOffered, pickedImage]).map((m) => ({
    value: m.id,
    label: m.label,
    note: [m.blurb, m.from !== null ? `${m.from.toLocaleString("en-US")} Moments a picture` : null, m.adminsOnly ? "admins only" : null].filter(Boolean).join(", "),
  }));


  return (
    <div
      className="relative flex h-full flex-col rounded-3xl bg-panel p-4"
      onDragOver={(e) => {
        if (Array.from(e.dataTransfer.types).includes("Files")) {
          e.preventDefault();
          setDragging(true);
        }
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const f = Array.from(e.dataTransfer.files).find((x) => x.type.startsWith("image/"));
        if (f) takeFile(f);
      }}
    >
      {(dragging || dropBusy) && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center rounded-3xl border-2 border-dashed border-accent bg-bg/85">
          <p className="text-base font-semibold text-accent">{dropBusy ? "Uploading…" : "Drop your picture"}</p>
        </div>
      )}
      {/* The mode bar above already names the mode; one line says what goes in. */}
      <p className="mb-4 text-sm text-muted">{def.blurb}</p>
      <div className="scrollbar-none -mx-1 min-h-0 flex-1 space-y-4 overflow-y-auto px-1">
        {/* Inputs per mode */}
        {mode === "animate" && (
          <div className="grid grid-cols-[120px_1fr] items-center gap-3">
            <ImageSlot label="Add a photo" value={first} onChange={setFirst} height={120} onSignIn={askForPhoto} />
            <div className="space-y-2">
              <p className="text-sm text-muted">This picture becomes the first frame. Drop it here, paste it, or click to choose.</p>
              <PhotoRightsNote />
            </div>
          </div>
        )}
        {mode === "frames" && (
          <div className="grid grid-cols-2 gap-3">
            <ImageSlot label="Start picture" value={first} onChange={setFirst} height={120} onSignIn={askForPhoto} />
            <ImageSlot label="End picture" value={last} onChange={setLast} height={120} onSignIn={askForPhoto} />
            <PhotoRightsNote className="col-span-2" />
          </div>
        )}
        {mode === "talking" && (
          <div className="grid grid-cols-[120px_1fr] items-start gap-3">
            <ImageSlot label="Face photo" hint="Looking at the camera" value={first} onChange={setFirst} height={140} onSignIn={askForPhoto} />
            <div className="space-y-2 pt-2">
              <p className="text-sm text-muted">Upload a clear photo of a face. It will say your text with a real voice and moving lips.</p>
              <PhotoRightsNote />
            </div>
          </div>
        )}
        {mode === "ingredients" && (
          <div>
            <div className="grid grid-cols-3 gap-2">
              {[0, 1, 2].map((i) => (
                <div key={i}>
                  <ImageSlot
                    label={`Picture ${i + 1}`}
                    value={refs[i]}
                    onChange={(v) => setRefs((prev) => prev.map((x, k) => (k === i ? v : x)))}
                    onSignIn={askForPhoto}
                  />
                  {/* The browser's own arrow sits on the edge whatever the padding, so the select is bare and the chevron is ours. */}
                  <span className="relative mt-2 block">
                    <select
                      value={roles[i]}
                      onChange={(e) => setRoles((prev) => prev.map((x, k) => (k === i ? (e.target.value as Role) : x)))}
                      className="w-full appearance-none rounded-md border border-line-strong bg-raised py-1 pl-2 pr-8 text-xs font-medium"
                      aria-label={`What is picture ${i + 1}`}
                    >
                      {ROLES.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-faint" aria-hidden="true">
                      <path d="m2 3.5 3 3 3-3" />
                    </svg>
                  </span>
                </div>
              ))}
            </div>
            <PhotoRightsNote className="mt-2" />
          </div>
        )}

        {/* Main text */}
        {!multi && (
          <div className="field px-4 py-3">
            {/* No label drawn (decided 09.11.2026): the example in the field says what to write. Screen readers keep it. */}
            <label htmlFor="prompt" className="sr-only">
              {mode === "image" && pics.some(Boolean) ? "What should change?" : LABEL[mode]}
            </label>
            <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !busy && !missing && textOk) create();
              }}
              rows={mode === "talking" || mode === "ingredients" ? 3 : 4}
              maxLength={mode === "talking" ? MAX_SCRIPT : 1000}
              placeholder={mode === "image" && pics.some(Boolean) ? "Put a red hat on her, make it a snowy evening" : PLACEHOLDER[mode]}
              className="block w-full resize-none bg-transparent text-[15px] leading-relaxed outline-none placeholder:text-faint"
            />
            {mode === "talking" && <p className="mt-1 text-right text-xs tabular-nums text-faint">{prompt.length}/{MAX_SCRIPT}</p>}
          </div>
        )}

        {multi && (
          <div className="space-y-2">
            <p className="text-sm text-muted">Describe each scene. They play one after another in a 10-second video.</p>
            {Array.from({ length: sceneCount }).map((_, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-raised text-xs font-semibold text-accent">
                  {i + 1}
                </span>
                <textarea
                  value={scenes[i]}
                  onChange={(e) => setScenes((prev) => prev.map((x, k) => (k === i ? e.target.value : x)))}
                  rows={2}
                  placeholder={["A woman in a yellow raincoat runs to catch a tram", "She jumps in just as the doors close", "She sits down and smiles at the city lights"][i]}
                  className="w-full resize-none rounded-lg border border-line-strong bg-bg px-3 py-2 text-sm outline-none placeholder:text-faint focus:border-accent/70"
                />
              </div>
            ))}
          </div>
        )}

        {mode === "image" && (
          <div>
            <p className="text-sm text-muted">Start from your picture (optional)</p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {[0, 1].map((i) => (
                <ImageSlot
                  key={i}
                  label={i === 0 ? "Picture" : "Another"}
                  value={pics[i]}
                  onChange={(v) => setPics((prev) => prev.map((x, k) => (k === i ? v : x)))}
                  onSignIn={askForPhoto}
                />
              ))}
              <p className="self-center text-xs leading-snug text-faint">
                Add a photo and say what should change. Two pictures can be combined.
              </p>
            </div>
          </div>
        )}

        {/* Settings: name, value, a short list on click. The price on the main button follows them. */}
        {mode === "talking" ? (
          <TileGrid count={2}>
            <TileSelect label="Voice" value={voiceId} options={VOICE_OPTIONS} onChange={setVoiceId} className="col-span-2" />
            <TileSelect label="Format" value={aspect} options={FORMAT_OPTIONS} onChange={setAspect} />
            <TileSelect label="Captions" value={captions} options={CAPTION_OPTIONS} onChange={setCaptions} />
          </TileGrid>
        ) : (
          <TileGrid count={tileCount}>
            {showAspect && <TileSelect label="Format" value={aspect} options={FORMAT_OPTIONS} onChange={setAspect} />}
            {showImageModel && (
              <TileSelect
                label="Model"
                value={imageModel}
                options={imageModelOptions}
                onChange={(v) => {
                  setSwitched(null);
                  setImageModel(v);
                }}
              />
            )}
            {showQuality &&
              (multi ? (
                <LockedTile label="Model" value="Premium" why={MANY_SCENES} />
              ) : (
                <TileSelect
                  label="Model"
                  value={model}
                  options={modelOptions}
                  onChange={(v) => {
                    setSwitched(null);
                    setModel(v);
                  }}
                />
              ))}
            {showLength && (multi ? <LockedTile label="Length" value="10 sec" why={MANY_SCENES} /> : <TileSelect label="Length" value={seconds} options={lengthOptions} onChange={setSeconds} />)}
            {showResolution && resolution && <TileSelect label="Resolution" value={resolution} options={resolutionOptions} onChange={setResolution} />}
            {showScenes && <TileSelect label="Scenes" value={sceneCount} options={SCENE_OPTIONS} onChange={setSceneCount} />}
            {showImprove && (multi ? <LockedTile label="Improve prompt" value="Off" why="Each scene keeps your words as they are." /> : <TileSelect label="Improve prompt" value={enhance} options={IMPROVE_OPTIONS} onChange={setEnhance} />)}
            {showText && <ToggleTile label="Text on video" value={headline.trim() || cta.trim() ? "Added" : "None"} open={textOpen} onClick={() => setTextOpen((x) => !x)} />}
          </TileGrid>
        )}
        {showText && textOpen && (
          <div className="grid gap-2">
            <input
              autoFocus
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              maxLength={60}
              aria-label="Headline on the video"
              placeholder="Headline, e.g. Fresh coffee, every morning"
              className="rounded-lg border border-line-strong bg-bg px-3 py-2 text-sm outline-none placeholder:text-faint focus:border-accent/70"
            />
            <input
              value={cta}
              onChange={(e) => setCta(e.target.value)}
              maxLength={30}
              aria-label="Button at the end of the video"
              placeholder="Button at the end, e.g. Order now"
              className="rounded-lg border border-line-strong bg-bg px-3 py-2 text-sm outline-none placeholder:text-faint focus:border-accent/70"
            />
          </div>
        )}

      </div>
      <div className="mt-4 space-y-2">
        {switched && (showQuality || mode === "image") && (
          <p role="status" className="text-xs text-muted">
            {switched}
          </p>
        )}
        <PriceLine cost={cost} stardust={me ? stardust : null} guest={!!guest} ad={me?.adReward} onWatchAd={() => onBuy(`This needs ${cost} Moments. You have ${stardust}.`)} />
        {/* "Get Moments" opens the top-up, so it stays live even before the pictures or the words are in. */}
        <button onClick={create} disabled={busy || (!short && (missing || !textOk))} className={`btn-wish btn-lg w-full ${short && !busy ? "btn-currency currency" : "btn-primary"}`}>
          {/* The wand takes the button's own ink (dark on yellow, faded when the button is off), like the wizard's. */}
          <MagicWand size={20} weight="light" aria-hidden="true" />
          {action}
        </button>
        {armed && cost !== null && (
          <p role="status" className="text-center text-xs text-muted">
            This video costs {cost.toLocaleString("en-US")} Moments. Press again to start it.
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
