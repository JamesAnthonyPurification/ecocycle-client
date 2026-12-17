"use client";
import SimpleCrudPage from "@/components/dashboard/SimpleCrudPage";

export default function AdminAreasPage() {
  return (
    <SimpleCrudPage
      title="Service areas"
      subtitle="Customers can only request pickups from active service areas."
      endpoint="/api/areas"
      entity="Area"
      fields={[
        { name: "name", label: "Area name", required: true, max: 80, placeholder: "e.g. Gulshan" },
        { name: "city", label: "City / district", required: true, max: 80, placeholder: "e.g. Dhaka" },
        { name: "description", label: "Short description", textarea: true, max: 300 },
      ]}
      columns={[
        { key: "name", label: "Area", render: (r) => <span className="font-semibold">{String(r.name)}</span> },
        { key: "city", label: "City / district" },
        { key: "description", label: "Description", render: (r) => <span className="line-clamp-1 max-w-xs text-sm text-base-content/70">{String(r.description || "—")}</span> },
        { key: "usageCount", label: "Requests", render: (r) => String(r.usageCount || 0) },
      ]}
    />
  );
}
