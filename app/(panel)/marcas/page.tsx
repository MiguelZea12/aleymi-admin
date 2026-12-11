import Link from "next/link"
import { Suspense } from "react"
import { Pagination } from "@/components/pagination"
import { BrandsMobileList } from "@/components/brands-mobile-list"
import { BrandRowActions } from "@/components/brand-row-actions"
import { requireStaff } from "@/lib/staff"

const PER_PAGE = 10

export default async function MarcasPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; min_products?: string; page?: string }>
}) {
  const { q, status, min_products, page: pageStr } = await searchParams
  const page = Math.max(1, parseInt(pageStr ?? "1", 10) || 1)

  const { supabase } = await requireStaff()

  let query = supabase
    .from("brands")
    .select("id, name, slug, is_active")
    .order("name")

  if (q?.trim()) query = query.ilike("name", `%${q.trim()}%`)
  if (status === "active") query = query.eq("is_active", true)
  if (status === "inactive") query = query.eq("is_active", false)

  const { data: brands, error } = await query
  if (error) throw new Error(error.message)

  // Conteo de productos por marca
  const { data: counts } = await supabase.from("products").select("brand_id")
  const countMap = (counts ?? []).reduce((acc, r) => {
    acc[r.brand_id] = (acc[r.brand_id] ?? 0) + 1
    return acc
  }, {} as Record<number, number>)

  // Filtro por cantidad de productos (client-side sobre los ya filtrados)
  const minProd = parseInt(min_products ?? "0", 10) || 0
  const all = (brands ?? [])
    .map((b) => ({ ...b, productCount: countMap[b.id] ?? 0 }))
    .filter((b) => b.productCount >= minProd)

  const total = all.length
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE))
  const safePage = Math.min(page, totalPages)
  const paged = all.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl text-[#2C2320]">Líneas</h1>
          <p className="mt-1 text-sm text-[#7A6558]">
            {total} líneas registradas
          </p>
        </div>
        <Link
          href="/marcas/nueva"
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#4A9E98] px-4 py-2.5 text-sm font-medium text-[#FDF8F5] transition hover:bg-[#e0c04a] sm:w-auto"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Nueva marca
        </Link>
      </div>

      {/* Filtros */}
      <form className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <input type="hidden" name="page" value="1" />
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Buscar marca…"
          className="w-full min-w-0 flex-1 rounded-lg border border-[#D9CEC6] bg-[#FFFFFF] px-4 py-2.5 text-sm text-[#2C2320] outline-none placeholder:text-[#A8988C] focus:border-[#4A9E98]/40"
        />
        <select
          name="status"
          defaultValue={status ?? ""}
          className="rounded-lg border border-[#D9CEC6] bg-[#FFFFFF] px-3 py-2 text-sm text-[#7A6558] outline-none focus:border-[#4A9E98]/40"
        >
          <option value="">Cualquier estado</option>
          <option value="active">Activas</option>
          <option value="inactive">Inactivas</option>
        </select>
        <select
          name="min_products"
          defaultValue={min_products ?? "0"}
          className="rounded-lg border border-[#D9CEC6] bg-[#FFFFFF] px-3 py-2 text-sm text-[#7A6558] outline-none focus:border-[#4A9E98]/40"
        >
          <option value="0">Cualquier cantidad</option>
          <option value="1">Con al menos 1 producto</option>
          <option value="5">Con al menos 5 productos</option>
          <option value="10">Con al menos 10 productos</option>
        </select>
        <button
          type="submit"
          className="rounded-lg border border-[#D9CEC6] px-4 py-2 text-sm text-[#7A6558] hover:border-[#A8988C] hover:text-[#2C2320] transition"
        >
          Filtrar
        </button>
        {(q || status || (min_products && min_products !== "0")) && (
          <Link
            href="/marcas"
            className="rounded-lg border border-[#D9CEC6] px-4 py-2 text-sm text-[#7A6558] hover:border-[#A8988C] hover:text-red-400 transition"
          >
            Limpiar
          </Link>
        )}
      </form>

      <BrandsMobileList brands={paged} />

      <div className="hidden overflow-hidden rounded-xl border border-[#E7DDD6] lg:block">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-[#E7DDD6] bg-[#FFFFFF]">
            <tr>
              <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-[#7A6558]">Marca</th>
              <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-[#7A6558]">Slug</th>
              <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-[#7A6558]">Productos</th>
              <th className="px-5 py-4 text-[10px] uppercase tracking-wider text-[#7A6558]">Estado</th>
              <th className="px-5 py-4 text-right text-[10px] uppercase tracking-wider text-[#7A6558]">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#111009] bg-[#FDF8F5]">
            {paged.map((b) => (
              <tr key={b.id} className="group transition-colors hover:bg-[#FFFFFF]">
                <td className="px-5 py-3.5">
                  <Link
                    href={`/marcas/${b.id}`}
                    className="font-medium text-[#2C2320] transition group-hover:text-[#4A9E98]"
                  >
                    {b.name}
                  </Link>
                </td>
                <td className="px-5 py-3.5 font-mono text-xs text-[#4a4438]">{b.slug}</td>
                <td className="px-5 py-3.5">
                  <span className={`text-sm ${b.productCount > 0 ? "text-[#7A6558]" : "text-[#A8988C]"}`}>
                    {b.productCount} {b.productCount === 1 ? "producto" : "productos"}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] uppercase tracking-wider ${
                      b.is_active
                        ? "bg-emerald-950/40 text-emerald-500"
                        : "bg-[#E8F6F4] text-[#7A6558]"
                    }`}
                  >
                    <span className={`h-1 w-1 rounded-full ${b.is_active ? "bg-emerald-500" : "bg-[#A8988C]"}`} />
                    {b.is_active ? "Activa" : "Inactiva"}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <BrandRowActions id={b.id} isActive={b.is_active} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {paged.length === 0 ? (
          <div className="bg-[#FDF8F5] py-16 text-center text-sm text-[#A8988C]">
            No hay marcas con esos filtros.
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