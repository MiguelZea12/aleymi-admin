"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { splitList } from "@/lib/form"
import { revalidateStorefrontCatalog } from "@/lib/revalidate-storefront"
import { slugify } from "@/lib/slugify"
import { requireStaff } from "@/lib/staff"
import type { ProductGender, ProductType } from "@/lib/database.types"

function parseProductForm(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim()
  let slug = String(formData.get("slug") ?? "").trim()
  if (!slug) slug = slugify(name)

  const priceUnit = Number(formData.get("price_unit"))
  const wholesaleRaw = String(formData.get("price_wholesale") ?? "").trim()
  const priceWholesale = wholesaleRaw === "" ? null : Number(wholesaleRaw)
  const volumeRaw = String(formData.get("volume_ml") ?? "").trim()
  const volumeMl = volumeRaw === "" ? null : Number(volumeRaw)

  // Descuento
  const discountEnabled = formData.get("discount_enabled") === "on"
  const discountPctRaw = String(formData.get("discount_pct") ?? "").trim()
  const discountPct = discountEnabled && discountPctRaw !== "" ? Number(discountPctRaw) : null
  const discountActive = discountEnabled && formData.get("discount_active") === "on"
  const discountStartRaw = String(formData.get("discount_start") ?? "").trim()
  const discountEndRaw = String(formData.get("discount_end") ?? "").trim()
  const discountStart = discountEnabled && discountStartRaw ? discountStartRaw : null
  const discountEnd = discountEnabled && discountEndRaw ? discountEndRaw : null
  const discountScopeRaw = String(formData.get("discount_scope") ?? "both")
  const discountScope = discountScopeRaw === "unit" || discountScopeRaw === "wholesale" ? discountScopeRaw : "both"
  const promoUnitAtWholesale = discountEnabled && formData.get("promo_unit_at_wholesale") === "on"

  return {
    brand_id: Number(formData.get("brand_id")),
    slug,
    name,
    gender: formData.get("gender") as ProductGender,
    product_type: formData.get("product_type") as ProductType,
    description: String(formData.get("description") ?? "").trim() || null,
    accords: splitList(String(formData.get("accords") ?? "")),
    notes: splitList(String(formData.get("notes") ?? "")),
    notes_top: splitList(String(formData.get("notes_top") ?? "")),
    notes_heart: splitList(String(formData.get("notes_heart") ?? "")),
    notes_base: splitList(String(formData.get("notes_base") ?? "")),
    occasions: splitList(String(formData.get("occasions") ?? "")),
    price_unit: priceUnit,
    price_wholesale: priceWholesale,
    volume_ml: volumeMl,
    image_path: String(formData.get("image_path") ?? "").trim() || null,
    is_featured: formData.get("is_featured") === "on",
    is_active: formData.get("is_active") === "on",
    sort_order: Number(formData.get("sort_order") ?? 0),
    discount_pct: discountPct,
    discount_active: discountActive,
    discount_start: discountStart,
    discount_end: discountEnd,
    discount_scope: discountEnabled ? discountScope : "both",
    promo_unit_at_wholesale: discountEnabled ? promoUnitAtWholesale : false,
  }
}

export async function createProduct(formData: FormData) {
  const { supabase } = await requireStaff()
  const row = parseProductForm(formData)

  if (!row.name || !row.slug || !row.brand_id || Number.isNaN(row.price_unit)) {
    throw new Error("Revisa nombre, marca y precio.")
  }

  const { error } = await supabase.from("products").insert(row)
  if (error) {
    throw new Error(error.message)
  }

  await revalidateStorefrontCatalog()
  revalidatePath("/productos")
  redirect("/productos")
}

export async function updateProduct(id: number, formData: FormData) {
  const { supabase } = await requireStaff()
  const row = parseProductForm(formData)

  const { error } = await supabase.from("products").update(row).eq("id", id)
  if (error) {
    throw new Error(error.message)
  }

  await revalidateStorefrontCatalog()
  revalidatePath("/productos")
  revalidatePath(`/productos/${id}`)
  redirect("/productos")
}

export async function toggleProductActive(id: number) {
  const { supabase } = await requireStaff()
  const { data: row, error: fetchError } = await supabase
    .from("products")
    .select("is_active")
    .eq("id", id)
    .single()
  if (fetchError || !row) throw new Error("Producto no encontrado.")

  const { error } = await supabase
    .from("products")
    .update({ is_active: !row.is_active })
    .eq("id", id)
  if (error) throw new Error(error.message)

  await revalidateStorefrontCatalog()
  revalidatePath("/productos")
  revalidatePath("/")
}

export async function deleteProduct(id: number) {
  const { supabase } = await requireStaff()
  const { error } = await supabase.from("products").delete().eq("id", id)
  if (error) {
    throw new Error(error.message)
  }

  await revalidateStorefrontCatalog()
  revalidatePath("/productos")
  redirect("/productos")
}