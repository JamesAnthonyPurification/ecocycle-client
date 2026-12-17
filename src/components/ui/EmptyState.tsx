import { LuInbox } from "react-icons/lu";

export default function EmptyState({ title, message, action }: { title: string; message?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-4 py-14 text-center">
      <div className="mb-2 grid h-14 w-14 place-items-center rounded-full bg-primary/10 text-primary">
        <LuInbox size={26} />
      </div>
      <h3 className="text-lg font-semibold">{title}</h3>
      {message && <p className="max-w-sm text-sm text-base-content/60">{message}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
