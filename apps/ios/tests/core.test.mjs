import assert from 'node:assert/strict';
import { test } from 'node:test';
import { intersects, selection, parseBackup, mergeNotes, printHTML } from '../src/lib/core.ts';
const word = (id, text, x = 0.2) => ({ id, text, line: 0, x, y: .2, width: .1, height: .05, confidence: .9 });
test('a fast stroke selects crossed words even when neither endpoint is inside', () => {
  assert.equal(intersects({ x: 0, y: .22 }, { x: 1, y: .22 }, word(0, 'relief')), true);
  assert.equal(intersects({ x: 0, y: .4 }, { x: 1, y: .4 }, word(0, 'relief')), false);
  assert.equal(intersects({ x: .25, y: .23 }, { x: .25, y: .23 }, word(0, 'relief')), true);
  assert.equal(intersects({ x: .1, y: .23 }, { x: .1, y: .23 }, word(0, 'relief')), false);
});
test('selection follows reading order and preserves surrounding sentence', () => {
  const words = ['It', 'ended.', 'A', 'wave', 'of', 'relief', 'washed', 'over', 'her.', 'She', 'smiled.'].map((text, id) => word(id, text));
  assert.deepEqual(selection(words, new Set([7, 5, 6])), { phrase: 'relief washed over', context: 'A wave of relief washed over her.' });
  assert.deepEqual(selection(words, new Set()), { phrase: '', context: '' });
  assert.equal(selection(words, new Set([3, 5, 6])).phrase, 'wave … relief washed');
});
const note = { id: 'one', phrase: 'relief', context: '', meaning: '轻松', usage: '', example: '', source: '', category: '情绪描写', createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-01T00:00:00Z' };
test('backup parsing rejects incompatible and corrupt files before any merge', () => {
  const pack = notes => JSON.stringify({ app: 'InkPhrase-native', version: 1, notes });
  assert.deepEqual(parseBackup(pack([note])), [note]);
  assert.throws(() => parseBackup('{}'));
  assert.throws(() => parseBackup(pack([{ ...note, phrase: '' }])));
  assert.throws(() => parseBackup(pack([{ ...note, updatedAt: 'bad' }])));
  assert.throws(() => parseBackup(pack([note, note])));
  assert.throws(() => parseBackup(pack([{ ...note, meaning: {} }])));
});
test('restoring an older backup never overwrites a newer edit', () => {
  const newer = { ...note, meaning: '如释重负', updatedAt: '2026-02-01T00:00:00Z' };
  assert.deepEqual(mergeNotes([newer], [note]), [newer]);
  assert.deepEqual(mergeNotes([note], [newer]), [newer]);
});
test('user notes are escaped in PDF HTML and both paper formats are explicit', () => {
  const html = printHTML([{ ...note, phrase: '<img src=x onerror=alert(1)>', source: 'a & b' }], false);
  assert.ok(html.includes('&lt;img'));
  assert.ok(!html.includes('<img'));
  assert.ok(html.includes('a &amp; b'));
  assert.ok(html.includes('size:A4'));
  assert.ok(printHTML([note], true).includes('size:58mm'));
});
