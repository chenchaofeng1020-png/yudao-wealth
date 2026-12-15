/**
 * 轻量 Markdown 解析与排版引擎（移植自 PC 端 utils/markdown.ts）
 */

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseInline(text) {
  if (!text) return '';
  let res = text.replace(/`([^`]+)`/g, (_, code) => `<code>${escapeHtml(code)}</code>`);
  res = res.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
  res = res.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  res = res.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  res = res.replace(/~~([^~]+)~~/g, '<del>$1</del>');
  res = res.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
  return res;
}

export function renderMarkdown(source) {
  if (!source) return '';

  const lines = String(source).split(/\r?\n/);
  const output = [];

  let inCodeBlock = false;
  let codeBlockLang = '';
  let codeBlockContent = [];

  let inOl = false;
  let inSubUl = false;
  let inUl = false;
  let inBlockquote = false;
  let blockquoteContent = [];
  let inTable = false;
  let headingIndex = 0;

  const closeSubUl = () => {
    if (inSubUl) {
      output.push('</ul></li>');
      inSubUl = false;
    }
  };

  const closeList = () => {
    closeSubUl();
    if (inOl) {
      output.push('</ol>');
      inOl = false;
    }
    if (inUl) {
      output.push('</ul>');
      inUl = false;
    }
  };

  const closeBlockquote = () => {
    if (inBlockquote) {
      output.push(`<blockquote>${blockquoteContent.join('<br/>')}</blockquote>`);
      inBlockquote = false;
      blockquoteContent = [];
    }
  };

  const closeTable = () => {
    if (inTable) {
      output.push('</tbody></table></div>');
      inTable = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (trimmed.startsWith('```')) {
      if (!inCodeBlock) {
        closeList();
        closeBlockquote();
        closeTable();
        inCodeBlock = true;
        codeBlockLang = trimmed.slice(3).trim();
        codeBlockContent = [];
      } else {
        inCodeBlock = false;
        const codeText = escapeHtml(codeBlockContent.join('\n'));
        output.push(`<pre><code class="${codeBlockLang ? `language-${codeBlockLang}` : ''}">${codeText}</code></pre>`);
        codeBlockContent = [];
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockContent.push(rawLine);
      continue;
    }

    if (!trimmed) {
      closeBlockquote();
      closeTable();
      continue;
    }

    if (trimmed.startsWith('>')) {
      closeList();
      closeTable();
      inBlockquote = true;
      blockquoteContent.push(parseInline(trimmed.replace(/^>\s*/, '')));
      continue;
    } else {
      closeBlockquote();
    }

    if (/^(---|\*\*\*|___)$/.test(trimmed)) {
      closeList();
      closeTable();
      output.push('<hr/>');
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      closeList();
      closeTable();
      const level = headingMatch[1].length;
      const content = parseInline(headingMatch[2]);
      const anchorId = `heading-${headingIndex++}`;
      output.push(`<h${level} id="${anchorId}">${content}</h${level}>`);
      continue;
    }

    const olMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (olMatch) {
      closeTable();
      closeSubUl();
      if (inUl) {
        output.push('</ul>');
        inUl = false;
      }
      if (!inOl) {
        output.push('<ol>');
        inOl = true;
      }
      output.push(`<li>${parseInline(olMatch[2])}`);
      continue;
    }

    const ulMatch = trimmed.match(/^[-*+]\s+(.*)$/);
    if (ulMatch) {
      closeTable();
      if (inOl) {
        if (!inSubUl) {
          output.push('<ul class="nested-sub-list">');
          inSubUl = true;
        }
        output.push(`<li>${parseInline(ulMatch[1])}</li>`);
      } else {
        if (!inUl) {
          output.push('<ul>');
          inUl = true;
        }
        output.push(`<li>${parseInline(ulMatch[1])}</li>`);
      }
      continue;
    }

    closeList();

    if (trimmed.startsWith('|') && trimmed.endsWith('|')) {
      if (/^\|[\s:-|-]+\|$/.test(trimmed)) {
        continue;
      }
      const cells = trimmed.slice(1, -1).split('|').map((c) => parseInline(c.trim()));
      const isNextSeparator = i + 1 < lines.length && /^\|[\s:-|-]+\|$/.test(lines[i + 1].trim());
      if (isNextSeparator) {
        closeTable();
        output.push(
          '<div class="md-table-wrap"><table><thead><tr>' +
            cells.map((c) => `<th>${c}</th>`).join('') +
            '</tr></thead><tbody>'
        );
        inTable = true;
      } else {
        if (!inTable) {
          output.push('<div class="md-table-wrap"><table><tbody>');
          inTable = true;
        }
        output.push('<tr>' + cells.map((c) => `<td>${c}</td>`).join('') + '</tr>');
      }
      continue;
    } else {
      closeTable();
    }

    output.push(`<p>${parseInline(trimmed)}</p>`);
  }

  closeList();
  closeBlockquote();
  closeTable();

  if (inCodeBlock && codeBlockContent.length) {
    output.push(`<pre><code>${escapeHtml(codeBlockContent.join('\n'))}</code></pre>`);
  }

  return output.join('\n');
}

export function renderMinutes(src) {
  if (!src) return '';
  return String(src).trimStart().startsWith('<') ? src : renderMarkdown(src);
}
