# 原生版本验证记录

应用功能验证日期：2026-12-02。2026-12-03 整理为统一仓库中的 `apps/ios`，GitHub 工作流放在仓库根目录。

## 已完成

- 运行环境：Windows，Node 24.22.3，Expo 58.1.0 / React Native 0.88.1。
- `tsc --noEmit`：通过。
- `eslint .`：通过，无错误或警告。PanResponder 注册事件处有一条带理由的精确例外，事件回调中的 ref 读取不发生在渲染期。
- `node --test tests/core.test.mjs`：5 项测试通过，覆盖快速划线穿过词框、空选择与上下文、损坏备份拒绝、合并保留较新的笔记和 PDF HTML 转义。
- `expo export --platform ios`：通过，1157 个模块，生成约 2.6 MB Hermes bundle。这个产物只是 JS 资源，不是安装包。
- `expo-modules-autolinking resolve --platform apple --json`：发现本地 `inkphrase-vision`、`InkPhraseVision.podspec` 和 `InkPhraseVisionModule`。
- 检查 ImageManipulator 的 iOS 实现：会在变换前归一化图片方向；Vision 与屏幕用同一张已保存图片的坐标。
- 项目没有 Apple 账号密码、签名证书、模型密钥或个人照片。

## 2026-12-03 仓库重组检查

- 在新的 `apps/ios` 目录执行 `npm ci`、类型检查、lint、5 项核心测试和 iOS JS 资源打包，均通过；应用代码和依赖配置与原版本一致。
- 在新目录运行 Apple 模块自动链接检查，仍可发现 `InkPhraseVisionModule` 和其 podspec。
- 根目录工作流的运行目录、依赖缓存、IPA 和日志路径均已核对；只保留手动触发。
- 使用 Git 实际检查忽略规则：Swift 模块及工作流可提交，生成的 iOS / Android 工程和依赖被排除。

## 尚未完成，不能声称通过

- Xcode / CocoaPods 真机编译：Windows 上没有 Xcode。尝试 iOS prebuild 时 Expo 明确要求 macOS / Linux，未生成 iOS 工程。
- 附带 macOS GitHub Actions 工作流，但还没有在云端执行。使用者自行在 GitHub 上传仓库并触发构建。
- `.ipa` 打包与个人签名、iPhone 安装和启动。
- 真机拍照权限、Vision OCR 正确率、划选触摸、后台恢复、PDF 和 AirPrint 实物输出。
- 在线讲解真实服务：没有配置，不能声称 AI 已可用。

## 接下来

1. 登录 GitHub，创建 `inkphrase` 私有仓库，上传整个 repository 目录的内容（包含根目录 `.github` 和 `apps/ios`），运行手动工作流。
2. 解决实际 Xcode 编译日志中的错误，确认产物为 iphoneos / arm64 / Release，含主 JS bundle。
3. 通过 AltStore Classic 个人签名、安装。免费签名通常每 7 天刷新。
4. 在 iPhone 上依次测拍照、相册、划选、编辑保存、杀进程重启、备份恢复和 PDF 输出。

安装限制官方来源：

- https://faq.altstore.io/altstore-classic/how-to-install-altstore-windows
- https://faq.altstore.io/altstore-classic/your-altstore
- https://developer.apple.com/testflight/
- https://docs.github.com/en/actions/reference/runners/github-hosted-runners
