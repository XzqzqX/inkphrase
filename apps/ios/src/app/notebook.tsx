import { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, colors, Field, Panel, Screen, s } from '../components/ui';
import { NoteForm } from '../components/NoteForm';
import { categories, type Note } from '../lib/core';
import { printNotes } from '../lib/device';
import { useStore } from '../lib/storage';

export default function Notebook() {
  const { data, update } = useStore();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('全部');
  const [editing, setEditing] = useState<Note | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [narrow, setNarrow] = useState(false);
  const [busy, setBusy] = useState(false);
  const found = data.notes.filter(n => (category === '全部' || n.category === category) && [n.phrase, n.context, n.meaning, n.usage, n.example, n.source].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const chosen = data.notes.filter(n => selected.has(n.id));
  function toggle(id: string) { setSelected(previous => { const next = new Set(previous); if (next.has(id)) next.delete(id); else next.add(id); return next; }); }
  async function run(job: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    try { await job(); } catch (e) { Alert.alert('暂未完成', e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  }
  const save = () => void run(async () => {
    if (!editing?.phrase.trim()) throw new Error('摘录表达不能为空。');
    const note = { ...editing, phrase: editing.phrase.trim(), updatedAt: new Date().toISOString() };
    await update(d => ({ ...d, notes: d.notes.map(n => n.id === note.id ? note : n) }));
    setEditing(null);
  });
  function remove(note: Note) {
    Alert.alert('删除这条摘录？', note.phrase, [{ text: '取消', style: 'cancel' }, { text: '删除', style: 'destructive', onPress: () => void run(async () => {
      await update(d => ({ ...d, notes: d.notes.filter(n => n.id !== note.id) }));
      setSelected(previous => { const next = new Set(previous); next.delete(note.id); return next; });
      setEditing(null);
    }) }]);
  }
  return <Screen title="我的表达积累本" subtitle={`${data.notes.length} 条摘录，每一句都有自己的语境。`}>
    <Field label="查找摘录" placeholder="搜索表达、释义或来源" value={query} onChangeText={setQuery} autoCapitalize="none" />
    <View style={s.row}>{['全部', ...categories].map(value => <Pressable key={value} accessibilityRole="radio" accessibilityState={{ selected: category === value }} onPress={() => setCategory(value)} style={[s.chip, category === value && { backgroundColor: colors.green }]}><Text style={[s.chipText, category === value && { color: '#FFF' }]}>{value}</Text></Pressable>)}</View>
    {!!data.notes.length && <Panel><Text style={s.heading}>带回纸质笔记</Text><Text style={s.hint}>已选择 {chosen.length} 条。A4 可通过 AirPrint 打印；58 mm PDF 可分享给支持导入 PDF 的打印机应用。</Text><View style={s.row}><Button label="选中搜索结果" secondary disabled={!found.length} onPress={() => setSelected(new Set(found.map(n => n.id)))} /><Button label="取消全选" secondary onPress={() => setSelected(new Set())} /></View><View style={s.row}><Button label="A4" secondary={narrow} onPress={() => setNarrow(false)} /><Button label="58 mm" secondary={!narrow} onPress={() => setNarrow(true)} /></View><View style={s.row}><Button label="导出 PDF" disabled={busy || !chosen.length} onPress={() => void run(() => printNotes(chosen, narrow, true))} /><Button label="系统打印" secondary disabled={busy || !chosen.length} onPress={() => void run(() => printNotes(chosen, narrow, false))} /></View></Panel>}
    {!found.length && <Panel><Text style={s.heading}>{data.notes.length ? '没有匹配的摘录' : '第一句，从今天开始'}</Text><Text style={s.body}>{data.notes.length ? '试试其他关键词或分类。' : '去「摘录」拍一张书页，或者直接输入一句想留下来的英文。'}</Text></Panel>}
    {found.map(note => <Panel key={note.id}><View style={[s.row, { justifyContent: 'space-between' }]}><Text style={s.chipText}>{note.category}</Text><Pressable accessibilityRole="checkbox" accessibilityLabel={`选择 ${note.phrase}`} accessibilityState={{ checked: selected.has(note.id) }} onPress={() => toggle(note.id)} style={[s.chip, selected.has(note.id) && { backgroundColor: colors.gold }]}><Text style={s.chipText}>{selected.has(note.id) ? '✓ 已选择' : '选择打印'}</Text></Pressable></View><Text selectable style={[s.heading, { lineHeight: 29 }]}>{note.phrase}</Text>{!!note.meaning && <Text style={s.body}>{note.meaning}</Text>}{!!note.context && <Text selectable style={s.hint}>{note.context}</Text>}<Text style={s.hint}>{note.source || '未填写来源'} · {new Date(note.createdAt).toLocaleDateString('zh-CN')}</Text><Button label="查看与编辑" secondary onPress={() => setEditing({ ...note })} /></Panel>)}
    <Modal visible={!!editing} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => { if (!busy) setEditing(null); }}><SafeAreaView style={s.screen}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}>{editing && <><Text style={s.title}>留下自己的理解</Text><NoteForm draft={editing} disabled={busy} onChange={draft => setEditing({ ...editing, ...draft })} /><Button label="保存修改" disabled={busy} onPress={save} /><Button label="取消" secondary disabled={busy} onPress={() => setEditing(null)} /><Button label="删除这条摘录" danger disabled={busy} onPress={() => remove(editing)} /></>}</ScrollView></SafeAreaView></Modal>
  </Screen>;
}
