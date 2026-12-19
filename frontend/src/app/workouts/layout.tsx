import type { Metadata } from "next";
import { AppHeader } from "@/components/layout/app-header";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function WorkoutsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppHeader />
      <main id="main" className="wrap page">
        {children}
      </main>
    </>
  );
}
