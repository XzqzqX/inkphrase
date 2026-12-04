import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { ReactNode } from 'react';

export const colors = { paper: '#F6F4ED', ink: '#22372C', green: '#2F614A', soft: '#E8ECDD', muted: '#667063', line: '#D9DECE', gold: '#E8C863', white: '#FFFFFF', danger: '#A43E32' };
export function Screen({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return <SafeAreaView style={s.screen} edges={['top', 'left', 'right']}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}><Text style={s.eyebrow}>INKPHRASE · 拾句</Text><Text style={s.title}>{title}</Text><Text style={s.subtitle}>{subtitle}</Text>{children}</ScrollView></SafeAreaView>;
}
export function Button({ label, onPress, secondary, disabled, danger }: { label: string; onPress: () => void; secondary?: boolean; disabled?: boolean; danger?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [s.button, secondary && s.secondary, danger && { backgroundColor: colors.danger }, (pressed || disabled) && { opacity: disabled ? .45 : .75 }]}><Text style={[s.buttonText, secondary && { color: colors.ink }]}>{label}</Text></Pressable>;
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return <View style={s.field}><Text style={s.label}>{label}</Text><TextInput accessibilityLabel={label} placeholderTextColor="#8A9084" autoCapitalize="sentences" style={[s.input, props.multiline && { minHeight: 88, textAlignVertical: 'top' }]} {...props} /></View>;
}
export function Panel({ children }: { children: ReactNode }) { return <View style={s.panel}>{children}</View>; }
export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper }, content: { padding: 22, gap: 16, paddingBottom: 38 },
  eyebrow: { color: colors.green, fontSize: 11, fontWeight: '700', letterSpacing: 2 }, title: { color: colors.ink, fontSize: 32, fontWeight: '700' },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 22, marginTop: -7 },
  panel: { padding: 18, borderRadius: 20, backgroundColor: colors.white, gap: 13, borderWidth: 1, borderColor: colors.line },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, alignItems: 'center' },
  button: { minHeight: 46, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 17, paddingVertical: 11, borderRadius: 13, backgroundColor: colors.green },
  secondary: { backgroundColor: colors.soft }, buttonText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  field: { gap: 7 }, label: { color: colors.ink, fontSize: 13, fontWeight: '600' },
  input: { borderWidth: 1, borderColor: colors.line, borderRadius: 12, padding: 12, fontSize: 16, lineHeight: 23, color: colors.ink, backgroundColor: '#FFF' },
  body: { color: colors.ink, fontSize: 15, lineHeight: 24 }, hint: { color: colors.muted, fontSize: 12, lineHeight: 19 }, heading: { color: colors.ink, fontSize: 20, fontWeight: '600' },
  chip: { paddingHorizontal: 12, paddingVertical: 9, backgroundColor: colors.soft, borderRadius: 20 }, chipText: { color: colors.green, fontSize: 12 },
});
