import PageHeader from "@/components/ui/PageHeader";
import PaymentsTable from "@/components/dashboard/PaymentsTable";

export const metadata = { title: "Payment History" };

export default function PaymentsPage() {
  return (
    <>
      <PageHeader title="Payment history" subtitle="All your collection fee payments, verified with Stripe." />
      <PaymentsTable endpoint="/api/payments/my" />
    </>
  );
}
