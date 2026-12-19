import type { DocumentAccessLevel } from "@/lib/types/document"

/** Document access levels with labels/descriptions for forms and badges. */
export const documentAccessLevels: {
  value: DocumentAccessLevel
  label: string
  description: string
}[] = [
  { value: "public", label: "Public", description: "Visible to every signed-in user, including clients." },
  { value: "internal", label: "Internal", description: "Firm staff only." },
  { value: "confidential", label: "Confidential", description: "Matter team and partners only." },
  { value: "privileged", label: "Privileged", description: "Attorney–client privileged; partners only." },
]
