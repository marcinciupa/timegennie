// Why someone reports a public link. Shared by the report form and /api/share/<id>/report.
export const REPORT_REASONS = [
  { id: "minor", label: "Involves a child" },
  { id: "sexual", label: "Sexual content" },
  { id: "violence", label: "Violence or gore" },
  { id: "hate", label: "Hate or harassment" },
  { id: "person", label: "Shows a real person without consent" },
  { id: "deceptive", label: "Fake or misleading (deepfake, impersonation, fraud)" },
  { id: "copyright", label: "Copyright or trademark" },
  { id: "illegal", label: "Other illegal content" },
  { id: "spam", label: "Spam or scam" },
  { id: "other", label: "Something else" },
] as const;

export type ReportReason = (typeof REPORT_REASONS)[number]["id"];

export const reportLabel = (id: string) => REPORT_REASONS.find((r) => r.id === id)?.label ?? id;
