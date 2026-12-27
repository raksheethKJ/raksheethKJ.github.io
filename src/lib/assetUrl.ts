function getNormalizedBaseUrl(): string {
  const raw = import.meta.env.BASE_URL;
  return raw.endsWith('/') ? raw : `${raw}/`;
}

export function resolvePublicUrl(assetPath: string): string {
  if (/^(?:https?:|mailto:|tel:|data:)/i.test(assetPath)) {
    return assetPath;
  }
  const clean = assetPath.replace(/^\/+/, '');
  return `${getNormalizedBaseUrl()}${clean}`;
}

export function resolveImageUrl(name: string): { cleanName: string; src: string } {
  const cleanName = name.replace(/^\/+/, '').replace(/^images\//, '');
  return {
    cleanName,
    src: resolvePublicUrl(`images/${cleanName}`),
  };
}
