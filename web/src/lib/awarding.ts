import type { Accreditation } from "./types";

/** What a course page or card shows for the body that awards its certificate. */
export type Awarding = {
  /** Short name for badges, e.g. "IOSH" */
  short: string;
  /** Full name as written on the course */
  name: string;
  /** Logo uploaded under Admin → Accreditations, or "" */
  logo: string;
};

/**
 * The awarding bodies QST works with. A course's free-text awarding_body and an
 * accreditation's name are both matched against these, so a logo uploaded once
 * under Admin → Accreditations appears on every course from that body.
 */
const BODIES: { short: string; match: RegExp }[] = [
  { short: "IOSH", match: /\biosh\b|occupational safety and health/i },
  { short: "Highfield", match: /highfield|\bhabc\b/i },
  { short: "CQI | IRCA", match: /\birca\b|\bcqi\b/i },
  { short: "Exemplar Global", match: /exemplar/i },
  { short: "GAQM", match: /\bgaqm\b|global association for quality/i },
  { short: "IFMA", match: /\bifma\b|facility management association/i },
];

export function awardingFor(awardingBody: string, accreditations: Accreditation[]): Awarding | null {
  const name = awardingBody.trim();
  if (!name) return null;
  const body = BODIES.find((b) => b.match.test(name));
  if (!body) return { short: name, name, logo: "" };
  const accreditation = accreditations.find((a) => body.match.test(a.name) && a.logo_url);
  return { short: body.short, name, logo: accreditation?.logo_url ?? "" };
}
