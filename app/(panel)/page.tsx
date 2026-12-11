import Image from "next/image"
import Link from "next/link"
import { requireStaff } from "@/lib/staff"
import { resolveImageUrl } from "@/lib/image"

export default async function DashboardPage() {
  const { supabase } = await requireStaff()

  const [
    { count: productCount },
    { count: activeCount },
    { count: featuredCount },
    { count: brandCount },
    { data: recentProducts },
    { data: byGender },
  ] = await Promise.all([
    supabase.from("products").select("id", { count: "exact", head: true }),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("products").select("id", { count: "exact", head: true }).eq("is_featured", true),
    supabase.from("brands").select("id", { count: "exact", head: true }),
    supabase
      .from("products")
      .select("id, name, slug, gender, price_unit, is_active, image_path, brands(name)")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase.from("products").select("gender"),
  ])

  const genderTotals = (byGender ?? []).reduce(
    (acc, row) => { acc[row.gender] = (acc[row.gender] ?? 0) + 1; return acc },
    {} as Record<string, number>,
  )

  const stats = [
    {
      label: "Total productos",
      value: productCount ?? 0,
      href: "/productos",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-6 w-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
        </svg>
      ),
      color: "#4A9E98",
    },
    {
      label: "Activos en tienda",
      value: activeCount ?? 0,
      href: "/productos",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-6 w-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
      color: "#6ee7b7",
    },
    {
      label: "Destacados",
      value: featuredCount ?? 0,
      href: "/productos",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-6 w-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
        </svg>
      ),
      color: "#fbbf24",
    },
    {
      label: "Líneas",
      value: brandCount ?? 0,
      href: "/marcas",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-6 w-6">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.169.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6z" />
        </svg>
      ),
      color: "#c084fc",
    },
  ]

  return (
    <div className="space-y-10">
      {/* Header */}
      <div>
        <h1 className="font-[family-name:var(--font-display)] text-2xl tracking-wide text-[#2C2320]">
          Dashboard
        </h1>
        <p className="mt-1.5 text-sm text-[#7A6558]">
          Cambios en la base de datos se reflejan en la tienda automáticamente.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="group relative overflow-hidden rounded-xl border border-[#E7DDD6] bg-[#FFFFFF] p-5 transition-all hover:border-[#D9CEC6]"
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100"
              style={{ background: `radial-gradient(circle at 0% 0%, ${s.color}08 0%, transparent 60%)` }}
            />
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-[#7A6558]">{s.label}</p>
                <p className="mt-3 text-4xl font-light" style={{ color: s.color }}>
                  {s.value}
                </p>
              </div>
              <span className="opacity-30 transition-opacity group-hover:opacity-60" style={{ color: s.color }}>
                {s.icon}
              </span>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Productos recientes */}
        <div className="lg:col-span-2 rounded-xl border border-[#E7DDD6] bg-[#FFFFFF]">
          <div className="flex items-center justify-between border-b border-[#E7DDD6] px-6 py-4">
            <h2 className="text-sm font-medium text-[#4A9E98]">Últimos productos añadidos</h2>
            <Link href="/productos" className="text-xs text-[#7A6558] hover:text-[#3d7f7a]">
              Ver todos →
            </Link>
          </div>
          <ul className="divide-y divide-[#111009]">
            {(recentProducts ?? []).map((p) => {
              return (
                <li key={p.id} className="flex items-center gap-4 px-6 py-4">
                  <div className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-lg border border-[#D9CEC6] bg-[#FBF6F3]">
                    {resolveImageUrl(p.image_path) ? (
                      <Image src={resolveImageUrl(p.image_path)!} alt="" fill className="object-contain p-1" sizes="40px" unoptimized />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <div className="h-4 w-4 rounded-full border border-[#A8988C] opacity-30" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/productos/${p.id}`}
                      className="block truncate text-sm text-[#2C2320] hover:text-[#4A9E98]"
                    >
                      {p.name}
                    </Link>
                    <p className="text-xs text-[#7A6558]">
                      {(p.brands as { name: string } | null)?.name} · <span className="capitalize">{p.gender}</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-sm text-[#3d7f7a]">${Number(p.price_unit).toFixed(2)}</span>
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${p.is_active ? "bg-emerald-500" : "bg-[#A8988C]"}`}
                      title={p.is_active ? "Activo" : "Oculto"}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Distribución por género */}
        <div className="rounded-xl border border-[#E7DDD6] bg-[#FFFFFF]">
          <div className="border-b border-[#E7DDD6] px-6 py-4">
            <h2 className="text-sm font-medium text-[#4A9E98]">Por colección</h2>
          </div>
          <div className="p-6 space-y-4">
            {(["hombre", "mujer", "unisex"] as const).map((g) => {
              const val = genderTotals[g] ?? 0
              const total = productCount ?? 1
              const pct = Math.round((val / total) * 100)
              const colors = { hombre: "#4A9E98", mujer: "#F5C8CB", unisex: "#7A6558" }
              const labels = { hombre: "Bocaditos", mujer: "Arreglos", unisex: "Detalles" }
              return (
                <div key={g}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[#7A6558]">{labels[g]}</span>
                    <span className="text-[#7A6558]">{val}</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-[#E8F6F4]">
                    <div
                      className="h-1.5 rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: colors[g] }}
                    />
                  </div>
                </div>
              )
            })}
          </div>

          {/* Acciones rápidas */}
          <div className="border-t border-[#E7DDD6] p-4 space-y-2">
            <Link
              href="/productos/nuevo"
              className="flex items-center gap-2 rounded-lg border border-[#4A9E98]/30 bg-[#4A9E98]/5 px-4 py-2.5 text-xs text-[#3d7f7a] transition hover:bg-[#4A9E98]/10"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-3.5 w-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Nuevo producto
            </Link>
            <Link
              href="/marcas/nueva"
              className="flex items-center gap-2 rounded-lg border border-[#D9CEC6] px-4 py-2.5 text-xs text-[#7A6558] transition hover:border-[#A8988C] hover:text-[#7A6558]"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-3.5 w-3.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              Nueva marca
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}