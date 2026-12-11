"use client"

import Link from "next/link"
import { useState } from "react"

type Props = {
  name?: string
  slug?: string
  action: (formData: FormData) => Promise<void>
  deleteAction?: () => Promise<void>
}

const input =
  "w-full rounded-lg border border-[#D9CEC6] bg-[#FBF6F3] px-3 py-2.5 text-sm text-[#2C2320] outline-none transition placeholder:text-[#A8988C] focus:border-[#4A9E98]/50 focus:ring-1 focus:ring-[#4A9E98]/20"
const labelCls = "block text-xs uppercase tracking-wider text-[#7A6558] mb-2"

export function BrandForm({ name, slug, action, deleteAction }: Props) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!confirm("¿Eliminar esta marca? Solo es posible si no tiene productos.")) return
    setDeleting(true)
    try {
      await deleteAction!()
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="max-w-lg">
      <form action={action} className="space-y-6">
        <div className="rounded-xl border border-[#E7DDD6] bg-[#FFFFFF] p-6 space-y-5">
          <h2 className="text-xs uppercase tracking-wider text-[#7A6558]">Datos de la marca</h2>
          <div>
            <label className={labelCls}>Nombre de la marca</label>
            <input
              className={input}
              name="name"
              defaultValue={name}
              required
              placeholder="Ej. Jean Paul Gaultier"
            />
          </div>
          <div>
            <label className={labelCls}>Slug (URL)</label>
            <input
              className={input}
              name="slug"
              defaultValue={slug}
              placeholder="Se genera automáticamente desde el nombre"
            />
            <p className="mt-1.5 text-[11px] text-[#A8988C]">
              Solo minúsculas, números y guiones. Ej: jean-paul-gaultier
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            className="rounded-lg bg-[#4A9E98] px-6 py-2.5 text-sm font-medium text-[#FDF8F5] transition hover:bg-[#e0c04a] active:scale-[0.98]"
          >
            Guardar marca
          </button>
          <Link
            href="/marcas"
            className="rounded-lg border border-[#D9CEC6] px-5 py-2.5 text-sm text-[#7A6558] transition hover:text-[#2C2320]"
          >
            Cancelar
          </Link>
          {deleteAction && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="ml-auto rounded-lg border border-red-900/40 px-5 py-2.5 text-sm text-red-500 transition hover:bg-red-950/30 disabled:opacity-50"
            >
              {deleting ? "Eliminando…" : "Eliminar marca"}
            </button>
          )}
        </div>
      </form>
    </div>
  )
}