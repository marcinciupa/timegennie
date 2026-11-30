// A tiny rectangle in the real proportions of the format — the label is the shape.
const DIMS: Record<string, [number, number]> = { "9:16": [9, 16], "16:9": [16, 9], "1:1": [13, 13] };

export function AspectGlyph({ aspect, className = "" }: { aspect: string; className?: string }) {
  const [w, h] = DIMS[aspect] ?? [12, 12];
  return (
    <span className={`inline-flex h-4 w-4 items-center justify-center ${className}`} aria-hidden="true">
      <span className="block rounded-[2px] border-[1.5px] border-current" style={{ width: w, height: h }} />
    </span>
  );
}

export const ASPECT_NAME: Record<string, string> = { "9:16": "Vertical", "16:9": "Wide", "1:1": "Square" };
