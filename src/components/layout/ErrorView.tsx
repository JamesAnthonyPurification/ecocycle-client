import Link from "next/link";
import Logo from "./Logo";

export default function ErrorView({
  code,
  title,
  message,
  children,
}: {
  code: string;
  title: string;
  message: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-base-200">
      <header className="container-x flex h-16 items-center">
        <Logo />
      </header>
      <main className="container-x flex flex-1 flex-col items-center justify-center py-16 text-center">
        <p className="font-display text-8xl font-extrabold text-primary/20 sm:text-9xl">{code}</p>
        <h1 className="-mt-4 text-3xl font-bold sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-md text-base-content/70">{message}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {children}
          <Link href="/" className="btn btn-outline">
            Back to home
          </Link>
        </div>
      </main>
    </div>
  );
}
