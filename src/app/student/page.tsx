import { redirect } from "next/navigation";
import { Navbar } from "@/components/Navbar";
import { StudentDashboardClient } from "@/components/StudentDashboardClient";
import { getCurrentSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function StudentDashboardPage() {
  const session = await getCurrentSession();
  if (!session) {
    redirect("/login?role=student");
  }
  if (session.role === "teacher") {
    redirect("/teacher");
  }

  const user = {
    id: session.userId,
    name: session.name,
    email: session.email,
    role: session.role,
    batch: session.batch,
    createdAt: "",
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar initialUser={user} />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6">
        <StudentDashboardClient user={user} />
      </main>
    </div>
  );
}
