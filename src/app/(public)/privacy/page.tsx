import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

const SECTIONS = [
  ["Information we collect", "Your name, email, phone number, pickup addresses, collection details and payment status. Card details are handled entirely by Stripe and never stored on our servers."],
  ["How we use it", "To schedule and complete pickups, calculate fees, process payments, send in-app notifications and produce recycling reports."],
  ["Sharing", "Your name, phone and pickup address are shared only with the operator assigned to your request. We never sell personal data."],
  ["AI assistant", "Messages sent to EcoBot are processed by our AI provider to generate answers. Please do not share sensitive personal information in the chat."],
  ["Security", "Passwords are hashed, API access is protected with signed short-lived tokens, and payments are verified directly with the gateway."],
  ["Your rights", "You can view and update your profile at any time from your dashboard, or contact support@ecocycle.com to request deletion."],
];

export default function PrivacyPage() {
  return (
    <section className="section">
      <div className="container-x max-w-3xl">
        <h1 className="text-4xl font-bold">Privacy Policy</h1>
        <p className="mt-2 text-sm text-base-content/60">Last updated: December 2026</p>
        <div className="mt-8 space-y-6">
          {SECTIONS.map(([t, b]) => (
            <div key={t}>
              <h2 className="text-xl font-semibold">{t}</h2>
              <p className="mt-2 leading-relaxed text-base-content/75">{b}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
