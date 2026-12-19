"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { HugeiconsIcon } from "@hugeicons/react"
import { ArrowLeft01Icon, LockIcon } from "@hugeicons/core-free-icons"
import { useCurrentSession } from "@/components/auth/require-access"
import { DocumentActions } from "@/components/documents/document-actions"
import { DocumentAuditWidget } from "@/components/documents/document-audit-widget"
import { DocumentMetadataSidebar } from "@/components/documents/document-metadata-sidebar"
import { DocumentPreviewer } from "@/components/documents/document-previewer"
import { DocumentStatusBadge } from "@/components/documents/document-status-badge"
import { VersionHistory } from "@/components/documents/version-history"
import { PageHeader } from "@/components/layout/page-header"
import { buttonVariants } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getCategories, userNameById } from "@/lib/services/admin"
import { hasAccess } from "@/lib/services/auth"
import {
  canDownloadDocument,
  canViewDocument,
  getDocument,
  getDocumentAuditTrail,
  getDocumentText,
  getVersions,
  logDocumentEvent,
} from "@/lib/services/documents"
import type { AuditLogEntry, Category } from "@/lib/types/admin"
import type { Document, DocumentVersion } from "@/lib/types/document"

type LoadState =
  | { status: "loading" }
  | { status: "not_found"; message: string }
  | {
      status: "ready"
      document: Document
      text: string
      versions: DocumentVersion[]
      category?: Category
      parentCategory?: Category
    }

/** Document detail & preview viewer for `/documents/[id]`. */
export function DocumentDetail({ documentId, query }: { documentId: string; query: string }) {
  const session = useCurrentSession()
  const [state, setState] = useState<LoadState>({ status: "loading" })
  const [audit, setAudit] = useState<AuditLogEntry[]>([])
  const viewLogged = useRef(false)

  const refreshAudit = useCallback(
    () => getDocumentAuditTrail(documentId).then(setAudit),
    [documentId]
  )

  useEffect(() => {
    let cancelled = false
    getDocument(documentId).then(async (result) => {
      if (!result.ok) {
        if (!cancelled) setState({ status: "not_found", message: result.error.message })
        return
      }
      const [text, versions, categories] = await Promise.all([
        getDocumentText(documentId),
        getVersions(documentId),
        getCategories(),
      ])
      if (cancelled) return
      const category = categories.find((c) => c.id === result.data.categoryId)
      setState({
        status: "ready",
        document: result.data,
        text,
        versions,
        category,
        parentCategory: categories.find((c) => c.id === category?.parentId),
      })
    })
    return () => {
      cancelled = true
    }
  }, [documentId])

  const visible =
    state.status === "ready" && session ? canViewDocument(session.user, state.document) : false

  // View logging: one "view" audit event per page visit.
  useEffect(() => {
    if (!visible || !session || viewLogged.current) return
    viewLogged.current = true
    logDocumentEvent(session.user, documentId, "view")
    refreshAudit()
  }, [visible, session, documentId, refreshAudit])

  if (state.status === "loading" || !session) {
    return <p className="py-16 text-center text-sm text-muted-foreground">Loading document…</p>
  }

  if (state.status === "not_found" || !visible) {
    const denied = state.status === "ready"
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl border border-border bg-card py-12 text-center">
        <HugeiconsIcon icon={LockIcon} className="size-8 text-muted-foreground" />
        <h1 className="text-lg font-semibold">{denied ? "Not available" : "Document not found"}</h1>
        <p className="px-6 text-sm text-muted-foreground">
          {denied
            ? "This document is outside the scope of your role."
            : state.status === "not_found"
              ? state.message
              : ""}
        </p>
        <Link href="/search" className={buttonVariants({ variant: "outline", size: "sm" })}>
          Back to search
        </Link>
      </div>
    )
  }

  const { document, text, versions, category, parentCategory } = state

  function handleAction(event: "download" | "print") {
    if (!session) return
    logDocumentEvent(session.user, document.id, event)
    refreshAudit()
  }

  return (
    <div>
      <Link
        href={query ? `/search?q=${encodeURIComponent(query)}` : "/search"}
        className="mb-3 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
      >
        <HugeiconsIcon icon={ArrowLeft01Icon} className="size-3.5" />
        Back to results
      </Link>
      <PageHeader
        title={document.title}
        description={`${document.client} · ${document.matterNumber}`}
        actions={
          <DocumentActions
            documentId={document.id}
            allowed={canDownloadDocument(session.user)}
            onAction={handleAction}
          />
        }
      />
      <div className="mb-4 flex flex-wrap gap-2">
        <DocumentStatusBadge status={document.digitizationStatus} />
        <DocumentStatusBadge status={document.ocrStatus} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Tabs defaultValue="preview" className="min-w-0">
          <TabsList>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="versions">Version History ({versions.length})</TabsTrigger>
          </TabsList>
          <TabsContent value="preview">
            <DocumentPreviewer
              title={document.title}
              text={text}
              pageCount={document.pageCount}
              initialQuery={query}
            />
          </TabsContent>
          <TabsContent value="versions" className="pt-2">
            <VersionHistory
              versions={versions}
              currentVersion={document.currentVersion}
              nameFor={userNameById}
            />
          </TabsContent>
        </Tabs>

        <aside className="space-y-4">
          <DocumentMetadataSidebar
            document={document}
            category={category}
            inheritedFields={parentCategory?.fields}
            uploadedByName={userNameById(document.uploadedBy)}
          />
          <DocumentAuditWidget
            entries={audit}
            showFullLogLink={hasAccess(session.user.role, "admin_or_auditor")}
          />
        </aside>
      </div>
    </div>
  )
}
