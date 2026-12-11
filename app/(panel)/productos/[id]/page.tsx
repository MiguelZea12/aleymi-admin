import Link from "next/link"
import { deleteProduct, updateProduct } from "@/app/actions/products"
import { ProductForm } from "@/components/product-form"
import { requireStaff } from "@/lib/staff"
import { notFound } from "next/navigation"

export default async function EditarProductoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: idParam } = await params
  const id = Number(idParam)
  if (Number.isNaN(id)) notFound()

  const { supabase } = await requireStaff()
  const [{ data: product }, { data: brands }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).single(),
    supabase.from("brands").select("id, name").order("name"),
  ])

  if (!product) notFound()

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/productos" className="text-[#7A6558] hover:text-[#7A6558] transition">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-5 w-5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
        </Link>
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-[#2C2320]">{product.name}</h1>
          <p className="mt-0.5 text-sm text-[#7A6558]">Editando producto · ID {id}</p>
        </div>
      </div>
      <ProductForm
        brands={brands ?? []}
        product={product}
        action={updateProduct.bind(null, id)}
        deleteAction={deleteProduct.bind(null, id)}
      />
    </div>
  )
}