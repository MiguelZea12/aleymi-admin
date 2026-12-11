import Link from "next/link"
import { createProduct } from "@/app/actions/products"
import { ProductForm } from "@/components/product-form"
import { requireStaff } from "@/lib/staff"

export default async function NuevoProductoPage() {
  const { supabase } = await requireStaff()
  const { data: brands } = await supabase.from("brands").select("id, name").order("name")

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/productos" className="text-[#7A6558] hover:text-[#7A6558] transition">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
        </Link>
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-[#2C2320]">Nuevo producto</h1>
          <p className="mt-0.5 text-sm text-[#7A6558]">Los cambios se guardan en Supabase al guardar.</p>
        </div>
      </div>
      <ProductForm brands={brands ?? []} action={createProduct} />
    </div>
  )
}