import { creditNotePdf } from "@/lib/invoices";
import { serveDownload } from "@/lib/paymentDownloads";

export const dynamic = "force-dynamic";

// A credit note (a correction of the invoice after a refund), as a PDF fetched just now (lib/invoices.ts).
export async function GET(_req: Request, { params }: { params: Promise<{ id: string; cn: string }> }) {
  const { id, cn } = await params;
  return serveDownload(id, () => creditNotePdf(id, cn));
}
