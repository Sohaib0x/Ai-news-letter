import {useState} from 'react';
import {Newspaper} from 'lucide-react';

interface TopicImageProps {
  src: string;
  alt: string;
  className?: string;
}

export function TopicImage({src, alt, className = ''}: TopicImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-gradient-to-br from-indigo-100 via-violet-50 to-sky-100 dark:from-indigo-950/70 dark:via-slate-900 dark:to-sky-950/50 ${className}`}
      >
        <Newspaper className="h-6 w-6 text-indigo-500/70 dark:text-indigo-300/60" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
