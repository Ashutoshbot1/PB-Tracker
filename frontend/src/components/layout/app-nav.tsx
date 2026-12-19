"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { DumbbellIcon, HomeIcon, SettingsIcon } from "@/components/ui/icons";
import { useHideBarsOnScroll } from "@/hooks/use-hide-bars-on-scroll";

/**
 * Main menu for signed-in pages: a slim icon rail on the left on desktop
 * (names show on hover or keyboard focus), a tab bar at the bottom on phones.
 * Profile is the user's photo in the tab bar; on the rail it is a settings
 * icon at the bottom, since the photo sits in the top bar there. On phones the
 * top bar and tab bar step aside while the page scrolls.
 */
export function AppNav({ profilePicture }: { profilePicture?: string | null }) {
  const pathname = usePathname();
  useHideBarsOnScroll();
  const items = [
    {
      href: "/home",
      label: "Home",
      hint: "Find other lifters",
      icon: <HomeIcon />,
      active: pathname.startsWith("/home") || pathname.startsWith("/users"),
    },
    {
      href: "/workouts",
      label: "Workouts",
      hint: "Your workouts: log and compare",
      icon: <DumbbellIcon />,
      active: pathname.startsWith("/workouts"),
    },
    {
      href: "/account",
      label: "Profile",
      hint: "Your profile, totals and sign out",
      icon: (
        <>
          <span className="app-nav-avatar">
            <Avatar src={profilePicture} size={26} />
          </span>
          <SettingsIcon className="app-nav-settings" />
        </>
      ),
      active: pathname.startsWith("/account"),
    },
  ];

  return (
    <nav className="app-nav" aria-label="Main">
      <ul>
        {items.map((item) => (
          <li key={item.href} className={item.href === "/account" ? "app-nav-profile" : undefined}>
            <Link href={item.href} className="app-nav-link" aria-current={item.active ? "page" : undefined}>
              <span className="app-nav-icon">{item.icon}</span>
              <span className="app-nav-label">{item.label}</span>
              <span className="app-nav-hint" aria-hidden>
                <strong>{item.label}</strong>
                {item.hint}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
