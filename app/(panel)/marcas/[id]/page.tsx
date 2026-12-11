import Link from "next/link"
import { deleteBrand, updateBrand } from "@/app/actions/brands"
import { BrandForm } from "@/components/brand-form"
import { requireStaff } from "@/lib/staff"
import { notFound } from "next/navigation"

export default async function EditarMarcaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await params
  const id = Number(idParam)
  if (Number.isNaN(id)) notFound()

  const { supabase } = await requireStaff()
  const { data: brand } = await supabase.from("brands").select("*").eq("id", id).single()
  if (!brand) notFound()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/marcas" className="text-[#7A6558] hover:text-[#7A6558] transition">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
        </Link>
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-[#2C2320]">{brand.name}</h1>
          <p className="mt-0.5 text-sm text-[#7A6558]">Editando marca · ID {id}</p>
        </div>
      </div>
      <BrandForm
        name={brand.name}
        slug={brand.slug}
        action={updateBrand.bind(null, id)}
        deleteAction={deleteBrand.bind(null, id)}
      />
    </div>
  )
}