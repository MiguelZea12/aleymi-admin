import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"

/** Usuario autenticado con fila en `staff_members`. */
export async function requireStaff() {
  const supabase = await createClient()
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser()

  if (userError || !user) {
    redirect("/login")
  }

  const { data: staff, error: staffError } = await supabase
    .from("staff_members")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle()

  if (staffError || !staff) {
    redirect("/sin-acceso")
  }

  return { supabase, user }
}