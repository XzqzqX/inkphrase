import { NativeTabs } from 'expo-router/native-tabs';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StorageProvider, useStore } from '../lib/storage';
import { Button, colors, Screen, s } from '../components/ui';

function Navigation() {
  const store = useStore();
  if (!store.ready) return <Screen title="拾句" subtitle="把读到的好表达，变成自己的。">{store.error ? <><Text style={s.body}>{store.error}</Text><Button label="重新读取" onPress={store.reload} /></> : <ActivityIndicator color={colors.green} />}</Screen>;
  return <><StatusBar style="dark" /><NativeTabs tintColor={colors.green} backgroundColor={colors.paper}>
    <NativeTabs.Trigger name="index"><NativeTabs.Trigger.Icon sf="highlighter" /><NativeTabs.Trigger.Label>摘录</NativeTabs.Trigger.Label></NativeTabs.Trigger>
    <NativeTabs.Trigger name="notebook"><NativeTabs.Trigger.Icon sf="books.vertical" /><NativeTabs.Trigger.Label>积累本</NativeTabs.Trigger.Label></NativeTabs.Trigger>
    <NativeTabs.Trigger name="settings"><NativeTabs.Trigger.Icon sf="gearshape" /><NativeTabs.Trigger.Label>设置</NativeTabs.Trigger.Label></NativeTabs.Trigger>
  </NativeTabs></>;
}
export default function Layout() { return <SafeAreaProvider><StorageProvider><Navigation /></StorageProvider></SafeAreaProvider>; }
