import "server-only";
import * as deapi from "./deapi";
import type { ImageParams, JobStatus, KeyLimit, Quote, UpscaleParams, VideoParams, VoiceParams } from "./deapi";

export type { Quote };

// The platforms that run jobs. deAPI is the first; another platform is one more object with these functions.
// Files are paths on our disk. A quote needs no files.

export interface CatalogModel {
  slug: string;
  name: string;
  types: string[];
  status: string | null;
  external: boolean; // runs at an outside provider: its prices are estimates until a job settles
  limits: Record<string, unknown> | null;
  defaults: Record<string, unknown> | null;
  features: Record<string, unknown> | null;
}

export type ProviderJob =
  | { op: "image"; params: ImageParams }
  | { op: "image-edit"; params: ImageParams; images?: string[] }
  | { op: "text-to-video"; params: VideoParams }
  | { op: "animation"; params: VideoParams; first?: string; last?: string }
  | { op: "references"; params: VideoParams; refs?: string[] }
  | { op: "voice"; params: VoiceParams }
  | { op: "audio-sync"; params: VideoParams; audio?: string; face?: string }
  | { op: "upscale"; params: UpscaleParams; video?: string }
  | { op: "boost"; type: deapi.BoostType; model: string }; // a quote only: the prompt rewrite runs inside a job (jobs.ts)

export interface Provider {
  id: string;
  label: string;
  listModels(): Promise<CatalogModel[]>;
  /** What the job would cost, in USD. */
  quote(job: ProviderJob): Promise<number>;
  /** The same, with whether the amount is an estimate and what it is based on (the daily price watch reads it). */
  quoteDetail(job: ProviderJob): Promise<Quote>;
  submit(job: ProviderJob): Promise<string>;
  getJob(requestId: string): Promise<JobStatus>;
  balance?(): Promise<number>;
  /** The spend limit on our key at the platform, when it has such a thing. */
  keyLimit?(): Promise<KeyLimit>;
  boostPrompt?: typeof deapi.boostPrompt;
}

const deApi: Provider = {
  id: "deapi",
  label: "deAPI",
  async listModels() {
    return (await deapi.listModels()).map((m) => ({
      slug: m.slug,
      name: m.name,
      types: m.inference_types ?? [],
      status: m.status ?? null,
      external: (m.tags ?? []).includes("external"),
      limits: m.info?.limits ?? null,
      defaults: m.info?.defaults ?? null,
      features: m.info?.features ?? null,
    }));
  },
  // (Through the object, not `this`: the function may be passed around on its own.)
  quote: async (job) => (await deApi.quoteDetail(job)).usd,
  quoteDetail(job) {
    switch (job.op) {
      case "image":
        return deapi.quoteImage(job.params);
      case "image-edit":
        return deapi.quoteImageEdit(job.params);
      case "text-to-video":
        return deapi.quoteTextToVideo(job.params);
      case "animation":
      case "references":
        return deapi.quoteAnimation(job.params);
      case "voice":
        return deapi.quoteVoice(job.params);
      case "audio-sync":
        return deapi.quoteAudioSync(job.params);
      case "upscale":
        return deapi.quoteUpscale(job.params);
      case "boost":
        return deapi.quoteBoost(job.type, job.model);
    }
  },
  submit(job) {
    switch (job.op) {
      case "image":
        return deapi.submitImage(job.params);
      case "image-edit":
        return deapi.submitImageEdit(job.params, job.images ?? []);
      case "text-to-video":
        return deapi.submitTextToVideo(job.params);
      case "animation":
        return deapi.submitAnimation(job.params, job.first!, job.last);
      case "references":
        return deapi.submitReferences(job.params, job.refs ?? []);
      case "voice":
        return deapi.submitVoice(job.params);
      case "audio-sync":
        return deapi.submitAudioSync(job.params, job.audio!, job.face!);
      case "upscale":
        return deapi.submitUpscale(job.params, job.video!);
      case "boost":
        throw new Error("The prompt booster is not a job of its own");
    }
  },
  getJob: deapi.getJob,
  balance: deapi.getBalance,
  keyLimit: deapi.getKeyLimit,
  boostPrompt: deapi.boostPrompt,
};

const PROVIDERS: Record<string, Provider> = { deapi: deApi };

export const PROVIDER_IDS = Object.keys(PROVIDERS);

export function providerOf(id: string | null | undefined): Provider {
  const p = PROVIDERS[id ?? "deapi"];
  if (!p) throw new Error(`Unknown provider: ${id}`);
  return p;
}
