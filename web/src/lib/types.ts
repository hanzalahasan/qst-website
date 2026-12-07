export type Mode = "classroom" | "online" | "blended";
export type PriceDisplay = "exact" | "from" | "on_request";

export type OutlineModule = { title: string; topics: string[] };
export type DeliveryMode = { mode: Mode; price: number | null; note: string };
export type Faq = { q: string; a: string };

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string;
  /** Optional background photo for the category page header */
  hero_image_url: string;
  sort_order: number;
};

export type Course = {
  id: string;
  category_id: string;
  title: string;
  slug: string;
  status: "draft" | "published";
  featured: boolean;
  sort_order: number;
  summary: string;
  overview: string;
  audience: string;
  entry_requirements: string;
  duration: string;
  level: string;
  language: string;
  outline: OutlineModule[];
  delivery_modes: DeliveryMode[];
  price_display: PriceDisplay;
  price_npr: number | null;
  price_note: string;
  awarding_body: string;
  certificate_type: "accredited" | "completion";
  certificate_details: string;
  certificate_validity: string;
  certificate_image_url: string;
  assessment: string;
  hero_image_url: string;
  brochure_url: string;
  faqs: Faq[];
  seo_title: string;
  seo_description: string;
  sales_rep_id: string | null;
  recognition: "local" | "international";
  duration_days: number | null;
  audience_type: "individual" | "corporate" | "both";
  created_at: string;
  updated_at: string;
};

export type CourseWithCategory = Course & {
  category: Category;
  /** The awarding body's badge, filled in by getCourses */
  awarding?: import("./awarding").Awarding | null;
};

export type Batch = {
  id: string;
  course_id: string;
  start_date: string;
  end_date: string | null;
  schedule: string;
  mode: Mode;
  location: string;
  seats: number | null;
  status: "open" | "full" | "completed" | "cancelled";
};

export type Trainer = {
  id: string;
  name: string;
  title: string;
  bio: string;
  photo_url: string;
  sort_order: number;
};

export type Testimonial = {
  id: string;
  course_id: string | null;
  name: string;
  role: string;
  quote: string;
  published: boolean;
  sort_order: number;
};

export type SalesRep = {
  id: string;
  name: string;
  title: string;
  photo_url: string;
  phone: string;
  whatsapp: string;
  email: string;
  location: string;
  active: boolean;
  sort_order: number;
};

export type DocumentKind = "outline" | "certificate" | "brochure" | "other";

export type CourseDocument = {
  id: string;
  course_id: string;
  kind: DocumentKind;
  title: string;
  file_url: string;
  sort_order: number;
};

export const DOCUMENT_LABEL: Record<DocumentKind, string> = {
  outline: "Course outline",
  certificate: "Sample certificate",
  brochure: "Brochure",
  other: "Document",
};

export type Client = {
  id: string;
  name: string;
  logo_url: string;
  website_url: string;
  sort_order: number;
};

export type Accreditation = {
  id: string;
  name: string;
  logo_url: string;
  verify_url: string;
  sort_order: number;
};

export type SiteSettings = {
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  map_url: string;
  hours: string;
  facebook_url: string;
  instagram_url: string;
  linkedin_url: string;
  verify_url: string;
};

export type Enquiry = {
  id: string;
  name: string;
  phone: string;
  email: string;
  course_id: string | null;
  course_title: string;
  kind: "individual" | "corporate";
  participants: number | null;
  message: string;
  source_path: string;
  sales_rep_id: string | null;
  status: "new" | "contacted" | "enrolled" | "closed";
  notes: string;
  created_at: string;
};

export const RECOGNITION_LABEL: Record<Course["recognition"], string> = {
  local: "Local (Nepal)",
  international: "International",
};

export const AUDIENCE_LABEL: Record<Course["audience_type"], string> = {
  individual: "Individuals",
  corporate: "Corporate / groups",
  both: "Individuals and companies",
};

export const MODE_LABEL: Record<Mode, string> = {
  classroom: "Classroom",
  online: "Online",
  blended: "Blended",
};
