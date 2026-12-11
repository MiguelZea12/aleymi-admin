"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useTransition } from "react"
import { toggleProductActive } from "@/app/actions/products"

type Props = {
  id: number
  isActive: boolean
  hasDiscount?: boolean
}

const btn =
  "inline-flex items-center justify-center gap-1.5 rounded-md border px-2.5 py-2 text-[11px] font-medium transition disabled:opacity-40 max-lg:flex-1 max-lg:min-w-[calc(33%-0.25rem)] sm:max-lg:min-w-0 sm:max-lg:flex-initial"

export function ProductRowActions({ id, isActive, hasDiscount }: Props) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  function onToggle() {
    startTransition(async () => {
      await toggleProductActive(id)
      router.refresh()
    })
  }

  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5 lg:justify-end max-lg:w-full max-lg:justify-start">
      <Link
        href={`/productos/${id}`}
        className={`${btn} border-[#D9CEC6] text-[#7A6558] hover:border-[#A8988C] hover:bg-[#FBF0F1] hover:text-[#2C2320]`}
        title="Editar producto"
      >
        <PencilIcon />
        Editar
      </Link>
      <Link
        href={`/productos/${id}#descuento`}
        className={`${btn} ${
          hasDiscount
            ? "border-[#4A9E98]/40 bg-[#4A9E98]/10 text-[#3d7f7a]"
            : "border-[#D9CEC6] text-[#7A6558] hover:border-[#4A9E98]/30 hover:text-[#3d7f7a]"
        }`}
        title="Configurar descuento"
      >
        <TagIcon />
        Descuento
      </Link>
      <button
        type="button"
        disabled={pending}
        onClick={onToggle}
        className={`${btn} ${
          isActive
            ? "border-red-900/50 text-red-400/90 hover:bg-red-950/40"
            : "border-emerald-900/50 text-emerald-400/90 hover:bg-emerald-950/40"
        }`}
        title={isActive ? "Ocultar en la tienda" : "Mostrar en la tienda"}
      >
        {isActive ? <EyeOffIcon /> : <EyeIcon />}
        {pending ? "…" : isActive ? "Ocultar" : "Activar"}
      </button>
    </div>
  )
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-3.5 w-3.5" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10" />
    </svg>
  )
}
function TagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-3.5 w-3.5" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.568 3H5.25A2.25 2.25 0 0 0 3 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 0 0 5.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 0 0 9.568 3Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 6h.008v.008H6V6Z" />
    </svg>
  )
}
function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-3.5 w-3.5" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88" />
    </svg>
  )
}
function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="h-3.5 w-3.5" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
  )
}