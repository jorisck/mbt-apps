"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "../app/actions/auth";

interface AccountNavProps {
  firstName: string;
  lastName: string;
  email: string;
}

const navItems = [
  { href: "/compte", label: "Tableau de bord", icon: "fa-home", exact: true },
  { href: "/compte/demandes", label: "Mes demandes", icon: "fa-list-alt", exact: false },
  { href: "/compte/profil", label: "Mon profil", icon: "fa-user-o", exact: false },
];

export function AccountNav({ firstName, lastName, email }: AccountNavProps) {
  const pathname = usePathname();
  const initials = `${firstName[0] ?? ""}${lastName[0] ?? ""}`.toUpperCase() || "HC";

  function isActive(href: string, exact: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <aside className="w-full lg:w-64 shrink-0">
      <div className="rounded-[24px] border border-brand-border bg-white p-4 shadow-sm">
        {/* User summary */}
        <div className="flex items-center gap-3 border-b border-brand-border pb-4 mb-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-yellow text-[14px] font-bold text-brand-charcoal">
            {initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[14px] font-bold text-brand-dark">
              {firstName} {lastName}
            </p>
            <p className="truncate text-[12px] text-brand-muted">{email}</p>
          </div>
        </div>

        {/* Navigation links */}
        <nav aria-label="Espace compte" className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
          {navItems.map((item) => {
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13px] font-semibold transition-colors ${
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

        {/* Actions */}
        <div className="mt-4 border-t border-brand-border pt-4 flex flex-col gap-2">
          <Link
            href="/demande"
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
    </aside>
  );
}
