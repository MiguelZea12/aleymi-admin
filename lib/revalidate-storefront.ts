/** Invalida la caché del sitio público tras cambios en el catálogo. */
export async function revalidateStorefrontCatalog() {
  const base = process.env.STOREFRONT_URL
  const secret = process.env.REVALIDATE_SECRET
  if (!base || !secret) return

  try {
    await fetch(`${base.replace(/\/$/, "")}/api/revalidate`, {
      method: "POST",
      headers: { authorization: `Bearer ${secret}` },
      cache: "no-store",
    })
  } catch {
    /* El admin no debe fallar si la tienda está apagada en local. */
  }
}