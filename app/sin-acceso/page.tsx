import Link from "next/link"
import { redirect } from "next/navigation"
import { signOut } from "@/app/actions/auth"
import { createClient } from "@/lib/supabase/server"

export const dynamic = "force-dynamic"

export default async function SinAccesoPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/login")

  const { data: staff } = await supabase
    .from("staff_members")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle()

  if (staff) redirect("/")

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <h1 className="font-[family-name:var(--font-display)] text-xl text-[#2C2320]">Sin permiso de administración</h1>
      <p className="max-w-md text-sm text-[#7A6558]">
        Tu cuenta existe en Supabase Auth pero no está en la tabla <code className="text-[#3d7f7a]">staff_members</code>.
        Pide a quien administra el proyecto que ejecute el SQL de alta en el dashboard.
      </p>
      <div className="flex gap-4 text-sm">
        <form action={signOut}>
          <button type="submit" className="text-[#3d7f7a] hover:underline">
            Cerrar sesión
          </button>
        </form>
        <Link href="/login" className="text-[#7A6558] hover:underline">
          Volver al login
        </Link>
      </div>
    </div>
  )
}