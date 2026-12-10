import Link from "next/link";
import type { DemandeOut } from "@mbt/api-client/auth";
import { Icon } from "./Icon";

const STATUS_LABELS: Record<string, string> = {
  pending: "En attente",
  accepted: "Acceptée",
  refused: "Refusée",
  cancelled: "Annulée",
  in_progress: "En cours",
  completed: "Terminée",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800 border-amber-200",
  accepted: "bg-emerald-100 text-emerald-700 border-emerald-200",
  refused: "bg-red-100 text-red-700 border-red-200",
  cancelled: "bg-slate-100 text-slate-600 border-slate-200",
  in_progress: "bg-blue-100 text-blue-700 border-blue-200",
  completed: "bg-brand-surface text-brand-muted border-brand-border",
};

const SERVICE_LABELS: Record<string, string> = {
  pmr: "Taxi PMR",
  vsl: "Transport VSL",
  daily: "Taxi quotidien",
  business: "Taxi entreprise",
};

interface Props {
  firstName: string;
  rides: DemandeOut[];
}

export function UpcomingRidesBanner({ firstName, rides }: Props) {
  return (
    <section className="relative z-30 mx-auto -mt-12 mb-8 max-w-6xl px-6 md:-mt-16">
      <div className="rounded-[24px] border border-brand-border bg-white p-6 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.08),0_1px_3px_rgba(0,0,0,0.03)] sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-yellow/25 text-brand-dark">
              <Icon name="calendar" className="text-[18px]" />
            </div>
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Espace client · Bonjour {firstName}
              </span>
              <h2 className="text-[18px] font-bold tracking-tight text-brand-dark sm:text-[20px]">
                {rides.length > 0
                  ? `Vous avez ${rides.length} course${rides.length > 1 ? "s" : ""} à venir`
                  : "Aucune course à venir pour le moment"}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/compte/demandes"
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-border bg-brand-surface px-4 py-2 text-[13px] font-semibold text-brand-dark transition-colors hover:border-brand-dark hover:bg-white"
            >
              <span>Mes demandes</span>
              <Icon name="arrow" className="text-[11px]" />
            </Link>
            <Link
              href="/demande"
              className="inline-flex items-center gap-1.5 rounded-full bg-brand-yellow px-4 py-2 text-[13px] font-bold text-brand-charcoal shadow-sm transition-all hover:-translate-y-0.5 hover:bg-brand-yellow-dark"
            >
              <span>Nouvelle demande</span>
              <Icon name="arrow" className="text-[11px]" />
            </Link>
          </div>
        </div>

        {rides.length > 0 && (
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {rides.map((ride) => {
              const statusLabel = STATUS_LABELS[ride.status] ?? ride.status;
              const statusColor =
                STATUS_COLORS[ride.status] ??
                "bg-brand-surface text-brand-muted border-brand-border";
              const serviceLabel = SERVICE_LABELS[ride.service] ?? ride.service;
              const pickupAddress =
                (ride.pickup_address as { formatted?: string }).formatted ?? "—";
              const dropoffAddress =
                (ride.dropoff_address as { formatted?: string }).formatted ?? "—";
              const pickupDate = new Date(ride.pickup_at);
              const dateStr = pickupDate.toLocaleDateString("fr-BE", {
                weekday: "short",
                day: "numeric",
                month: "short",
              });
              const timeStr = pickupDate.toLocaleTimeString("fr-BE", {
                hour: "2-digit",
                minute: "2-digit",
              });

              return (
                <Link
                  key={ride.id}
                  href={`/compte/demandes/${ride.id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-brand-border bg-brand-surface p-4 transition-all hover:-translate-y-0.5 hover:border-brand-dark hover:bg-white hover:shadow-md"
                >
                  <div>
                    <div className="mb-3 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-slate-500">
                        {ride.reference}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusColor}`}
                      >
                        {statusLabel}
                      </span>
                    </div>

                    <p className="text-[14px] font-bold text-brand-dark">
                      {serviceLabel} · {dateStr} à {timeStr}
                    </p>

                    <div className="mt-2.5 space-y-1 text-[12px] text-slate-600">
                      <p className="truncate">
                        <span className="font-semibold text-brand-dark">Départ :</span>{" "}
                        {pickupAddress}
                      </p>
                      <p className="truncate">
                        <span className="font-semibold text-brand-dark">Arrivée :</span>{" "}
                        {dropoffAddress}
                      </p>
                    </div>
                  </div>

                  <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold text-brand-accent transition-transform group-hover:translate-x-0.5">
                    <span>Voir les détails</span>
                    <Icon name="arrow" className="text-[10px]" />
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
