"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { LuBot, LuX } from "react-icons/lu";
import ChatPanel from "./ChatPanel";

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  if (pathname === "/assistant") return null;
  return (
    <div className="fixed bottom-5 right-5 z-50">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-16 right-0 flex h-[32rem] max-h-[75vh] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-base-300 bg-base-100 shadow-2xl"
          >
            <div className="flex items-center justify-between bg-primary px-4 py-3 text-primary-content">
              <div className="flex items-center gap-2">
                <LuBot size={20} />
                <div>
                  <p className="text-sm font-semibold leading-tight">EcoBot</p>
                  <p className="text-xs opacity-80">AI recycling assistant</p>
                </div>
              </div>
              <button className="btn btn-ghost btn-sm btn-circle text-primary-content" onClick={() => setOpen(false)} aria-label="Close chat">
                <LuX />
              </button>
            </div>
            <ChatPanel compact className="flex-1" />
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => setOpen((o) => !o)}
        className="btn btn-primary btn-circle btn-lg shadow-lg shadow-primary/30"
        aria-label={open ? "Close AI assistant" : "Open AI assistant"}
      >
        {open ? <LuX size={24} /> : <LuBot size={26} />}
      </button>
    </div>
  );
}
