import type { CareTypeId } from "./home";

export const reviewTagIds = [
  "friendly-staff",
  "listens",
  "explains",
  "short-wait",
  "easy-booking",
  "clean",
  "painless",
  "children",
  "modern-equipment",
  "clear-costs",
  "reassuring",
  "breastfeeding",
  "aftercare",
  "flexible",
  "quick-referral",
  "effective-treatment",
  "good-exercises",
  "safe-space",
] as const;
export type ReviewTagId = (typeof reviewTagIds)[number];

/** Max tags a reviewer can pick, so each pick stays meaningful. */
export const maxReviewTags = 3;

/** Tags shown only when a mention has at least this many reviews. */
export const minMentionCount = 5;

const common: ReviewTagId[] = ["friendly-staff", "listens", "explains", "short-wait", "easy-booking", "clean"];
const dental: ReviewTagId[] = ["painless", "children", "modern-equipment", "clear-costs"];
const birth: ReviewTagId[] = ["reassuring", "breastfeeding", "aftercare", "flexible"];

/** Which tags a reviewer can pick, per type of care. Mirrors review_tag_service_types in the DB (apps/backend/src/db/reference/review-tags.ts). */
export const reviewTagsByCareType: Record<CareTypeId, ReviewTagId[]> = {
  dentist: [...common, ...dental],
  orthodontist: [...common, ...dental],
  "dental-hygienist": [...common, ...dental],
  "maternity-care": ["friendly-staff", "listens", "explains", ...birth],
  midwife: ["friendly-staff", "listens", "explains", "easy-booking", ...birth],
  "general-practitioner": [...common, "quick-referral", "children"],
  physiotherapist: [...common, "effective-treatment", "good-exercises"],
  psychologist: ["listens", "explains", "easy-booking", "safe-space", "effective-treatment", "flexible"],
};
