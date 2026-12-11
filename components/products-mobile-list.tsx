import Image from "next/image"
import Link from "next/link"
import { ProductRowActions } from "@/components/product-row-actions"
import { GENDER_LABELS, type ProductGender } from "@/lib/database.types"
import { resolveImageUrl } from "@/lib/image"

export type ProductListItem = {
  id: number
  name: string
  slug: string
  gender: string
  product_type: string
  price_unit: number
  is_active: boolean
  is_featured: boolean
  image_path: string | null
  discount_pct: number | null
  discount_active: boolean
  brands: { name: string } | null
}

export function ProductsMobileList({ products }: { products: ProductListItem[] }) {
  if (products.length === 0) {
    return (
      <div className="rounded-xl border border-[#E7DDD6] bg-[#FDF8F5] py-12 text-center text-sm text-[#A8988C] lg:hidden">
        No se encontraron productos.
      </div>
    )
  }
  return (
    <ul className="space-y-3 lg:hidden">
      {products.map((p) => {
        const img = resolveImageUrl(p.image_path)
        return (
          <li
            key={p.id}
            className="rounded-xl border border-[#E7DDD6] bg-[#FFFFFF] p-4"
          >
            <div className="flex gap-3">
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-[#E7DDD6] bg-[#FBF6F3]">
                {img ? (
                  <Image src={img} alt="" fill className="object-contain p-1.5" sizes="56px" unoptimized />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <div className="h-4 w-4 rounded-full border border-[#D9CEC6]" />
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/productos/${p.id}`} className="font-medium text-[#2C2320] line-clamp-2">
                  {p.name}
                </Link>
                <p className="mt-0.5 truncate text-xs text-[#4a4438]">{p.slug}</p>
                <p className="mt-1 text-xs text-[#7A6558]">
                  {p.brands?.name} · <span>{GENDER_LABELS[p.gender as ProductGender] ?? p.gender}</span>
                </p>
              </div>
              <p className="shrink-0 text-sm font-medium text-[#3d7f7a]">${Number(p.price_unit).toFixed(2)}</p>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#E7DDD6] pt-3">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] uppercase tracking-wider ${
                  p.is_active ? "bg-emerald-950/40 text-emerald-500" : "bg-[#E8F6F4] text-[#7A6558]"
                }`}
              >
                <span className={`h-1 w-1 rounded-full ${p.is_active ? "bg-emerald-500" : "bg-[#A8988C]"}`} />
                {p.is_active ? "Activo" : "Oculto"}
              </span>
              {p.is_featured && <span className="text-[#4A9E98] text-xs">★ Destacado</span>}
              {p.discount_active && p.discount_pct != null && (
                <span className="rounded-full bg-[#4A9E98]/15 px-2 py-0.5 text-[10px] text-[#3d7f7a]">
                  -{Number(p.discount_pct)}%
                </span>
              )}
            </div>

            <div className="mt-3">
              <ProductRowActions
                id={p.id}
                isActive={p.is_active}
                hasDiscount={Boolean(p.discount_active && p.discount_pct)}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}