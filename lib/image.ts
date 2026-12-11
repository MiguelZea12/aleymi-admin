/**
 * Convierte un image_path de producto en URL visualizable.
 * - Si ya es http/https → se usa directo (Storage de Supabase).
 * - Si empieza con "/" → se sirve desde este mismo admin (`public/...`).
 *   Así funciona en Vercel sin depender de localhost ni de la tienda.
 */
export function resolveImageUrl(imagePath: string | null | undefined): string | null {
  if (!imagePath) return null
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) return imagePath
  if (imagePath.startsWith("/")) return imagePath
  return null
}