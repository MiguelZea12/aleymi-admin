import Link from "next/link"
import { createBrand } from "@/app/actions/brands"
import { BrandForm } from "@/components/brand-form"
import { requireStaff } from "@/lib/staff"

export default async function NuevaMarcaPage() {
  await requireStaff()
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/marcas" className="text-[#7A6558] hover:text-[#7A6558] transition">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
        </Link>
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-[#2C2320]">Nueva marca</h1>
          <p className="mt-0.5 text-sm text-[#7A6558]">Línea del catálogo: salados, dulces, bandejas.</p>
        </div>
      </div>
      <BrandForm action={createBrand} />
    </div>
  )
}