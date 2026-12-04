import * as FileSystem from 'expo-file-system/legacy';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { categories, newId, printHTML, type Draft, type Note, type Page } from './core';

export const photoURI = (relative: string) => `${FileSystem.documentDirectory}${relative}`;
export async function keepPhoto(uri: string, width: number, height: number, rotate = false): Promise<Page> {
  if (!FileSystem.documentDirectory) throw new Error('手机文件存储暂不可用。');
  const context = ImageManipulator.manipulate(uri);
  if (rotate) context.rotate(90);
  const largest = Math.max(width, height);
  if (largest > 2600) {
    const wide = rotate ? height >= width : width >= height;
    context.resize(wide ? { width: 2600 } : { height: 2600 });
  }
  const image = await context.renderAsync();
  const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: .94 });
  const relative = `inkphrase-pages/${newId()}.jpg`;
  await FileSystem.makeDirectoryAsync(photoURI('inkphrase-pages'), { intermediates: true });
  await FileSystem.copyAsync({ from: saved.uri, to: photoURI(relative) });
  context.release(); image.release();
  return { uri: relative, width: saved.width, height: saved.height, words: [], text: '' };
}
export async function exportNotes(notes: Note[]) {
  if (!FileSystem.cacheDirectory) throw new Error('无法创建备份文件。');
  const uri = `${FileSystem.cacheDirectory}InkPhrase-${new Date().toISOString().slice(0, 10)}.json`;
  await FileSystem.writeAsStringAsync(uri, JSON.stringify({ app: 'InkPhrase-native', version: 1, notes }, null, 2));
  await Sharing.shareAsync(uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: '保存拾句备份' });
}
export async function printNotes(notes: Note[], narrow: boolean, share: boolean) {
  if (!notes.length) throw new Error('请先选择要打印的笔记。');
  const pdf = await Print.printToFileAsync({ html: printHTML(notes, narrow), width: narrow ? 164.4 : 595.3, height: narrow ? 595.3 : 841.9, margins: { top: 0, bottom: 0, left: 0, right: 0 } });
  if (share) await Sharing.shareAsync(pdf.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: '导出拾句 PDF' });
  else await Print.printAsync({ uri: pdf.uri });
}
export async function analyze(endpoint: string, draft: Draft): Promise<Pick<Draft, 'meaning' | 'usage' | 'example' | 'category'>> {
  let url: URL;
  try { url = new URL(endpoint); } catch { throw new Error('请先在设置中填写讲解服务地址。'); }
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('讲解服务需要 HTTPS 地址，且地址中不能含密码。');
  if (!draft.phrase.trim() || draft.phrase.length > 2000 || draft.context.length > 8000) throw new Error('表达不能为空且最多 2000 字，语境最多 8000 字。');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch(url.toString(), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phrase: draft.phrase, context: draft.context }), signal: controller.signal });
    const json = await response.json();
    if (!response.ok) throw new Error(typeof json.error === 'string' ? json.error : '讲解服务暂不可用。');
    const result = json.analysis ?? json;
    for (const field of ['meaning', 'usage', 'example']) if (typeof result[field] !== 'string' || result[field].length > 6000) throw new Error('讲解服务返回了无效格式。');
    return { meaning: result.meaning, usage: result.usage, example: result.example, category: categories.includes(result.category) ? result.category : '其他' };
  } finally { clearTimeout(timer); }
}
