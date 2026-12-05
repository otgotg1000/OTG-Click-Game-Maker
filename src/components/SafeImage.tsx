import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  fallbackLabel?: string;
  'data-testid'?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  style,
  fallbackLabel,
  'data-testid': testId,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        data-testid={testId}
        style={style}
        className={`flex flex-col items-center justify-center bg-slate-200 text-slate-500 ${className}`}
      >
        <ImageIcon className="h-6 w-6 opacity-60" aria-hidden="true" />
        {fallbackLabel && (
          <span className="mt-1.5 px-2 text-center text-xs font-medium text-slate-600 truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      data-testid={testId}
      style={style}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
