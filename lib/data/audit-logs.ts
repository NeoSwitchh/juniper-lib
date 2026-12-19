import type { AuditLogEntry } from "@/lib/types/admin"

export const auditLogs: AuditLogEntry[] = [
  { id: "al-0010", timestamp: "2026-12-19T08:02:11Z", userId: "u-001", userName: "Alya Pratama", action: "login", documentId: null, ipAddress: "10.0.4.21" },
  { id: "al-0009", timestamp: "2026-12-18T09:00:43Z", userId: "u-004", userName: "Budi Wijaya", action: "update", documentId: "doc-1001", ipAddress: "10.0.4.37" },
  { id: "al-0008", timestamp: "2026-12-18T08:10:05Z", userId: "u-003", userName: "Rina Siregar", action: "upload", documentId: "doc-1001", ipAddress: "10.0.4.52" },
  { id: "al-0007", timestamp: "2026-12-17T16:20:19Z", userId: "u-002", userName: "Juniver Girsang", action: "download", documentId: "doc-1002", ipAddress: "10.0.4.11" },
  { id: "al-0006", timestamp: "2026-12-17T16:18:02Z", userId: "u-002", userName: "Juniver Girsang", action: "view", documentId: "doc-1002", ipAddress: "10.0.4.11" },
  { id: "al-0005", timestamp: "2026-12-17T10:05:44Z", userId: "u-002", userName: "Juniver Girsang", action: "upload", documentId: "doc-1003", ipAddress: "10.0.4.11" },
  { id: "al-0004", timestamp: "2026-12-16T22:41:09Z", userId: "u-006", userName: "PT Acme Indonesia", action: "login_failed", documentId: null, ipAddress: "182.253.10.4" },
  { id: "al-0003", timestamp: "2026-12-16T11:31:27Z", userId: "u-001", userName: "Alya Pratama", action: "permission_change", documentId: "doc-1004", ipAddress: "10.0.4.21" },
  { id: "al-0002", timestamp: "2026-12-15T09:20:33Z", userId: "u-003", userName: "Rina Siregar", action: "upload", documentId: "doc-1005", ipAddress: "10.0.4.52" },
  { id: "al-0001", timestamp: "2026-12-14T13:00:08Z", userId: "u-003", userName: "Rina Siregar", action: "print", documentId: "doc-1006", ipAddress: "10.0.4.52" },
]
