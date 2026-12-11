"use client"

import Image from "next/image"
import { useState } from "react"
import { createClient } from "@/lib/supabase/client"

type Props = {
  name?: string
  defaultValue?: string | null
  slugHint?: string
}

export function ImageField({ name = "image_path", defaultValue = "", slugHint = "producto" }: Props) {
  const [value, setValue] = useState(defaultValue ?? "")
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onFile(file: File | null) {
    if (!file) return
    setUploading(true)
    setError(null)

    const ext = file.name.split(".").pop()?.toLowerCase() || "webp"
    const path = `${slugHint}-${Date.now()}.${ext}`
    const supabase = createClient()

    const { error: uploadError } = await supabase.storage
      .from("product-images")
      .upload(path, file, { upsert: true, contentType: file.type })

    setUploading(false)

    if (uploadError) {
      setError(uploadError.message)
      return
    }

    const { data } = supabase.storage.from("product-images").getPublicUrl(path)
    setValue(data.publicUrl)
  }

  return (
    <div className="space-y-2">
      <label className="text-sm text-[#4A9E98]">Imagen</label>
      <input type="hidden" name={name} value={value} />
      <div className="flex flex-wrap items-start gap-4">
        {value ? (
          <div className="relative h-28 w-28 rounded-lg border border-[#A8988C] bg-black/40">
            <Image src={value} alt="" fill className="object-contain p-2" sizes="112px" unoptimized />
          </div>
        ) : (
          <div className="flex h-28 w-28 items-center justify-center rounded-lg border border-dashed border-[#A8988C] text-xs text-[#7A6558]">
            Sin imagen
          </div>
        )}
        <div className="flex min-w-[200px] flex-1 flex-col gap-2">
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={uploading}
            onChange={(e) => onFile(e.target.files?.[0] ?? null)}
            className="text-sm text-[#2C2320]"
          />
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="/productos/ejemplo.png o URL de Storage"
            className="w-full rounded-md border border-[#A8988C] bg-[#FBF0F1] px-3 py-2 text-sm text-[#2C2320] placeholder:text-[#7A6558]"
          />
          {uploading && <p className="text-xs text-[#3d7f7a]">Subiendo…</p>}
          {error && <p className="text-xs text-red-400">{error}</p>}
          <p className="text-xs text-[#7A6558]">
            Puedes subir a Storage o pegar una ruta del sitio público (ej. /productos/nombre.png).
          </p>
        </div>
      </div>
    </div>
  )
}