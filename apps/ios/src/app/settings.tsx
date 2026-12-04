import { useState } from 'react';
import { Alert, Text } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system/legacy';
import { Button, Field, Panel, Screen, s } from '../components/ui';
import { mergeNotes, parseBackup } from '../lib/core';
import { exportNotes } from '../lib/device';
import { useStore } from '../lib/storage';

export default function Settings() {
  const { data, update } = useStore();
  const [endpoint, setEndpoint] = useState(data.endpoint);
  const [busy, setBusy] = useState(false);
  async function run(job: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    try { await job(); } catch (e) { Alert.alert('暂未完成', e instanceof Error ? e.message : String(e)); } finally { setBusy(false); }
  }
  async function importBackup() {
    const result = await DocumentPicker.getDocumentAsync({ type: 'application/json', copyToCacheDirectory: true });
    if (result.canceled) return;
    const asset = result.assets[0];
    if ((asset.size ?? 0) > 10_000_000) throw new Error('备份文件超过 10 MB。');
    const incoming = parseBackup(await FileSystem.readAsStringAsync(asset.uri));
    Alert.alert('合并笔记备份', `读到 ${incoming.length} 条笔记。现有笔记会保留；同一条笔记使用较新的版本。`, [{ text: '取消', style: 'cancel' }, { text: '合并', onPress: () => void run(async () => {
      await update(d => ({ ...d, notes: mergeNotes(d.notes, incoming) }));
      Alert.alert('导入完成', '笔记已合并到积累本。');
    }) }]);
  }
  return <Screen title="留住每一点积累" subtitle="本机保存，自由整理。">
    <Panel><Text style={s.heading}>备份与恢复</Text><Text style={s.body}>你的 {data.notes.length} 条笔记保存在这台手机里。卸载 App 前请导出备份。</Text><Text style={s.hint}>JSON 备份包含已保存的文字笔记，不包含照片和未保存草稿。</Text><Button label="导出笔记备份" disabled={busy || !data.notes.length} onPress={() => void run(() => exportNotes(data.notes))} /><Button label="导入笔记备份" secondary disabled={busy} onPress={() => void run(importBackup)} /></Panel>
    <Panel><Text style={s.heading}>语境讲解 · 可选</Text><Text style={s.body}>配置你自己的讲解服务后，可以生成释义、用法和例句。也可以直接记录自己的理解。</Text><Field label="讲解服务完整地址" placeholder="https://你的服务/api/analyze" value={endpoint} onChangeText={setEndpoint} keyboardType="url" autoCapitalize="none" autoCorrect={false} /><Text style={s.hint}>使用时只发送表达和原文语境。照片不会发送。模型密钥应保存在服务端。</Text><Button label="保存服务设置" disabled={busy} onPress={() => void run(async () => {
      const value = endpoint.trim();
      if (value) {
        let url: URL; try { url = new URL(value); } catch { throw new Error('请输入完整的 HTTPS 地址。'); }
        if (url.protocol !== 'https:' || url.username || url.password) throw new Error('服务地址需要 HTTPS，且不能包含密码。');
      }
      await update(d => ({ ...d, endpoint: value })); setEndpoint(value); Alert.alert('设置已保存');
    })} /></Panel>
    <Panel><Text style={s.heading}>拾句 · InkPhrase</Text><Text style={s.body}>读到好表达，让它成为自己的。</Text><Text style={s.hint}>原生 iPhone 版 0.1.0\n英文 OCR：Apple Vision，本机离线运行。\n照片划选、笔记和备份无需注册账号。\n打印通过系统 AirPrint 或导出 PDF；不直接连接蓝牙打印机。</Text></Panel>
  </Screen>;
}
