"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import {
  ArrowRight,
  GraduationCap,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get("role") === "teacher" ? "teacher" : "student";

  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<"student" | "teacher">(defaultRole);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [batch, setBatch] = useState("Class 12 / JEE");
  const [teacherCode, setTeacherCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login"
          ? { email, password }
          : { name, email, password, role, batch, teacherCode };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        setLoading(false);
        return;
      }
      const target = data.user?.role === "teacher" ? "/teacher" : "/student";
      router.push(target);
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  async function quickDemoLogin(demoEmail: string, demoPassword: string) {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: demoEmail, password: demoPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Demo login failed.");
        setLoading(false);
        return;
      }
      router.push(data.user?.role === "teacher" ? "/teacher" : "/student");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-12 sm:px-6 lg:grid lg:grid-cols-12 lg:items-center">
      {/* Brand Info Panel */}
      <div className="lg:col-span-5 space-y-6">
        <div className="flex items-center gap-4">
          <div className="relative h-20 w-20 overflow-hidden rounded-full border-2 border-amber-400/60 shadow-[0_0_30px_rgba(229,184,75,0.25)]">
            <Image
              src="/logo.jpg"
              alt="Chemistry Club Logo"
              fill
              className="object-cover"
              priority
            />
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold gold-gradient-text">
              CHEMISTRY CLUB
            </h1>
            <p className="text-xs uppercase tracking-widest text-amber-200/70">
              By Anuj Sir
            </p>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-zinc-300">
          Log in to unlock the full{" "}
          <strong className="text-amber-300">Study Material Section</strong>{" "}
          (Notes, Quizzes, and Papers). Teachers can upload materials and check
          student results, while students can view everything and attempt tests.
        </p>

        {/* Quick Demo Access Card */}
        <div className="gold-card rounded-2xl p-5 space-y-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-300">
            Quick Access Demo Accounts
          </div>
          <div className="space-y-2 text-xs text-zinc-300">
            <div className="flex items-center justify-between gap-2 rounded-lg border border-amber-500/20 bg-black/40 p-2.5">
              <div>
                <div className="font-semibold text-amber-200">Teacher (Anuj Sir)</div>
                <div className="text-zinc-400">anuj@chemistryclub.in / Teacher@123</div>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => quickDemoLogin("anuj@chemistryclub.in", "Teacher@123")}
                className="gold-btn rounded-lg px-3 py-1.5 text-xs cursor-pointer"
              >
                Demo Login
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-500/20 bg-black/40 p-2.5">
              <div>
                <div className="font-semibold text-emerald-200">Student (Aarav)</div>
                <div className="text-zinc-400">aarav@student.in / Student@123</div>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => quickDemoLogin("aarav@student.in", "Student@123")}
                className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition cursor-pointer"
              >
                Demo Login
              </button>
            </div>
          </div>
          <p className="text-[11px] text-zinc-500">
            Teacher registration access code:{" "}
            <code className="text-amber-300">ANUJ-SIR-CLUB</code>
          </p>
        </div>
      </div>

      {/* Auth Form Card */}
      <div className="lg:col-span-7">
        <div className="gold-card rounded-2xl p-6 sm:p-8">
          <div className="mb-6 flex rounded-xl border border-amber-500/20 bg-black/40 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition cursor-pointer ${
                mode === "login"
                  ? "bg-amber-500/20 text-amber-200 border border-amber-500/30"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition cursor-pointer ${
                mode === "register"
                  ? "bg-amber-500/20 text-amber-200 border border-amber-500/30"
                  : "text-zinc-400 hover:text-zinc-200"
              }`}
            >
              Create Account
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Account Type
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole("student")}
                      className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition cursor-pointer ${
                        role === "student"
                          ? "border-emerald-400/60 bg-emerald-500/15 text-emerald-200"
                          : "border-zinc-800 bg-zinc-900/60 text-zinc-400"
                      }`}
                    >
                      <GraduationCap className="h-4 w-4" />
                      Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole("teacher")}
                      className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-sm font-semibold transition cursor-pointer ${
                        role === "teacher"
                          ? "border-amber-400/60 bg-amber-500/15 text-amber-200"
                          : "border-zinc-800 bg-zinc-900/60 text-zinc-400"
                      }`}
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Teacher
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
                    />
                  </div>
                </div>

                {role === "student" ? (
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                      Class / Batch
                    </label>
                    <select
                      value={batch}
                      onChange={(e) => setBatch(e.target.value)}
                      className="w-full rounded-xl border border-zinc-800 bg-zinc-950/90 px-4 py-2.5 text-sm text-white focus:border-amber-400/60 focus:outline-none"
                    >
                      <option value="Class 11">Class 11</option>
                      <option value="Class 12 / Board">Class 12 / Board</option>
                      <option value="Class 12 / JEE">Class 12 / JEE</option>
                      <option value="Class 12 / NEET">Class 12 / NEET</option>
                      <option value="B.Sc. Chemistry">B.Sc. Chemistry</option>
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-amber-300">
                      Teacher Access Code
                    </label>
                    <div className="relative">
                      <KeyRound className="absolute left-3.5 top-3 h-4 w-4 text-amber-400" />
                      <input
                        type="text"
                        required
                        value={teacherCode}
                        onChange={(e) => setTeacherCode(e.target.value)}
                        placeholder="Enter Teacher Access Code"
                        className="w-full rounded-xl border border-amber-500/30 bg-zinc-950/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/90 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400/60 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="gold-btn flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm cursor-pointer disabled:opacity-60"
            >
              {loading
                ? "Please wait..."
                : mode === "login"
                  ? "Sign In to Chemistry Club"
                  : `Register as ${role === "teacher" ? "Teacher" : "Student"}`}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 text-center text-xs text-zinc-500">
            <Link href="/" className="hover:text-amber-300">
              &larr; Back to Chemistry Club Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center">
        <Suspense
          fallback={
            <div className="mx-auto py-20 text-sm text-zinc-400">Loading portal...</div>
          }
        >
          <LoginFormContent />
        </Suspense>
      </main>
    </div>
  );
}
