import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms & Conditions" };

const SECTIONS = [
  ["Service", "EcoCycle provides scheduled collection of household and commercial waste in active service areas, subject to operator availability."],
  ["Requests", "Estimated fees are indicative. The final fee is calculated from the actual weight collected multiplied by the price per kg saved when you submitted the request."],
  ["Cancellation", "You may cancel a request while it is Requested, Approved or Scheduled. Requests cannot be cancelled after collection starts."],
  ["Payment", "Payment is due after collection once the final fee is confirmed. Payments are processed securely by Stripe."],
  ["Prohibited waste", "Hazardous, medical, explosive or radioactive waste is not accepted. Operators may refuse unsafe items."],
  ["Accounts", "You are responsible for keeping your login credentials secure. We may deactivate accounts that misuse the platform."],
];

export default function TermsPage() {
  return (
    <section className="section">
      <div className="container-x max-w-3xl">
        <h1 className="text-4xl font-bold">Terms &amp; Conditions</h1>
        <p className="mt-2 text-sm text-base-content/60">Last updated: December 2026</p>
        <div className="mt-8 space-y-6">
          {SECTIONS.map(([t, b], i) => (
            <div key={t}>
              <h2 className="text-xl font-semibold">
                {i + 1}. {t}
              </h2>
              <p className="mt-2 leading-relaxed text-base-content/75">{b}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
