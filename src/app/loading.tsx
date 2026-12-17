import Logo from "@/components/layout/Logo";

export default function Loading() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4">
      <div className="animate-pulse">
        <Logo />
      </div>
      <span className="loading loading-dots loading-lg text-primary" />
    </div>
  );
}
