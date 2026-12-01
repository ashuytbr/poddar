export type Role = "super_admin" | "photographer" | "event_manager" | "guest";
export const allowedImageTypes = ["image/jpeg", "image/png", "image/webp"];
export function validatePhoto(file: Pick<File, "type" | "size">, maxBytes?: number): string | null {
  if (!allowedImageTypes.includes(file.type)) return "Choose a JPEG, PNG or WebP image.";
  if (file.size === 0) return "This file is empty.";
  if (maxBytes !== undefined && file.size > maxBytes)
    return "This image exceeds your configured upload limit.";
  return null;
}
export function canManagePlatform(role?: Role) {
  return role === "super_admin";
}
export function canManageStudio(role?: Role) {
  return role === "photographer" || role === "super_admin";
}
export function canUpload(role?: Role) {
  return role === "photographer" || role === "super_admin" || role === "event_manager";
}
export function canSearch(consent: boolean, token: string, file: File | null) {
  return consent && token.length > 0 && file !== null && validatePhoto(file) === null;
}
export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  if (bytes < 1024 ** 3) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${(bytes / 1024 ** 3).toFixed(1)} GB`;
}
