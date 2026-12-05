import type { BriefField } from "@/types/analysis";

export function buildBriefText(title: string, fields: BriefField[]): string {
  const sections = fields
    .map((field) => `${field.label}\n${field.value.trim()}`)
    .join("\n\n");
  return `${title.trim()}\n\n${sections}`.trim();
}
