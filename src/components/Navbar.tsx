"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import type { SafeUser } from "@/lib/types";

interface NavbarProps {
  initialUser?: SafeUser | null;
}

export function Navbar({ initialUser }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [fetchedUser, setFetchedUser] = useState<SafeUser | null | undefined>(
    initialUser
  );
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = initialUser !== undefined ? initialUser : fetchedUser;

  useEffect(() => {
    if (initialUser !== undefined) {
      return;
    }
    let mounted = true;
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((data) => {
        if (mounted) setFetchedUser(data.user || null);
      })
      .catch(() => {
        if (mounted) setFetchedUser(null);
      });
    return () => {
      mounted = false;
    };
  }, [initialUser, pathname]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setFetchedUser(null);
    router.push("/login");
    router.refresh();
  }

  const dashboardHref =
    user?.role === "teacher" ? "/teacher" : user ? "/student" : "/login";

  return (
    <header className="sticky top-0 z-50 border-b border-amber-500/20 bg-[#08090d]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative h-11 w-11 overflow-hidden rounded-full border border-amber-400/60 shadow-[0_0_20px_rgba(229,184,75,0.25)]">
            <Image
              src="/logo.jpg"
              alt="Chemistry Club By Anuj Sir Logo"
              fill
              className="object-cover"
              priority
            />
          </div>
          <div>
            <div className="font-display text-lg font-bold tracking-wide gold-gradient-text leading-tight">
              CHEMISTRY CLUB
            </div>
            <div className="text-[11px] font-medium tracking-widest text-amber-200/70 uppercase">
              By Anuj Sir
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2">
          <Link
            href="/"
            className={`rounded-lg px-3.5 py-2 text-sm font-medium transition ${
              pathname === "/"
                ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                : "text-zinc-300 hover:text-amber-200 hover:bg-white/5"
            }`}
          >
            Home
          </Link>
          <Link
            href="/study-material"
            className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
              pathname.startsWith("/study-material")
                ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                : "text-zinc-300 hover:text-amber-200 hover:bg-white/5"
            }`}
          >
            <BookOpen className="h-4 w-4" />
            Study Material
          </Link>

          {user && (
            <Link
              href={dashboardHref}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                pathname.startsWith("/teacher") || pathname.startsWith("/student")
                  ? "bg-amber-500/15 text-amber-300 border border-amber-500/30"
                  : "text-zinc-300 hover:text-amber-200 hover:bg-white/5"
              }`}
            >
              {user.role === "teacher" ? (
                <ShieldCheck className="h-4 w-4 text-amber-400" />
              ) : (
                <LayoutDashboard className="h-4 w-4 text-amber-400" />
              )}
              {user.role === "teacher" ? "Teacher Dashboard" : "Student Dashboard"}
            </Link>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1.5 text-xs">
                {user.role === "teacher" ? (
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                ) : (
                  <GraduationCap className="h-3.5 w-3.5 text-amber-400" />
                )}
                <span className="font-semibold text-amber-100">{user.name}</span>
                <span className="rounded bg-amber-400/20 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-amber-300">
                  {user.role}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs font-semibold text-zinc-200 hover:border-red-500/50 hover:text-red-300 transition cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Logout
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="gold-btn flex items-center gap-2 rounded-lg px-4 py-2 text-sm shadow-lg"
            >
              <LogIn className="h-4 w-4" />
              Login / Join
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden rounded-lg border border-amber-500/30 p-2 text-amber-300"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-amber-500/20 bg-[#0b0c12] px-4 py-4 space-y-2">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm text-zinc-200 hover:bg-amber-500/10"
          >
            Home
          </Link>
          <Link
            href="/study-material"
            onClick={() => setMobileOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm text-zinc-200 hover:bg-amber-500/10"
          >
            Study Material (Notes • Quiz • Paper)
          </Link>
          {user ? (
            <>
              <Link
                href={dashboardHref}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2 text-sm font-semibold text-amber-300 bg-amber-500/10"
              >
                {user.role === "teacher" ? "Teacher Dashboard" : "Student Dashboard"}
              </Link>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="w-full text-left rounded-lg px-3 py-2 text-sm text-red-300 hover:bg-red-500/10"
              >
                Logout ({user.name})
              </button>
            </>
          ) : (
            <Link
              href="/login"
              onClick={() => setMobileOpen(false)}
              className="gold-btn block rounded-lg px-4 py-2.5 text-center text-sm"
            >
              Login / Student & Teacher Portal
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
