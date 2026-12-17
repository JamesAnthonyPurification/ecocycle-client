import PageHeader from "@/components/ui/PageHeader";
import PaymentsTable from "@/components/dashboard/PaymentsTable";

export const metadata = { title: "Payments" };

export default function AdminPaymentsPage() {
  return (
    <>
      <PageHeader title="Payments" subtitle="All payment attempts and verified Stripe transactions." />
      <PaymentsTable endpoint="/api/payments/admin/all" admin />
    </>
  );
}
