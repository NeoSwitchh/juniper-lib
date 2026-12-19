import type { ArchiveFolder, PhysicalLocationRecord } from "@/lib/types/archive"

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

/** Physical box register for the location tracking link (keyed by box). */
export const physicalBoxes: PhysicalLocationRecord[] = [
  { barcode: "JL-BOX-B114", room: "Archive Room A", shelf: "S-3", box: "B-114", custodian: "Rina Siregar", lastAudited: "2026-11-30T09:00:00Z", checkedOut: false },
  { barcode: "JL-BOX-B115", room: "Archive Room A", shelf: "S-3", box: "B-115", custodian: "Rina Siregar", lastAudited: "2026-11-30T09:00:00Z", checkedOut: true },
  { barcode: "JL-BOX-B020", room: "Archive Room B", shelf: "S-1", box: "B-020", custodian: "Budi Wijaya", lastAudited: "2026-10-14T09:00:00Z", checkedOut: false },
]
