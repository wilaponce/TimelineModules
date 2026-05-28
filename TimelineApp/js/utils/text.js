export function fitTextEllipsis(gctx, text, maxWidth) {
  if (maxWidth <= 0) return '';
  if (gctx.measureText(text).width <= maxWidth) return text;

  const ellipsis = '…';
  let lo = 0;
  let hi = text.length;

  while (lo < hi) {
    const mid = ((lo + hi) / 2) | 0;
    const sample = text.slice(0, mid) + ellipsis;
    if (gctx.measureText(sample).width <= maxWidth) lo = mid + 1;
    else hi = mid;
  }

  return text.slice(0, Math.max(0, lo - 1)) + ellipsis;
}

export function wrapTextLines(gctx, text, maxWidth, maxLines) {
  if (maxWidth <= 0) return [''];

  const words = text.split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';

  for (let i = 0; i < words.length; i += 1) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (gctx.measureText(test).width <= maxWidth) {
      line = test;
    } else {
      if (line) lines.push(line);
      line = words[i];
      if (lines.length === maxLines - 1) break;
    }
  }

  if (lines.length < maxLines && line) lines.push(line);
  return lines.length ? lines : [''];
}
