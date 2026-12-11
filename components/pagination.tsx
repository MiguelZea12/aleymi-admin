"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"

type Props = {
  total: number
  page: number
  perPage?: number
}

export function Pagination({ total, page, perPage = 10 }: Props) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const totalPages = Math.max(1, Math.ceil(total / perPage))

  if (totalPages <= 1) return null

  function href(p: number) {
    const params = new URLSearchParams(searchParams.toString())
    params.set("page", String(p))
    return `${pathname}?${params.toString()}`
  }

  const pages: (number | "…")[] = []
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i)
  } else {
    pages.push(1)
    if (page > 3) pages.push("…")
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) pages.push(i)
    if (page < totalPages - 2) pages.push("…")
    pages.push(totalPages)
  }

  const btn =
    "inline-flex h-9 min-w-[2.25rem] items-center justify-center rounded-lg border border-[#D9CEC6] px-2.5 text-sm transition"
  const active = "border-[#4A9E98]/50 bg-[#4A9E98]/10 text-[#4A9E98]"
  const inactive = "text-[#7A6558] hover:border-[#A8988C] hover:text-[#2C2320]"
  const disabled = "pointer-events-none opacity-25 border-[#E7DDD6] text-[#A8988C]"

  return (
    <div className="flex items-center justify-between gap-4 border-t border-[#E7DDD6] pt-4">
      <p className="text-xs text-[#7A6558]">
        {total} resultado{total !== 1 ? "s" : ""} · página {page} de {totalPages}
      </p>
      <div className="flex items-center gap-1">
        {/* Anterior */}
        {page <= 1 ? (
          <span className={`${btn} ${disabled}`}>‹</span>
        ) : (
          <Link href={href(page - 1)} className={`${btn} ${inactive}`}>‹</Link>
        )}

        {pages.map((p, i) =>
          p === "…" ? (
            <span key={`ellipsis-${i}`} className="px-1 text-sm text-[#A8988C]">…</span>
          ) : (
            <Link key={p} href={href(p)} className={`${btn} ${p === page ? active : inactive}`}>
              {p}
            </Link>
          ),
        )}

        {/* Siguiente */}
        {page >= totalPages ? (
          <span className={`${btn} ${disabled}`}>›</span>
        ) : (
          <Link href={href(page + 1)} className={`${btn} ${inactive}`}>›</Link>
        )}
      </div>
    </div>
  )
}