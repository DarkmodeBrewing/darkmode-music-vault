export function sanitizePathSegment(value: string): string {
  return value
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^\.+$/, '_');
}

export function normalizeTrackNumber(value?: number): string {
  if (!value) return '00';
  return String(value).padStart(2, '0');
}
