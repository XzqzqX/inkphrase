# Android · 待开发

面向 Android，以及支持 Android APK 的华为设备。这里目前只有规划，没有 APK、Android 工程或编译任务。

后续工作：

1. 从现有 React Native 工程评估复用界面和笔记逻辑，按实际共享需求提取代码，避免长期维护两份相同逻辑。
2. 替换 iOS 专用的 Apple Vision OCR，实现 Android 词级坐标识别；评估不依赖 Google 服务的方案。
3. 适配系统权限、相册、文件、PDF 和打印，验证备份格式互通。
4. 添加 Android 构建任务并在目标机型实测。

没有承诺所有华为机型都能安装同一 APK。原生鸿蒙目标见相邻的 `harmonyos` 目录。
