# 拾句 · InkPhrase 原生 iPhone 版

独立的 React Native iOS 应用。界面使用原生控件，自定义 Swift 模块调用 Apple Vision；需要编译安装，不通过网站或 Expo Go 交付。

当前目录是原生工程源码，不是已经签名的安装包。Windows 可以编辑和检查代码，iPhone 二进制仍要在 macOS + Xcode 上编译。

## 已实现的源码功能

- 相机 / 相册导入书页，压缩和旋转图片。
- 本机离线英文 OCR，返回逐词位置；荧光笔划选、擦除、放大和逐词点选。
- 自动带出句子语境，可核对改正；释义、用法、例句和来源可编辑。
- 本机笔记、草稿、分类搜索；JSON 导出和合并恢复。
- A4 / 58 mm PDF 和系统 AirPrint。58 mm 并不保证任意蓝牙打印机直连。
- 可选 HTTPS 讲解服务。没有配置模型密钥或在线服务，默认不发送任何学习内容。

## 个人安装：无需公开上架

1. 在 Mac 或 GitHub Actions 的 macOS 机器上编译，得到 `InkPhrase-unsigned.ipa`。
2. 在自己的 Windows 上安装官方 AltServer / AltStore Classic，按官方教程连接 iPhone。
3. 把 IPA 交给 AltStore，用自己的普通 Apple 账号签名后安装到手机。

免费账号的 App 通常每 7 天需要刷新签名。AltStore 会尝试自动刷新，仍需满足它的电脑连接条件；过期后 App 暂时无法打开。不要为了刷新直接删除 App；先保留笔记备份。Apple 账号密码只在你自己的安装工具中输入，不放进本项目或聊天。

AltStore 官方教程：https://faq.altstore.io/altstore-classic/how-to-install-altstore-windows

TestFlight 是另一种测试分发方式，不要求公开发布到 App Store，但发布者需要 Apple Developer Program。本项目的个人安装路线不依赖 TestFlight。

## 本地检查

Node.js 24.3 或更高版本：

```sh
npm ci
npm run typecheck
npm run lint
npm test
npm run export:ios
```

`export:ios` 只生成 React Native 的 JS / Hermes bundle，用于检查打包；它本身不能安装到 iPhone。

## 在云端生成 IPA

本应用位于统一仓库 `inkphrase` 的 `apps/ios`。上传时使用整个仓库根目录的内容，不能只上传本应用目录。编译入口是仓库根目录的 `.github/workflows/ios-personal.yml`，依赖安装与编译都在 `apps/ios` 执行。说明见 [仓库 README](../../README.md) 和 [安装教程](../../docs/INSTALL.zh-CN.txt)。

Actions → Build personal iPhone IPA → Run workflow。成功后下载 `InkPhrase-personal-iPhone` artifact，解压得到 IPA 和 SHA-256。它是未签名真机包，需要第 2 步的个人签名才可安装。云端 macOS 会消耗 GitHub Actions 配额；没有启用付费额度或自动触发构建。

在 Mac 上先进入 `apps/ios`，再运行 `npm ci`、`bash scripts/build-unsigned-ios.sh`。脚本使用 Release / iphoneos，检查 arm64 架构和内置 JS bundle，避免把模拟器包误当真机包。

## 开发说明

- Expo SDK 58 / React Native 0.88 / React 19.3。
- `src/app`：摘录、积累本和设置。
- `modules/inkphrase-vision`：Swift Vision OCR，本地 Expo Module 自动链接。
- `src/lib/core.ts`：选择几何、句子上下文、备份验证和打印内容。
- `src/lib/storage.tsx`：串行本机写入，读取失败时不覆盖已有数据。
- `src/lib/device.ts`：相机照片存储、PDF 和可选讲解调用。
- `ios` 由 `expo prebuild` 生成，不直接编辑。

自动生成的 AGENTS.md 建议默认 EAS 云打包。本项目采用 macOS Actions 未签名构建，因为用户需要免费个人安装且没有付费开发者账号；这不涉及 App Store 上传。

## 讲解服务协议

设置中填写完整 HTTPS 地址。App POST `{"phrase":"...","context":"..."}`，接受 `{"meaning":"...","usage":"...","example":"...","category":"其他"}` 或 `{"analysis":{...}}`。现有 Web 项目的 `/api/analyze` 使用相同字段，但若需要鉴权或公网部署，应在服务端自行配置。照片不会随讲解上传，App 不内置服务端模型密钥。

## 验证边界

请阅读 `VALIDATION.md`。本机 Windows 无法执行 Apple Vision / Xcode，源码、类型或 JS 打包通过不代表真机安装或触控已经验证。
