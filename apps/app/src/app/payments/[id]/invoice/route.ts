import { invoicePdf } from "@/lib/invoices";
import { serveDownload } from "@/lib/paymentDownloads";

export const dynamic = "force-dynamic";

// The invoice Stripe issued for this payment, as a PDF fetched just now (lib/invoices.ts).
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return serveDownload(id, () => invoicePdf(id));
}
