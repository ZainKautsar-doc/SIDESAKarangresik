import type { ReactNode } from 'react';
import { ZoomIn } from 'lucide-react';
import { slugify } from './slugify';

export interface ArticleHeading {
  id: string;
  text: string;
}

/**
 * Mengekstrak semua URL gambar sisipan (![caption](url)) dari isi artikel.
 */
export function extractArticleImages(content: string): string[] {
  const urls: string[] = [];
  const regex = /!\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(content)) !== null) {
    if (match[1] && !urls.includes(match[1])) {
      urls.push(match[1]);
    }
  }
  return urls;
}

/**
 * Mengekstrak daftar subjudul (## / ###) dari konten artikel untuk Daftar Isi otomatis.
 */
export function extractArticleHeadings(content: string): ArticleHeading[] {
  const blocks = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  const headings: ArticleHeading[] = [];
  blocks.forEach((block, index) => {
    if (/^#{2,3}\s+/.test(block)) {
      const text = block.replace(/^#{2,3}\s+/, '').trim();
      const id = `bagian-${index}-${slugify(text) || index}`;
      headings.push({ id, text });
    }
  });
  return headings;
}

/**
 * Menghitung estimasi waktu baca artikel dalam menit (rata-rata 200 kata/menit).
 */
export function estimateReadingMinutes(content: string): number {
  const words = content
    .replace(/[#>*_-]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

/**
 * Menghapus sintaks pemformatan ringan untuk cuplikan ringkas (excerpt) di kartu berita.
 */
export function stripArticleMarkup(content: string): string {
  return content
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '')
    .replace(/^#{1,3}\s+/gm, '')
    .replace(/^>\s+/gm, '')
    .replace(/^[-*]\s+/gm, '• ')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/\n+/g, ' ')
    .trim();
}

/**
 * Merender penekanan inline (**tebal** dan *miring*) secara aman tanpa dangerouslySetInnerHTML.
 */
function renderInline(text: string): ReactNode[] {
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-ink">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('*') && token.endsWith('*') && token.length > 2) {
      return (
        <em key={idx} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }
    return token;
  });
}

/**
 * Merender isi artikel berita bergaya editorial (mendukung subjudul ##, kutipan >,
 * daftar -, serta teks tebal/miring, sekaligus tetap rapi untuk teks polos biasa).
 */
export function ArticleBody({
  content,
  onImageClick,
}: {
  content: string;
  onImageClick?: (url: string) => void;
}) {
  const blocks = content
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  let renderedFirstParagraph = false;

  return (
    <div className="space-y-5 text-[1.03rem] leading-[1.85] text-ink/90">
      {blocks.map((block, index) => {
        // Gambar sisipan (![caption](url))
        const imgMatch = block.match(/^!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)$/);
        if (imgMatch) {
          const [, caption, src] = imgMatch;
          return (
            <figure key={index} className="my-6">
              {onImageClick ? (
                <button
                  type="button"
                  onClick={() => onImageClick(src)}
                  className="group relative block w-full overflow-hidden rounded-2xl border border-paper-line bg-paper-warm text-left"
                  aria-label={caption ? `Perbesar ${caption}` : 'Perbesar foto artikel'}
                >
                  <img
                    src={src}
                    alt={caption || 'Foto dokumentasi berita'}
                    loading="lazy"
                    className="max-h-[420px] w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-forest-900/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition-opacity group-hover:bg-forest-900/90">
                    <ZoomIn className="h-3.5 w-3.5" />
                    Lihat Penuh
                  </span>
                </button>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-paper-line bg-paper-warm">
                  <img
                    src={src}
                    alt={caption || 'Foto dokumentasi berita'}
                    loading="lazy"
                    className="max-h-[420px] w-full object-cover"
                  />
                </div>
              )}
              {caption && (
                <figcaption className="mt-2 text-center text-xs italic text-ink-subtle">
                  {caption}
                </figcaption>
              )}
            </figure>
          );
        }

        // Subjudul (## atau ###)
        if (/^#{2,3}\s+/.test(block)) {
          const headingText = block.replace(/^#{2,3}\s+/, '').trim();
          const headingId = `bagian-${index}-${slugify(headingText) || index}`;
          return (
            <h2
              key={index}
              id={headingId}
              className="scroll-mt-24 pt-4 font-serif text-2xl font-semibold leading-snug text-ink"
            >
              {headingText}
            </h2>
          );
        }

        // Kutipan (>)
        if (block.startsWith('>')) {
          const quoteText = block
            .split('\n')
            .map((line) => line.replace(/^>\s?/, '').trim())
            .join(' ');
          return (
            <blockquote
              key={index}
              className="my-6 border-l-4 border-ochre-600 bg-paper/70 py-4 pl-5 pr-4 font-serif text-lg italic leading-relaxed text-forest-900"
            >
              &ldquo;{renderInline(quoteText)}&rdquo;
            </blockquote>
          );
        }

        // Daftar poin (- atau *)
        const lines = block.split('\n').map((l) => l.trim());
        if (lines.every((l) => /^[-*]\s+/.test(l))) {
          return (
            <ul key={index} className="space-y-2 pl-5 list-disc marker:text-ochre-600">
              {lines.map((line, lIdx) => (
                <li key={lIdx} className="pl-1">
                  {renderInline(line.replace(/^[-*]\s+/, ''))}
                </li>
              ))}
            </ul>
          );
        }

        // Paragraf biasa (paragraf pembuka bergaya lead editorial)
        const isLead = !renderedFirstParagraph;
        renderedFirstParagraph = true;
        return (
          <p
            key={index}
            className={
              isLead
                ? 'text-[1.1rem] font-medium leading-[1.85] text-ink'
                : 'text-ink/85'
            }
          >
            {renderInline(block.replace(/\n/g, ' '))}
          </p>
        );
      })}
    </div>
  );
}
