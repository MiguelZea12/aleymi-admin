import { buildCatalogPdf, type CatalogProduct } from "@/lib/catalog-pdf"
import { requireStaff } from "@/lib/staff"

export const runtime = "nodejs"

const genderOrder: Record<string, number> = { hombre: 0, mujer: 1, unisex: 2 }

export async function GET() {
  const { supabase } = await requireStaff()

  const { data, error } = await supabase
    .from("products")
    .select(
      "name, gender, product_type, description, accords, notes, notes_top, notes_heart, notes_base, occasions, price_unit, price_wholesale, volume_ml, image_path, discount_pct, discount_active, discount_scope, discount_start, discount_end, promo_unit_at_wholesale, brands(name)",
    )
    .eq("is_active", true)
    .order("name", { ascending: true })
    .limit(500)

  if (error) {
    return new Response(error.message, { status: 500 })
  }

  const products: CatalogProduct[] = (data ?? [])
    .map((row) => ({
      name: row.name,
      brand: (row.brands as { name: string } | null)?.name ?? "",
      gender: row.gender,
      product_type: row.product_type,
      description: row.description,
      accords: row.accords,
      notes: row.notes,
      notes_top: row.notes_top,
      notes_heart: row.notes_heart,
      notes_base: row.notes_base,
      occasions: row.occasions,
      price_unit: Number(row.price_unit),
      price_wholesale: row.price_wholesale == null ? null : Number(row.price_wholesale),
      volume_ml: row.volume_ml,
      image_path: row.image_path,
      discount_pct: row.discount_pct == null ? null : Number(row.discount_pct),
      discount_active: row.discount_active,
      discount_scope: row.discount_scope,
      discount_start: row.discount_start,
      discount_end: row.discount_end,
      promo_unit_at_wholesale: row.promo_unit_at_wholesale,
    }))
    .sort((a, b) => {
      const type = Number(a.product_type === "combo") - Number(b.product_type === "combo")
      if (type !== 0) return type
      const gender = (genderOrder[a.gender] ?? 9) - (genderOrder[b.gender] ?? 9)
      if (gender !== 0) return gender
      return a.name.localeCompare(b.name, "es")
    })

  const bytes = await buildCatalogPdf(products)
  const filename = `aleymi-catalogo.pdf`

  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  })
}