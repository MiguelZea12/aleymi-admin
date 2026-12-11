import Link from "next/link"
import { BrandRowActions } from "@/components/brand-row-actions"

type BrandItem = {
  id: number
  name: string
  slug: string
  is_active: boolean
  productCount: number
}

export function BrandsMobileList({ brands }: { brands: BrandItem[] }) {
  if (brands.length === 0) {
    return (
      <div className="rounded-xl border border-[#E7DDD6] bg-[#FDF8F5] py-12 text-center text-sm text-[#A8988C] lg:hidden">
        No hay marcas registradas.
      </div>
    )
  }
  return (
    <ul className="space-y-3 lg:hidden">
      {brands.map((b) => (
        <li key={b.id} className="rounded-xl border border-[#E7DDD6] bg-[#FFFFFF] p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <Link href={`/marcas/${b.id}`} className="font-medium text-[#2C2320]">
                {b.name}
              </Link>
              <p className="mt-1 font-mono text-xs text-[#4a4438]">{b.slug}</p>
              <p className="mt-2 text-xs text-[#7A6558]">
                {b.productCount} {b.productCount === 1 ? "producto" : "productos"}
              </p>
            </div>
            <span
              className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] uppercase tracking-wider ${
                b.is_active ? "bg-emerald-950/40 text-emerald-500" : "bg-[#E8F6F4] text-[#7A6558]"
              }`}
            >
              {b.is_active ? "Activa" : "Inactiva"}
            </span>
          </div>
          <div className="mt-3 border-t border-[#E7DDD6] pt-3">
            <BrandRowActions id={b.id} isActive={b.is_active} />
          </div>
        </li>
      ))}
    </ul>
  )
}