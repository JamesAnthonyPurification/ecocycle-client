"use client";
import SimpleCrudPage from "@/components/dashboard/SimpleCrudPage";

export default function AdminCentersPage() {
  return (
    <SimpleCrudPage
      title="Recycling centers"
      subtitle="Active centers can be selected by operators when recording recycling."
      endpoint="/api/recycling-centers"
      entity="Recycling center"
      fields={[
        { name: "name", label: "Center name", required: true, max: 100 },
        { name: "address", label: "Address", required: true, min: 3, max: 200 },
        { name: "city", label: "City", required: true, max: 80 },
        { name: "phone", label: "Phone", max: 20 },
      ]}
      columns={[
        { key: "name", label: "Center", render: (r) => <span className="font-semibold">{String(r.name)}</span> },
        { key: "address", label: "Address" },
        { key: "city", label: "City" },
        { key: "phone", label: "Phone", render: (r) => String(r.phone || "—") },
      ]}
    />
  );
}
