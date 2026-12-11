import Link from "next/link"
import { signOut } from "@/app/actions/auth"

const links = [
  { href: "/", label: "Panel" },
  { href: "/productos", label: "Productos" },
  { href: "/marcas", label: "Líneas" },
]

export function AdminNav({ email }: { email?: string }) {
  return (
    <header className="border-b border-[#D9CEC6] bg-[#FFFFFF]/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="font-[family-name:var(--font-display)] text-lg tracking-[0.2em] text-[#4A9E98]">
            ZYLO ADMIN
          </Link>
          <nav className="flex flex-wrap gap-4 text-sm text-[#4A9E98]">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-[#2C2320]">
                {l.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-4 text-sm text-[#7A6558]">
          {email && <span className="hidden sm:inline">{email}</span>}
          <form action={signOut}>
            <button type="submit" className="text-[#3d7f7a] hover:text-[#f0d78c]">
              Salir
            </button>
          </form>
        </div>
      </div>
    </header>
  )
}