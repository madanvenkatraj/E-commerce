import { useEffect, useState } from 'react';
import { placeholderImage } from '../utils/format';

export default function SmartImage({ src, alt = '', tint, label, className = '', ...rest }) {
  const [failed, setFailed] = useState(false);
  const remote = typeof src === 'string' && src.startsWith('http');

  useEffect(() => setFailed(false), [src]);

  return (
    <img
      src={failed && remote ? placeholderImage(label || alt, tint) : src}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      onError={() => remote && setFailed(true)}
      {...rest}
    />
  );
}
