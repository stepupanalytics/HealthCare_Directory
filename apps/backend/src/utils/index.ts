/** "Den Haag" -> "den-haag", "Café & Co" -> "cafe-en-co". Same rules as the importer. */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " en ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

// ---------------------------------------------------------------------------
// Postal codes
// ---------------------------------------------------------------------------

/** User or import input "1106 ax" -> stored "1106AX". */
export function normalizePostalCode(pc?: string | null): string | null {
  if (!pc) return null;
  const v = pc.replace(/\s+/g, "").toUpperCase();
  return v || null;
}

/** Stored "1072LN" -> display "1072 LN". Other formats are returned unchanged. */
export function formatPostalCode(pc: string | null): string | null {
  if (!pc) return null;
  const m = pc.match(/^(\d{4})([A-Z]{2})$/);
  return m ? `${m[1]} ${m[2]}` : pc;
}

// ---------------------------------------------------------------------------
// Numbers
// ---------------------------------------------------------------------------

/** The value if it is a finite number, otherwise null. For reading untyped JSON. */
export function toFiniteNumber(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}
