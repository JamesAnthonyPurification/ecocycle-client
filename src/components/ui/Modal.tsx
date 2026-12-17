"use client";
import { useEffect, useRef } from "react";

export default function Modal({
  open,
  onClose,
  title,
  children,
  wide = false,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);
  return (
    <dialog ref={ref} className="modal modal-bottom sm:modal-middle" onClose={onClose}>
      <div className={`modal-box ${wide ? "sm:max-w-3xl" : ""}`}>
        <button className="btn btn-circle btn-ghost btn-sm absolute right-3 top-3" onClick={onClose} aria-label="Close">
          ✕
        </button>
        {title && <h3 className="mb-4 pr-8 text-lg font-bold">{title}</h3>}
        {open && children}
      </div>
      <form method="dialog" className="modal-backdrop">
        <button aria-label="close">close</button>
      </form>
    </dialog>
  );
}
