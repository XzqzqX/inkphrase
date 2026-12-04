# InkPhrase · 拾句

从纸页中划出值得积累的英文表达，保留语境、整理笔记、导出打印。

GitHub 仓库名称使用 **`inkphrase`**，建议保持 Private。仓库按两个部分组织：当前的 iOS 工程，以及未来其他平台。

```text
inkphrase/
├── .github/workflows/ios-personal.yml  # iPhone 编译入口
├── apps/
│   ├── ios/                           # 当前 React Native / Swift 工程
│   └── other/                         # 未来平台，现阶段只有规划
│       ├── android/
│       └── harmonyos/
└── docs/
    ├── INSTALL.zh-CN.txt              # 自己上传、编译、安装
    └── PLATFORMS.md                   # 平台边界与复用方向
```

## 当前状态

- iOS：已完成拍照、相册导入、Apple Vision OCR、划选、笔记和 PDF 功能源码；本地类型检查、代码检查、核心测试和 iOS JS 资源打包已通过。
- 完整 Xcode 编译、IPA 签名、iPhone 安装及实际交互仍未验证，目前没有可安装的 IPA。
- Android / 原生鸿蒙：只预留目录和实施说明，没有 APK / HAP 或构建任务。
- 在线 AI 讲解：需要自行配置 HTTPS 服务，默认未启用。

完整记录：[iOS 验证记录](apps/ios/VALIDATION.md)。

## 上传到自己的 GitHub

创建私有仓库 `inkphrase`，上传本目录里面的全部内容。仓库首页应直接出现 `.github`、`apps`、`docs` 和本 README；`package.json` 位于 `apps/ios`。

不要在最外层再套一层 `repository` 或 `inkphrase` 文件夹，也不要只上传源码 ZIP。`.github/workflows` 必须位于仓库根目录。

Actions → **Build personal iPhone IPA** → **Run workflow**。工作流会进入 `apps/ios` 安装依赖和构建；成功后从 Artifacts 下载 `InkPhrase-personal-iPhone`。

这个 workflow 仅手动触发，用 macOS runner 编译未签名真机包，不提交 App Store。GitHub Actions 会消耗账户配额。工作流尚未实际跑通，首次运行可能需要修正编译问题。

详细安装步骤：[自己安装拾句](docs/INSTALL.zh-CN.txt)。

## 本地开发

当前只有一个可开发的应用，各平台独立管理依赖，仓库根目录没有 npm 工程：

```sh
cd apps/ios
npm ci
npm run typecheck
npm run lint
npm test
npm run export:ios
```

使用 Node.js 24.3 或以上。`export:ios` 只检查 JS / Hermes bundle，不生成手机安装包。Mac 上完整编译可在 `apps/ios` 运行 `bash scripts/build-unsigned-ios.sh`。

后续跨平台开发时再提取真正通用的业务代码与数据格式；目前不复制两份应用逻辑，也不宣称 Expo 的 iOS 工程已适配鸿蒙。
