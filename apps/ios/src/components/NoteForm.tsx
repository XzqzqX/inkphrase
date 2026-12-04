import { Pressable, Text, View } from 'react-native';
import { categories, type Draft } from '../lib/core';
import { colors, Field, s } from './ui';
export function NoteForm({ draft, onChange, disabled = false }: { draft: Draft; onChange: (draft: Draft) => void; disabled?: boolean }) {
  const field = (name: keyof Draft, label: string, multiline = true, placeholder = '') => <Field label={label} value={draft[name]} multiline={multiline} placeholder={placeholder} editable={!disabled} maxLength={name === 'phrase' ? 2000 : name === 'context' ? 8000 : 6000} onChangeText={value => onChange({ ...draft, [name]: value })} />;
  return <View style={{ gap: 15 }}>
    {field('phrase', '摘录表达', true, '选择照片上的文字，或直接输入英文')}
    {field('context', '原文语境', true, '保留完整句子，方便理解表达')}
    <Text style={s.label}>分类</Text><View style={s.row}>{categories.map(category => <Pressable accessibilityRole="radio" accessibilityState={{ selected: draft.category === category }} key={category} disabled={disabled} onPress={() => onChange({ ...draft, category })} style={[s.chip, draft.category === category && { backgroundColor: colors.green }]}><Text style={[s.chipText, draft.category === category && { color: '#FFF' }]}>{category}</Text></Pressable>)}</View>
    {field('meaning', '语境释义', true, '这句话在这里表达什么？')}
    {field('usage', '用法与搭配', true, '记录结构、搭配和易错点')}
    {field('example', '我的例句', true, '试着用这个表达写一句话')}
    {field('source', '来源 / 页码', false, '例如：英语教材 Unit 3 · p.42')}
  </View>;
}
