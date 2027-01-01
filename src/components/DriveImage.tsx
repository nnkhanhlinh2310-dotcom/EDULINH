import { useState, type ReactNode } from 'react';
import { getDriveImageUrls } from '../lib/constants';

interface DriveImageProps {
  fileId: string | null;
  originalUrl: string;
  alt: string;
  className?: string;
  fallback: ReactNode;
}

export function DriveImage({
  fileId,
  originalUrl,
  alt,
  className = '',
  fallback,
}: DriveImageProps) {
  const candidates = getDriveImageUrls(fileId, originalUrl);
  const [idx, setIdx] = useState(0);

  if (candidates.length === 0 || idx >= candidates.length) {
    return <>{fallback}</>;
  }

  return (
    <img
      src={candidates[idx]}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      className={className}
      onError={() => {
        setIdx((prev) => prev + 1);
      }}
    />
  );
}
