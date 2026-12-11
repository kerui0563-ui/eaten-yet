"use client";

import { useParams } from "next/navigation";
import { ErrorState } from "@/components/ErrorState";
import { isLocale } from "@/lib/i18n";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const params = useParams<{ locale: string }>();
  const locale = isLocale(params.locale) ? params.locale : "en";
  return <ErrorState locale={locale} onRetry={reset} />;
}
