"use client"

import { useSyncExternalStore } from "react"
import { getSession } from "@/lib/services/auth"
import { SESSION_CHANGE_EVENT } from "@/lib/auth/session"
import type { Session } from "@/lib/types/auth"

function subscribe(onChange: () => void): () => void {
  window.addEventListener(SESSION_CHANGE_EVENT, onChange)
  window.addEventListener("focus", onChange)
  return () => {
    window.removeEventListener(SESSION_CHANGE_EVENT, onChange)
    window.removeEventListener("focus", onChange)
  }
}

/** Current mock session on the client (null during SSR and when signed out). */
export function useSession(): Session | null {
  return useSyncExternalStore(subscribe, getSession, () => null)
}
