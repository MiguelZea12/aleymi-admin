import Image from "next/image"
import { signIn } from "@/app/actions/auth"

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error: authError } = await searchParams

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#070605] px-4">
      {/* Gradiente de fondo */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 0%, rgba(212,175,55,0.07) 0%, transparent 70%)",
        }}
      />
      {/* Círculos decorativos */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-px w-96 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#4A9E98]/30 to-transparent" />

      <div className="relative z-10 w-full max-w-sm">
        {/* Logo */}
        <div className="mb-10 flex flex-col items-center gap-4">
          <div className="relative h-16 w-48">
            <Image
              src="/logo-light.png"
              alt="Aleymi"
              fill
              className="object-contain"
              sizes="192px"
              priority
            />
          </div>
          <div className="h-px w-32 bg-gradient-to-r from-transparent via-[#4A9E98]/40 to-transparent" />
          <p className="text-[11px] uppercase tracking-[0.4em] text-[#7A6558]">
            Panel administrativo
          </p>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-[#E7DDD6] bg-[#FFFFFF] p-6 shadow-2xl shadow-black/50 sm:p-8">
          {authError && (
            <div className="mb-5 rounded-lg border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400">
              Credenciales incorrectas. Inténtalo de nuevo.
            </div>
          )}

          <form action={signIn} className="space-y-5">
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-[#7A6558]">
                Correo electrónico
              </label>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                autoFocus
                className="w-full rounded-lg border border-[#D9CEC6] bg-[#FBF6F3] px-4 py-3 text-sm text-[#2C2320] outline-none transition placeholder:text-[#A8988C] focus:border-[#4A9E98]/50 focus:ring-1 focus:ring-[#4A9E98]/20"
                placeholder="admin@aleymi.com"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs uppercase tracking-wider text-[#7A6558]">
                Contraseña
              </label>
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                className="w-full rounded-lg border border-[#D9CEC6] bg-[#FBF6F3] px-4 py-3 text-sm text-[#2C2320] outline-none transition placeholder:text-[#A8988C] focus:border-[#4A9E98]/50 focus:ring-1 focus:ring-[#4A9E98]/20"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              className="group relative mt-2 w-full overflow-hidden rounded-lg bg-[#4A9E98] py-3 text-sm font-medium text-[#FDF8F5] transition-all hover:bg-[#e0c04a] active:scale-[0.98]"
            >
              <span className="relative z-10">Acceder</span>
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-[11px] text-[#A8988C]">
          Aleymi · Acceso restringido
        </p>
      </div>
    </div>
  )
}