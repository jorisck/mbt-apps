"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logout } from "../app/actions/auth";
import { Footer } from "./Footer";

interface AccountShellProps {
  firstName: string;
  lastName: string;
  email: string;
  children: React.ReactNode;
}

const navItems = [
  { href: "/compte", label: "Tableau de bord", icon: "fa-home", exact: true },
  { href: "/compte/demandes", label: "Mes demandes", icon: "fa-list-alt", exact: false },
  { href: "/compte/profil", label: "Mon profil", icon: "fa-user-o", exact: false },
];

export function AccountShell({ firstName, lastName, email, children }: AccountShellProps) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase() || "HC";

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  function isActive(href: string, exact: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand + retour accueil */}
        <div className="flex items-center justify-between gap-2 border-b border-brand-border pb-4 mb-5">
          <Link href="/" className="flex items-center gap-2.5 group" aria-label="Retour à l'accueil Handycab">
            <Image
              src="/logo.png"
              alt="Handycab"
              width={36}
              height={36}
              className="h-9 w-9 object-contain"
              priority
            />
            <span className="text-[13px] font-semibold text-slate-600 group-hover:text-brand-dark transition-colors">
              ← Retour à l’accueil
            </span>
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-brand-border text-brand-dark lg:hidden"
            aria-label="Fermer le menu"
          >
            <i className="fa fa-times" aria-hidden />
          </button>
        </div>

        {/* User summary */}
        <div className="flex items-center gap-3 rounded-2xl bg-brand-surface p-3 mb-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-yellow text-[13px] font-bold text-brand-charcoal">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-bold text-brand-dark">
              {firstName} {lastName}
            </p>
            <p className="truncate text-[11px] text-brand-muted">{email}</p>
          </div>
        </div>

        {/* Navigation */}
        <nav aria-label="Espace compte" className="flex flex-col gap-1">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[14px] font-semibold transition-colors ${
                  active
                    ? "bg-brand-dark text-white"
                    : "text-slate-600 hover:bg-brand-surface hover:text-brand-dark"
                }`}
              >
                <i className={`fa ${item.icon} w-4 text-center`} aria-hidden />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom actions */}
      <div className="mt-6 border-t border-brand-border pt-4 flex flex-col gap-2.5">
        <Link
          href="/demande"
          onClick={() => setDrawerOpen(false)}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-yellow px-4 py-2.5 text-[13px] font-bold text-brand-charcoal transition-colors hover:bg-brand-yellow-dark"
        >
          <i className="fa fa-taxi" aria-hidden />
          Nouvelle demande
        </Link>
        <form action={logout}>
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-brand-border px-4 py-2 text-[13px] font-medium text-slate-600 transition-colors hover:border-brand-dark hover:text-brand-dark"
          >
            <i className="fa fa-sign-out" aria-hidden />
            Déconnexion
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-surface">
      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-brand-border bg-white px-4 lg:hidden">
        <Link href="/" className="flex items-center gap-2" aria-label="Handycab — Retour à l'accueil">
          <Image src="/logo.png" alt="Handycab" width={36} height={36} className="h-9 w-9 object-contain" priority />
          <span className="text-[13px] font-semibold text-slate-600">← Accueil</span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-expanded={drawerOpen}
          aria-controls="account-mobile-drawer"
          aria-label="Ouvrir le menu"
          className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-border text-brand-dark"
        >
          <i className="fa fa-bars" aria-hidden />
        </button>
      </header>

      {/* Mobile slide-over drawer (from right) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" id="account-mobile-drawer">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
            aria-hidden
          />
          <aside className="fixed inset-y-0 right-0 w-72 max-w-[85vw] bg-white p-5 shadow-xl overflow-y-auto">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Desktop layout: content + footer on left, vertical sidebar on far right */}
      <div className="lg:flex lg:min-h-screen">
        <div className="min-w-0 flex-1 flex flex-col">
          <div className="mx-auto w-full max-w-4xl min-h-screen px-4 py-8 sm:px-6 lg:px-10 lg:py-12">
            {children}
          </div>
          <Footer forceShow />
        </div>

        <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0 lg:flex-col lg:border-l lg:border-brand-border lg:bg-white lg:p-6">
          {sidebarContent}
        </aside>
      </div>
    </div>
  );
}
