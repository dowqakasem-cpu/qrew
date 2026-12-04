import { getSession } from "@/lib/session";
import { BottomNav } from "./bottom-nav";

export async function Nav() {
  const session = await getSession();
  return <BottomNav role={session.role} />;
}
