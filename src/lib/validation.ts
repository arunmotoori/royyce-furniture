export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 150);
  if (cleaned.length >= 2) return cleaned;
  return cleaned ? `${cleaned}-item` : 'item';
}

export function sanitizeId(input: string, fallbackPrefix = 'item'): string {
  const cleaned = input
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
  return cleaned || `${fallbackPrefix}-${Date.now().toString(36)}`;
}

export function sanitizeCode(input: string): string {
  return input
    .toUpperCase()
    .trim()
    .replace(/[^A-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 40);
}

export function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function clampStringList(values: string[], maxItems: number, maxItemLen = 500): string[] {
  return values
    .map((v) => v.trim().slice(0, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}
