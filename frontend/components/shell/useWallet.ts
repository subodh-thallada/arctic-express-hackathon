"use client";
import { useCallback, useEffect, useState } from "react";
import { api, type Wallet } from "@/lib/api";

// The wallet as the backend has it now: read on mount, when anything says the wallet changed, when the window
// comes back into focus (a checkout happens in another tab), and when the canvas's own copy moves.
export function useWallet(seed?: Wallet | null) {
  const [wallet, setWallet] = useState<Wallet | null>(seed ?? null);
  const read = useCallback(() => void api.getWallet().then(setWallet).catch(() => { /* what is on screen stays; the next read retries */ }), []);
  useEffect(() => {
    read();
    window.addEventListener("wallet-changed", read);
    window.addEventListener("focus", read);
    return () => {
      window.removeEventListener("wallet-changed", read);
      window.removeEventListener("focus", read);
    };
  }, [read, seed?.credits, seed?.plan]);
  return { wallet, read };
}
