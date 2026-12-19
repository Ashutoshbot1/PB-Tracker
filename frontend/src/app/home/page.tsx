import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppHeader } from "@/components/layout/app-header";
import { LifterGrid, type Lifter } from "@/components/lifters/lifter-grid";
import { getCurrentUser, getUserStats, getUsers, loginPath } from "@/lib/data";
import { formatMonthYear, joinSearchWords } from "@/lib/format";

export const metadata: Metadata = {
  title: "Home",
  robots: { index: false, follow: false },
};

export default async function HomePage() {
  const me = await getCurrentUser();
  if (!me) redirect(loginPath("/home"));
  const users = await getUsers();

  const myId = Number(me.userId);
  const mine = users?.find((u) => u.id === myId);
  // Older API without /users: count your own workouts another way.
  const myWorkouts = mine?.workouts ?? (await getUserStats())?.workouts ?? 0;

  const self: Lifter = {
    id: myId,
    name: me.name?.trim() || "You",
    profilePicture: me.profilePicture ?? null,
    workouts: myWorkouts,
    since: formatMonthYear(me.createdAt),
    searchText: "",
  };
  const others: Lifter[] = (users ?? [])
    .filter((u) => u.id !== myId)
    .map((u) => ({
      id: u.id,
      name: u.name?.trim() || "Lifter",
      profilePicture: u.profilePicture,
      workouts: u.workouts,
      since: formatMonthYear(u.createdAt),
      searchText: `${u.name ?? ""} ${joinSearchWords(u.createdAt)}`.toLowerCase(),
      emailHash: u.emailHash ?? null,
    }));

  return (
    <>
      <AppHeader />
      <main id="main" className="wrap page home">
        <h1 className="home-title">Lifters</h1>
        <LifterGrid me={self} others={others} />
      </main>
    </>
  );
}
