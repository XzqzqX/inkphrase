import { useLayoutEffect, useRef, useState } from 'react';
import { Image, PanResponder, Pressable, ScrollView, Text, View } from 'react-native';
import { intersects, selection, type Page, type Point } from '../lib/core';
import { photoURI } from '../lib/device';
import { Button, colors, s } from './ui';

export function Highlighter({ page, onSelection }: { page: Page; onSelection: (phrase: string, context: string) => void }) {
  const [width, setWidth] = useState(280);
  const [zoom, setZoom] = useState(1);
  const [mode, setMode] = useState<'draw' | 'erase' | 'move'>('draw');
  const [ids, setIds] = useState<Set<number>>(new Set());
  const [showWords, setShowWords] = useState(false);
  const chosen = useRef(ids);
  const previous = useRef<Point | null>(null);
  const displayWidth = width * zoom;
  const displayHeight = displayWidth * page.height / page.width;
  const publish = (next: Set<number>) => {
    chosen.current = next; setIds(next);
    const picked = selection(page.words, next); onSelection(picked.phrase, picked.context);
  };
  const latest = useRef({ mode, displayWidth, displayHeight, page, publish });
  useLayoutEffect(() => { latest.current = { mode, displayWidth, displayHeight, page, publish }; });
  // PanResponder registers callbacks here; refs are only read during native touch events.
  // eslint-disable-next-line react-hooks/refs
  const [responder] = useState(() => {
    const apply = (x: number, y: number) => {
      const current = latest.current;
      const point = { x: x / current.displayWidth, y: y / current.displayHeight };
      const next = new Set(chosen.current);
      for (const word of current.page.words) if (intersects(previous.current ?? point, point, word)) {
        if (current.mode === 'erase') next.delete(word.id); else next.add(word.id);
      }
      previous.current = point;
      if (next.size !== chosen.current.size || [...next].some(id => !chosen.current.has(id))) current.publish(next);
    };
    return PanResponder.create({
      onStartShouldSetPanResponder: () => latest.current.mode !== 'move',
      onMoveShouldSetPanResponder: () => latest.current.mode !== 'move',
      onPanResponderGrant: e => { previous.current = null; apply(e.nativeEvent.locationX, e.nativeEvent.locationY); },
      onPanResponderMove: e => apply(e.nativeEvent.locationX, e.nativeEvent.locationY),
      onPanResponderRelease: () => { previous.current = null; },
      onPanResponderTerminate: () => { previous.current = null; },
      onPanResponderTerminationRequest: () => false,
    });
  });
  return <View style={{ gap: 12 }}>
    <View style={s.row}>{([['draw', '划选'], ['erase', '擦除'], ['move', '移动']] as const).map(([key, text]) => <Button key={key} label={text} secondary={mode !== key} onPress={() => setMode(key)} />)}<Button label={`${zoom}×`} secondary onPress={() => setZoom(z => z === 1 ? 1.5 : z === 1.5 ? 2 : 1)} /></View>
    <Text style={s.hint}>沿着文字划过即可摘录。放大后切换「移动」浏览照片，再切回「划选」。</Text>
    <View onLayout={e => setWidth(e.nativeEvent.layout.width)} style={{ maxHeight: 470, overflow: 'hidden', borderRadius: 12, backgroundColor: colors.soft }}>
      <ScrollView nestedScrollEnabled scrollEnabled={mode === 'move'}><ScrollView horizontal scrollEnabled={mode === 'move'}><View {...responder.panHandlers} accessible accessibilityLabel="照片划选区域；也可使用下方逐词选择" style={{ width: displayWidth, height: displayHeight }}>
        <Image pointerEvents="none" source={{ uri: photoURI(page.uri) }} style={{ width: displayWidth, height: displayHeight }} resizeMode="stretch" />
        {page.words.filter(w => ids.has(w.id)).map(w => <View pointerEvents="none" key={w.id} style={{ position: 'absolute', left: w.x * displayWidth, top: w.y * displayHeight, width: w.width * displayWidth, height: w.height * displayHeight, backgroundColor: 'rgba(242, 205, 76, 0.5)', borderBottomWidth: 1, borderColor: '#B39B3E' }} />)}
      </View></ScrollView></ScrollView>
    </View>
    <View style={s.row}><Text style={s.hint}>{page.words.length} 个词 · 已选 {ids.size} 个</Text><Button label="清除选择" secondary onPress={() => publish(new Set())} /><Button label={showWords ? '收起文字' : '逐词选择'} secondary onPress={() => setShowWords(!showWords)} /></View>
    {showWords && <View style={s.row}>{page.words.map(w => <Pressable key={w.id} accessibilityRole="checkbox" accessibilityState={{ checked: ids.has(w.id) }} accessibilityLabel={w.text} onPress={() => { const next = new Set(ids); if (next.has(w.id)) next.delete(w.id); else next.add(w.id); publish(next); }} style={[s.chip, ids.has(w.id) && { backgroundColor: colors.gold }]}><Text style={s.chipText}>{w.text}</Text></Pressable>)}</View>}
  </View>;
}
