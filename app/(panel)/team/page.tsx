"use client";

import { useCallback, useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader, SummaryCard, DataError } from "@/components/panel/ui";
import { useToast } from "@/components/panel/Toast";
import { copyText } from "@/components/panel/copy";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import {
  fetchMyProfile,
  fetchTeamMembers,
  fetchTeamOverview,
  formatUSDT,
  toNumber,
  type TeamMember,
} from "@/lib/supabase/queries";

const LEVELS = [
  { level: 1, rate: "20%" },
  { level: 2, rate: "5%" },
  { level: 3, rate: "2%" },
];

function CopyRow({
  label,
  value,
  onCopy,
}: {
  label: string;
  value: string | null;
  onCopy: () => void;
}) {
  const { t } = useLanguage();
  const hasValue = value !== null;

  return (
    <div className="flex items-center gap-3 py-4 first:pt-2 last:pb-2">
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">{label}</p>
        <p className={`truncate font-mono text-[15px] font-bold tracking-wide ${hasValue ? "text-white" : "text-slate-400"}`}>
          {hasValue ? value : t.panel.team.noData}
        </p>
      </div>
      <button
        type="button"
        onClick={onCopy}
        disabled={!hasValue}
        title={t.panel.team.copy}
        aria-label={`${t.panel.team.copy} ${label}`}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-navy shadow-pill transition-all hover:bg-pale hover:-translate-y-px active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white disabled:hover:translate-y-0"
      >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25" />
          </svg>
        </button>
      </div>
  );
}

export default function TeamPage() {
  const { t } = useLanguage();
  const { push } = useToast();
  const tt = t.panel.team;
  const [openLevel, setOpenLevel] = useState<number | null>(null);

  const [code, setCode] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [stats, setStats] = useState<Record<number, { count: number; commission: number }>>({});
  const [statsError, setStatsError] = useState(false);
  const [members, setMembers] = useState<Record<number, TeamMember[]>>({});
  const [membersLoading, setMembersLoading] = useState(false);
  const [membersError, setMembersError] = useState(false);
  const [statsLoaded, setStatsLoaded] = useState(false);
  const [statsFetching, setStatsFetching] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        if (!isSupabaseConfigured()) return;
        const supabase = createClient();
        const { profile } = await fetchMyProfile(supabase);
        if (cancelled) return;
        if (profile?.referral_code) {
          setCode(profile.referral_code);
          try {
            setLink(`${window.location.origin}/register?ref=${profile.referral_code}`);
          } catch {
            setLink(`/register?ref=${profile.referral_code}`);
          }
        }
        try {
          if (!cancelled) setStatsFetching(true);
          const overview = await fetchTeamOverview(supabase);
          if (cancelled) return;
          setStatsLoaded(true);
          const mapped: Record<number, { count: number; commission: number }> = {};
          for (const row of overview) {
            mapped[row.level] = {
              count: Math.round(toNumber(row.member_count)),
              commission: toNumber(row.commission_total),
            };
          }
          setStats(mapped);
        } catch {
          if (!cancelled) setStatsError(true);
        } finally {
          if (!cancelled) setStatsFetching(false);
        }
      } catch {
        if (!cancelled) setStatsError(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (openLevel === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenLevel(null);
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [openLevel ]);

  const loadMembers = useCallback(
    async (level: number) => {
      if (members[level] || !isSupabaseConfigured()) return;
      setMembersLoading(true);
      setMembersError(false);
      try {
        const supabase = createClient();
        const rows = await fetchTeamMembers(supabase, level);
        setMembers((prev) => ({ ...prev, [level]: rows }));
      } catch {
        setMembersError(true);
      } finally {
        setMembersLoading(false);
      }
    },
    [members]
  );

  const openDetails = (level: number) => {
    setOpenLevel(level);
    setMembersError(false);
    void loadMembers(level);
  };

  const handleCopy = async (value: string | null) => {
    if (!value) return;
    const ok = await copyText(value);
    push(ok ? t.panel.toast.copied : t.panel.toast.copyFailed, ok ? "success" : "error");
  };

  const levelTints = [
    "from-primary to-primary-dark shadow-primary/30",
    "from-secondary to-primary shadow-secondary/30",
    "from-accent to-accent/70 shadow-accent/30",
  ];

  const modalMembers = openLevel !== null ? members[openLevel] : undefined;

  return (
    <div>
      <PageHeader eyebrow={tt.eyebrow} title={tt.title} subtitle={tt.subtitle} />

      {statsError ? <DataError /> : null}

      <div className="grid grid-cols-2 gap-3 mb-5">
        <SummaryCard
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          }
          label={tt.teamSize}
          value={
            statsLoaded && !statsError
              ? String((stats[1]?.count ?? 0) + (stats[2]?.count ?? 0) + (stats[3]?.count ?? 0))
              : "—"
          }
          tint="from-primary to-primary-dark shadow-primary/30"
          loading={statsFetching && !statsError}
          compact
        />
        <SummaryCard
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25m0-11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125m16.5 0v11.25m0-11.25v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125v-11.25" />
            </svg>
          }
          label={tt.commission}
          value={
            statsLoaded && !statsError
              ? formatUSDT(
                  (stats[1]?.commission ?? 0) + (stats[2]?.commission ?? 0) + (stats[3]?.commission ?? 0)
                )
              : "— USDT"
          }
          tint="from-accent to-accent/70 shadow-accent/30"
          loading={statsFetching && !statsError}
          compact
        />
      </div>

      <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#1e3a8a] via-navy to-[#0b1120] shadow-panel px-5 sm:px-7 pt-3 pb-3 mb-5">
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 via-transparent to-secondary/25" />
        <div className="absolute -top-20 -right-20 h-60 w-60 rounded-full bg-gradient-to-bl from-primary/50 to-transparent blur-3xl" />
        <div className="absolute -bottom-24 -left-16 h-52 w-52 rounded-full bg-gradient-to-tr from-secondary/25 to-transparent blur-3xl" />
        <div className="absolute inset-0 dot-grid-light opacity-20 [mask-image:radial-gradient(ellipse_70%_60%_at_50%_20%,black,transparent)]" />
        <div className="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-secondary/60 to-transparent" />
        <div className="relative divide-y divide-white/10">
          <CopyRow label={tt.inviteCode} value={code} onCopy={() => handleCopy(code)} />
          <CopyRow label={tt.referralLink} value={link} onCopy={() => handleCopy(link)} />
        </div>
        <div className="absolute inset-x-8 bottom-0 h-px bg-gradient-to-r from-transparent via-secondary/40 to-transparent" />
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {LEVELS.map((item, i) => {
          const stat = stats[item.level];
          return (
            <div
              key={item.level}
              className="relative overflow-hidden rounded-[1.5rem] border border-white bg-white/90 shadow-card-elevated p-4 sm:p-5 backdrop-blur-sm transition-all duration-300 hover:shadow-panel hover:-translate-y-1"
            >
              <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
              <div className="flex items-center justify-between mb-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${levelTints[i]} text-white shadow-md`}>
                  <span className="text-lg font-extrabold">L{item.level}</span>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                  {item.rate} {tt.commissionLabel}
                </span>
              </div>
              <h3 className="text-base font-bold text-navy mb-3">
                {tt.level} {item.level}
              </h3>
              <div className="space-y-2 mb-4">
                <div className="flex items-center justify-between rounded-xl bg-pale/70 px-3 py-2">
                  <span className="text-xs font-semibold text-slate">{tt.levelTeamSize}</span>
                  <span className="text-sm font-bold text-navy">
                    {statsLoaded && !statsError ? stat?.count ?? 0 : "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-pale/70 px-3 py-2">
                  <span className="text-xs font-semibold text-slate">{tt.levelCommission}</span>
                  <span className="text-sm font-bold text-navy">
                    {statsLoaded && !statsError ? formatUSDT(stat?.commission ?? 0) : "— USDT"}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => openDetails(item.level)}
                className="btn-secondary w-full !py-2.5"
              >
                {tt.viewDetails}
              </button>
            </div>
          );
        })}
      </div>

      {openLevel !== null && (
        <div
          className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-navy/60 backdrop-blur-sm p-4 animate-fade-in"
          onClick={() => setOpenLevel(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`${tt.level} ${openLevel}`}
        >
          <div
            className="w-full max-w-lg rounded-[1.75rem] border border-white bg-surface shadow-panel p-6 sm:p-8 animate-fade-up max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 mb-1">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-primary mb-1">
                  {LEVELS[openLevel - 1].rate} {tt.commissionRateLabel}
                </p>
                <h2 className="text-xl font-bold text-navy">
                  {tt.level} {openLevel}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpenLevel(null)}
                aria-label={tt.close}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-pale text-slate hover:text-navy hover:bg-line transition-colors"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {membersLoading ? (
              <div className="py-10 space-y-3" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="h-12 rounded-xl bg-pale animate-pulse-soft" />
                ))}
              </div>
            ) : membersError ? (
              <div className="py-6">
                <DataError />
              </div>
            ) : !modalMembers || modalMembers.length === 0 ? (
              <div className="text-center py-10">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/15 to-secondary/10 text-primary">
                  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                  </svg>
                </div>
                <h3 className="text-base font-bold text-navy mb-1">{tt.noMembers}</h3>
                <p className="text-sm text-slate leading-relaxed">{tt.noMembersDesc}</p>
              </div>
            ) : (
              <div className="overflow-x-auto -mx-2 px-2">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs uppercase tracking-wider text-slate">
                      <th className="py-2 pr-3 font-bold">{tt.memberId}</th>
                      <th className="py-2 pr-3 font-bold">{tt.memberName}</th>
                      <th className="py-2 pr-3 font-bold">{tt.joined}</th>
                      <th className="py-2 font-bold text-right">{tt.memberCommission}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {modalMembers.map((member) => (
                      <tr key={member.member_id} className="border-t border-line/70">
                        <td className="py-3 pr-3 font-mono font-semibold text-navy">
                          {member.member_no != null && Number.isFinite(Number(member.member_no))
                            ? String(member.member_no)
                            : `${member.member_id.slice(0, 8)}…`}
                        </td>
                        <td className="py-3 pr-3 text-navy">
                          {member.display_name ?? "—"}
                        </td>
                        <td className="py-3 pr-3 text-slate">
                          {new Date(member.joined_at).toLocaleDateString()}
                        </td>
                        <td className="py-3 text-right font-semibold text-navy">
                          {formatUSDT(toNumber(member.commission_total))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
