import { useEffect, useMemo, useRef, useState } from 'react';
import { resolveImageCandidates } from '@/lib/assetUrl';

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
  const { baseName, candidates } = useMemo(() => resolveImageCandidates(name), [name]);
  const [attempt, setAttempt] = useState<{ baseName: string; index: number }>({
    baseName,
    index: 0,
  });
  const imgRef = useRef<HTMLImageElement | null>(null);

  const attemptIndex = attempt.baseName === baseName ? attempt.index : 0;
  const currentSrc = candidates[attemptIndex];
  const isMissing = attemptIndex >= candidates.length;
  const resolvedAspectRatio = aspectRatio ?? `${width} / ${height}`;
  const sizeLabel = `${width} × ${height}`;

  const advance = () => {
    setAttempt((prev) => {
      const idx = prev.baseName === baseName ? prev.index : 0;
      if (idx >= candidates.length) return prev;
      return { baseName, index: idx + 1 };
    });
  };

  useEffect(() => {
    const img = imgRef.current;
    if (!isMissing && img && img.complete && img.naturalWidth === 0) {
      setAttempt((prev) => {
        const idx = prev.baseName === baseName ? prev.index : 0;
        if (idx >= candidates.length) return prev;
        return { baseName, index: idx + 1 };
      });
    }
  }, [baseName, candidates.length, currentSrc, isMissing]);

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
            strokeWidth="1.5"
          >
            <rect x="1" y="1" width="34" height="26" />
            <line x1="1" y1="27" x2="35" y2="1" />
          </svg>
          <p className="max-w-full break-all font-mono text-sm font-medium text-foreground">
            {baseName}
          </p>
          <p className="text-xs text-muted-foreground">
            .webp / .jpg / .png · <span className="tabular-nums">{sizeLabel}</span>
          </p>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={currentSrc}
          alt={alt}
          width={width}
          height={height}
          loading={loading}
          decoding={decoding}
          onError={advance}
          className={imageClasses}
        />
      )}
    </div>
  );
}
