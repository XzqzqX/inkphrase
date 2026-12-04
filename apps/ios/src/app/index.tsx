import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, AppState, Text, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { recognize } from '../../modules/inkphrase-vision';
import { Highlighter } from '../components/Highlighter';
import { NoteForm } from '../components/NoteForm';
import { Button, colors, Panel, Screen, s } from '../components/ui';
import { blankDraft, newId, type Draft, type Page } from '../lib/core';
import { analyze, keepPhoto, photoURI } from '../lib/device';
import { useStore } from '../lib/storage';

export default function Capture() {
  const { data, update } = useStore();
  const [draft, setDraft] = useState(data.draft);
  const [busy, setBusy] = useState('');
  const [saveError, setSaveError] = useState('');
  const [message, setMessage] = useState('');
  const [selectionEpoch, setSelectionEpoch] = useState(0);
  const latestDraft = useRef(draft);
  const dirty = useRef(false);
  function change(value: Draft) { latestDraft.current = value; dirty.current = true; setDraft(value); setMessage(''); }
  useEffect(() => {
    if (!dirty.current) return;
    const timer = setTimeout(() => { void update(d => ({ ...d, draft })).then(() => setSaveError('')).catch(() => setSaveError('草稿尚未保存，请重试。')); }, 400);
    return () => clearTimeout(timer);
  }, [draft, update]);
  useEffect(() => {
    const listener = AppState.addEventListener('change', state => { if (state !== 'active' && dirty.current) void update(d => ({ ...d, draft: latestDraft.current })).catch(() => setSaveError('草稿尚未保存，请重试。')); });
    return () => listener.remove();
  }, [update]);
  async function run(label: string, job: () => Promise<void>) {
    if (busy) return;
    setBusy(label); setMessage('');
    try { await job(); } catch (e) { Alert.alert('暂未完成', e instanceof Error ? e.message : String(e)); } finally { setBusy(''); }
  }
  async function readPage(page: Page) {
    setBusy('正在识别英文…');
    const result = await recognize(photoURI(page.uri));
    await update(d => ({ ...d, page: { ...page, ...result } }));
    if (!result.words.length) Alert.alert('没有识别到英文', '请拍摄清晰、正向的书页，或在下方手动输入。');
  }
  async function replacePage(page: Page) {
    const old = data.page;
    await update(d => ({ ...d, page }));
    if (old && old.uri !== page.uri) await FileSystem.deleteAsync(photoURI(old.uri), { idempotent: true }).catch(() => {});
    await readPage(page);
  }
  function pick(camera: boolean) {
    void run('正在准备照片…', async () => {
      if (camera) {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) throw new Error('需要相机权限才能拍照。也可以从相册选择照片，或手动录入。');
      }
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], allowsEditing: false, quality: 1 };
      const result = camera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
      if (result.canceled) return;
      const asset = result.assets[0];
      await replacePage(await keepPhoto(asset.uri, asset.width, asset.height));
    });
  }
  function save() {
    if (!draft.phrase.trim()) { Alert.alert('还没有表达', '先划选或输入一段英文。'); return; }
    void run('正在保存…', async () => {
      const date = new Date().toISOString();
      await update(d => ({ ...d, notes: [{ ...draft, phrase: draft.phrase.trim(), id: newId(), createdAt: date, updatedAt: date }, ...d.notes], draft }));
      setMessage('已保存到积累本。可以继续摘录下一句。');
    });
  }
  function requestAnalysis() {
    if (!data.endpoint) { Alert.alert('还没有配置讲解服务', '在设置中填写你自己的服务地址后可使用。现在也可以自行填写释义和用法。'); return; }
    Alert.alert('生成语境讲解', '将把这条表达和原文语境发送给设置中的讲解服务。照片不会上传。', [{ text: '取消', style: 'cancel' }, { text: '生成讲解', onPress: () => void run('正在生成讲解…', async () => { const result = await analyze(data.endpoint, draft); change({ ...draft, ...result }); }) }]);
  }
  return <Screen title="读到好句，划下来。" subtitle="从纸页到自己的英语表达积累本。">
    <Panel><Text style={s.heading}>从一张书页开始</Text><Text style={s.hint}>英文识别在 iPhone 本机完成，照片留在手机里。</Text><View style={s.row}><Button label="拍摄书页" disabled={!!busy} onPress={() => pick(true)} /><Button label="从相册选择" secondary disabled={!!busy} onPress={() => pick(false)} /></View></Panel>
    {!!busy && <View style={s.row}><ActivityIndicator color={colors.green} /><Text style={s.body}>{busy}</Text></View>}
    {data.page && <Panel><View pointerEvents={busy ? 'none' : 'auto'}><Highlighter key={`${data.page.uri}:${data.page.words.length}:${selectionEpoch}`} page={data.page} onSelection={(phrase, context) => change({ ...latestDraft.current, phrase, context, meaning: '', usage: '', example: '' })} /></View><View style={s.row}><Button label="重新识别" secondary disabled={!!busy} onPress={() => void run('正在识别…', () => readPage(data.page!))} /><Button label="旋转 90°" secondary disabled={!!busy} onPress={() => void run('正在旋转…', async () => { const page = data.page!; await replacePage(await keepPhoto(photoURI(page.uri), page.width, page.height, true)); })} /></View><Text style={s.hint}>请核对识别结果，特别是换行、标点和多栏页面。</Text></Panel>}
    <Panel><Text style={s.heading}>这一句，记下来</Text><NoteForm draft={draft} onChange={change} disabled={!!busy} /><Button label="生成语境讲解" secondary disabled={!!busy || !draft.phrase.trim()} onPress={requestAnalysis} /><Text style={s.hint}>生成的内容需要核对。也可以直接填写自己的理解。</Text><Button label="保存到积累本" disabled={!!busy || !draft.phrase.trim()} onPress={save} /><Button label="开始下一条" secondary disabled={!!busy} onPress={() => Alert.alert('清空当前草稿？', '已保存的笔记会保留。', [{ text: '取消', style: 'cancel' }, { text: '清空草稿', onPress: () => { change({ ...blankDraft(), source: draft.source }); setSelectionEpoch(value => value + 1); } }])} />{!!message && <Text accessibilityLiveRegion="polite" style={s.body}>{message}</Text>}{!!saveError && <><Text style={{ color: colors.danger }}>{saveError}</Text><Button label="重试保存草稿" onPress={() => void run('正在保存…', async () => { await update(d => ({ ...d, draft })); setSaveError(''); })} /></>}</Panel>
  </Screen>;
}
