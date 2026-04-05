export type PageSearchParams = Record<string, string | string[] | undefined>;

export async function unwrapSearchParams(
  searchParams?: Promise<PageSearchParams>,
): Promise<PageSearchParams> {
  return (await searchParams) ?? {};
}

export function asString(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export function asArray(value: string | string[] | undefined) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

export function asNumber(value: string | string[] | undefined) {
  const normalized = asString(value);
  if (!normalized) return undefined;
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : undefined;
}
