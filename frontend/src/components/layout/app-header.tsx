import Link from "next/link";
import { AppNav } from "@/components/layout/app-nav";
import { Avatar } from "@/components/ui/avatar";
import { Brand } from "@/components/ui/brand";
import { InstallHint } from "@/components/ui/install-hint";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getCurrentUser } from "@/lib/data";

/**
 * Header and main menu for signed-in pages: the logo, then the theme switch
 * and (on desktop) the user's photo linking to their profile.
 */
export async function AppHeader() {
  const me = await getCurrentUser();

  return (
    <>
      <header className="topbar">
        <div className="wrap wrap-app topbar-inner">
          <Brand href="/home" />
          <div className="topbar-end">
            <ThemeToggle />
            <Link href="/account" className="topbar-avatar" aria-label="Your profile">
              <Avatar src={me?.profilePicture} size={38} />
            </Link>
          </div>
        </div>
      </header>
      <AppNav profilePicture={me?.profilePicture} />
      <InstallHint />
    </>
  );
}
