import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { Pagination } from "@/components/pagination"
import { ProductsMobileList } from "@/components/products-mobile-list"
import { ProductRowActions } from "@/components/product-row-actions"
import { GENDER_LABELS, TYPE_LABELS, type ProductGender, type ProductType } from "@/lib/database.types"
import { resolveImageUrl } from "@/lib/image"
import { requireStaff } from "@/lib/staff"

const PER_PAGE = 10

export default async function ProductosPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; gender?: string; status?: string; discount?: string; page?: string }>
}) {
  const { q, gender, status, discount, page: pageStr } = await searchParams
  const page = Math.max(1, parseInt(pageStr ?? "1", 10) || 1)

  const { supabase } = await requireStaff()

  let query = supabase
    .from("products")
    .select(
      "id, name, slug, gender, product_type, price_unit, is_active, is_featured, image_path, discount_pct, discount_active, promo_unit_at_wholesale, brands(name)",
    )
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true })
    .limit(1000)

  const validGenders = ["hombre", "mujer", "unisex"] as const
  type ValidGender = (typeof validGenders)[number]

  if (q?.trim()) query = query.ilike("name", `%${q.trim()}%`)
  if (gender && (validGenders as readonly string[]).includes(gender))
    query = query.eq("gender", gender as ValidGender)
  if (status === "active") query = query.eq("is_active", true)
  if (status === "hidden") query = query.eq("is_active", false)
  if (discount === "yes") query = query.eq("discount_active", true)

  const { data: products, error } = await query
  if (error) throw new Error(error.message)

  const all = products ?? []
  const total = all.length
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const paged = all.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE)

  const selects: { label: string; name: string; value: string | undefined; options: { value: string; label: string }[] }[] = [
    {
      label: "Colección",
      name: "gender",
      value: gender,
      options: [
        { value: "", label: "Todas las colecciones" },
        { value: "hombre", label: "Bocaditos" },
        { value: "mujer", label: "Arreglos" },
        { value: "unisex", label: "Detalles" },
      ],
    },
    {
      label: "Estado",
      name: "status",
      value: status,
      options: [
        { value: "", label: "Cualquier estado" },
        { value: "active", label: "Activos" },
        { value: "hidden", label: "Ocultos" },
      ],
    },
    {
      label: "Descuento",
      name: "discount",
      value: discount,
      options: [
        { value: "", label: "Todos" },
        { value: "yes", label: "Con descuento activo" },
      ],
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-[#2C2320]">Productos</h1>
          <p className="mt-1 text-sm text-[#7A6558]">
            {total} en catálogo · datos en tiempo real desde Supabase
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <a
            href="/api/catalogo"
            className="flex items-center justify-center gap-2 rounded-lg border border-[#4A9E98]/40 px-4 py-2.5 text-sm text-[#4A9E98] transition hover:border-[#4A9E98] hover:bg-[#4A9E98]/10"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} className="h-4 w-4">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v12m0 0l-4-4m4 4l4-4M4.5 19.5h15" />
            </svg>
            Descargar PDF
          </a>
          <Link
            href="/productos/nuevo"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4A9E98] px-4 py-2.5 text-sm font-medium text-[#FDF8F5] transition hover:bg-[#e0c04a] sm:w-auto"
          >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
            Nuevo producto
          </Link>
        </div>
      </div>

      {/* Filtros */}
      <form className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <input
          type="hidden"
          name="page"
          value="1"
        />
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Buscar por nombre…"
          className="w-full min-w-0 flex-1 rounded-lg border border-[#D9CEC6] bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#2C2320] outline-none placeholder:text-[#A8988C] focus:border-[#4A9E98]/40"
        />
        {selects.map(sel => (
          <select
            key={sel.name}
            name={sel.name}
            defaultValue={sel.value ?? ""}
            className="rounded-lg border border-[#D9CEC6] bg-[#FFFFFF] px-3 py-2 text-sm text-[#7A6558] outline-none focus:border-[#4A9E98]/40"
          >
            {sel.options.map(o => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        ))}
        <button
          type="submit"
          className="rounded-lg border border-[#D9CEC6] px-4 py-2 text-sm text-[#7A6558] hover:border-[#A8988C] hover:text-[#2C2320] transition"
        >
          Filtrar
        </button>
        {(q || gender || status || discount) && (
          <Link
            href="/productos"
            className="rounded-lg border border-[#D9CEC6] px-4 py-2 text-sm text-[#7A6558] hover:border-[#A8988C] hover:text-red-400 transition"
          >
            Limpiar
          </Link>
        )}
      </form>

      {/* Chips de filtros activos */}
      {(status || discount) && (
        <div className="flex flex-wrap gap-2">
          {status === "active" && <Chip label="Activos" />}
          {status === "hidden" && <Chip label="Ocultos" />}
          {discount === "yes" && <Chip label="Con descuento" />}
        </div>
      )}

      <ProductsMobileList products={paged.map(p => ({
        ...p,
        brands: p.brands as { name: string } | null,
      }))} />

      {/* Tabla desktop */}
      <div className="hidden overflow-hidden rounded-xl border border-[#E7DDD6] lg:block">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-[#E7DDD6] bg-[#FFFFFF]">
            <tr>
              <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-[#7A6558]">Producto</th>
              <th className="hidden px-5 py-4 text-[10px] uppercase tracking-wider text-[#7A6558] md:table-cell">Marca</th>
              <th className="hidden px-5 py-4 text-[10px] uppercase tracking-wider text-[#7A6558] lg:table-cell">Categoría</th>
              <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-[#7A6558]">Precio</th>
              <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-[#7A6558]">Estado</th>
              <th className="px-5 py-4 text-right text-[10px] uppercase tracking-wider text-[#7A6558]">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#111009] bg-[#FDF8F5]">
            {paged.map((p) => (
              <tr key={p.id} className="group transition-colors hover:bg-[#FFFFFF]">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="relative h-9 w-9 flex-shrink-0 overflow-hidden rounded-lg border border-[#E7DDD6] bg-[#FBF6F3]">
                      {resolveImageUrl(p.image_path) ? (
                        <Image src={resolveImageUrl(p.image_path)!} alt="" fill className="object-contain p-1" sizes="36px" unoptimized />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <div className="h-3 w-3 rounded-full border border-[#D9CEC6]" />
                        </div>
                      )}
                    </div>
                    <div>
                      <Link
                        href={`/productos/${p.id}`}
                        className="font-medium text-[#2C2320] transition group-hover:text-[#4A9E98]"
                      >
                        {p.name}
                      </Link>
                      <p className="text-xs text-[#4a4438]">{p.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="hidden px-5 py-3.5 text-[#7A6558] md:table-cell">
                  {(p.brands as { name: string } | null)?.name}
                </td>
                <td className="hidden px-5 py-3.5 lg:table-cell">
                  <span className="text-[#7A6558]">{GENDER_LABELS[p.gender as ProductGender] ?? p.gender}</span>
                  <span className="mx-1.5 text-[#D9CEC6]">·</span>
                  <span className="text-[#7A6558]">{TYPE_LABELS[p.product_type as ProductType] ?? p.product_type}</span>
                </td>
                <td className="px-5 py-3.5 text-[#3d7f7a]">
                  ${Number(p.price_unit).toFixed(2)}
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] uppercase tracking-wider ${
                        p.is_active
                          ? "bg-emerald-950/40 text-emerald-500"
                          : "bg-[#E8F6F4] text-[#7A6558]"
                      }`}
                    >
                      <span className={`h-1 w-1 rounded-full ${p.is_active ? "bg-emerald-500" : "bg-[#A8988C]"}`} />
                      {p.is_active ? "Activo" : "Oculto"}
                    </span>
                    {p.is_featured && (
                      <span className="text-[#4A9E98]" title="Destacado">★</span>
                    )}
                    {p.discount_active && (
                      <span className="rounded-full bg-[#4A9E98]/15 px-2 py-0.5 text-[10px] text-[#3d7f7a]">
                        {p.discount_pct != null ? `-${Number(p.discount_pct)}%` : "Promo"}
                      </span>
                    )}
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <ProductRowActions
                    id={p.id}
                    isActive={p.is_active}
                    hasDiscount={Boolean(p.discount_active)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {paged.length === 0 ? (
          <div className="bg-[#FDF8F5] py-16 text-center text-sm text-[#A8988C]">
            No se encontraron productos.
          </div>
        ) : (
          <div className="bg-[#FDF8F5] px-5 py-4">
            <Suspense>
              <Pagination total={total} page={safePage} perPage={PER_PAGE} />
            </Suspense>
          </div>
        )}
      </div>

      {/* Paginación móvil */}
      {paged.length > 0 && (
        <div className="lg:hidden">
          <Suspense>
            <Pagination total={total} page={safePage} perPage={PER_PAGE} />
          </Suspense>
        </div>
      )}
    </div>
  )
}

function Chip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-[#4A9E98]/10 px-3 py-1 text-xs text-[#3d7f7a]">
      {label}
    </span>
  )
}