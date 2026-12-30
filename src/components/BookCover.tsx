import { BOOK_COVERS } from '../lib/theme';
import type { Book } from '../types';

function CoverMotif({ index, color }: { index: number; color: string }) {
  switch (((index % 4) + 4) % 4) {
    case 0: // sun over a hill
      return (
        <g>
          <circle cx="60" cy="36" r="17" fill={color} opacity="0.9" />
          <path d="M8 78 C 26 62 44 62 60 70 C 74 64 88 66 98 78 Z" fill={color} opacity="0.35" />
        </g>
      );
    case 1: // sprig
      return (
        <g fill={color}>
          <path d="M50 86 C 52 62 50 44 58 26" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" />
          <path d="M54 58 C 34 56 26 44 24 32 C 42 34 52 44 54 58 Z" opacity="0.9" />
          <path d="M56 46 C 72 42 80 30 82 18 C 66 22 58 32 56 46 Z" opacity="0.75" />
          <path d="M55 70 C 68 66 74 58 76 48 C 64 52 58 60 55 70 Z" opacity="0.6" />
        </g>
      );
    case 2: // ripples
      return (
        <g fill="none" stroke={color} strokeWidth="3.4" strokeLinecap="round" opacity="0.85">
          <path d="M14 40 Q 32 28 50 40 T 86 40" />
          <path d="M14 56 Q 32 44 50 56 T 86 56" opacity="0.7" />
          <path d="M14 72 Q 32 60 50 72 T 86 72" opacity="0.5" />
        </g>
      );
    default: // blossom
      return (
        <g fill={color}>
          {[0, 72, 144, 216, 288].map((a) => {
            const rad = ((a - 90) * Math.PI) / 180;
            return (
              <ellipse
                key={a}
                cx={56 + Math.cos(rad) * 14}
                cy={46 + Math.sin(rad) * 14}
                rx="10"
                ry="14"
                opacity="0.8"
                transform={`rotate(${a} ${56 + Math.cos(rad) * 14} ${46 + Math.sin(rad) * 14})`}
              />
            );
          })}
          <circle cx="56" cy="46" r="9" fill="#fff3d6" opacity="0.9" />
        </g>
      );
  }
}

interface BookCoverProps {
  book: Book;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}

export function BookCover({ book, size = 'md' }: BookCoverProps) {
  const style = BOOK_COVERS[Math.abs(book.cover) % BOOK_COVERS.length];
  return (
    <div
      className={`book-cover book-cover-${size}`}
      style={{
        background: `linear-gradient(155deg, ${style.from}, ${style.to})`,
        color: style.ink,
      }}
      aria-hidden="true"
    >
      <svg className="cover-motif" viewBox="0 0 100 100" focusable="false">
        <CoverMotif index={book.cover} color={style.accent} />
      </svg>
      {size !== 'xs' && size !== 'sm' && (
        <div className="cover-text">
          <span className="cover-title">{book.title}</span>
          <span className="cover-author">{book.author}</span>
        </div>
      )}
    </div>
  );
}
