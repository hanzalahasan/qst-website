import { DOCUMENT_LABEL, type CourseDocument } from "@/lib/types";
import { DownloadIcon, FileIcon, ImageIcon } from "./icons";

export function fileType(url: string) {
  const ext = url.split("?")[0].split(".").pop()?.toLowerCase() ?? "";
  return ext === "jpeg" ? "JPG" : ext.toUpperCase();
}

export const isImage = (url: string) => ["JPG", "PNG", "WEBP"].includes(fileType(url));

/** A downloadable file as a row: icon, title, type, and a download arrow. */
export function DocumentLink({ doc, compact = false }: { doc: CourseDocument; compact?: boolean }) {
  const label = DOCUMENT_LABEL[doc.kind];
  return (
    <a
      href={doc.file_url}
      target="_blank"
      rel="noopener"
      className={`group flex items-center rounded-xl border border-line bg-white transition-colors hover:border-brand/40 hover:bg-brand-soft/40 ${
        compact ? "h-full gap-3 px-3 py-2.5" : "gap-4 px-4 py-3.5"
      }`}
    >
      <span
        className={`flex shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand ${
          compact ? "h-9 w-9" : "h-10 w-10"
        }`}
      >
        {isImage(doc.file_url) ? <ImageIcon width={18} height={18} /> : <FileIcon width={compact ? 18 : 20} height={compact ? 18 : 20} />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-semibold">{doc.title || label}</span>
        <span className="block text-xs text-ink-soft">
          {doc.title ? `${label} · ` : ""}
          {fileType(doc.file_url)}
        </span>
      </span>
      <DownloadIcon className="shrink-0 text-ink-soft group-hover:text-brand" />
    </a>
  );
}
