import { PanelShell } from "@/components/panel-shell"
import { requireStaff } from "@/lib/staff"

export const dynamic = "force-dynamic"

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireStaff()

  return <PanelShell email={user.email}>{children}</PanelShell>
}