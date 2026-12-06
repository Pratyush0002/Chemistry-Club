import Link from "next/link";
import { Lock } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { StudyMaterialHub } from "@/components/StudyMaterialHub";
import { getCurrentSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function StudyMaterialPage() {
  const session = await getCurrentSession();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar
        initialUser={
          session
            ? {
                id: session.userId,
                name: session.name,
                email: session.email,
                role: session.role,
                batch: session.batch,
                createdAt: "",
              }
            : null
        }
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between border-b border-amber-500/20 pb-6">
          <div>
            <div className="text-xs font-semibold uppercase tracking-widest text-amber-400">
              Chemistry Club &bull; By Anuj Sir
            </div>
            <h1 className="font-display mt-1 text-3xl font-bold gold-gradient-text">
              Study Material Section
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Notes, Interactive Quizzes, and Question Papers uploaded by Anuj Sir.
            </p>
          </div>
          {session && (
            <Link
              href={session.role === "teacher" ? "/teacher" : "/student"}
              className="rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/20"
            >
              Open {session.role === "teacher" ? "Teacher" : "Student"} Dashboard &rarr;
            </Link>
          )}
        </div>

        {!session ? (
          <div className="gold-card mx-auto max-w-lg rounded-2xl p-8 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-amber-500/40 bg-amber-500/15 text-amber-300">
              <Lock className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-bold text-white">
              Login Required to Access Study Material
            </h2>
            <p className="text-sm text-zinc-400">
              Students can view all Notes, attempt Quizzes, and download/submit
              Question Papers right after logging in.
            </p>
            <Link
              href="/login"
              className="gold-btn inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm"
            >
              Login or Register Now
            </Link>
          </div>
        ) : (
          <StudyMaterialHub
            user={{
              id: session.userId,
              name: session.name,
              email: session.email,
              role: session.role,
              batch: session.batch,
              createdAt: "",
            }}
          />
        )}
      </main>
    </div>
  );
}
