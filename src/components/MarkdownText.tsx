import type {ReactNode} from 'react';

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const tokens: ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      tokens.push(text.slice(lastIndex, match.index));
    }
    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push(
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-slate-900">
          {raw.slice(2, -2)}
        </strong>,
      );
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push(
        <code
          key={`${keyPrefix}-c-${idx}`}
          className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[0.86em] text-indigo-700"
        >
          {raw.slice(1, -1)}
        </code>,
      );
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push(
        <em key={`${keyPrefix}-i-${idx}`} className="italic text-slate-800">
          {raw.slice(1, -1)}
        </em>,
      );
    }
    lastIndex = match.index + raw.length;
    idx += 1;
  }

  if (lastIndex < text.length) {
    tokens.push(text.slice(lastIndex));
  }

  return tokens;
}

interface MarkdownTextProps {
  content: string;
  className?: string;
}

export function MarkdownText({content, className = ''}: MarkdownTextProps) {
  const blocks: ReactNode[] = [];
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  let i = 0;
  let blockIndex = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <div
          key={`code-${blockIndex++}`}
          className="my-3 overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-4 text-slate-100"
        >
          {lang ? (
            <div className="mb-2 font-mono text-[11px] text-slate-400">{lang}</div>
          ) : null}
          <pre className="font-mono text-xs leading-relaxed">
            <code>{codeLines.join('\n')}</code>
          </pre>
        </div>,
      );
      continue;
    }

    // Blank line
    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const key = `h-${blockIndex++}`;
      if (level <= 2) {
        blocks.push(
          <h3 key={key} className="mt-4 mb-2 text-base font-semibold text-slate-900">
            {renderInline(text, key)}
          </h3>,
        );
      } else {
        blocks.push(
          <h4 key={key} className="mt-3 mb-1.5 text-sm font-semibold text-slate-900">
            {renderInline(text, key)}
          </h4>,
        );
      }
      i += 1;
      continue;
    }

    // Unordered list
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*[-*•]\s+/, ''));
        i += 1;
      }
      const listKey = `ul-${blockIndex++}`;
      blocks.push(
        <ul key={listKey} className="my-2.5 space-y-1.5 pl-5 list-disc text-slate-700 marker:text-blue-500">
          {items.map((item, itemIdx) => (
            <li key={`${listKey}-${itemIdx}`} className="leading-relaxed">
              {renderInline(item, `${listKey}-${itemIdx}`)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Ordered list
    if (/^\s*\d+[.)]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\s*\d+[.)]\s+/, ''));
        i += 1;
      }
      const listKey = `ol-${blockIndex++}`;
      blocks.push(
        <ol
          key={listKey}
          className="my-2.5 space-y-1.5 pl-5 list-decimal text-slate-700 marker:font-medium marker:text-indigo-600"
        >
          {items.map((item, itemIdx) => (
            <li key={`${listKey}-${itemIdx}`} className="leading-relaxed">
              {renderInline(item, `${listKey}-${itemIdx}`)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    // Blockquote
    if (line.trim().startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      const quoteKey = `q-${blockIndex++}`;
      blocks.push(
        <blockquote
          key={quoteKey}
          className="my-3 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-sm leading-relaxed text-slate-700"
        >
          {renderInline(quoteLines.join(' '), quoteKey)}
        </blockquote>,
      );
      continue;
    }

    // Horizontal rule
    if (/^[-*_]{3,}$/.test(line.trim())) {
      blocks.push(<hr key={`hr-${blockIndex++}`} className="my-4 border-slate-200" />);
      i += 1;
      continue;
    }

    // Paragraph
    const paragraphLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !/^(#{1,4})\s+/.test(lines[i]) &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+[.)]\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith('>') &&
      !/^[-*_]{3,}$/.test(lines[i].trim())
    ) {
      paragraphLines.push(lines[i]);
      i += 1;
    }
    const pKey = `p-${blockIndex++}`;
    blocks.push(
      <p key={pKey} className="my-2 leading-relaxed text-slate-700 first:mt-0 last:mb-0">
        {renderInline(paragraphLines.join(' '), pKey)}
      </p>,
    );
  }

  return <div className={`text-[15px] leading-relaxed ${className}`}>{blocks}</div>;
}
