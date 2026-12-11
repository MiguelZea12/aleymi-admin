import { readFile } from "node:fs/promises"
import path from "node:path"
import fontkit from "@pdf-lib/fontkit"
import { PDFDocument, rgb, type PDFFont, type PDFImage, type PDFPage } from "pdf-lib"
import sharp from "sharp"

const W = 595.28
const H = 841.89

const bg = rgb(0.992, 0.973, 0.961)
const gold = rgb(0.29, 0.62, 0.6)
const cream = rgb(0.173, 0.137, 0.125)
const muted = rgb(0.478, 0.396, 0.345)
const card = rgb(1, 1, 1)

export type CatalogProduct = {
  name: string
  brand: string
  gender: string
  product_type: string
  description: string | null
  accords: string[] | null
  notes: string[] | null
  notes_top: string[] | null
  notes_heart: string[] | null
  notes_base: string[] | null
  occasions: string[] | null
  price_unit: number
  price_wholesale: number | null
  volume_ml: number | null
  image_path: string | null
  discount_pct: number | null
  discount_active: boolean
  discount_scope: string | null
  discount_start: string | null
  discount_end: string | null
  promo_unit_at_wholesale: boolean
}

const genderLabel: Record<string, string> = {
  hombre: "Bocaditos",
  mujer: "Arreglos",
  unisex: "Detalles",
}

function money(value: number) {
  return `$${value.toFixed(2).replace(".", ",")}`
}

function round2(value: number) {
  return Math.round(value * 100) / 100
}

function promoOpen(product: CatalogProduct, now: Date) {
  if (!product.discount_active) return false
  if (product.discount_start && now < new Date(product.discount_start)) return false
  if (product.discount_end && now > new Date(product.discount_end)) return false
  return true
}

function sellingPrice(product: CatalogProduct, tier: "unit" | "wholesale", now: Date) {
  const list = tier === "wholesale" && product.price_wholesale != null ? product.price_wholesale : product.price_unit
  if (!promoOpen(product, now)) return { list, sale: list }
  if (product.promo_unit_at_wholesale && product.price_wholesale != null) {
    if (tier === "unit" && product.price_wholesale < product.price_unit) {
      return { list: product.price_unit, sale: product.price_wholesale }
    }
    return { list: product.price_wholesale, sale: product.price_wholesale }
  }
  const scope = product.discount_scope ?? "both"
  const pct = product.discount_pct
  if (pct != null && pct > 0 && (scope === "both" || scope === tier)) {
    return { list, sale: round2(list * (1 - pct / 100)) }
  }
  return { list, sale: list }
}

function wrap(text: string, font: PDFFont, size: number, maxWidth: number) {
  const words = text.replace(/\s+/g, " ").trim().split(" ").filter(Boolean)
  const lines: string[] = []
  let line = ""
  for (const word of words) {
    const next = line ? `${line} ${word}` : word
    if (font.widthOfTextAtSize(next, size) > maxWidth && line) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

function joined(values: string[] | null) {
  return [...new Set((values ?? []).map((value) => value.trim()).filter(Boolean))].join("  ·  ")
}

async function loadJpeg(imagePath: string | null) {
  if (!imagePath) return null
  try {
    let input: Buffer
    if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
      const response = await fetch(imagePath)
      if (!response.ok) return null
      input = Buffer.from(await response.arrayBuffer())
    } else if (imagePath.startsWith("/")) {
      input = await readFile(path.join(process.cwd(), "public", imagePath))
    } else {
      return null
    }
    return await sharp(input).rotate().resize(900, 900, { fit: "inside", withoutEnlargement: true }).jpeg({ quality: 82 }).toBuffer()
  } catch {
    return null
  }
}

function paintPage(page: PDFPage) {
  page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: bg })
}

export async function buildCatalogPdf(products: CatalogProduct[], now = new Date()) {
  const pdf = await PDFDocument.create()
  pdf.registerFontkit(fontkit)
  const regular = await pdf.embedFont(await readFile(path.join(process.cwd(), "lib/fonts/DejaVuSans.ttf")))
  const bold = await pdf.embedFont(await readFile(path.join(process.cwd(), "lib/fonts/DejaVuSans-Bold.ttf")))

  let logo: PDFImage | null = null
  try {
    const logoJpeg = await sharp(path.join(process.cwd(), "public/logo-light.png")).resize(520).jpeg({ quality: 90 }).toBuffer()
    logo = await pdf.embedJpg(logoJpeg)
  } catch {
    logo = null
  }

  const cover = pdf.addPage([W, H])
  paintPage(cover)
  cover.drawRectangle({ x: 48, y: H - 64, width: W - 96, height: 1.2, color: gold })
  cover.drawRectangle({ x: 48, y: 64, width: W - 96, height: 1.2, color: gold })
  if (logo) {
    const logoW = 220
    const logoH = (logo.height / logo.width) * logoW
    cover.drawImage(logo, { x: (W - logoW) / 2, y: H / 2 + 20, width: logoW, height: logoH })
  }
  const title = "CATÁLOGO"
  cover.drawText(title, {
    x: (W - bold.widthOfTextAtSize(title, 28)) / 2,
    y: H / 2 - 40,
    size: 28,
    font: bold,
    color: cream,
  })
  const subtitle = "Bocaditos, arreglos y detalles"
  cover.drawText(subtitle, {
    x: (W - regular.widthOfTextAtSize(subtitle, 13)) / 2,
    y: H / 2 - 68,
    size: 13,
    font: regular,
    color: gold,
  })
  const noteLines = wrap("Bocaditos, arreglos y detalles. La bandeja personalizada se arma en la página.", regular, 11, 360)
  let noteY = H / 2 - 110
  for (const line of noteLines) {
    cover.drawText(line, {
      x: (W - regular.widthOfTextAtSize(line, 11)) / 2,
      y: noteY,
      size: 11,
      font: regular,
      color: muted,
    })
    noteY -= 16
  }
  const footer = `${products.length} productos`
  cover.drawText(footer, {
    x: (W - regular.widthOfTextAtSize(footer, 10)) / 2,
    y: 88,
    size: 10,
    font: regular,
    color: muted,
  })

  const priceTop = 148

  for (const [index, product] of products.entries()) {
    const page = pdf.addPage([W, H])
    paintPage(page)
    page.drawRectangle({ x: 40, y: H - 42, width: W - 80, height: 0.8, color: gold })
    page.drawText("ALEYMI", { x: 48, y: H - 68, size: 9, font: bold, color: gold })
    const quality = "Calidad 1.1"
    page.drawText(quality, {
      x: W - 48 - regular.widthOfTextAtSize(quality, 9),
      y: H - 68,
      size: 9,
      font: regular,
      color: muted,
    })

    const brand = (product.brand || "").toUpperCase()
    page.drawText(brand, { x: 48, y: H - 98, size: 11, font: bold, color: gold })

    const nameLines = wrap(product.name, bold, 24, W - 96).slice(0, 2)
    let y = H - 132
    for (const line of nameLines) {
      page.drawText(line, { x: 48, y, size: 24, font: bold, color: cream })
      y -= 30
    }

    const meta = [
      product.product_type === "combo" ? "Bandeja" : (genderLabel[product.gender] ?? product.gender),
      product.volume_ml ? `${product.volume_ml} u.` : null,
    ]
      .filter(Boolean)
      .join("  ·  ")
    page.drawText(meta, { x: 48, y: y - 2, size: 11, font: regular, color: muted })
    y -= 22

    const jpeg = await loadJpeg(product.image_path)
    if (jpeg && y > priceTop + 180) {
      const image = await pdf.embedJpg(jpeg)
      const maxW = 220
      const maxH = Math.min(230, y - priceTop - 150)
      const scale = Math.min(maxW / image.width, maxH / image.height, 1)
      const width = image.width * scale
      const height = image.height * scale
      page.drawImage(image, { x: (W - width) / 2, y: y - height, width, height })
      y -= height + 22
    }

    const sections: { label: string; text: string }[] = []
    if (product.description?.trim()) sections.push({ label: "", text: product.description.trim() })
    const accords = joined(product.accords)
    if (accords) sections.push({ label: "SABORES", text: accords })
    const pyramid = [
      joined(product.notes_top) ? `Salida: ${joined(product.notes_top)}` : "",
      joined(product.notes_heart) ? `Corazón: ${joined(product.notes_heart)}` : "",
      joined(product.notes_base) ? `Fondo: ${joined(product.notes_base)}` : "",
    ].filter(Boolean)
    const notes = pyramid.length > 0 ? pyramid.join("\n") : joined(product.notes)
    if (notes) sections.push({ label: "INGREDIENTES", text: notes })
    const occasions = joined(product.occasions)
    if (occasions) sections.push({ label: "OCASIONES", text: occasions })

    for (const section of sections) {
      if (y < priceTop + 28) break
      if (section.label) {
        page.drawText(section.label, { x: 48, y, size: 8, font: bold, color: gold })
        y -= 14
      }
      const size = section.label ? 10 : 12
      const leading = section.label ? 13 : 16
      const paragraphs = section.text.split("\n")
      let drawn = 0
      const maxLines = section.label ? 4 : 4
      for (const paragraph of paragraphs) {
        const lines = wrap(paragraph, regular, size, W - 96)
        for (const line of lines) {
          if (y < priceTop + 8 || drawn >= maxLines) break
          page.drawText(line, { x: 48, y, size, font: regular, color: section.label ? muted : cream })
          y -= leading
          drawn += 1
        }
      }
      y -= 8
    }

    const unit = sellingPrice(product, "unit", now)
    const wholesale = product.price_wholesale == null ? null : sellingPrice(product, "wholesale", now)
    const boxH = 74
    const boxY = Math.max(52, y - 18 - boxH)
    const gap = 16
    const boxW = wholesale ? (W - 96 - gap) / 2 : W - 96

    const drawPrice = (x: number, label: string, price: { list: number; sale: number }) => {
      page.drawRectangle({ x, y: boxY, width: boxW, height: boxH, color: card, borderColor: gold, borderWidth: 0.6 })
      page.drawText(label, { x: x + 16, y: boxY + 50, size: 8, font: bold, color: muted })
      page.drawText(money(price.sale), { x: x + 16, y: boxY + 24, size: 20, font: bold, color: gold })
      if (price.sale < price.list) {
        page.drawText(`antes ${money(price.list)}`, { x: x + 16, y: boxY + 10, size: 9, font: regular, color: muted })
      }
    }

    drawPrice(48, product.promo_unit_at_wholesale && promoOpen(product, now) ? "PRECIO ESPECIAL" : "PRECIO", unit)
    if (wholesale) drawPrice(48 + boxW + gap, "POR MAYOR · DESDE 6", wholesale)

    const pageLabel = `${index + 1} / ${products.length}`
    page.drawText("Aleymi", { x: 48, y: 28, size: 9, font: regular, color: muted })
    page.drawText(pageLabel, {
      x: W - 48 - regular.widthOfTextAtSize(pageLabel, 9),
      y: 28,
      size: 9,
      font: regular,
      color: muted,
    })
  }

  return pdf.save()
}
