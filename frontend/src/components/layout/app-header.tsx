import { AppNav } from "@/components/layout/app-nav";
import { Brand } from "@/components/ui/brand";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getCurrentUser } from "@/lib/data";

/** Header and main menu for signed-in pages. The header keeps only the logo and theme switch. */
export async function AppHeader() {
  const me = await getCurrentUser();

  return (
    <>
      <header className="topbar">
        <div className="wrap wrap-app topbar-inner">
          <Brand href="/home" />
          <ThemeToggle />
        </div>
      </header>
      <AppNav profilePicture={me?.profilePicture} />
    </>
  );
}
