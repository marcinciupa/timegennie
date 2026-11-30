// The age of the face in the user's photo, estimated in the browser (CLAUDE.md: age estimation and the face check run in
// the browser and nothing about the face is stored). @vladmandic/face-api: the tiny face detector and the age model,
// about 0.6 MB together, served from public/models/face and loaded on the first photo only. The age model is off by
// about 6 to 8 years on average, so the estimate is a guide: the user's own age wins unless it is far off
// (Marcin, 30.11.2026: when the age the user gives differs a lot from our estimate, we take the estimate).

/** how far the user's age may stray from the estimate before the estimate is used instead */
export const AGE_TRUST = 15;

export type AgeEstimate = { age: number; faces: number };

let ready: Promise<typeof import("@vladmandic/face-api")> | null = null;
function load() {
  ready ??= (async () => {
    const faceapi = await import("@vladmandic/face-api");
    // WebGL when the browser has it, else the plain CPU backend: both tiny models run fast enough on it (the bundled WASM
    // backend would need its .wasm files served beside the page)
    const tf = faceapi.tf as unknown as { setBackend: (b: string) => Promise<boolean>; ready: () => Promise<void> };
    if (!(await tf.setBackend("webgl").catch(() => false))) await tf.setBackend("cpu");
    await tf.ready();
    await faceapi.nets.tinyFaceDetector.loadFromUri("/models/face");
    await faceapi.nets.ageGenderNet.loadFromUri("/models/face");
    return faceapi;
  })();
  return ready;
}

/** The estimated age of the largest face in the picture (to the nearest 5, as the dials step), or faces: 0 when none. */
export async function estimateAge(src: string): Promise<AgeEstimate> {
  const faceapi = await load();
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.src = src;
  await img.decode();
  const found = await faceapi.detectAllFaces(img, new faceapi.TinyFaceDetectorOptions({ inputSize: 416, scoreThreshold: 0.4 })).withAgeAndGender();
  if (!found.length) return { age: 0, faces: 0 };
  const biggest = found.reduce((a, b) => (b.detection.box.area > a.detection.box.area ? b : a));
  return { age: Math.min(95, Math.max(5, Math.round(biggest.age / 5) * 5)), faces: found.length };
}

/** The age the edit starts from: the user's, unless it is more than AGE_TRUST years from the estimate. */
export const startAge = (told: number, est: AgeEstimate | null) => (est && est.faces > 0 && Math.abs(told - est.age) > AGE_TRUST ? est.age : told);
