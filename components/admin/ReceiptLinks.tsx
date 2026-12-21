/** Links to a payment's receipt and the customer's WhatsApp, when the customer sent them. */
export default function ReceiptLinks({ id, phone, hasReceipt }: { id: string; phone?: string; hasReceipt?: number | boolean }) {
  if (!phone && !Number(hasReceipt)) return null;
  return (
    <div className="d-flex flex-wrap gap-2 mt-1 small">
      {Number(hasReceipt) ? (
        <a href={`/admin/receipt/${id}`} target="_blank" rel="noreferrer" className="badge bg-blue-lt text-decoration-none">
          View receipt ↗
        </a>
      ) : null}
      {phone ? (
        <a href={`https://wa.me/${phone}`} target="_blank" rel="noreferrer" className="badge bg-green-lt text-decoration-none">
          WhatsApp +{phone}
        </a>
      ) : null}
    </div>
  );
}
