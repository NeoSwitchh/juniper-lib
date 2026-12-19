import { redirect } from "next/navigation"
import { HOME_PATH, LOGIN_PATH } from "@/lib/auth/access"
import { getServerSession } from "@/lib/auth/server"

/** `/` has no UI: send signed-in users to the dashboard, everyone else to login. */
export default async function RootPage() {
  const session = await getServerSession()
  redirect(session ? HOME_PATH : LOGIN_PATH)
}
