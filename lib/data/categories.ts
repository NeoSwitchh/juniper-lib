import type {
  Category,
  Permission,
  PermissionRule,
  RoleDefinition,
} from "@/lib/types/admin"

export const categories: Category[] = [
  {
    id: "cat-litigation",
    name: "Litigation",
    parentId: null,
    description: "Court filings, pleadings and evidence.",
    fields: [
      { id: "f-court", key: "court", label: "Court", type: "text", required: true },
      { id: "f-filed", key: "filedOn", label: "Filed On", type: "date", required: true },
    ],
  },
  {
    id: "cat-pleadings",
    name: "Pleadings",
    parentId: "cat-litigation",
    description: "Statements of claim, defenses and replies.",
    fields: [
      {
        id: "f-stage",
        key: "stage",
        label: "Stage",
        type: "select",
        required: false,
        options: ["Claim", "Defense", "Reply", "Rejoinder"],
      },
    ],
  },
  {
    id: "cat-evidence",
    name: "Evidence",
    parentId: "cat-litigation",
    description: "Exhibits and supporting evidence.",
    fields: [
      { id: "f-exhibit", key: "exhibitNo", label: "Exhibit No.", type: "text", required: true },
    ],
  },
  {
    id: "cat-contracts",
    name: "Contracts",
    parentId: null,
    description: "Agreements, amendments and NDAs.",
    fields: [
      { id: "f-counterparty", key: "counterparty", label: "Counterparty", type: "text", required: true },
      { id: "f-value", key: "value", label: "Contract Value (IDR)", type: "number", required: false },
      { id: "f-signed", key: "signed", label: "Signed", type: "boolean", required: false },
    ],
  },
  {
    id: "cat-corporate",
    name: "Corporate",
    parentId: null,
    description: "Deeds, resolutions and licences.",
    fields: [
      { id: "f-deed", key: "deedNumber", label: "Deed Number", type: "text", required: false },
    ],
  },
]

export const roleDefinitions: RoleDefinition[] = [
  { role: "admin", label: "Admin", description: "Full system access and configuration." },
  { role: "legal_partner", label: "Legal Partner", description: "Full access to all matters." },
  { role: "associate", label: "Associate", description: "Works on assigned matters." },
  { role: "reviewer", label: "Reviewer", description: "Reviews OCR output and metadata." },
  { role: "auditor", label: "Auditor", description: "Read-only access to audit logs." },
  { role: "read_only_client", label: "Read-Only Client", description: "Views own client documents only." },
]

const all: Permission[] = ["view", "download", "upload", "edit", "delete", "manage"]

export const permissionRules: PermissionRule[] = [
  ...categories.map((c) => ({ role: "admin" as const, categoryId: c.id, permissions: all })),
  ...categories.map((c) => ({
    role: "legal_partner" as const,
    categoryId: c.id,
    permissions: ["view", "download", "upload", "edit"] as Permission[],
  })),
  ...categories.map((c) => ({
    role: "associate" as const,
    categoryId: c.id,
    permissions: ["view", "download", "upload"] as Permission[],
  })),
  ...categories.map((c) => ({
    role: "reviewer" as const,
    categoryId: c.id,
    permissions: ["view", "edit"] as Permission[],
  })),
  { role: "read_only_client", categoryId: "cat-contracts", permissions: ["view"] },
]
