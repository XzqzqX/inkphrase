export const categories = ['情绪描写', '动作描写', '环境描写', '人物刻画', '实用表达', '其他'] as const;
export type Category = typeof categories[number];
export type Word = { id: number; text: string; line: number; x: number; y: number; width: number; height: number; confidence: number };
export type Page = { uri: string; width: number; height: number; words: Word[]; text: string };
export type Note = { id: string; phrase: string; context: string; meaning: string; usage: string; example: string; source: string; category: Category; createdAt: string; updatedAt: string };
export type Draft = Omit<Note, 'id' | 'createdAt' | 'updatedAt'>;
export type Point = { x: number; y: number };
export const blankDraft = (): Draft => ({ phrase: '', context: '', meaning: '', usage: '', example: '', source: '', category: '其他' });
export const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

// Liang–Barsky segment clipping. It catches words crossed between sampled touch events.
export function intersects(a: Point, b: Point, word: Word, pad = 0): boolean {
  let low = 0, high = 1;
  const dx = b.x - a.x, dy = b.y - a.y;
  const p = [-dx, dx, -dy, dy];
  const q = [a.x - word.x + pad, word.x + word.width + pad - a.x, a.y - word.y + pad, word.y + word.height + pad - a.y];
  for (let i = 0; i < 4; i++) {
    if (p[i] === 0) { if (q[i] < 0) return false; continue; }
    const r = q[i] / p[i];
    if (p[i] < 0) low = Math.max(low, r); else high = Math.min(high, r);
    if (low > high) return false;
  }
  return true;
}
export function selection(words: Word[], ids: Set<number>): { phrase: string; context: string } {
  const selected = words.filter(w => ids.has(w.id));
  if (!selected.length) return { phrase: '', context: '' };
  const first = words.findIndex(w => w.id === selected[0].id);
  const last = words.findIndex(w => w.id === selected[selected.length - 1].id);
  let start = first, end = last;
  while (start > 0 && !/[.!?][”"')]*$/.test(words[start - 1].text) && first - start < 80) start--;
  while (end < words.length - 1 && !/[.!?][”"')]*$/.test(words[end].text) && end - last < 80) end++;
  const phrase: string[] = [];
  let previousIndex = -1;
  words.forEach((word, index) => {
    if (!ids.has(word.id)) return;
    if (previousIndex >= 0 && index > previousIndex + 1) phrase.push('…');
    phrase.push(word.text); previousIndex = index;
  });
  return { phrase: phrase.join(' '), context: words.slice(start, end + 1).map(w => w.text).join(' ') };
}
export function validateNote(value: unknown): Note {
  if (!value || typeof value !== 'object') throw new Error('备份包含无效笔记。');
  const input = value as Record<string, unknown>;
  const result = {} as Record<string, string>;
  for (const key of ['id', 'phrase', 'context', 'meaning', 'usage', 'example', 'source', 'createdAt', 'updatedAt']) {
    if (typeof input[key] !== 'string' || (input[key] as string).length > 12000) throw new Error('笔记字段无效或过长。');
    result[key] = input[key] as string;
  }
  if (!result.id || !result.phrase.trim() || !Number.isFinite(Date.parse(result.createdAt)) || !Number.isFinite(Date.parse(result.updatedAt))) throw new Error('笔记缺少表达或日期。');
  result.category = categories.includes(input.category as Category) ? input.category as Category : '其他';
  return result as Note;
}
export function parseBackup(text: string): Note[] {
  if (text.length > 10_000_000) throw new Error('备份文件超过 10 MB。');
  const data = JSON.parse(text);
  if (data.app !== 'InkPhrase-native' || data.version !== 1 || !Array.isArray(data.notes) || data.notes.length > 10000) throw new Error('请选择 InkPhrase 原生版导出的 JSON 备份。');
  const notes = data.notes.map(validateNote);
  if (new Set(notes.map((n: Note) => n.id)).size !== notes.length) throw new Error('备份存在重复编号。');
  return notes;
}
export function mergeNotes(current: Note[], incoming: Note[]): Note[] {
  const merged = new Map(current.map(n => [n.id, n]));
  for (const note of incoming) {
    const previous = merged.get(note.id);
    if (!previous || Date.parse(note.updatedAt) > Date.parse(previous.updatedAt)) merged.set(note.id, note);
  }
  return [...merged.values()].sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}
export function escapeHTML(value: string) { return value.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!)); }
export function printHTML(notes: Note[], narrow: boolean) {
  return `<!doctype html><html lang="zh"><head><meta charset="utf-8"><style>@page{size:${narrow ? '58mm 210mm' : 'A4'};margin:${narrow ? '4mm' : '14mm'}}body{font-family:-apple-system,"PingFang SC",sans-serif;color:#222;font-size:${narrow ? 11 : 13}px;line-height:1.55}h1{font-size:20px}h2{font-size:${narrow ? 15 : 19}px}article{border-top:1px solid #999;padding:12px 0;overflow-wrap:anywhere}p{white-space:pre-wrap}small{color:#555}</style></head><body><h1>拾句 · InkPhrase</h1>${notes.map(n => `<article><small>${escapeHTML(n.category)}</small><h2>${escapeHTML(n.phrase)}</h2>${[['语境', n.context], ['释义', n.meaning], ['用法', n.usage], ['例句', n.example], ['来源', n.source]].filter(([, value]) => value).map(([label, value]) => `<p><b>${label}</b><br>${escapeHTML(value)}</p>`).join('')}</article>`).join('')}</body></html>`;
}
