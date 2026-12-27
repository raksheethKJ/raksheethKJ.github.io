import { useEffect, useRef, useState } from 'react';

export interface SmartImageProps {
  name: string;
  alt: string;
  width: number;
  height: number;
  aspectRatio?: string;
  className?: string;
  imgClassName?: string;
  objectFit?: 'cover' | 'contain';
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
}

function resolveImagePath(name: string): { cleanName: string; src: string } {
  const cleanName = name.replace(/^\/+/, '').replace(/^images\//, '');
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  return {
    cleanName,
    src: `${base}images/${cleanName}`,
  };
}

export function SmartImage({
  name,
  alt,
  width,
  height,
  aspectRatio,
  className,
  imgClassName,
  objectFit = 'cover',
  loading = 'lazy',
  decoding = 'async',
}: SmartImageProps) {
  const { cleanName, src } = resolveImagePath(name);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const isMissing = failedSrc === src;
  const resolvedAspectRatio = aspectRatio ?? `${width} / ${height}`;
  const sizeLabel = `${width} × ${height}`;

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setFailedSrc(src);
    }
  }, [src]);

  const containerClasses = [
    'relative w-full overflow-hidden border border-border bg-surface text-foreground',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const imageClasses = [
    'h-full w-full block',
    objectFit === 'contain' ? 'object-contain' : 'object-cover',
    imgClassName,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={containerClasses} style={{ aspectRatio: resolvedAspectRatio }}>
      {isMissing ? (
        <div
          role="img"
          aria-label={alt}
          className="flex h-full w-full flex-col items-center justify-center gap-2 p-6 text-center"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 36 28"
            className="h-7 w-9 text-muted-foreground"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
          >
            <rect x="1" y="1" width="34" height="26" />
            <line x1="1" y1="27" x2="35" y2="1" />
          </svg>
          <p className="max-w-full break-all font-mono text-sm font-medium text-foreground">
            {cleanName}
          </p>
          <p className="text-xs tabular-nums text-muted-foreground">
            {sizeLabel}
          </p>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          decoding={decoding}
          onError={() => setFailedSrc(src)}
          className={imageClasses}
        />
      )}
    </div>
  );
}
