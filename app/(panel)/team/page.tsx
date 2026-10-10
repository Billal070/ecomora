"use client";

import { useEffect, useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader, SummaryCard } from "@/components/panel/ui";
import { useToast } from "@/components/panel/Toast";
import { copyText } from "@/components/panel/copy";

const LEVELS = [
  { level: 1, rate: "20%" },
  { level: 2, rate: "5%" },
  { level: 3, rate: "2%" },
];

interface Member {
  id: string;
  name: string;
  joined: string;
  commission: string;
}

const levelMembers: Record<number, Member[]> = { 1: [], 2: [], 3: [] };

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
    <div className="rounded-2xl border border-line/70 bg-white p-4">
      <p className="text-xs font-bold uppercase tracking-wider text-slate mb-2">{label}</p>
      <div className="flex items-center gap-3">
        <p className={`flex-1 truncate font-mono text-sm font-semibold ${hasValue ? "text-navy" : "text-slate/60"}`}>
          {hasValue ? value : t.panel.team.noData}
        </p>
        <button
          type="button"
          onClick={onCopy}
          disabled={!hasValue}
          title={t.panel.team.copy}
          aria-label={`${t.panel.team.copy} ${label}`}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-all hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-primary/10 disabled:hover:text-primary"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 01-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75a9.06 9.06 0 011.5.124m7.5 10.376h3.375c.621 0 1.125-.504 1.125-1.125V11.25c0-4.46-3.243-8.161-7.5-8.876a9.06 9.06 0 00-1.5-.124H9.375c-.621 0-1.125.504-1.125 1.125v3.5m7.5 10.375H9.375a1.125 1.125 0 01-1.125-1.125v-9.25" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function TeamPage() {
  const { t } = useLanguage();
  const { push } = useToast();
  const tt = t.panel.team;
  const [openLevel, setOpenLevel] = useState<number | null>(null);

  const inviteCode: string | null = null;
  const referralLink: string | null = null;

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

  return (
    <div>
      <PageHeader eyebrow={tt.eyebrow} title={tt.title} subtitle={tt.subtitle} />

      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <SummaryCard
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
            </svg>
          }
          label={tt.teamSize}
          value="—"
          tint="from-primary to-primary-dark shadow-primary/30"
        />
        <SummaryCard
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18.75a60.68 60.68 0 0121.75 0M2.25 18.75a60.68 60.68 0 0121.75 0M2.25 18.75V6.375c0-.621.504-1.125 1.125-1.125h19.5c.621 0 1.125.504 1.125 1.125v12.375m-21.75 0a48.774 48.774 0 0110.125-2.25m2.625 2.25a48.774 48.774 0 0010.125-2.25" />
            </svg>
          }
          label={tt.commission}
          value="— USDT"
          tint="from-accent to-accent/70 shadow-accent/30"
        />
      </div>

      <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-navy via-[#16233f] to-[#1e3a8a] shadow-panel p-6 sm:p-8 mb-6">
        <div className="absolute inset-0 dot-grid-light opacity-20 [mask-image:radial-gradient(ellipse_70%_70%_at_50%_20%,black,transparent)]" />
        <div className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-gradient-to-bl from-primary/40 to-transparent blur-3xl" />
        <div className="relative grid sm:grid-cols-2 gap-4">
          <CopyRow label={tt.inviteCode} value={inviteCode} onCopy={() => handleCopy(inviteCode)} />
          <CopyRow label={tt.referralLink} value={referralLink} onCopy={() => handleCopy(referralLink)} />
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        {LEVELS.map((item, i) => (
          <div
            key={item.level}
            className="relative overflow-hidden rounded-[1.5rem] border border-white bg-white/90 shadow-card-elevated p-5 sm:p-6 backdrop-blur-sm transition-all duration-300 hover:shadow-panel hover:-translate-y-1"
          >
            <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
            <div className="flex items-center justify-between mb-4">
              <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${levelTints[i]} text-white shadow-md`}>
                <span className="text-lg font-extrabold">L{item.level}</span>
              </div>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                {item.rate} {tt.proposed}
              </span>
            </div>
            <h3 className="text-base font-bold text-navy mb-3">
              {tt.level} {item.level}
            </h3>
            <div className="space-y-2 mb-5">
              <div className="flex items-center justify-between rounded-xl bg-pale/70 px-3 py-2">
                <span className="text-xs font-semibold text-slate">{tt.levelTeamSize}</span>
                <span className="text-sm font-bold text-navy">—</span>
              </div>
              <div className="flex items-center justify-between rounded-xl bg-pale/70 px-3 py-2">
                <span className="text-xs font-semibold text-slate">{tt.levelCommission}</span>
                <span className="text-sm font-bold text-navy">— USDT</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpenLevel(item.level)}
              className="btn-secondary w-full !py-2.5"
            >
              {tt.viewDetails}
            </button>
          </div>
        ))}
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
                  {LEVELS[openLevel - 1].rate} {tt.rateSuffix}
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

            {levelMembers[openLevel].length === 0 ? (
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
                    {levelMembers[openLevel].map((member) => (
                      <tr key={member.id} className="border-t border-line/70">
                        <td className="py-3 pr-3 font-mono font-semibold text-navy">{member.id}</td>
                        <td className="py-3 pr-3 text-navy">{member.name}</td>
                        <td className="py-3 pr-3 text-slate">{member.joined}</td>
                        <td className="py-3 text-right font-semibold text-navy">{member.commission}</td>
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
