const IMAGE_EXTENSIONS = ['.webp', '.jpg', '.png'] as const;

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

export function getImageBaseName(name: string): string {
  return name
    .replace(/^\/+/, '')
    .replace(/^images\//, '')
    .replace(/\.(?:webp|jpg|jpeg|png)$/i, '');
}

export function resolveImageCandidates(name: string): {
  baseName: string;
  candidates: string[];
} {
  const match = name.match(/\.(webp|jpg|jpeg|png)$/i);
  const explicitExt = match
    ? `.${match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase()}`
    : null;
  const baseName = getImageBaseName(name);
  const ordered = explicitExt
    ? [explicitExt, ...IMAGE_EXTENSIONS.filter((ext) => ext !== explicitExt)]
    : [...IMAGE_EXTENSIONS];
  return {
    baseName,
    candidates: ordered.map((ext) => resolvePublicUrl(`images/${baseName}${ext}`)),
  };
}

export function resolveImageUrl(name: string): { cleanName: string; src: string } {
  const cleanName = name.replace(/^\/+/, '').replace(/^images\//, '');
  return {
    cleanName,
    src: resolvePublicUrl(`images/${cleanName}`),
  };
}
