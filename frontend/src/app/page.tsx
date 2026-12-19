import type { Metadata } from "next";
import Link from "next/link";
import { Brand, SiteFooter } from "@/components/ui/brand";
import { CheckIcon, ChevronRightIcon } from "@/components/ui/icons";
import { Faq, type FaqItem } from "@/components/landing/faq";
import { JsonLd } from "@/components/landing/json-ld";
import { SectionNav, type SectionLink } from "@/components/landing/section-nav";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { WakeApi } from "@/components/ui/wake-api";
import { effortLabel } from "@/lib/effort";
import { formatKg } from "@/lib/format";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import type { Effort } from "@/lib/types";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/** What the phone in the hero shows: a leg day in progress. */
const PHONE_WORKOUT: { title: string; sets: [number, number, Effort][] }[] = [
  {
    title: "Back squat",
    sets: [
      [80, 12, "medium"],
      [90, 8, "hard"],
      [100, 5, "very_hard"],
    ],
  },
  {
    title: "Walking lunges",
    sets: [
      [20, 15, "easy"],
      [24, 12, "medium"],
    ],
  },
];

/** Effort is picked by how many reps the lifter can do with the weight; same guide as the set form (lib/effort.ts). */
const EFFORT_GUIDE: { effort: Effort; reps: string; text: React.ReactNode }[] = [
  { effort: "easy", reps: "more than 13 reps", text: "A light weight you can move for many reps. Warm-ups and pump work." },
  { effort: "medium", reps: "up to 10 reps", text: "A steady working set. Most of your training lives here." },
  { effort: "hard", reps: "up to 8 reps", text: "A heavy working set. The last reps take real focus." },
  {
    effort: "very_hard",
    reps: "fewer than 6 reps",
    text: (
      <>
        Your heaviest sets. Save these for chasing a new PB (<em>personal best</em>).
      </>
    ),
  },
];
const FAQ: FaqItem[] = [
  {
    q: "Is it free?",
    a: "Yes. There is no paid plan and no ads. Sign in and start logging.",
  },
  {
    q: "Do I need an account?",
    a: "You sign in with your Google account. There is no separate password to remember, and PB-Tracker never sees your Google password.",
  },
  {
    q: "Who can see my workouts?",
    a: "New workouts are shared by default: anyone signed in with the link can view them, but only you can change them. Turn sharing off for any workout and only you can see it; the link stops working.",
  },
  {
    q: "Can I log bodyweight exercises like pull-ups?",
    a: "Yes. Leave the weight empty and the set is saved as bodyweight (BW). Add weight later if you start using a belt or a vest.",
  },
  {
    q: "Can I attach an exercise video?",
    a: "Paste up to five links per exercise, such as a YouTube tutorial or a clip of your own lift. They open straight from the workout.",
  },
  {
    q: "What is volume?",
    a: "Volume is weight × reps added up across your sets. It is a quick way to compare two sessions of the same workout.",
  },
  {
    q: "Does it work on my phone?",
    a: "Yes, it is made for the phone in your hand between sets: big buttons, a number keyboard for weight and reps, and the main button within thumb reach. It works on a laptop too.",
  },
];

const SECTIONS: SectionLink[] = [
  { id: "how", label: "How it works" },
  { id: "effort", label: "Effort" },
  { id: "share", label: "Sharing" },
  { id: "faq", label: "FAQ" },
];

export default function HomePage() {
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "HealthApplication",
      operatingSystem: "Any",
      browserRequirements: "Requires JavaScript",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ];

  return (
    <>
      <JsonLd data={structuredData} />
      <WakeApi />
      <header className="topbar has-subnav">
        <div className="wrap wrap-wide topbar-inner topbar-home">
          <Brand />
          <SectionNav links={SECTIONS} />
          <div className="topbar-actions">
            <ThemeToggle />
            <Link href="/login" className="btn btn-primary btn-sm">
              Log in
            </Link>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="hero-band" aria-labelledby="hero-title">
          <div className="wrap wrap-wide hero">
            <div className="hero-copy">
              <p className="eyebrow">Gym workout log</p>
              <h1 id="hero-title" className="hero-title">
                Your gym notebook, <em>on your phone.</em>
              </h1>
              <p className="hero-lede">
                Log weight, reps and effort between sets. Next week, open the same workout and beat it.
              </p>
              <div className="hero-cta">
                <Link href="/workouts" className="btn btn-accent btn-lg">
                  Log today&apos;s workout
                  <ChevronRightIcon />
                </Link>
                <a href="#how" className="btn btn-quiet btn-lg">
                  How it works
                </a>
              </div>
              <p className="hero-note">Free · Sign in with Google · No ads</p>
            </div>

            <PhonePreview />
          </div>
        </section>

        <section id="how" className="section" aria-labelledby="how-title">
          <div className="wrap wrap-wide">
            <div className="section-head">
              <p className="eyebrow">How it works</p>
              <h2 id="how-title">Log a set in the time you rest</h2>
              <p>No program to build first and no social feed. Name the workout, type the numbers, lift again.</p>
            </div>
            <ol className="steps">
              <li>
                <div className="step-shot" aria-hidden>
                  <NameSnippet />
                </div>
                <h3>
                  <span className="step-no">01</span>Name the workout
                </h3>
                <p>Legs, Push, Pull or Chest day. Add a note like &ldquo;slept badly&rdquo; if something was off.</p>
              </li>
              <li>
                <div className="step-shot" aria-hidden>
                  <SetsSnippet />
                </div>
                <h3>
                  <span className="step-no">02</span>Add exercises and sets
                </h3>
                <p>Enter kilograms, reps and effort for each set. The next set opens with your last numbers already filled in.</p>
              </li>
              <li>
                <div className="step-shot" aria-hidden>
                  <CompareSnippet />
                </div>
                <h3>
                  <span className="step-no">03</span>Beat it next week
                </h3>
                <p>Open the same workout before your next session and aim one rep or one plate higher.</p>
              </li>
            </ol>
          </div>
        </section>

        <section id="effort" className="section" aria-labelledby="effort-title">
          <div className="wrap wrap-wide">
            <div className="section-head">
              <p className="eyebrow">Effort</p>
              <h2 id="effort-title">How hard was that set?</h2>
              <p>
                Tag each set by how many reps you did with that weight. When a weight you could only lift 8 times starts
                going for 10, it has moved from Hard to Medium, and it&apos;s time to add a plate.
              </p>
            </div>
            <ul className="effort-scale">
              {EFFORT_GUIDE.map(({ effort, reps, text }) => (
                <li key={effort} style={{ ["--c" as string]: `var(--effort-${effort})` }}>
                  <h3>{effortLabel(effort)}</h3>
                  <p className="effort-reps">
                    You can perform <span>{reps}</span>
                  </p>
                  <p>{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="share" className="section" aria-labelledby="share-title">
          <div className="wrap wrap-wide share-layout">
            <div className="section-head share-head" style={{ marginBottom: 0 }}>
              <p className="eyebrow">Sharing</p>
              <h2 id="share-title">Send one workout, not your whole log</h2>
              <p>
                Share your leg day with a training partner so they can follow it set for set. They can read it but
                can&apos;t change it.
              </p>
            </div>
            <ChatPreview />
            <ul className="plain-list share-points">
              <li>
                <CheckIcon />
                <span>
                  <strong>Shared by default.</strong> A new workout gets a link you can send right away.
                </span>
              </li>
              <li>
                <CheckIcon />
                <span>
                  <strong>One switch to go private.</strong> Turn sharing off and only you can see it.
                </span>
              </li>
              <li>
                <CheckIcon />
                <span>
                  <strong>Read-only for friends.</strong> They sign in to open it, and only you can change it.
                </span>
              </li>
              <li>
                <CheckIcon />
                <span>
                  <strong>Your email stays hidden.</strong> Friends see the workout, never your email.
                </span>
              </li>
            </ul>
          </div>
        </section>

        <section id="faq" className="section faq-section" aria-labelledby="faq-title">
          <div className="wrap wrap-wide">
            <div className="section-head faq-head">
              <p className="eyebrow">FAQ</p>
              <h2 id="faq-title">Questions before you start</h2>
              <p>The app is small on purpose, so most answers are short.</p>
            </div>
            <Faq items={FAQ} />
          </div>
        </section>

        <section className="cta-band" aria-labelledby="cta-title">
          <div className="wrap wrap-wide cta-inner">
            {/* A rest timer with 25 of 90 seconds left. Decorative. */}
            <div className="rest-timer" aria-hidden>
              <span className="rest-timer-time">0:25</span>
              <span className="rest-timer-label">rest left</span>
            </div>
            <div>
              <h2 id="cta-title">
                Rest is almost over. <em>Log the next set.</em>
              </h2>
              <p>Sign in with Google, name the workout and add your first set. It takes less than a minute.</p>
              <Link href="/workouts" className="btn btn-accent btn-lg">
                Log today&apos;s workout
                <ChevronRightIcon />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}

/** A phone showing a workout as it looks in the app. Decorative, so screen readers get a short description. */
function PhonePreview() {
  return (
    <figure className="phone">
      <div className="phone-screen" aria-hidden>
        <div className="phone-head">
          <span className="phone-title">Legs</span>
          <span className="phone-date">Today</span>
        </div>
        {PHONE_WORKOUT.map((exercise, n) => (
          <div key={exercise.title} className="phone-ex">
            <p className="phone-ex-title">{exercise.title}</p>
            <ul className="phone-sets">
              {exercise.sets.map(([weight, reps, effort], i) => (
                <li key={i}>
                  <span className="phone-set-no">{i + 1}</span>
                  <span>{formatKg(weight)}</span>
                  <span>×{reps}</span>
                  <span className="effort" data-effort={effort}>
                    {effortLabel(effort)}
                  </span>
                </li>
              ))}
            </ul>
            {n === 0 && <span className="phone-add">+ Add set</span>}
          </div>
        ))}
      </div>
      <figcaption className="sr-only">
        The app on a phone: a leg workout with back squat sets of 80, 90 and 100 kg, each marked with how hard it felt.
      </figcaption>
    </figure>
  );
}

/* Small pieces of the app shown above each "How it works" step. Decorative only. */

function NameSnippet() {
  return (
    <div className="snip">
      <span className="snip-label">Workout name</span>
      <span className="snip-field">
        Legs<span className="snip-caret" />
      </span>
      <span className="snip-hint">Note: slept badly</span>
    </div>
  );
}

function SetsSnippet() {
  const sets = PHONE_WORKOUT[0].sets.slice(0, 2);
  const [lastWeight, lastReps] = sets[sets.length - 1];
  return (
    <div className="snip">
      <span className="snip-title">{PHONE_WORKOUT[0].title}</span>
      <ul className="phone-sets">
        {sets.map(([weight, reps, effort], i) => (
          <li key={i}>
            <span className="phone-set-no">{i + 1}</span>
            <span>{formatKg(weight)}</span>
            <span>×{reps}</span>
            <span className="effort" data-effort={effort}>
              {effortLabel(effort)}
            </span>
          </li>
        ))}
      </ul>
      <span className="phone-add">
        + Add set · {formatKg(lastWeight)} ×{lastReps}
      </span>
    </div>
  );
}

function CompareSnippet() {
  return (
    <div className="snip">
      <div className="snip-compare">
        <span>
          <span className="snip-label">Last week</span>
          <span className="snip-num">90 × 8</span>
        </span>
        <span className="snip-arrow">→</span>
        <span>
          <span className="snip-label snip-accent">Today</span>
          <span className="snip-num">90 × 10</span>
        </span>
      </div>
      <span className="snip-badge">+2 reps</span>
    </div>
  );
}

/** A shared workout link arriving in a plain chat. Decorative only. */
function ChatPreview() {
  const host = new URL(SITE_URL).host;
  return (
    <figure className="chat">
      <div className="chat-thread" aria-hidden>
        <p className="chat-msg chat-out">Try my leg day tomorrow</p>
        <div className="chat-msg chat-out chat-link">
          <span className="chat-link-body">
            <span className="chat-link-host">{host}</span>
            <span className="chat-link-title">Legs · {SITE_NAME}</span>
            <span className="chat-link-meta">11 exercises · 18 sets · 6,250 kg</span>
          </span>
          <span className="chat-link-url">{host}/workouts/3</span>
        </div>
        <p className="chat-msg chat-in">Done. 90 × 10 on squats</p>
      </div>
      <figcaption className="sr-only">
        A chat where someone sends a link to their leg workout and a friend replies after trying it.
      </figcaption>
    </figure>
  );
}
