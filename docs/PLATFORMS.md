# 平台与代码组织

仓库名：`inkphrase`。当前约定两大块：`apps/ios` 和 `apps/other`。

| 路径 | 用途 | 目前状态 |
| --- | --- | --- |
| `apps/ios` | 原生 iPhone 应用 | 有源码与本地检查记录，尚待 Xcode / 真机验证 |
| `apps/other/android` | Android 及可运行 APK 的华为设备 | 规划占位 |
| `apps/other/harmonyos` | 原生鸿蒙 | 规划占位 |
| `.github/workflows` | 全仓库构建入口 | 当前只有 iOS 手动工作流 |

## 数据与业务复用

现在只有一个实际应用，因此保留 iOS 应用独立的 `package.json` 和锁文件，不提前设置 npm workspaces。后续 Android 实现时，优先把选择几何、笔记数据结构、备份验证和讲解协议提取到共享模块，避免复制后逐渐分叉。原生鸿蒙能复用多少代码需要按其实际工具链验证；数据协议可以先保持一致。

相机、OCR、持久化和打印属于平台能力，必须逐个平台验证。Apple Vision 是当前 iOS 实现，不是跨平台 OCR 引擎。

## 华为适配边界

品牌不等于操作系统。能够安装 Android APK 的目标设备走 Android 适配；需要原生鸿蒙应用的目标设备走 HarmonyOS 适配。正式启动前先记录目标机型和系统版本。

华为官方提供 DevEco Studio、ArkTS、ArkUI 和 HarmonyOS SDK：[官方开发入口](https://developer.huawei.com/consumer/en/harmonyos/develop/)。

## 构建边界

GitHub 从仓库根目录 `.github/workflows` 读取工作流。iOS 的 shell 步骤使用 `apps/ios` 工作目录；依赖缓存指向 `apps/ios/package-lock.json`；安装包与日志产物路径也带 `apps/ios/` 前缀。

`apps/ios/ios`、`apps/ios/android` 由 Expo 生成并忽略，`apps/ios/modules/inkphrase-vision/ios` 则是需要提交的 Swift 模块源码。不能使用会忽略任意 `ios` 子目录的宽泛规则。

参照：[GitHub 工作流语法](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)、[Expo 多应用仓库说明](https://docs.expo.dev/guides/monorepos/)。
