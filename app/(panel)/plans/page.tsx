"use client";

import { useLanguage } from "@/components/LanguageProvider";
import { PageHeader, ComingSoon } from "@/components/panel/ui";

export default function PlansPage() {
  const { t } = useLanguage();

  return (
    <div>
      <PageHeader
        eyebrow={t.panel.plans.eyebrow}
        title={t.panel.plans.title}
        subtitle={t.panel.plans.subtitle}
      />
      <ComingSoon />
    </div>
  );
}
