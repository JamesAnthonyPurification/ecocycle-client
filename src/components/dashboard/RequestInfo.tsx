import { LuCalendar, LuMapPin, LuPhone, LuMail, LuUser, LuTruck, LuRecycle, LuImage, LuNotebookPen } from "react-icons/lu";
import type { CollectionRequest } from "@/lib/types";
import { fmtDate, kg, money } from "@/lib/utils";
import StatusBadge from "@/components/ui/StatusBadge";

function Section({ title, icon: Icon, children }: { title: string; icon: React.ComponentType<{ size?: number }>; children: React.ReactNode }) {
  return (
    <div className="card-eco p-5">
      <h3 className="mb-4 flex items-center gap-2 font-semibold">
        <span className="text-primary">
          <Icon size={18} />
        </span>
        {title}
      </h3>
      {children}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4 border-b border-base-200 py-2 text-sm last:border-0">
      <span className="text-base-content/60">{label}</span>
      <span className="text-right font-medium">{children}</span>
    </div>
  );
}

/** Read-only request details shared by Customer, Operator and Admin views. */
export default function RequestInfo({ req, showCustomer = true }: { req: CollectionRequest; showCustomer?: boolean }) {
  const totalEst = req.items.reduce((s, i) => s + i.estimatedWeight, 0);
  const collected = req.items.some((i) => i.actualWeight !== null && i.actualWeight !== undefined);
  const totalActual = req.items.reduce((s, i) => s + (i.actualWeight || 0), 0);
  const processed = req.items.filter((i) => i.processingStatus === "PROCESSED");
  const totalRec = processed.reduce((s, i) => s + (i.recyclableWeight || 0), 0);
  const totalNon = processed.reduce((s, i) => s + (i.nonRecyclableWeight || 0), 0);

  return (
    <div className="space-y-5">
      <Section title="Waste categories" icon={LuRecycle}>
        <div className="overflow-x-auto">
          <table className="table table-sm">
            <thead>
              <tr>
                <th>Category</th>
                <th className="text-right">Unit price</th>
                <th className="text-right">Estimated</th>
                <th className="text-right">Actual</th>
                <th className="text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {req.items.map((i) => (
                <tr key={i._id}>
                  <td>
                    <div className="flex items-center gap-3">
                      {i.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={i.image} alt="" className="h-9 w-9 rounded-lg object-cover" />
                      )}
                      <div>
                        <p className="font-medium">{i.name}</p>
                        {i.description && <p className="max-w-xs text-xs text-base-content/60">{i.description}</p>}
                        {i.wasteImage && (
                          <a href={i.wasteImage} target="_blank" rel="noreferrer" className="link text-xs text-primary">
                            View waste photo
                          </a>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="text-right">{money(i.pricePerKg)}/kg</td>
                  <td className="text-right">{kg(i.estimatedWeight)}</td>
                  <td className="text-right">{i.actualWeight !== null ? kg(i.actualWeight) : "—"}</td>
                  <td className="text-right font-medium">{money((i.actualWeight ?? i.estimatedWeight) * i.pricePerKg)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th>Total</th>
                <th />
                <th className="text-right">{kg(totalEst)}</th>
                <th className="text-right">{collected ? kg(totalActual) : "—"}</th>
                <th className="text-right">{money(req.finalFee ?? req.estimatedFee)}</th>
              </tr>
            </tfoot>
          </table>
        </div>
      </Section>

      <div className="grid gap-5 md:grid-cols-2">
        <Section title="Pickup information" icon={LuMapPin}>
          <Row label="Address">{req.pickup.address}</Row>
          <Row label="Area">
            {req.pickup.areaName}, {req.pickup.city}
          </Row>
          <Row label="Preferred date">{fmtDate(req.pickup.preferredDate)}</Row>
          <Row label="Preferred slot">{req.pickup.timeSlot}</Row>
          <Row label="Scheduled pickup">{req.schedule?.date ? `${fmtDate(req.schedule.date)} · ${req.schedule.timeSlot}` : "Not scheduled yet"}</Row>
          {req.pickup.instructions && <p className="mt-3 rounded-lg bg-base-200 p-3 text-sm">“{req.pickup.instructions}”</p>}
        </Section>

        <Section title="Fees & payment" icon={LuCalendar}>
          <Row label="Estimated fee">{money(req.estimatedFee)}</Row>
          <Row label="Final fee">{req.finalFee !== null ? money(req.finalFee) : "Calculated after collection"}</Row>
          <Row label="Collection status">
            <StatusBadge status={req.status} />
          </Row>
          <Row label="Payment status">
            <StatusBadge status={req.paymentStatus} />
          </Row>
          <Row label="Requested on">{fmtDate(req.createdAt, true)}</Row>
          {req.paidAt && <Row label="Paid on">{fmtDate(req.paidAt, true)}</Row>}
        </Section>

        {showCustomer && (
          <Section title="Customer" icon={LuUser}>
            <p className="font-medium">{req.customer.name}</p>
            <p className="mt-2 flex items-center gap-2 text-sm text-base-content/70">
              <LuMail /> {req.customer.email}
            </p>
            {req.customer.phone && (
              <p className="mt-1 flex items-center gap-2 text-sm text-base-content/70">
                <LuPhone /> <a href={`tel:${req.customer.phone}`}>{req.customer.phone}</a>
              </p>
            )}
          </Section>
        )}

        <Section title="Assigned operator" icon={LuTruck}>
          {req.operator ? (
            <>
              <p className="font-medium">{req.operator.name}</p>
              <p className="mt-2 flex items-center gap-2 text-sm text-base-content/70">
                <LuMail /> {req.operator.email}
              </p>
              {req.operator.phone && (
                <p className="mt-1 flex items-center gap-2 text-sm text-base-content/70">
                  <LuPhone /> <a href={`tel:${req.operator.phone}`}>{req.operator.phone}</a>
                </p>
              )}
            </>
          ) : (
            <p className="text-sm text-base-content/60">No operator assigned yet.</p>
          )}
        </Section>
      </div>

      {(req.collection?.collectedAt || req.collection?.notes || req.collection?.proofImage) && (
        <Section title="Collection notes" icon={LuNotebookPen}>
          <Row label="Collected on">{fmtDate(req.collection?.collectedAt, true)}</Row>
          {req.collection?.notes && <p className="mt-3 text-sm">{req.collection.notes}</p>}
          {req.collection?.proofImage && (
            <a href={req.collection.proofImage} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm text-primary">
              <LuImage /> View collection proof
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={req.collection.proofImage} alt="Collection proof" className="h-16 w-16 rounded-lg object-cover" />
            </a>
          )}
        </Section>
      )}

      {(req.rejectionReason || req.cancelReason) && (
        <div role="alert" className="alert alert-error alert-soft">
          <span>
            <strong>{req.status === "REJECTED" ? "Rejection reason:" : "Cancellation reason:"}</strong> {req.rejectionReason || req.cancelReason}
          </span>
        </div>
      )}

      {processed.length > 0 && (
        <Section title="Recycling summary" icon={LuRecycle}>
          <div className="mb-4 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-success/10 p-3">
              <p className="text-xs text-base-content/60">Recyclable</p>
              <p className="font-display text-lg font-bold text-success">{kg(totalRec)}</p>
            </div>
            <div className="rounded-xl bg-base-200 p-3">
              <p className="text-xs text-base-content/60">Non-recyclable</p>
              <p className="font-display text-lg font-bold">{kg(totalNon)}</p>
            </div>
            <div className="rounded-xl bg-primary/10 p-3">
              <p className="text-xs text-base-content/60">Recycling rate</p>
              <p className="font-display text-lg font-bold text-primary">{totalRec + totalNon ? Math.round((totalRec / (totalRec + totalNon)) * 100) : 0}%</p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="table table-sm">
              <thead>
                <tr>
                  <th>Category</th>
                  <th className="text-right">Recyclable</th>
                  <th className="text-right">Non-recyclable</th>
                  <th>Recycling center</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {req.items.map((i) => (
                  <tr key={i._id}>
                    <td>
                      <p className="font-medium">{i.name}</p>
                      {i.processingNotes && <p className="text-xs text-base-content/60">{i.processingNotes}</p>}
                    </td>
                    <td className="text-right">{kg(i.recyclableWeight)}</td>
                    <td className="text-right">{kg(i.nonRecyclableWeight)}</td>
                    <td>{i.recyclingCenter?.name || "—"}</td>
                    <td>
                      <StatusBadge status={i.processingStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}
    </div>
  );
}
