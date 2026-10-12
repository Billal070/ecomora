"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ALL_COUNTRIES, flagEmoji, searchCountries } from "@/lib/country-codes";

export default function CountryCodeSelect({
  value,
  onChange,
  label,
  searchPlaceholder,
}: {
  value: string;
  onChange: (dial: string) => void;
  label: string;
  searchPlaceholder: string;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  const selected =
    ALL_COUNTRIES.find((c) => c.dial === value) ??
    ALL_COUNTRIES.find((c) => c.iso === "BD") ??
    ALL_COUNTRIES[0];

  const results = useMemo(() => searchCountries(query), [query]);

  useEffect(() => {
    if (!open) return;
    const handlePointer = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open ]);

  useEffect(() => {
    if (open) {
      setQuery("");
      searchRef.current?.focus();
    }
  }, [open ]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={label}
        title={selected.name}
        className="flex h-full min-h-[52px] items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-ink transition-colors hover:border-primary/40 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
      >
        <span aria-hidden="true" className="text-lg leading-none">
          {flagEmoji(selected.iso)}
        </span>
        <span className="text-sm font-semibold">+{selected.dial}</span>
        <svg
          className={`h-4 w-4 text-slate transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
        </svg>
      </button>

      {open ? (
        <div className="absolute left-0 top-full z-30 mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-surface shadow-panel">
          <div className="border-b border-line/70 p-2">
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="w-full rounded-xl bg-pale px-3 py-2 text-sm text-ink placeholder:text-slate/60 focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <ul role="listbox" aria-label={label} className="max-h-60 overflow-y-auto p-1.5">
            {results.length === 0 ? (
              <li className="px-3 py-4 text-center text-sm text-slate">—</li>
            ) : (
              results.map((country) => {
                const active = country.dial === value;
                return (
                  <li key={`${country.iso}-${country.dial}`} role="option" aria-selected={active}>
                    <button
                      type="button"
                      onClick={() => {
                        onChange(country.dial);
                        setOpen(false);
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${
                        active ? "bg-primary/10" : "hover:bg-pale"
                      }`}
                    >
                      <span aria-hidden="true" className="text-lg leading-none">
                        {flagEmoji(country.iso)}
                      </span>
                      <span className="flex-1 truncate text-sm font-medium text-navy">
                        {country.name}
                      </span>
                      <span className="text-xs font-semibold text-slate">+{country.dial}</span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
