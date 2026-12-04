import { requireOptionalNativeModule } from 'expo';
import type { Word } from '../../src/lib/core';
type Recognition = { words: Word[]; text: string; width: number; height: number };
const vision = requireOptionalNativeModule<{ recognize(uri: string): Promise<Recognition> }>('InkPhraseVision');
export async function recognize(uri: string): Promise<Recognition> {
  if (!vision) throw new Error('当前运行环境不包含 iPhone 文字识别模块。请安装 InkPhrase 独立原生版本；Expo Go 无法运行此功能。');
  return vision.recognize(uri);
}
