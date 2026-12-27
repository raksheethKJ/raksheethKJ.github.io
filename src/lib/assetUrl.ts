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
  const baseName = getImageBaseName(name);
  return {
    baseName,
    candidates: IMAGE_EXTENSIONS.map((ext) => resolvePublicUrl(`images/${baseName}${ext}`)),
  };
}

export function resolveImageUrl(name: string): { cleanName: string; src: string } {
  const cleanName = name.replace(/^\/+/, '').replace(/^images\//, '');
  return {
    cleanName,
    src: resolvePublicUrl(`images/${cleanName}`),
  };
}
