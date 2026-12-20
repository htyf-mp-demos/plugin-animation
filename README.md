# 动漫基地 / Animation mini app

现有应用版本 `1.0.25`，应用 ID `plugin_animation`。HTYF 模板已同步至官方提交
[`8c6fc84`](https://github.com/htyf-mp-community/htyf-cli/commit/8c6fc84077470bee05af97d6cf04682a0977c210)。

## 预览与分享 / Preview and sharing

[打开应用分享页 / Open share page](https://mp.dagouzhi.com/share?data=%7B%22type%22%3A%22app%22%2C%22entry%22%3A%22.%2Fsrc%2Findex.tsx%22%2C%22version%22%3A%221.0.25%22%2C%22name%22%3A%22%E5%8A%A8%E6%BC%AB%E5%9F%BA%E5%9C%B0%22%2C%22appid%22%3A%22plugin_animation%22%2C%22rotate%22%3A%22portrait%22%2C%22appUrlConfig%22%3A%22https%3A%2F%2Fraw.githubusercontent.com%2Fhtyf-mp-demos%2Fdemo%2Fmain%2Fv2%2Fplugin_animation%2Flatest%2Fapp.json%22%2C%22zipUrl%22%3A%22https%3A%2F%2Fraw.githubusercontent.com%2Fhtyf-mp-demos%2Fdemo%2Fmain%2Fv2%2Fplugin_animation%2Flatest%2Fdist.dgz%22%2C%22projectname%22%3A%22%E5%8A%A8%E6%BC%AB%E5%9F%BA%E5%9C%B0%22%2C%22engines%22%3A%222.0.0%22%7D)，需使用红糖云服 App。
本项目没有独立 H5 预览。原有线上配置和资源包已确认返回 HTTP 200；本次本地模板升级产物尚未上传，
分享页和二维码仍加载线上版本，App 真机扫码及播放体验待验证。

![动漫基地分享二维码 / Scan with the HTYF App](docs/assets/htyf-share-qr.png)

1. 访问[红糖云服官网](https://mp.dagouzhi.com)，通过官网的下载入口安装并打开红糖云服 App。
2. 打开 App 的扫码入口，按需允许相机权限，扫描本节二维码，等待应用添加并加载。
3. 首页标题为“动漫基地”；浏览动漫、选择视频，验证网页加载及宿主视频播放器的打开流程。
4. 将上方分享链接或二维码图片发送给他人，对方可按相同步骤体验。

Install the HTYF App from the official site, scan the QR code, then open an anime video from the home page.
The online version is available; this local template update has not been published or tested on a physical device.

## 开发与打包 / Development and packaging

要求 Node.js `>=22.13.0`，使用 pnpm 10.29.3。

```bash
pnpm install --frozen-lockfile
pnpm exec htyf debug --non-interactive --platform ios
pnpm exec htyf build --non-interactive --platform ios
```

真机调试需要电脑与手机网络互通，使用调试命令显示的临时分享入口。
Android 小程序打包将上述 `--platform ios` 改为 `--platform android`。

打包生成 `dist/app.json`、`dist/dist.dgz` 和分享二维码 `dist/qrcode.png`。
发布前分别将配置和资源包上传至 `app.json` 中的 `appUrlConfig`、`zipUrl` 地址；打包本身不会上传。
每次版本或配置变化后，用下列命令刷新本文中持久保存的分享二维码：

```bash
mkdir -p docs/assets
cp dist/qrcode.png docs/assets/htyf-share-qr.png
```

分享链接应与同一次构建的 `dist/app.json` 保持一致；`dist/dist/qrcode.png` 是资源下载码。
本次变更、兼容修正和检查结果见[模板更新记录](docs/htyf-template-update.md)。

---

## React Native 应用小程序说明

本目录下的项目是一个 **基于 React Native 的应用小程序模版**，用于在 **红糖云服 App** 中运行。

- 官方网站：[`https://mp.dagouzhi.com/`](https://mp.dagouzhi.com/)
- GitHub 组织：[`https://github.com/htyf-mp-community`](https://github.com/htyf-mp-community)

通过配置 `app.json` 与打包命令，可以将本应用发布到红糖云服 App，供他人体验和远程更新。

### 开发环境准备

- **安装依赖**
  在本项目目录执行以下命令。

```bash
pnpm install --frozen-lockfile
```

用于安装 React Native 工程及相关工具依赖。

- **React Native 开发**
  - 按标准 React Native 开发流程进行：
    - 在本目录进行 JS/TS 代码开发。
    - 调试方式与普通 RN 项目一致（Metro、调试工具等）。

### 资源地址配置（app.json）

通过修改 `app.json` 中的字段，让别人可以拉取和更新你的应用资源：

- **appUrlConfig**
  - 指定应用配置 / 元数据地址（如版本号、更新说明等）。
  - 一般为 HTTP(S) 接口或静态 JSON 配置地址。

- **zipUrl**
  - 指定应用静态资源压缩包（zip）的下载地址。
  - 他人只需按约定更新此 zip 包，即可完成分发或在线更新。

> 记忆小贴士：  
> - `appUrlConfig`：从哪儿拿“配置”。  
> - `zipUrl`：从哪儿拿“代码资源包”。

### app.json 字段总览

下面是 `app.json` 的完整结构（示意）以及各字段的含义：

```ts
{
  /**
   * 应用类型
   * 1. app: 小程序（本模版）
   * 2. game: 小游戏
   * 3. web: H5/WebView 小程序
   * 4. plugin: 插件
   */
  type: 'app' | 'game' | 'web' | 'plugin';
  /** appid，小程序在红糖云服中的唯一 ID */
  appid: string;
  /**
   * 横竖屏配置
   * - undefined/null: 默认竖屏
   * - 'auto': 自动随系统竖/横屏
   * - 'landscape': 横屏
   * - 'portrait': 竖屏
   */
  rotate?: 'auto' | 'landscape' | 'portrait';
  /** 应用图标地址 */
  icon?: string;
  /** 应用名称（展示名称） */
  name: string;
  /** 资源地址（静态资源 zip 包） */
  zipUrl: string;
  /** 版本号 */
  version: string;
  /** 线上配置地址（如 app.json 配置接口） */
  appUrlConfig: string;
  /** H5 应用地址（仅 type='web' 时有意义） */
  webUrl?: string;
  /** 引擎版本（如 react-native@0.7x.x） */
  engines: string;
}
```

- 对于 **应用模版**（`type: 'app'`）：
  - 建议必填：`type`、`appid`、`name`、`zipUrl`、`version`、`appUrlConfig`、`engines`。
  - 可选：`rotate`（横竖屏）、`icon`、`webUrl`（一般不用）。
  - 客户端会先访问 `appUrlConfig` 获取最新配置，再根据配置或本地的 `zipUrl` 加载 React Native 资源包。

### app.js 的作用

- `app.js` 是 **React Native 应用小程序的入口文件**：
  - 导出整个小程序的根组件（通常包含导航、Tab、路由等）。
  - 负责初始化红糖云服相关能力（如从宿主 App 读取上下文、用户信息等）。
  - 按需监听小程序生命周期（如进入前台 / 后台）并做状态恢复。
- 红糖云服会以 `app.js` 导出的组件作为运行入口，将其挂载到容器中。

### 在红糖云服 App 上体验 / 真机高试

当你希望在红糖云服 App 内体验或给他人真机测试时，可通过打包命令生成资源包：

```bash
pnpm run htyf
```

- 会打包当前 React Native 应用小程序资源。
- 生成供红糖云服 App 拉取的分发 / 高试包。

### 推荐工作流

1. 使用 React Native 正常开发、调试应用代码。
2. 在 `app.json` 中配置好 `appUrlConfig`、`zipUrl`，约定给其他人使用和更新的地址。
3. 需要在红糖云服 App 上体验或对外发版时，执行 `pnpm run htyf` 完成打包。
4. 将生成的 zip 资源上传到 `zipUrl` 对应位置，他人即可通过该地址获取或更新应用资源。


