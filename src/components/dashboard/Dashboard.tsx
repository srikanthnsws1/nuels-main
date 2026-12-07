"use client";

import { useEffect } from "react";
import { QUIZ_LANDING_KEY, istDay } from "@/data/dailyQuiz";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, AwardIcon, BookIcon, BriefcaseIcon, CalendarIcon, CartIcon, CheckIcon, ClipboardIcon, ClockIcon, GridIcon, HelpIcon, InboxIcon, LockIcon, SparkIcon, StarIcon } from "../icons";
import { CertificatesPage, SupportPage } from "./StudentExtras";
import DailyQuiz, { QuizBanner } from "../quiz/DailyQuiz";
import DashboardShell, { type Section } from "./DashboardShell";
import InboxPage from "./Inbox";
import { Card, CardTitle, EmptyState, WelcomeBanner, rupee } from "./ui";
import { greetingName, useAuth, type AppUser } from "@/lib/auth";
import { useMemberBadges } from "@/lib/badges";
import { ChapterMarks } from "../learn/ChapterSyllabus";
import { chapterName, courseHref, courseTitle, learnHref, subjectGroups, useCatalog } from "@/lib/catalog";
import { awaitingConfirmation, coursesFor, needsScreenshot, useMyOrders } from "@/lib/orders";
import { PaymentHistoryList, RejectedPaymentPopup } from "../PaymentHistory";
import { LiveSessionsCard, NextSessionBanner, classesLeftToday, useNow } from "../learn/LiveSessions";
import { useLiveSessions, type CourseSession } from "@/lib/learning";
import { MyInterviews, interviewsWaiting } from "../interviews/MyInterviews";
import { useMyInterviews } from "@/lib/interviews";

const sections: Section[] = [
  { id: "overview", label: "Overview", icon: GridIcon },
  { id: "daily-quiz", label: "Daily Quiz", icon: StarIcon },
  { id: "my-courses", label: "My Courses", icon: BookIcon },
  { id: "schedule", label: "Live Sessions", icon: CalendarIcon },
  { id: "assignments", label: "Assignments", icon: ClipboardIcon },
  { id: "interviews", label: "Interviews", icon: BriefcaseIcon },
  { id: "certificates", label: "Certificates", icon: AwardIcon },
  { id: "inbox", label: "Inbox", icon: InboxIcon },
  { id: "support", label: "Help & Support", icon: HelpIcon },
];

const sidebarCard = (
  <div className="rounded-3xl border border-white/10 bg-white/5 p-5">
    <SparkIcon className="h-6 w-6 text-spark-400" />
    <p className="mt-3 font-semibold text-white">Explore more courses</p>
    <p className="mt-1 text-xs leading-relaxed text-forest-100">New mentor-led courses are added every month.</p>
    <Link
      href="/courses"
      className="mt-4 inline-flex items-center gap-2 rounded-full bg-spark-500 px-4 py-2 text-xs font-bold text-forest-900 transition hover:bg-spark-400"
    >
      Browse courses <ArrowRightIcon className="h-3.5 w-3.5" />
    </Link>
  </div>
);

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function Locked() {
  return (
    <EmptyState icon={LockIcon} title="Unlocks after enrollment">
      Enroll in a course and get your payment approved to access this.
    </EmptyState>
  );
}

function StudentContent({ user, page, sessions }: { user: AppUser; page: string; sessions: CourseSession[] | null }) {
  const catalog = useCatalog();
  const orders = useMyOrders(user.uid);
  // Subject chapters sit together, in chapter order, after the other courses' enrolment order.
  const enrolled = coursesFor(user.enrolledCourses)
    .map((c, i) => ({ c, i }))
    .sort((a, b) => (a.c.group && a.c.group === b.c.group ? (a.c.chapterNo ?? 0) - (b.c.chapterNo ?? 0) : a.i - b.i))
    .map(({ c }) => c);
  const unlocked = enrolled.length > 0;
  const awaiting = (orders ?? []).filter(awaitingConfirmation);
  // Settled orders (approved / rejected / cancelled); unfinished online checkouts aren't shown.
  const history = (orders ?? []).filter((o) => !awaitingConfirmation(o) && !(o.method === "razorpay" && o.status !== "paid"));
  // Subject chapters are bought from their subject page, so they aren't suggested one by one.
  const explore = catalog.filter((c) => !c.group && !user.enrolledCourses.includes(c.slug)).slice(0, 3);

  // One sidebar item = one page; the overview also carries cart/payment notices and suggestions.
  const overview = page === "overview";
  return (
    <>
      {overview && (
      <WelcomeBanner id="overview" title={<>Welcome, {greetingName(user)}! 👋</>}>
        <p className="mt-3 text-sm leading-relaxed text-forest-100 sm:text-base">
          {enrolled.length
            ? `You're enrolled in ${plural(enrolled.length, "course", "courses")}. Your live sessions and mentor feedback show up here too.`
            : "Your courses, live sessions and mentor feedback will show up here once you enroll."}
        </p>
        <Link
          href={enrolled.length ? "#my-courses" : "/courses"}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-spark-500 px-6 py-3 text-sm font-bold text-forest-900 shadow-lg shadow-spark-500/30 transition hover:bg-spark-400"
        >
          {enrolled.length ? "Go to my courses" : "Browse courses"} <ArrowRightIcon className="h-4 w-4" />
        </Link>
      </WelcomeBanner>
      )}

      {overview && <NextSessionBanner sessions={sessions} href="#schedule" />}

      {overview && <QuizBanner user={user} />}

      {page === "daily-quiz" && <DailyQuiz user={user} />}

      {overview && user.cart.length > 0 && (
        <Link
          href="/cart"
          className="flex flex-wrap items-center gap-4 rounded-3xl border border-spark-500/60 bg-spark-500/15 p-4 transition hover:bg-spark-500/25 sm:p-5"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-forest-700 text-spark-400">
            <CartIcon className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-forest-950">{plural(user.cart.length, "course is", "courses are")} waiting in your cart</span>
            <span className="block text-sm text-slate-600">Complete the payment to unlock {user.cart.length === 1 ? "it" : "them"}.</span>
          </span>
          <span className="inline-flex items-center gap-2 rounded-full bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white">
            Checkout <ArrowRightIcon className="h-4 w-4" />
          </span>
        </Link>
      )}

      {orders && <RejectedPaymentPopup user={user} orders={orders} />}

      {overview && awaiting.map((o) => {
        const titles = coursesFor(o.courses)
          .map(courseTitle)
          .join(", ");
        const [tone, title, text, action] =
          needsScreenshot(o)
              ? (["border-amber-200 bg-amber-50 hover:bg-amber-100/70", "Complete your payment", `Pay for ${titles} and upload the payment screenshot to unlock your dashboard.`, "Pay now →"] as const)
              : (["border-amber-200 bg-amber-50 hover:bg-amber-100/70", "Payment under review", `We've received your screenshot for ${titles}. Your full dashboard unlocks once it's approved.`, "View order →"] as const);
        return (
          <Link key={o.id} href="/cart#orders" className={`flex flex-wrap items-center gap-4 rounded-3xl border p-4 transition sm:p-5 ${tone}`}>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-400 text-forest-950">
              <ClockIcon className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-forest-950">{title}</span>
              <span className="block text-sm text-slate-600">{text}</span>
            </span>
            <span className="text-sm font-semibold text-forest-700">{action}</span>
          </Link>
        );
      })}

      {page === "my-courses" && (
      <Card id="my-courses">
        <CardTitle title="My courses" />
        {enrolled.length === 0 ? (
          <EmptyState icon={BookIcon} title="You haven't enrolled in a course yet">
            Pick a course and your progress will be tracked here.
          </EmptyState>
        ) : (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {enrolled.map((c) => (
              <Link
                key={c.slug}
                href={learnHref(c.slug)}
                className="group overflow-hidden rounded-2xl border border-forest-100 p-2 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-forest-900/10"
              >
                <div className="relative aspect-video overflow-hidden rounded-xl">
                  <Image
                    src={c.image}
                    alt={c.title}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-spark-500 px-2.5 py-1 text-xs font-bold text-forest-900">
                    <CheckIcon className="h-3.5 w-3.5" /> Enrolled
                  </span>
                </div>
                <div className="p-2 pt-3">
                  <p className="text-xs font-medium text-forest-600">
                    {c.group && subjectGroups[c.group] ? subjectGroups[c.group].title : `${c.category} · ${c.level}`}
                  </p>
                  <p className="mt-1 font-semibold leading-snug text-forest-950">{chapterName(c)}</p>
                  {c.group && (
                    <div className="mt-2">
                      <ChapterMarks course={c} />
                    </div>
                  )}
                  <p className="mt-1 text-sm text-slate-500">
                    {c.lessons} lessons · with {c.mentor}
                  </p>
                  <p className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-forest-700">
                    Open course <ArrowRightIcon className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
      )}

      {/* Live sessions, assignments and certificates open up once a payment is approved. */}
      {page === "schedule" && (
        unlocked ? (
          <LiveSessionsCard sessions={sessions} showCourse />
        ) : (
          <Card id="schedule">
            <CardTitle title="Live classes" />
            <Locked />
          </Card>
        )
      )}
      {page === "assignments" && (
        <Card id="assignments">
          <CardTitle title="Assignments" />
          {unlocked ? <EmptyState icon={ClipboardIcon} title="No assignments yet" /> : <Locked />}
        </Card>
      )}
      {page === "interviews" && <MyInterviews user={user} />}
      {page === "certificates" && <CertificatesPage user={user} />}
      {page === "inbox" && <InboxPage user={user} />}
      {page === "support" && <SupportPage user={user} />}

      {overview && history.length > 0 && (
        <Card id="payment-history">
          <CardTitle title="Payment history" />
          <div className="mt-5">
            <PaymentHistoryList user={user} orders={history} />
          </div>
        </Card>
      )}

      {overview && explore.length > 0 && (
        <Card>
          <CardTitle
            title="Explore courses"
            action={
              <Link href="/courses" className="-my-2 py-2 text-sm font-semibold text-forest-600 hover:text-forest-500">
                Browse all
              </Link>
            }
          />
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {explore.map((c) => (
              <Link
                key={c.slug}
                href={courseHref(c.slug)}
                className="group overflow-hidden rounded-2xl border border-forest-100 p-2 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-forest-900/10"
              >
                <div className="relative aspect-video overflow-hidden rounded-xl">
                  <Image
                    src={c.image}
                    alt={c.title}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  {user.cart.includes(c.slug) && (
                    <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-forest-700">
                      <CartIcon className="h-3.5 w-3.5" /> In cart
                    </span>
                  )}
                </div>
                <div className="p-2 pt-3">
                  <p className="text-xs font-medium text-forest-600">{c.level}</p>
                  <p className="mt-1 font-semibold leading-snug text-forest-950">{c.title}</p>
                  <p className="mt-1 text-sm font-bold text-forest-700">{rupee.format(c.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </>
  );
}

/**
 * The first time a learner opens the dashboard each day (even if they stayed signed in), take them to the daily test;
 * DailyQuiz sends them back to the overview if today's is done, closed or not ready.
 */
function useFirstVisitToQuiz(uid: string | undefined) {
  useEffect(() => {
    if (!uid) return;
    const key = `nsq:opened:${uid}`;
    try {
      const today = String(istDay());
      if (localStorage.getItem(key) === today) return;
      localStorage.setItem(key, today);
      if (window.location.hash === "#daily-quiz") return;
      sessionStorage.setItem(QUIZ_LANDING_KEY, "1");
      window.location.hash = "daily-quiz";
    } catch {
      /* private mode: no automatic redirect */
    }
  }, [uid]);
}

export default function Dashboard() {
  const { user } = useAuth();
  const sessions = useLiveSessions(user?.enrolledCourses ?? []);
  const now = useNow(60_000);
  const { rows: interviews } = useMyInterviews(user?.uid);
  const badges = { ...useMemberBadges(user), schedule: classesLeftToday(sessions, now), interviews: interviewsWaiting(interviews, now) };
  useFirstVisitToQuiz(user?.role === "student" ? user.uid : undefined);
  return (
    <DashboardShell role="student" sections={sections} sidebarCard={sidebarCard} paged badges={badges}>
      {(user, page) => <StudentContent user={user} page={page} sessions={sessions} />}
    </DashboardShell>
  );
}
