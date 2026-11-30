import { legalUrl } from "@/lib/legal";

// Shown wherever people add photos: Content Policy → real people and consent.
export function PhotoRightsNote({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs leading-relaxed text-faint ${className}`}>
      Use only photos you have the right to use. If they show other people, ask them first.{" "}
      <a href={legalUrl("content-policy")} target="_blank" rel="noopener" className="text-muted underline underline-offset-2 hover:text-ink">
        Content Policy
      </a>
    </p>
  );
}
