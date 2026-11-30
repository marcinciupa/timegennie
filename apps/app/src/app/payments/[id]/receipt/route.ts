import { receiptPdf } from "@/lib/invoices";
import { serveDownload } from "@/lib/paymentDownloads";

export const dynamic = "force-dynamic";

// Stripe's receipt for this payment: a PDF when Stripe has one, otherwise its receipt page (lib/invoices.ts).
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return serveDownload(id, () => receiptPdf(id));
}
