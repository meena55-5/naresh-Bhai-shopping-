import React, { useState } from 'react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-surface-container to-surface-dim text-text-secondary p-4 text-center ${className}`}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 28 28"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="mb-1.5 opacity-70"
        >
          <path
            d="M4 19.5C4 18.1193 5.11929 17 6.5 17H22.5C23.8807 17 25 18.1193 25 19.5V20.5C25 21.3284 24.3284 22 23.5 22H5.5C4.67157 22 4 21.3284 4 20.5V19.5Z"
            fill="#0f172a"
          />
          <path
            d="M6.2 15.5L9.8 7.5C10.1 6.8 10.9 6.5 11.6 6.8L14.5 8.1C15.5 8.6 16.7 8.4 17.5 7.6L19.1 6L23.5 13.8C23.9 14.5 23.4 15.5 22.5 15.5H6.2Z"
            fill="#2563eb"
          />
        </svg>
        <span className="font-label text-label-sm text-text-secondary line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
