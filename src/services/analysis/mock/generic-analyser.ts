import type {
  AnalysisResult,
  BriefField,
  ClarificationQuestion,
  Deliverable,
  Finding,
  FindingCategory,
  QuestionPriority,
} from "@/types/analysis";
import { hashString, normaliseWhitespace, titleCase } from "@/lib/utils";

type ProjectType = "website" | "mobile" | "ecommerce" | "branding" | "generic";

interface ConfirmedRule {
  id: string;
  statement: string;
  pattern: RegExp;
  category: FindingCategory;
}

interface DesignTerm {
  term: string;
  detail: string;
}

interface MissingTemplate {
  id: string;
  statement: string;
  detail: string;
  category: FindingCategory;
  priority: QuestionPriority;
  question: string;
  reason: string;
}

const DESIGN_TERMS: DesignTerm[] = [
  {
    term: "modern",
    detail:
      "Visual style, colour direction, and layout preferences are undefined.",
  },
  {
    term: "premium",
    detail:
      "Design expectations, photography needs, and brand polish level are undefined.",
  },
  {
    term: "sleek",
    detail: "Visual language, motion, and brand level are undefined.",
  },
  {
    term: "minimal",
    detail: "The intended level of visual restraint and content density is undefined.",
  },
  {
    term: "clean",
    detail: "The specific visual standard and reference points are undefined.",
  },
  {
    term: "user-friendly",
    detail: "Usability expectations, devices, and accessibility needs are undefined.",
  },
  {
    term: "professional",
    detail: "The expected production quality and brand standard are undefined.",
  },
  {
    term: "high-end",
    detail: "The expected production quality and brand standard are undefined.",
  },
  {
    term: "luxury",
    detail: "The expected production quality and brand standard are undefined.",
  },
  {
    term: "warm",
    detail: "Brand assets, photography direction, and typography are undefined.",
  },
  {
    term: "handmade",
    detail: "Brand assets, photography direction, and typography are undefined.",
  },
  {
    term: "stunning",
    detail: "The visual outcome described is subjective and needs references.",
  },
  {
    term: "beautiful",
    detail: "The visual outcome described is subjective and needs references.",
  },
  {
    term: "engaging",
    detail: "The interaction and content goals behind this are undefined.",
  },
  {
    term: "intuitive",
    detail: "Usability benchmarks and target user experience are undefined.",
  },
  {
    term: "seamless",
    detail: "The specific integration or flow that must feel uninterrupted is undefined.",
  },
  {
    term: "scalable",
    detail: "Expected traffic, data volume, and growth horizon are undefined.",
  },
  {
    term: "robust",
    detail: "Reliability, security, and performance targets are undefined.",
  },
  {
    term: "fast",
    detail: "Performance targets and the devices that matter are undefined.",
  },
  {
    term: "secure",
    detail: "The security standard and compliance requirements are undefined.",
  },
  {
    term: "world-class",
    detail: "The reference standard behind this expectation is undefined.",
  },
];

const CONFIRMED_RULES: ConfirmedRule[] = [
  {
    id: "c_mobile",
    statement: "Mobile application requested",
    pattern: /\b(mobile app|ios app|android app|app for (?:my|our|the))\b/i,
    category: "deliverable",
  },
  {
    id: "c_ecommerce",
    statement: "Online store requested",
    pattern:
      /\b(online store|e-?commerce|shopify|woocommerce|sell (?:products|items|online)|storefront)\b/i,
    category: "deliverable",
  },
  {
    id: "c_website",
    statement: "Website requested",
    pattern: /\b(website|web site|landing page|web presence)\b/i,
    category: "deliverable",
  },
  {
    id: "c_branding",
    statement: "Brand identity work requested",
    pattern: /\b(logo|brand identity|branding|visual identity|rebrand)\b/i,
    category: "deliverable",
  },
  {
    id: "c_booking",
    statement: "Booking capability required",
    pattern: /\b(book(?:ing)?|reserve|reservation|appointments?)\b/i,
    category: "feature",
  },
  {
    id: "c_payments",
    statement: "Payment capability required",
    pattern: /\b(card payments?|payments?|stripe|paypal|checkout|billing)\b/i,
    category: "feature",
  },
  {
    id: "c_menu",
    statement: "Menu display required",
    pattern: /\bmenu\b/i,
    category: "deliverable",
  },
  {
    id: "c_contact",
    statement: "Contact functionality required",
    pattern: /\bcontact\b/i,
    category: "feature",
  },
  {
    id: "c_responsive",
    statement: "Responsive mobile experience requested",
    pattern: /\b(responsive|mobile[- ]friendly|work on mobile|tablet)\b/i,
    category: "constraint",
  },
  {
    id: "c_shipping",
    statement: "Shipping or delivery required",
    pattern: /\b(ship(?:ping|ped)?|delivery|deliver)\b/i,
    category: "logistics",
  },
  {
    id: "c_cms",
    statement: "Content management required",
    pattern:
      /\b(cms|content management|update (?:the )?(?:content|menu|products))\b/i,
    category: "feature",
  },
  {
    id: "c_seo",
    statement: "Search visibility requested",
    pattern: /\b(seo|search engine optimi[sz]ation)\b/i,
    category: "feature",
  },
  {
    id: "c_analytics",
    statement: "Analytics or reporting required",
    pattern: /\b(analytics|tracking|reporting)\b/i,
    category: "feature",
  },
  {
    id: "c_integration",
    statement: "Third-party integration mentioned",
    pattern: /\b(integrat\w*|\bapi\b|crm|existing system)\b/i,
    category: "feature",
  },
  {
    id: "c_multilingual",
    statement: "Multilingual support requested",
    pattern: /\b(multilingual|multi-language|translation|locali[sz]ation)\b/i,
    category: "feature",
  },
  {
    id: "c_admin",
    statement: "Admin or back-office access requested",
    pattern: /\b(admin|back office|backoffice|dashboard access)\b/i,
    category: "feature",
  },
  {
    id: "c_blog",
    statement: "Blog or news section requested",
    pattern: /\bblog\b/i,
    category: "deliverable",
  },
  {
    id: "c_social",
    statement: "Social media integration mentioned",
    pattern: /\b(instagram|facebook|social media)\b/i,
    category: "feature",
  },
];

const BASE_MISSING_TEMPLATES: MissingTemplate[] = [
  {
    id: "budget",
    statement: "Budget range",
    detail: "Prevents over-scoping beyond what the client can fund.",
    category: "constraint",
    priority: "high",
    question: "Do you have an approximate budget range in mind for this project?",
    reason: "Aligns scope and quality with the available budget.",
  },
  {
    id: "timeline",
    statement: "Target launch date",
    detail: "No specific date, milestone schedule, or urgency driver is stated.",
    category: "timeline",
    priority: "high",
    question:
      "What target launch date are you working towards, and is there a fixed deadline driving it?",
    reason: "Sets realistic milestones and resourcing expectations.",
  },
  {
    id: "acceptance",
    statement: "Acceptance criteria",
    detail: "Defines how final sign-off and launch approval will be measured.",
    category: "acceptance",
    priority: "high",
    question:
      "How will you decide the project is complete, and who signs off the final delivery?",
    reason: "Prevents disagreement about what counts as done.",
  },
  {
    id: "content",
    statement: "Content ownership",
    detail: "Clarifies who supplies copy, images, and product or service data.",
    category: "content",
    priority: "medium",
    question:
      "Who will provide the content, copy, and imagery, and when will it be ready?",
    reason: "Content delays commonly block launch.",
  },
  {
    id: "hosting",
    statement: "Hosting & domain responsibilities",
    detail:
      "Establishes who purchases, configures, and pays for hosting and domain renewal.",
    category: "logistics",
    priority: "low",
    question:
      "Do you already own a domain and hosting, or should I include setup and renewal costs?",
    reason: "Clarifies infrastructure ownership and recurring costs.",
  },
  {
    id: "maintenance",
    statement: "Post-launch maintenance",
    detail: "Ongoing support, updates, and ownership after launch are not defined.",
    category: "logistics",
    priority: "low",
    question: "Do you need ongoing maintenance and support after launch?",
    reason: "Defines the handover boundary and recurring commitment.",
  },
];

const WEBSITE_MISSING: MissingTemplate[] = [
  {
    id: "pages",
    statement: "Number of pages",
    detail: "Determines site architecture, navigation, and total build effort.",
    category: "deliverable",
    priority: "medium",
    question:
      "Which pages do you need, and is this a single-page or multi-page site?",
    reason: "Establishes site architecture and build effort.",
  },
  {
    id: "design_references",
    statement: "Visual references",
    detail: "The intended style has not been anchored to examples or brand assets.",
    category: "constraint",
    priority: "medium",
    question: "Could you share 2–3 websites whose look and feel you like?",
    reason: "Turns subjective style words into a concrete direction.",
  },
  {
    id: "contact_method",
    statement: "Contact method",
    detail:
      "Defines whether contact means a form, email link, phone number, or map.",
    category: "feature",
    priority: "low",
    question:
      "How should visitors contact you: a form, email, phone number, or map?",
    reason: "Clarifies the contact integration and where enquiries go.",
  },
];

const MOBILE_MISSING: MissingTemplate[] = [
  {
    id: "platforms",
    statement: "Supported platforms",
    detail:
      "Determines whether to build for iOS, Android, or both, and the review process.",
    category: "constraint",
    priority: "high",
    question:
      "Should the app launch on both iOS and Android, or is one platform the priority?",
    reason: "Determines build scope, store review overhead, and budget.",
  },
  {
    id: "booking_rules",
    statement: "Booking rules & capacity",
    detail:
      "Schedules, cancellation windows, waitlists, and capacity limits are undefined.",
    category: "feature",
    priority: "medium",
    question:
      "How should booking work: schedules, cancellation windows, waitlists, and capacity?",
    reason: "Defines the core flow and its edge cases.",
  },
  {
    id: "membership_integration",
    statement: "Existing system integration",
    detail:
      "The source of member or customer data and its API availability are undefined.",
    category: "logistics",
    priority: "medium",
    question:
      "Which system currently holds member data, and does it have an API we can connect to?",
    reason: "Determines integration effort and data ownership.",
  },
  {
    id: "app_store",
    statement: "App store ownership",
    detail:
      "Apple and Google developer accounts, fees, and release ownership are undefined.",
    category: "logistics",
    priority: "low",
    question:
      "Do you already have Apple and Google developer accounts, and who manages releases?",
    reason: "Clarifies ownership and ongoing maintenance responsibility.",
  },
];

const ECOMMERCE_MISSING: MissingTemplate[] = [
  {
    id: "platform",
    statement: "Store platform",
    detail: "The platform and hosting model have not been chosen.",
    category: "constraint",
    priority: "medium",
    question:
      "Do you have a preferred store platform, or should I recommend one for this budget?",
    reason: "Platform choice drives cost, timeline, and maintainability.",
  },
  {
    id: "product_content",
    statement: "Product photography & copy",
    detail:
      "The supplier and readiness of product images, descriptions, and prices are undefined.",
    category: "content",
    priority: "high",
    question:
      "Who will provide the product photos, descriptions, and prices, and when will they be ready?",
    reason: "Product content is on the launch critical path.",
  },
  {
    id: "shipping_returns",
    statement: "Shipping rates & returns policy",
    detail:
      "Delivery charges, packaging, and the returns process are not defined.",
    category: "logistics",
    priority: "high",
    question:
      "What delivery charges and returns policy should the store show at checkout?",
    reason: "Shipping rules affect checkout setup and customer expectations.",
  },
  {
    id: "tax",
    statement: "Tax & invoicing",
    detail: "Tax display, registration, and invoice requirements are undefined.",
    category: "logistics",
    priority: "medium",
    question:
      "Are you tax registered, and do you need automated invoices with each order?",
    reason: "Determines tax display and invoicing setup.",
  },
];

const BRANDING_MISSING: MissingTemplate[] = [
  {
    id: "formats",
    statement: "Deliverable file formats",
    detail: "The required logo and brand asset formats are undefined.",
    category: "deliverable",
    priority: "medium",
    question:
      "Which file formats and brand assets do you need (for example, logo variants, colours, and type)?",
    reason: "Defines the deliverable set and handover.",
  },
  {
    id: "guidelines",
    statement: "Brand usage guidelines",
    detail: "The need for a usage guide and its depth are undefined.",
    category: "deliverable",
    priority: "medium",
    question: "Do you need written brand usage guidelines alongside the assets?",
    reason: "Defines whether the engagement includes a guideline document.",
  },
  {
    id: "revisions",
    statement: "Revision rounds",
    detail: "The number of concept directions and revision rounds is undefined.",
    category: "constraint",
    priority: "medium",
    question:
      "How many concept directions and revision rounds should the project include?",
    reason: "Sets expectations for review cycles and scope.",
  },
  {
    id: "ownership",
    statement: "Intellectual property ownership",
    detail: "Ownership and transfer of final brand assets are undefined.",
    category: "logistics",
    priority: "low",
    question:
      "Who will own the final brand assets, and do you need a written transfer of rights?",
    reason: "Clarifies usage rights and handover.",
  },
];

const GENERIC_MISSING: MissingTemplate[] = [
  {
    id: "scope",
    statement: "Detailed scope boundaries",
    detail:
      "The request does not list what is included and excluded from the engagement.",
    category: "deliverable",
    priority: "medium",
    question:
      "What is explicitly in scope for this project, and what should be excluded?",
    reason: "Defines the boundary of the engagement before quoting.",
  },
];

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Expand a match into a readable clause that is still a verbatim substring. */
function clauseAt(text: string, index: number, length: number): string {
  const boundaries = new Set([".", ",", ";", "!", "?", "\n"]);
  let start = index;
  while (start > 0 && !boundaries.has(text[start - 1] ?? "")) start -= 1;
  let end = index + length;
  while (end < text.length && !boundaries.has(text[end] ?? "")) end += 1;
  let quote = text.slice(start, end).trim();
  quote = quote.replace(/^[\s\-–—•]+/, "").replace(/[\s\-–—]+$/, "").trim();
  return quote || text.slice(index, index + length).trim();
}

function matchWord(text: string, term: string): { index: number; length: number } | null {
  const pattern = new RegExp(`(^|[^a-z0-9])(${escapeRegExp(term)})([^a-z0-9]|$)`, "i");
  const match = pattern.exec(text);
  if (!match) return null;
  const prefixLength = match[1]?.length ?? 0;
  const length = match[2]?.length ?? 0;
  return { index: match.index + prefixLength, length };
}

function detectProjectType(text: string): ProjectType {
  if (/\b(mobile app|ios app|android app|app store|play store)\b/i.test(text)) {
    return "mobile";
  }
  if (
    /\b(online store|e-?commerce|shopify|woocommerce|sell (?:products|items|online)|storefront)\b/i.test(
      text,
    )
  ) {
    return "ecommerce";
  }
  if (/\b(logo|brand identity|branding|visual identity|rebrand)\b/i.test(text)) {
    return "branding";
  }
  if (/\b(website|web site|landing page|web presence)\b/i.test(text)) {
    return "website";
  }
  return "generic";
}

function typeLabel(type: ProjectType): string {
  switch (type) {
    case "website":
      return "Website";
    case "mobile":
      return "Mobile App";
    case "ecommerce":
      return "Online Store";
    case "branding":
      return "Brand Identity";
    default:
      return "Project";
  }
}

function detectIndustry(text: string): string | null {
  const patterns: RegExp[] = [
    /\b(?:for|at|of)\s+(?:my|our|a|an|the)\s+([a-z][a-z0-9&'\- ]{2,42}?)(?=[.,;!?]|\s+(?:and|that|which|to|so|but|with|where|it|we|they)\b|$)/i,
    /\b(?:we|i)\s+(?:run|own|operate)\s+(?:a|an|the|my|our)?\s*([a-z][a-z0-9&'\- ]{2,42}?)(?=[.,;!?]|\s+(?:and|that|which|to|so|but|with|where)\b|$)/i,
  ];
  for (const pattern of patterns) {
    const match = pattern.exec(text);
    const raw = match?.[1]?.trim();
    if (raw) {
      const cleaned = raw
        .replace(/^(small|local|new|independent|boutique)\s+/i, "")
        .trim();
      if (cleaned.length >= 3) return cleaned;
    }
  }
  return null;
}

function articleFor(value: string): string {
  return /^[aeiou]/i.test(value) ? "an" : "a";
}

function idSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 32);
}

function detectBudget(text: string): {
  stated: boolean;
  mentioned: boolean;
  quote: string | null;
} {
  const currency =
    /(?:[$£€]\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:k|thousand))?|\b\d[\d,]*\s?(?:gbp|usd|eur|dollars?|pounds?|euros?)\b)/i;
  const match = currency.exec(text);
  if (match) {
    return {
      stated: true,
      mentioned: true,
      quote: clauseAt(text, match.index, match[0].length),
    };
  }
  const mention = /\bbudget\b/i.exec(text);
  if (mention) {
    return {
      stated: false,
      mentioned: true,
      quote: clauseAt(text, mention.index, mention[0].length),
    };
  }
  return { stated: false, mentioned: false, quote: null };
}

function detectTimeline(text: string): {
  stated: boolean;
  vague: boolean;
  quote: string | null;
  statement: string;
} {
  const specific =
    /\b(?:in|within|by|before|over|inside)\s+(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve)\s+(?:days?|weeks?|months?)\b|\b\d{1,2}\s+(?:january|february|march|april|may|june|july|august|september|october|november|december)\b|\b(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+\d{4}\b|\bdeadline\b/i.exec(
      text,
    );
  if (specific) {
    return {
      stated: true,
      vague: false,
      quote: clauseAt(text, specific.index, specific[0].length),
      statement: "Delivery timeline stated",
    };
  }
  const vague =
    /\b(as soon as possible|asap|urgent(?:ly)?|end of (?:the )?(?:month|quarter)|soon)\b/i.exec(
      text,
    );
  if (vague) {
    const raw = vague[0];
    const label =
      /asap/i.test(raw) && !/as soon as possible/i.test(raw)
        ? "As soon as possible"
        : titleCase(raw.replace(/\s+/g, " ").trim());
    return {
      stated: false,
      vague: true,
      quote: clauseAt(text, vague.index, vague[0].length),
      statement: `"${label}"`,
    };
  }
  return { stated: false, vague: false, quote: null, statement: "" };
}

function missingTemplatesFor(type: ProjectType): MissingTemplate[] {
  switch (type) {
    case "website":
      return [...BASE_MISSING_TEMPLATES, ...WEBSITE_MISSING];
    case "mobile":
      return [...BASE_MISSING_TEMPLATES, ...MOBILE_MISSING];
    case "ecommerce":
      return [...BASE_MISSING_TEMPLATES, ...ECOMMERCE_MISSING];
    case "branding":
      return [...BASE_MISSING_TEMPLATES, ...BRANDING_MISSING];
    default:
      return [...BASE_MISSING_TEMPLATES, ...GENERIC_MISSING];
  }
}

function shouldAddMissing(
  template: MissingTemplate,
  text: string,
  options: {
    type: ProjectType;
    budgetStated: boolean;
    budgetMentioned: boolean;
    timelineStated: boolean;
    timelineVague: boolean;
    hasDesignUnclear: boolean;
    hasConfirmedContact: boolean;
    hasBooking: boolean;
  },
): boolean {
  switch (template.id) {
    case "budget":
      return !options.budgetStated && !options.budgetMentioned;
    case "timeline":
      return !options.timelineStated && !options.timelineVague;
    case "acceptance":
      return !/\b(acceptance|sign[- ]?off|success criteria|definition of done)\b/i.test(
        text,
      );
    case "content":
      return !/\b(provide (?:the )?(?:content|copy|images|photos|data)|content (?:is|will be) (?:provided|ready)|we will (?:send|provide)|i will (?:send|provide))\b/i.test(
        text,
      );
    case "hosting":
      return !/\b(domain|hosting|deploy|deployment)\b/i.test(text);
    case "maintenance":
      return !/\b(maintain|maintenance|ongoing support|support after)\b/i.test(text);
    case "pages":
      return !/\b(single[- ]page|multi[- ]page|\d+\s+pages?)\b/i.test(text);
    case "design_references":
      return !options.hasDesignUnclear && !/\b(reference|inspiration|brand guide|brand assets|brand colours?)\b/i.test(text);
    case "contact_method":
      return (
        options.hasConfirmedContact &&
        !/\b(form|email|phone|map|whatsapp|calendly|booking link)\b/i.test(text)
      );
    case "platforms":
      return !/\b(ios|android|both platforms|native app)\b/i.test(text);
    case "booking_rules":
      return (
        options.hasBooking &&
        !/\b(cancel|cancellation|waitlist|waiting list|capacity|class schedule)\b/i.test(
          text,
        )
      );
    case "membership_integration":
      return (
        /\b(members?|membership|customers?)\b/i.test(text) &&
        !/\b(api|existing system|integration|membership system)\b/i.test(text)
      );
    case "app_store":
      return !/\b(app store|play store|developer account|testflight)\b/i.test(text);
    case "platform":
      return !/\b(shopify|woocommerce|squarespace|webflow|custom build|existing platform)\b/i.test(
        text,
      );
    case "product_content":
      return !/\b(photos?|photography|images?|descriptions?|product copy)\b/i.test(
        text,
      );
    case "shipping_returns":
      return !/\b(returns?|refunds?|shipping (?:rate|cost|charges?)|delivery (?:rate|cost|charges?))\b/i.test(
        text,
      );
    case "tax":
      return !/\b(vat|tax|invoice|invoices)\b/i.test(text);
    case "formats":
      return !/\b(svg|png|pdf|file formats?|logo variants?)\b/i.test(text);
    case "guidelines":
      return !/\b(guidelines|brand book|style guide)\b/i.test(text);
    case "revisions":
      return !/\b(revisions?|concept rounds?|iterations?)\b/i.test(text);
    case "ownership":
      return !/\b(ownership|intellectual property|rights transfer)\b/i.test(text);
    case "scope":
      return true;
    default:
      return false;
  }
}

function buildBrief(
  type: ProjectType,
  industry: string | null,
  findings: Finding[],
  timeline: ReturnType<typeof detectTimeline>,
): BriefField[] {
  const confirmed = findings.filter((item) => item.status === "confirmed");
  const missing = findings.filter((item) => item.status === "missing");

  const confirmedStatements = confirmed.map((item) => item.statement);
  const missingStatements = missing.map((item) => item.statement);
  const label = typeLabel(type).toLowerCase();
  const industryPhrase = industry
    ? ` for ${articleFor(industry)} ${industry}`
    : "";
  const audienceFinding = findings.find((item) =>
    /\b(customers?|members?|clients?|users?|audience)\b/i.test(item.statement),
  );
  const audienceQuote = audienceFinding?.quote ?? null;

  const statusFor = (
    hasConfirmed: boolean,
    hasMissing: boolean,
  ): Pick<BriefField, "status" | "statusLabel"> => {
    if (hasConfirmed && hasMissing) {
      return { status: "partial", statusLabel: "Needs Confirmation" };
    }
    if (hasConfirmed) {
      return { status: "confirmed", statusLabel: "Confirmed" };
    }
    return { status: "missing", statusLabel: "To be confirmed" };
  };

  const overview = [
    `The client has requested ${articleFor(label)} ${label}${industryPhrase}.`,
    confirmedStatements.length > 0
      ? `Confirmed requirements include: ${confirmedStatements.join(", ").toLowerCase()}.`
      : "No explicit requirements have been confirmed.",
    missingStatements.length > 0
      ? `${missingStatements.length} item${missingStatements.length === 1 ? "" : "s"} remain${missingStatements.length === 1 ? "s" : ""} to be confirmed.`
      : "No missing scope items were detected.",
  ].join(" ");

  const objectiveLines = confirmedStatements.slice(0, 6).map((item) => `- ${item}.`);
  if (objectiveLines.length === 0) objectiveLines.push("- To be confirmed.");
  objectiveLines.push("- Primary success measures: To be confirmed.");

  const deliverableLines = confirmedStatements
    .slice(0, 6)
    .map((item) => `- ${item}.`);
  if (deliverableLines.length === 0) deliverableLines.push("- To be confirmed.");
  for (const item of missingStatements.slice(0, 4)) {
    deliverableLines.push(`- ${item}: To be confirmed.`);
  }

  const featureLines = confirmed
    .filter(
      (item) =>
        item.category === "feature" ||
        item.category === "deliverable" ||
        item.category === "content",
    )
    .map((item) => `- ${item.statement}.`);
  if (featureLines.length === 0) featureLines.push("- Feature detail: To be confirmed.");

  const constraintLines = confirmed
    .filter(
      (item) =>
        item.category === "constraint" || item.category === "logistics",
    )
    .map((item) => `- ${item.statement}.`);
  if (constraintLines.length === 0) {
    constraintLines.push("- Technical and delivery constraints: To be confirmed.");
  }
  for (const item of missing.filter(
    (entry) =>
      entry.category === "constraint" || entry.category === "logistics",
  )) {
    constraintLines.push(`- ${item.statement}: To be confirmed.`);
  }

  const timelineValue = timeline.stated && timeline.quote
    ? `Stated in the request: "${timeline.quote}". Exact review milestones: To be confirmed.`
    : timeline.vague && timeline.quote
      ? `The client asked for delivery ${timeline.statement.toLowerCase()}. Exact target launch date and review milestones: To be confirmed.`
      : "Target launch date and review milestones: To be confirmed.";

  const decisionsValue =
    missingStatements.length > 0
      ? missingStatements
          .map((statement, index) => `${index + 1}. Confirm ${statement.toLowerCase()}.`)
          .join("\n")
      : "No outstanding decisions identified.";

  const overviewStatus = statusFor(true, missing.length > 0);
  const audienceStatus: Pick<BriefField, "status" | "statusLabel"> = {
    status: audienceQuote ? "partial" : "missing",
    statusLabel: audienceQuote ? "Partially Unclear" : "To be confirmed",
  };
  const timelineStatus: Pick<BriefField, "status" | "statusLabel"> = timeline.stated
    ? { status: "confirmed", statusLabel: "Confirmed" }
    : timeline.vague
      ? { status: "unclear", statusLabel: "Unclear" }
      : { status: "missing", statusLabel: "To be confirmed" };

  return [
    {
      id: "overview",
      label: "Project Overview",
      value: overview,
      ...overviewStatus,
    },
    {
      id: "objectives",
      label: "Objectives",
      value: objectiveLines.join("\n"),
      ...statusFor(true, missing.length > 0),
    },
    {
      id: "audience",
      label: "Target Audience",
      value: audienceQuote
        ? `Audience referenced in the request: "${audienceQuote}". Detailed segmentation and priorities: To be confirmed.`
        : "Target audience: To be confirmed.",
      ...audienceStatus,
    },
    {
      id: "deliverables",
      label: "Scope and Deliverables",
      value: deliverableLines.join("\n"),
      ...statusFor(true, missing.length > 0),
    },
    {
      id: "features",
      label: "Features and Functionality",
      value: featureLines.join("\n"),
      ...statusFor(featureLines.length > 0, false),
    },
    {
      id: "constraints",
      label: "Technical Constraints",
      value: constraintLines.join("\n"),
      ...statusFor(
        confirmed.some(
          (item) =>
            item.category === "constraint" || item.category === "logistics",
        ),
        missing.some(
          (item) =>
            item.category === "constraint" || item.category === "logistics",
        ),
      ),
    },
    {
      id: "timeline",
      label: "Timeline and Deadlines",
      value: timelineValue,
      ...timelineStatus,
    },
    {
      id: "responsibilities",
      label: "Responsibilities",
      value: [
        `- ${titleCase(label)} design and build: Service provider.`,
        "- Content, hosting, approvals, and post-launch support: To be confirmed.",
      ].join("\n"),
      ...statusFor(false, true),
    },
    {
      id: "acceptance",
      label: "Acceptance Criteria",
      value:
        "To be confirmed with client. No measurable acceptance criteria have been stated.",
      ...statusFor(false, true),
    },
    {
      id: "decisions",
      label: "Outstanding Decisions",
      value: decisionsValue,
      status: "missing",
      statusLabel: `${missing.length} Open`,
    },
  ];
}

function buildQuestions(
  findings: Finding[],
  missingTemplates: MissingTemplate[],
  type: ProjectType,
): ClarificationQuestion[] {
  const questions: ClarificationQuestion[] = [];
  const seen = new Set<string>();
  const unclear = findings.filter((item) => item.status === "unclear");
  const missing = findings.filter((item) => item.status === "missing");

  const push = (question: ClarificationQuestion) => {
    const key = question.question.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    questions.push(question);
  };

  for (const item of unclear) {
    const isTimeline = item.category === "timeline";
    const isDesign =
      item.category === "constraint" &&
      !/budget/i.test(item.statement) &&
      !/hosting/i.test(item.statement);
    if (isTimeline) {
      push({
        id: `q_${item.id}`,
        priority: "high",
        question:
          "What target launch date are you aiming for, and is there a specific event or deadline driving the requested urgency?",
        reason: "Sets realistic milestones and rush-fee expectations.",
        relatedFindingId: item.id,
        label: `Unclear: ${item.statement}`,
      });
      continue;
    }
    if (isDesign) {
      push({
        id: `q_${item.id}`,
        priority: "medium",
        question: `Could you share 2–3 references that show what ${item.statement.replace(/"/g, "")} means to you?`,
        reason: "Turns a subjective description into a concrete visual direction.",
        relatedFindingId: item.id,
        label: `Unclear: ${item.statement}`,
      });
      continue;
    }
    push({
      id: `q_${item.id}`,
      priority: "medium",
      question: `Could you clarify what ${item.statement.replace(/"/g, "")} means for this project, with a concrete example?`,
      reason: "Removes ambiguity before scope and estimate are fixed.",
      relatedFindingId: item.id,
      label: `Unclear: ${item.statement}`,
    });
  }

  for (const item of missing) {
    const templateKey = item.id.replace(/^m_/, "");
    const template = missingTemplates.find((entry) => entry.id === templateKey);
    if (!template) {
      push({
        id: `q_${item.id}`,
        priority: "medium",
        question: `Can you confirm ${item.statement.toLowerCase()}?`,
        reason: item.detail ?? "This detail was not stated in the request.",
        relatedFindingId: item.id,
        label: `Missing: ${item.statement}`,
      });
      continue;
    }
    const label =
      type === "ecommerce" && template.id === "shipping_returns"
        ? "Missing: Shipping & returns"
        : `Missing: ${template.statement}`;
    push({
      id: `q_${item.id}`,
      priority: template.priority,
      question: template.question,
      reason: template.reason,
      relatedFindingId: item.id,
      label,
    });
  }

  const order: Record<QuestionPriority, number> = { high: 0, medium: 1, low: 2 };
  return questions
    .sort((a, b) => order[a.priority] - order[b.priority])
    .slice(0, 8);
}

function buildDeliverables(findings: Finding[]): {
  deliverables: Deliverable[];
  defaultChecked: string[];
} {
  const confirmed = findings.filter(
    (item) =>
      item.status === "confirmed" &&
      (item.category === "deliverable" ||
        item.category === "feature" ||
        item.category === "content" ||
        item.category === "logistics"),
  );
  const pending = findings.filter(
    (item) =>
      item.status === "missing" &&
      (item.category === "deliverable" ||
        item.category === "feature" ||
        item.category === "content" ||
        item.category === "logistics" ||
        item.category === "constraint"),
  );

  const deliverables: Deliverable[] = [];
  confirmed.slice(0, 5).forEach((item) => {
    deliverables.push({
      id: `d_${item.id}`,
      title: item.statement,
      description: item.detail ?? "Confirmed in the client request",
      group: "confirmed",
      pendingLabel: "Confirmed",
    });
  });

  pending.slice(0, 4).forEach((item, index) => {
    deliverables.push({
      id: `d_${item.id}`,
      title: item.statement,
      description: item.detail ?? "Awaiting client confirmation",
      group: "pending",
      pendingLabel: index % 3 === 2 ? "Pending" : "To be confirmed",
    });
  });

  if (deliverables.length === 0) {
    deliverables.push({
      id: "d_scope",
      title: "Confirm project scope",
      description: "The request does not yet contain a buildable deliverable",
      group: "pending",
      pendingLabel: "To be confirmed",
    });
  }

  const confirmedIds = deliverables
    .filter((item) => item.group === "confirmed")
    .slice(0, 2)
    .map((item) => item.id);

  return { deliverables, defaultChecked: confirmedIds };
}

/**
 * Deterministic fallback analyser. It is intentionally rule-based: Phase 1 has
 * no AI service, so every output must be traceable to explicit text rules.
 */
export function createGenericAnalysis(
  request: string,
  createdAt: string = new Date().toISOString(),
): AnalysisResult {
  const text = normaliseWhitespace(request);
  const type = detectProjectType(text);
  const industry = detectIndustry(text);
  const label = typeLabel(type);
  const projectTitle = industry
    ? `${titleCase(industry)} ${label}`
    : `${label} Project`;

  const findings: Finding[] = [];
  const seenStatements = new Set<string>();
  const addFinding = (item: Finding) => {
    if (seenStatements.has(item.statement)) return;
    seenStatements.add(item.statement);
    findings.push(item);
  };

  for (const rule of CONFIRMED_RULES) {
    if (findings.filter((item) => item.status === "confirmed").length >= 6) break;
    const match = rule.pattern.exec(text);
    if (!match) continue;
    addFinding({
      id: `c_${rule.id}`,
      status: "confirmed",
      statement: rule.statement,
      quote: clauseAt(text, match.index, match[0].length),
      category: rule.category,
    });
  }

  if (findings.filter((item) => item.status === "confirmed").length === 0) {
    const firstClause = clauseAt(text, 0, Math.min(40, text.length));
    addFinding({
      id: "c_request",
      status: "confirmed",
      statement: "Client request received",
      quote: firstClause,
      category: "business",
    });
  }

  const budget = detectBudget(text);
  if (budget.stated && budget.quote) {
    addFinding({
      id: "c_budget",
      status: "confirmed",
      statement: "Budget stated in the request",
      quote: budget.quote,
      category: "constraint",
      detail: "Confirm what the budget includes and the payment schedule.",
    });
  }

  const timeline = detectTimeline(text);
  if (timeline.stated && timeline.quote) {
    addFinding({
      id: "c_timeline",
      status: "confirmed",
      statement: timeline.statement,
      quote: timeline.quote,
      category: "timeline",
    });
  }

  const designMatches: Finding[] = [];
  for (const design of DESIGN_TERMS) {
    if (designMatches.length >= 3) break;
    const match = matchWord(text, design.term);
    if (!match) continue;
    const quote = clauseAt(text, match.index, match.length);
    const finding: Finding = {
      id: `u_${idSlug(design.term)}`,
      status: "unclear",
      statement: `"${titleCase(design.term)}"`,
      detail: design.detail,
      quote,
      category: "constraint",
    };
    if (!seenStatements.has(finding.statement)) {
      seenStatements.add(finding.statement);
      designMatches.push(finding);
      findings.push(finding);
    }
  }

  if (timeline.vague && timeline.quote) {
    addFinding({
      id: "u_timeline",
      status: "unclear",
      statement: timeline.statement,
      detail:
        "No target launch date, milestone schedule, or urgency driver is stated.",
      quote: timeline.quote,
      category: "timeline",
    });
  }

  if (budget.mentioned && !budget.stated && budget.quote) {
    addFinding({
      id: "u_budget",
      status: "unclear",
      statement: '"Budget"',
      detail: "A budget is mentioned but no figure or range is provided.",
      quote: budget.quote,
      category: "constraint",
    });
  }

  const missingTemplates = missingTemplatesFor(type);
  const missing: Finding[] = [];
  const missingTemplateUsed: MissingTemplate[] = [];
  const hasDesignUnclear = designMatches.length > 0;
  const hasBooking = /\b(book(?:ing)?|reserve|reservation|appointments?)\b/i.test(
    text,
  );
  const hasConfirmedContact = findings.some(
    (item) => item.id === "c_contact" && item.status === "confirmed",
  );

  for (const template of missingTemplates) {
    if (missing.length >= 8) break;
    const allowed = shouldAddMissing(template, text, {
      type,
      budgetStated: budget.stated,
      budgetMentioned: budget.mentioned,
      timelineStated: timeline.stated,
      timelineVague: timeline.vague,
      hasDesignUnclear,
      hasConfirmedContact,
      hasBooking,
    });
    if (!allowed) continue;
    const finding: Finding = {
      id: `m_${template.id}`,
      status: "missing",
      statement: template.statement,
      detail: template.detail,
      quote: null,
      category: template.category,
    };
    if (seenStatements.has(finding.statement)) continue;
    seenStatements.add(finding.statement);
    missing.push(finding);
    missingTemplateUsed.push(template);
  }

  findings.push(...missing);

  const questions = buildQuestions(findings, missingTemplateUsed, type);
  const brief = buildBrief(type, industry, findings, timeline);
  const { deliverables, defaultChecked } = buildDeliverables(findings);

  return {
    id: `generic-${hashString(text).slice(0, 10)}`,
    projectTitle,
    request: text,
    createdAt,
    engine: "mock",
    findings,
    questions,
    brief,
    deliverables,
    defaultChecked,
  };
}
