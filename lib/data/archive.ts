import type { ArchiveFolder } from "@/lib/types/archive"

export const archiveFolders: ArchiveFolder[] = [
  { id: "fld-litigation", name: "Litigation", parentId: null },
  {
    id: "fld-lit-014",
    name: "PT Nusantara v. PT Samudra",
    parentId: "fld-litigation",
    matterNumber: "LIT-2026-014",
    client: "PT Nusantara Energi",
  },
  { id: "fld-contracts", name: "Contracts", parentId: null },
  {
    id: "fld-con-088",
    name: "Acme MSA",
    parentId: "fld-contracts",
    matterNumber: "CON-2025-088",
    client: "PT Acme Indonesia",
  },
  {
    id: "fld-con-102",
    name: "Garuda NDA",
    parentId: "fld-contracts",
    matterNumber: "CON-2026-102",
    client: "PT Garuda Logistik",
  },
  { id: "fld-corporate", name: "Corporate", parentId: null },
  {
    id: "fld-corp-031",
    name: "Garuda Establishment",
    parentId: "fld-corporate",
    matterNumber: "CORP-2024-031",
    client: "PT Garuda Logistik",
  },
]
