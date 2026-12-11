"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { GENDERS, GENDER_LABELS, PRODUCT_TYPES, TYPE_LABELS, type Database } from "@/lib/database.types"
import { joinList } from "@/lib/form"
import { resolveImageUrl } from "@/lib/image"

type Brand = Pick<Database["public"]["Tables"]["brands"]["Row"], "id" | "name">
type Product = Database["public"]["Tables"]["products"]["Row"]

type Props = {
  brands: Brand[]
  product?: Product
  action: (formData: FormData) => Promise<void>
  deleteAction?: () => Promise<void>
}

const input =
  "w-full rounded-lg border border-[#D9CEC6] bg-[#FBF6F3] px-3 py-2.5 text-sm text-[#2C2320] outline-none transition placeholder:text-[#A8988C] focus:border-[#4A9E98]/50 focus:ring-1 focus:ring-[#4A9E98]/20"
const labelCls = "block text-xs uppercase tracking-wider text-[#7A6558] mb-2"

function clientSlugify(v: string) {
  return v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
}

/** Toggle switch reutilizable */
function Toggle({ name, checked, onChange, id }: { name: string; checked: boolean; onChange: (v: boolean) => void; id?: string }) {
  return (
    <label className="relative inline-flex cursor-pointer items-center" htmlFor={id}>
      <input id={id} type="checkbox" name={name} checked={checked} onChange={e => onChange(e.target.checked)} className="peer sr-only" />
      <div className="h-5 w-9 rounded-full bg-[#E7DDD6] transition-colors peer-checked:bg-[#4A9E98]/30" />
      <div className="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-[#A8988C] shadow transition-all peer-checked:translate-x-4 peer-checked:bg-[#4A9E98]" />
    </label>
  )
}

/** Sección colapsable */
function Section({ title, children, badge, id }: { title: string; children: React.ReactNode; badge?: string; id?: string }) {
  return (
    <div id={id} className="rounded-xl border border-[#E7DDD6] bg-[#FFFFFF] overflow-hidden scroll-mt-6">
      <div className="flex items-center gap-2 border-b border-[#E7DDD6] px-6 py-4">
        <span className="text-xs uppercase tracking-wider text-[#7A6558]">{title}</span>
        {badge && <span className="rounded-full bg-[#4A9E98]/15 px-2 py-0.5 text-[10px] text-[#3d7f7a]">{badge}</span>}
      </div>
      <div className="p-4 sm:p-6">{children}</div>
    </div>
  )
}

function ImageUploadField({ defaultValue, slugHint }: { defaultValue?: string | null; slugHint?: string }) {
  const [value, setValue] = useState(defaultValue ?? "")
  const [uploading, setUploading] = useState(false)
  const [err, setErr] = useState<string | null>(null)
  const previewSrc = resolveImageUrl(value)

  async function onFile(file: File | null) {
    if (!file) return
    setUploading(true); setErr(null)
    const ext = file.name.split(".").pop()?.toLowerCase() || "webp"
    const path = `${slugHint ?? "producto"}-${Date.now()}.${ext}`
    const supabase = createClient()
    const { error: uploadError } = await supabase.storage.from("product-images").upload(path, file, { upsert: true, contentType: file.type })
    setUploading(false)
    if (uploadError) { setErr(uploadError.message); return }
    setValue(supabase.storage.from("product-images").getPublicUrl(path).data.publicUrl)
  }

  return (
    <div className="space-y-3">
      <label className={labelCls}>Imagen del producto</label>
      <input type="hidden" name="image_path" value={value} />
      <div className="flex flex-wrap gap-4">
        <div className="relative h-32 w-32 flex-shrink-0 overflow-hidden rounded-xl border border-[#D9CEC6] bg-[#FBF6F3]">
          {previewSrc ? (
            <Image src={previewSrc} alt="" fill className="object-contain p-2" sizes="128px" unoptimized />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-1.5">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1} className="h-8 w-8 text-[#D9CEC6]">
                <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 15.75 5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" />
              </svg>
              <span className="text-[10px] text-[#D9CEC6]">Sin imagen</span>
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-2 min-w-[180px]">
          <label className="cursor-pointer rounded-lg border border-dashed border-[#D9CEC6] px-4 py-3 text-center text-xs text-[#7A6558] hover:border-[#A8988C] hover:text-[#7A6558] transition">
            {uploading ? "Subiendo…" : "📎 Subir imagen al bucket"}
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" disabled={uploading} onChange={e => onFile(e.target.files?.[0] ?? null)} />
          </label>
          <input type="text" value={value} onChange={e => setValue(e.target.value)} placeholder="/productos/nombre.png o URL completa" className={input} />
          {err && <p className="text-xs text-red-400">{err}</p>}
          <p className="text-[11px] text-[#7A6558]">Puedes subir la foto o pegar una ruta del sitio, por ejemplo /productos/nombre.png.</p>
        </div>
      </div>
    </div>
  )
}

export function ProductForm({ brands, product, action, deleteAction }: Props) {
  const isNew = !product
  const [slugVal, setSlugVal] = useState(product?.slug ?? "")
  const [nameVal, setNameVal] = useState(product?.name ?? "")
  const [slugEdited, setSlugEdited] = useState(!isNew) // si existe, está "editado"
  const [deleting, setDeleting] = useState(false)

  // Descuento
  const hasDiscount = (product?.discount_pct != null && product.discount_pct > 0) || product?.discount_active
  const [discountEnabled, setDiscountEnabled] = useState(hasDiscount ?? false)
  const [discountActive, setDiscountActive] = useState(product?.discount_active ?? false)
  const [discountPct, setDiscountPct] = useState(product?.discount_pct?.toString() ?? "")
  const [priceUnit, setPriceUnit] = useState(product?.price_unit?.toString() ?? "")

  // Toggles visuales
  const [isActive, setIsActive] = useState(product?.is_active ?? true)
  const [isFeatured, setIsFeatured] = useState(product?.is_featured ?? false)

  useEffect(() => {
    if (!slugEdited) setSlugVal(clientSlugify(nameVal))
  }, [nameVal, slugEdited])

  useEffect(() => {
    if (typeof window === "undefined") return
    if (window.location.hash === "#descuento") {
      document.getElementById("descuento")?.scrollIntoView({ behavior: "smooth", block: "start" })
      setDiscountEnabled(true)
    }
  }, [])

  const unitNum = Number(priceUnit)
  const finalPrice = (() => {
    if (!discountEnabled || !priceUnit || Number.isNaN(unitNum) || !discountPct) return null
    return unitNum * (1 - Number(discountPct) / 100)
  })()

  async function handleDelete() {
    if (!confirm("¿Eliminar este producto? Esta acción no se puede deshacer.")) return
    setDeleting(true)
    try { await deleteAction!() } finally { setDeleting(false) }
  }

  return (
    <form action={action} className="space-y-6">
      {/* Información general */}
      <Section title="Información general">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label className={labelCls}>Nombre del producto</label>
            <input
              className={input} name="name" required
              value={nameVal}
              onChange={e => { setNameVal(e.target.value) }}
              placeholder="Ej. Le Male, 1 Million…"
            />
          </div>

          {/* Slug — se genera solo, pero editable si es nuevo */}
          <div className={isNew ? "" : "md:col-span-2"}>
            <div className="flex items-end justify-between mb-2">
              <label className={`${labelCls} mb-0`}>Slug URL</label>
              {isNew && (
                <button
                  type="button"
                  className="text-[10px] text-[#7A6558] hover:text-[#3d7f7a] transition"
                  onClick={() => setSlugEdited(v => !v)}
                >
                  {slugEdited ? "↩ Regenerar" : "✎ Editar"}
                </button>
              )}
              {!isNew && <span className="text-[10px] text-[#A8988C]">No se recomienda cambiar en productos existentes</span>}
            </div>
            <input
              className={`${input} ${!slugEdited ? "text-[#7A6558]" : ""}`}
              name="slug"
              value={slugVal}
              onChange={e => { setSlugEdited(true); setSlugVal(e.target.value) }}
              readOnly={!isNew && !slugEdited}
            />
          </div>

          <div>
            <label className={labelCls}>Línea</label>
            <select className={input} name="brand_id" defaultValue={product?.brand_id} required>
              <option value="" disabled>Selecciona…</option>
              {brands.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Colección</label>
            <select className={input} name="gender" defaultValue={product?.gender ?? "unisex"}>
              {GENDERS.map(g => <option key={g} value={g}>{GENDER_LABELS[g]}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Tipo</label>
            <select className={input} name="product_type" defaultValue={product?.product_type ?? "perfume"}>
              {PRODUCT_TYPES.map(t => <option key={t} value={t}>{TYPE_LABELS[t]}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className={labelCls}>Descripción</label>
            <textarea className={`${input} min-h-[90px] resize-y`} name="description" defaultValue={product?.description ?? ""} placeholder="Describe el producto…" />
          </div>
        </div>
      </Section>

      {/* Precios y ficha */}
      <Section title="Precios y ficha">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className={labelCls}>Precio unidad (USD)</label>
            <input className={input} name="price_unit" type="number" step="0.01" min="0" value={priceUnit} onChange={e => setPriceUnit(e.target.value)} required />
          </div>
          <div>
            <label className={labelCls}>Unidades</label>
            <input className={input} name="volume_ml" type="number" min="1" defaultValue={product?.volume_ml ?? ""} placeholder="Opcional" />
          </div>
          <div>
            <label className={labelCls}>Orden en listado</label>
            <input className={input} name="sort_order" type="number" defaultValue={product?.sort_order ?? 0} />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-6 border-t border-[#E7DDD6] pt-5">
          <label className="flex cursor-pointer items-center gap-3 select-none">
            <Toggle name="is_active" checked={isActive} onChange={setIsActive} id="toggle-active" />
            <div>
              <span className="text-sm text-[#7A6558]">Visible en la tienda</span>
              {!isActive && <p className="text-[11px] text-[#7A6558]">Oculto para clientes</p>}
            </div>
          </label>
          <label className="flex cursor-pointer items-center gap-3 select-none">
            <Toggle name="is_featured" checked={isFeatured} onChange={setIsFeatured} id="toggle-featured" />
            <div>
              <span className="text-sm text-[#7A6558]">Destacado ★</span>
              {isFeatured && <p className="text-[11px] text-[#3d7f7a]">Aparece en el inicio</p>}
            </div>
          </label>
        </div>
      </Section>

      {/* Descuento */}
      <Section
        id="descuento"
        title="Descuento"
        badge={discountEnabled && discountPct ? `${discountPct}% OFF` : undefined}
      >
        <div className="space-y-5">
          <label className="flex cursor-pointer items-center gap-3 select-none">
            <Toggle name="discount_enabled" checked={discountEnabled} onChange={v => { setDiscountEnabled(v); if (!v) setDiscountActive(false) }} id="toggle-discount" />
            <div>
              <span className="text-sm text-[#2C2320]">Configurar descuento</span>
              <p className="text-[11px] text-[#7A6558]">Puedes prepararlo con fechas y activarlo después</p>
            </div>
          </label>

          {discountEnabled && (
            <div className="space-y-5 rounded-lg border border-[#D9CEC6] bg-[#FBF6F3] p-5">
              <input type="hidden" name="discount_scope" value="unit" />
              <div className="space-y-4">
                <div className="flex flex-wrap items-end gap-4">
                  <div className="flex-1 min-w-[120px]">
                    <label className={labelCls}>Porcentaje de descuento (%)</label>
                    <input
                      className={input}
                      name="discount_pct"
                      type="number"
                      min="1"
                      max="99"
                      step="0.5"
                      value={discountPct}
                      onChange={e => setDiscountPct(e.target.value)}
                      placeholder="Ej. 15"
                    />
                  </div>
                  {finalPrice != null && (
                    <div className="rounded-lg border border-emerald-900/40 bg-emerald-950/20 px-5 py-3">
                      <p className="text-[10px] uppercase tracking-wider text-[#7A6558]">Precio final</p>
                      <div className="mt-1 flex items-baseline gap-2">
                        <span className="text-xl text-emerald-400">${finalPrice.toFixed(2)}</span>
                        <span className="text-xs text-[#7A6558] line-through">${Number(priceUnit).toFixed(2)}</span>
                      </div>
                    </div>
                  )}
                </div>

              </div>

              {/* Fechas */}
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label className={labelCls}>Fecha de inicio (opcional)</label>
                  <input
                    className={input} name="discount_start" type="datetime-local"
                    defaultValue={product?.discount_start ? product.discount_start.slice(0, 16) : ""}
                  />
                  <p className="mt-1 text-[11px] text-[#A8988C]">Deja vacío = desde ya</p>
                </div>
                <div>
                  <label className={labelCls}>Fecha de fin (opcional)</label>
                  <input
                    className={input} name="discount_end" type="datetime-local"
                    defaultValue={product?.discount_end ? product.discount_end.slice(0, 16) : ""}
                  />
                  <p className="mt-1 text-[11px] text-[#A8988C]">Deja vacío = sin expiración</p>
                </div>
              </div>

              {/* Activar ahora */}
              <div className="flex items-center justify-between rounded-lg border border-[#D9CEC6] px-4 py-3">
                <div>
                  <p className="text-sm text-[#2C2320]">Activar descuento ahora</p>
                  <p className="text-[11px] text-[#7A6558]">
                    {discountActive ? "El descuento está activo y visible en la tienda" : "Guardado pero no visible para clientes aún"}
                  </p>
                </div>
                <Toggle name="discount_active" checked={discountActive} onChange={setDiscountActive} id="toggle-discount-active" />
              </div>
            </div>
          )}
        </div>
      </Section>

      {/* Notas */}
      <Section title="Detalles del producto">
        <div className="grid gap-4 md:grid-cols-2">
          {(
            [
              ["accords", "Acordes"],
              ["notes", "Ingredientes"],
              ["notes_top", "Presentación"],
              ["notes_heart", "Acompañamiento"],
              ["notes_base", "Extra"],
              ["occasions", "Ocasiones"],
            ] as const
          ).map(([key, title]) => (
            <div key={key}>
              <label className={labelCls}>{title}</label>
              <textarea className={`${input} min-h-[70px] resize-none`} name={key} defaultValue={joinList(product?.[key] ?? [])} placeholder="Separadas por coma…" />
            </div>
          ))}
        </div>
      </Section>

      {/* Imagen */}
      <Section title="Imagen">
        <ImageUploadField defaultValue={product?.image_path} slugHint={product?.slug ?? "nuevo"} />
      </Section>

      {/* Acciones */}
      <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
        <button type="submit" className="w-full rounded-lg bg-[#4A9E98] px-6 py-2.5 text-sm font-medium text-[#FDF8F5] transition hover:bg-[#e0c04a] active:scale-[0.98] sm:w-auto">
          Guardar producto
        </button>
        <Link href="/productos" className="w-full rounded-lg border border-[#D9CEC6] px-5 py-2.5 text-center text-sm text-[#7A6558] transition hover:text-[#2C2320] sm:w-auto">
          Cancelar
        </Link>
        {deleteAction && product && (
          <button type="button" onClick={handleDelete} disabled={deleting} className="w-full rounded-lg border border-red-900/40 px-5 py-2.5 text-sm text-red-500 transition hover:bg-red-950/30 disabled:opacity-50 sm:ml-auto sm:w-auto">
            {deleting ? "Eliminando…" : "Eliminar producto"}
          </button>
        )}
      </div>
    </form>
  )
}