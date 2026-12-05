import type { AnalysisResult, Finding } from "@/types/analysis";

export interface QuoteViolation {
  findingId: string;
  reason: string;
}

export interface QuoteVerification {
  checked: number;
  passed: number;
  violations: QuoteViolation[];
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Enforce the product's core invariant:
 *  - confirmed/unclear findings carry a verbatim substring of the request
 *  - missing findings carry no quote at all
 */
export function verifyFindings(
  request: string,
  findings: Finding[],
): QuoteVerification {
  const violations: QuoteViolation[] = [];
  let checked = 0;
  let passed = 0;

  for (const finding of findings) {
    checked += 1;
    if (finding.status === "missing") {
      if (finding.quote !== null) {
        violations.push({
          findingId: finding.id,
          reason: "Missing findings must not carry a quote.",
        });
      } else {
        passed += 1;
      }
      continue;
    }

    if (!isNonEmptyString(finding.quote)) {
      violations.push({
        findingId: finding.id,
        reason: "Confirmed and unclear findings require a quote.",
      });
      continue;
    }

    if (!request.includes(finding.quote)) {
      violations.push({
        findingId: finding.id,
        reason: `Quote is not a verbatim substring of the request: "${finding.quote}"`,
      });
      continue;
    }

    passed += 1;
  }

  return { checked, passed, violations };
}

export function verifyAnalysis(result: AnalysisResult): QuoteVerification {
  return verifyFindings(result.request, result.findings);
}

/**
 * Structural validation for an analysis. Returns a list of human-readable
 * problems; an empty list means the result is safe to persist and render.
 */
export function validateAnalysisResult(result: AnalysisResult): string[] {
  const problems: string[] = [];
  const quoteReport = verifyAnalysis(result);
  for (const violation of quoteReport.violations) {
    problems.push(`${violation.findingId}: ${violation.reason}`);
  }

  const findingIds = new Set<string>();
  for (const finding of result.findings) {
    if (findingIds.has(finding.id)) {
      problems.push(`Duplicate finding id: ${finding.id}`);
    }
    findingIds.add(finding.id);
  }

  const questionIds = new Set<string>();
  for (const question of result.questions) {
    if (questionIds.has(question.id)) {
      problems.push(`Duplicate question id: ${question.id}`);
    }
    questionIds.add(question.id);
    if (
      question.relatedFindingId !== null &&
      !findingIds.has(question.relatedFindingId)
    ) {
      problems.push(
        `Question ${question.id} references unknown finding ${question.relatedFindingId}`,
      );
    }
  }

  for (const deliverableId of result.defaultChecked) {
    if (!result.deliverables.some((item) => item.id === deliverableId)) {
      problems.push(`defaultChecked references unknown deliverable ${deliverableId}`);
    }
  }

  if (new Set(result.defaultChecked).size !== result.defaultChecked.length) {
    problems.push("defaultChecked contains duplicate ids.");
  }

  return problems;
}
