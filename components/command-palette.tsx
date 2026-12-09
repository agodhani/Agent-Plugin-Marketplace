"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";

const Ctx = createContext<{ open: () => void }>({ open: () => {} });
export const useCommandPalette = () => useContext(Ctx);

const PaletteDialog = dynamic(() => import("./command-palette-dialog").then((m) => m.PaletteDialog), { ssr: false });
export const warmPalette = () => import("./command-palette-dialog");

export function CommandPaletteProvider({ children, isAdmin }: { children: ReactNode; isAdmin: boolean }) {
  const [open, setOpen] = useState(false);
  const [everOpened, setEverOpened] = useState(false);

  // Cmd/Ctrl+K anywhere; "/" when not typing in a field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
        setEverOpened(true);
        return;
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const t = e.target as HTMLElement | null;
        const tag = t?.tagName;
        const editable =
          tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t?.isContentEditable;
        if (!editable) {
          e.preventDefault();
          setOpen(true);
          setEverOpened(true);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const ctx = useMemo(() => ({ open: () => { setOpen(true); setEverOpened(true); } }), []);

  return (
    <Ctx.Provider value={ctx}>
      {children}
      {everOpened && <PaletteDialog open={open} onOpenChange={setOpen} isAdmin={isAdmin} />}
    </Ctx.Provider>
  );
}
