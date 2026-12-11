"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { revalidateStorefrontCatalog } from "@/lib/revalidate-storefront"
import { slugify } from "@/lib/slugify"
import { requireStaff } from "@/lib/staff"

export async function createBrand(formData: FormData) {
  const { supabase } = await requireStaff()
  const name = String(formData.get("name") ?? "").trim()
  let slug = String(formData.get("slug") ?? "").trim()
  if (!slug) slug = slugify(name)

  if (!name || !slug) {
    throw new Error("Nombre y slug son obligatorios.")
  }

  const { error } = await supabase.from("brands").insert({ name, slug })
  if (error) {
    throw new Error(error.message)
  }

  await revalidateStorefrontCatalog()
  revalidatePath("/marcas")
  redirect("/marcas")
}

export async function updateBrand(id: number, formData: FormData) {
  const { supabase } = await requireStaff()
  const name = String(formData.get("name") ?? "").trim()
  const slug = String(formData.get("slug") ?? "").trim()

  const { error } = await supabase.from("brands").update({ name, slug }).eq("id", id)
  if (error) {
    throw new Error(error.message)
  }

  await revalidateStorefrontCatalog()
  revalidatePath("/marcas")
  revalidatePath(`/marcas/${id}`)
  redirect("/marcas")
}

export async function toggleBrandActive(id: number) {
  const { supabase } = await requireStaff()
  const { data: row, error: fetchError } = await supabase
    .from("brands")
    .select("is_active")
    .eq("id", id)
    .single()
  if (fetchError || !row) throw new Error("Marca no encontrada.")

  const { error } = await supabase
    .from("brands")
    .update({ is_active: !row.is_active })
    .eq("id", id)
  if (error) throw new Error(error.message)

  await revalidateStorefrontCatalog()
  revalidatePath("/marcas")
  revalidatePath("/")
}

export async function deleteBrand(id: number) {
  const { supabase } = await requireStaff()

  const { count } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("brand_id", id)

  if (count && count > 0) {
    throw new Error(`Hay ${count} productos con esta marca. Reasígnalos antes de borrar.`)
  }

  const { error } = await supabase.from("brands").delete().eq("id", id)
  if (error) {
    throw new Error(error.message)
  }

  await revalidateStorefrontCatalog()
  revalidatePath("/marcas")
  redirect("/marcas")
}