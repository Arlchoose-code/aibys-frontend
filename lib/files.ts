import { ChatAttachment } from "@/types";

/**
 * Build URL untuk load attachment dari server.
 * - Kalau user logged in (ada token), JWT di-forward otomatis via cookie/header.
 * - Kalau guest (tidak ada token), append ?guest_session= untuk validasi backend.
 */
export function getAttachmentUrl(
  attachmentId: number,
  sessionId?: string | null,
  isGuest?: boolean
): string {
  const base = `/api/files/${attachmentId}`;
  if (isGuest && sessionId) {
    return `${base}?guest_session=${encodeURIComponent(sessionId)}`;
  }
  return base;
}

/**
 * Resolve preview URL for an attachment.
 * Priority: blob URL (optimistic local) > server URL (by id).
 * Returns null kalau keduanya gak ada.
 *
 * @param att - attachment object
 * @param sessionId - session_id (untuk guest fallback validation)
 * @param isGuest - true kalau user tidak login (guest mode)
 */
export function resolveAttachmentUrl(
  att: ChatAttachment,
  sessionId?: string | null,
  isGuest?: boolean
): string | null {
  if (att.previewUrl) return att.previewUrl;
  if (att.id) return getAttachmentUrl(att.id, sessionId, isGuest);
  return null;
}