import { Navbar } from "@/components/layout/navbar"

export function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 pt-6 pb-12">
          {children}
        </div>
      </main>
    </div>
  )
}
