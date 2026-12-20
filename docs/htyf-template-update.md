# HTYF 模板更新记录

更新日期：2026-11-04。

官方来源：[htyf-mp-community/htyf-cli](https://github.com/htyf-mp-community/htyf-cli)，
`main` 提交 [`8c6fc84077470bee05af97d6cf04682a0977c210`](https://github.com/htyf-mp-community/htyf-cli/commit/8c6fc84077470bee05af97d6cf04682a0977c210)，
模板目录 `packages/cli/_apps_temp_`。通过 GitHub API 核对提交，并与同一提交的本地干净副本比较。

## 更新范围

保留当前 HTYF 小程序的业务页面、路由、资源、入口和 `app.json` 中的身份及发布配置。
将已有依赖按模板更新，补齐新版 CLI 所需的 Reanimated；同步两个锁文件。
本次没有引入官方模板的 API 演示页，也没有为独立原生应用入口添加 `SDKPortal`。

| 依赖 | 更新前 | 更新后 |
| --- | --- | --- |
| `@htyf-mp/cli` | 0.5.0 | 0.7.14 |
| `@htyf-mp/js-sdk` | 0.2.23 | 0.2.28 |
| React | 19.2.3 | 19.3.1 |
| React Native | 0.86.0 | 0.88.1 |
| Repack | 5.2.5 | 5.4.2 |
| Reanimated | 未显式声明 | 4.7.1 |
| Worklets | 0.11.1 | 0.13.1 |

Node.js 要求同步为 `>=22.13.0`。源版本及模板文件 SHA256 记录在根目录 `.htyf-template.json`。

## 打包兼容修正

- 使用 `require.resolve` 定位 CLI 的共享依赖配置，避免固定 `node_modules` 路径。
- 将平台传给 `Repack.getResolveOptions`，并启用 `enablePackageExports`，以解析 RN 0.88 的 `react-private-interface`、`setup-env` 和 `@react-native/asset-utils` 入口。
- 官方模板将 Repack 固定为 5.4.0，但两个 Repack 插件固定为 5.4.2，要求 Repack `^5.4.2`。实际编译出现缺少 `babel-plugin-syntax-react-native` 导出，故项目使用 5.4.2。
- 显式安装 `cross-env@10.1.0`，满足 CLI 打包命令所需工具，避免构建时临时安装。
- 官方 CLI 在 Webpack 编译失败时仍可能退出 0 并生成压缩包。验证需同时检查编译日志，不能仅以退出码或 `.dgz` 文件存在作为成功依据。

## 安装和构建

推荐沿用项目的 Yarn 1：

```bash
yarn install --frozen-lockfile
yarn htyf build --non-interactive --platform ios
yarn htyf build --non-interactive --platform android
```

官方依赖图仍包含 ESLint 等 peer 版本提示。npm 锁文件使用兼容模式生成；如使用 npm，执行：

```bash
npm ci --legacy-peer-deps
```

## 验证记录

- iOS、Android：实际编译通过，两个压缩包完整性检查通过；均有 1 条来自 Reanimated `jestUtils` 动态 `require` 的警告，无编译错误。
- 当前 `dist/` 保留最终 iOS 构建。两端的配置、资源包和分享码分别保存在 `.htyf/template-updates/2026-11-03-8c6fc84/artifacts/ios/`、`artifacts/android/`。
- Webpack 配置语法与两端平台解析检查通过；44 个直接依赖的安装版本与清单完全一致，npm 锁文件根配置与清单一致。
- `src/`、`ios/`、`android/` 的原有文件 SHA256 与更新前一致；`app.json` 字节级一致。
- 真实解码 `docs/assets/htyf-share-qr.png`，确认二维码与 README 分享链接、最终 `dist/app.json` 完全一致。
- 原有线上配置与资源包地址均返回 HTTP 200；本次构建未发布，App 真机扫码、网页播放及宿主兼容验证待完成。

类型检查 `tsc --noEmit` 未通过，报错集中于：

- `__tests__/App.test.tsx` 引用了不存在的 `../App`。
- `src/components/webview/index.tsx` 的 WebView props 类型不兼容。
- 路由缺少 lodash 类型声明。
- 存储工具仍使用未导出的 `AsyncStorageStatic` 类型，缺少 MMKV 类型依赖和构建常量声明。

上述业务及测试文件保持原样，本次不宣称类型检查或原生独立应用编译通过。

本地原文件与旧打包产物备份在 `.htyf/template-updates/2026-11-03-8c6fc84/before/`。
打包及类型检查日志位于该目录的上一级。此次更新不上传线上配置或资源。
