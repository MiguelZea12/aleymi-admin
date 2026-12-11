export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      brands: {
        Row: {
          created_at: string
          id: number
          is_active: boolean
          name: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          is_active?: boolean
          name: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: never
          is_active?: boolean
          name?: string
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      products: {
        Row: {
          accords: string[]
          brand_id: number
          created_at: string
          description: string | null
          discount_active: boolean
          discount_end: string | null
          discount_pct: number | null
          discount_scope: string
          discount_start: string | null
          promo_unit_at_wholesale: boolean
          gender: Database["public"]["Enums"]["product_gender"]
          id: number
          image_path: string | null
          is_active: boolean
          is_featured: boolean
          name: string
          notes: string[]
          notes_base: string[]
          notes_heart: string[]
          notes_top: string[]
          occasions: string[]
          price_unit: number
          price_wholesale: number | null
          product_type: Database["public"]["Enums"]["product_type"]
          slug: string
          sort_order: number
          updated_at: string
          volume_ml: number | null
        }
        ComputedFields: never
        Insert: {
          accords?: string[]
          brand_id: number
          created_at?: string
          description?: string | null
          discount_active?: boolean
          discount_end?: string | null
          discount_pct?: number | null
          discount_scope?: string
          discount_start?: string | null
          gender: Database["public"]["Enums"]["product_gender"]
          id?: never
          image_path?: string | null
          is_active?: boolean
          is_featured?: boolean
          name: string
          notes?: string[]
          notes_base?: string[]
          notes_heart?: string[]
          notes_top?: string[]
          occasions?: string[]
          price_unit: number
          price_wholesale?: number | null
          product_type?: Database["public"]["Enums"]["product_type"]
          promo_unit_at_wholesale?: boolean
          slug: string
          sort_order?: number
          updated_at?: string
          volume_ml?: number | null
        }
        Update: {
          accords?: string[]
          brand_id?: number
          created_at?: string
          description?: string | null
          discount_active?: boolean
          discount_end?: string | null
          discount_pct?: number | null
          discount_scope?: string
          discount_start?: string | null
          gender?: Database["public"]["Enums"]["product_gender"]
          id?: never
          image_path?: string | null
          is_active?: boolean
          is_featured?: boolean
          name?: string
          notes?: string[]
          notes_base?: string[]
          notes_heart?: string[]
          notes_top?: string[]
          occasions?: string[]
          price_unit?: number
          price_wholesale?: number | null
          product_type?: Database["public"]["Enums"]["product_type"]
          promo_unit_at_wholesale?: boolean
          slug?: string
          sort_order?: number
          updated_at?: string
          volume_ml?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
        ]
      }
      staff_members: {
        Row: {
          created_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      product_gender: "hombre" | "mujer" | "unisex"
      product_type: "perfume" | "combo"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

export type ProductGender = Database["public"]["Enums"]["product_gender"]
export type ProductType = Database["public"]["Enums"]["product_type"]
export const GENDERS: ProductGender[] = ["hombre", "mujer", "unisex"]
export const PRODUCT_TYPES: ProductType[] = ["perfume", "combo"]
export const GENDER_LABELS: Record<ProductGender, string> = {
  hombre: "Bocaditos",
  mujer: "Arreglos",
  unisex: "Detalles",
}
export const TYPE_LABELS: Record<ProductType, string> = {
  perfume: "Pieza",
  combo: "Bandeja",
}