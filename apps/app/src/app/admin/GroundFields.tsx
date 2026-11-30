import { GROUNDS } from "@/lib/moderation";
import { input } from "./ui";

// Rule broken + optional detail: goes into the statement of reasons the owner gets by email (DSA art. 17).
export function GroundFields({ defaultGround = "other", requireNote = false }: { defaultGround?: string; requireNote?: boolean }) {
  return (
    <div className="@container">
      <div className="grid gap-2 @lg:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
      <label className="text-xs text-muted">
        Rule broken (sent to the owner)
        <select name="ground" defaultValue={defaultGround} className={`${input} mt-1 w-full`}>
          {GROUNDS.map((g) => (
            <option key={g.id} value={g.id}>
              {g.label}
            </option>
          ))}
        </select>
      </label>
      <label className="text-xs text-muted">
        Detail for the owner ({requireNote ? "they will read it" : "optional, they will read it"})
        <input name="note" required={requireNote} maxLength={500} placeholder="e.g. shows a real person's face in a sexual context" className={`${input} mt-1 w-full`} />
      </label>
      </div>
    </div>
  );
}
