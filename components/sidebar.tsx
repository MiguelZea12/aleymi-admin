"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "@/app/actions/auth"

const nav = [
  {
    href: "/",
    label: "Panel",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
      </svg>
    ),
  },
  {
    href: "/productos",
    label: "Productos",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
      </svg>
    ),
  },
  {
    href: "/marcas",
    label: "Líneas",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.169.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
      </svg>
    ),
  },
]

type Props = {
  email?: string
  onNavigate?: () => void
}

export function Sidebar({ email, onNavigate }: Props) {
  const pathname = usePathname()

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href)

  return (
    <aside className="flex h-[100dvh] w-full max-w-[17rem] flex-col border-r border-[#E7DDD6] bg-[#070605]">
      <div className="flex flex-col items-center gap-3 border-b border-[#E7DDD6] px-6 py-6 sm:py-8">
        <div className="relative h-12 w-36 sm:h-14 sm:w-40">
          <Image
            src="/logo-light.png"
            alt="Aleymi"
            fill
            className="object-contain"
            sizes="160px"
            priority
          />
        </div>
        <span className="text-[10px] uppercase tracking-[0.35em] text-[#7A6558]">
          Administración
        </span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4 sm:py-6">
        {nav.map((item) => {
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm transition-all duration-200 ${
                active
                  ? "bg-[#4A9E98]/10 text-[#4A9E98]"
                  : "text-[#7A6558] hover:bg-[#E8F6F4] hover:text-[#2C2320]"
              }`}
            >
              <span className={active ? "text-[#4A9E98]" : ""}>{item.icon}</span>
              {item.label}
              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#4A9E98]" />
              )}
            </Link>
          )
        })}
      </nav>

      <div className="border-t border-[#E7DDD6] px-3 py-3 space-y-1 sm:py-4">
        <Link
          href="/productos/nuevo"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-4 py-2.5 text-xs text-[#7A6558] hover:bg-[#E8F6F4] hover:text-[#3d7f7a] transition-colors"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-4 w-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Nuevo producto
        </Link>
        <Link
          href="/marcas/nueva"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg px-4 py-2.5 text-xs text-[#7A6558] hover:bg-[#E8F6F4] hover:text-[#3d7f7a] transition-colors"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-4 w-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Nueva marca
        </Link>
      </div>

      <div className="border-t border-[#E7DDD6] px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:py-5">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#A8988C] bg-[#FBF0F1] text-xs text-[#4A9E98]">
            {email?.[0]?.toUpperCase() ?? "A"}
          </div>
          <p className="min-w-0 flex-1 truncate text-xs text-[#7A6558]">{email}</p>
        </div>
        <form action={signOut}>
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-xs text-[#7A6558] transition-colors hover:bg-[#E8F6F4] hover:text-red-400"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
            </svg>
            Cerrar sesión
          </button>
        </form>
      </div>
    </aside>
  )
}