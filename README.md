# Curiosity Capsule / 每日兴趣盲盒

## 1. 在手机上试玩（用 Windows 电脑就行）

需要：电脑上装好 Node.js 20 以上（nodejs.org 下载 LTS 版）；手机上装 **Expo Go**（iPhone 在 App Store，安卓在 Google Play）；手机和电脑连同一个 Wi-Fi。

在 PowerShell 里运行：

```powershell
cd curiosity-capsule
npm install
npx expo start
```

终端里会出现一个二维码。iPhone 用自带相机扫；安卓在 Expo Go 里点 "Scan QR code"。
改了 `App.js` 或 `topics.js` 保存后，手机上会自动刷新。

- Windows 第一次运行时，防火墙可能会问要不要允许 Node.js 联网，选允许（专用网络）。
- 扫码连不上，就用 `npx expo start --tunnel`。
- Expo Go 提示 SDK 版本不匹配，运行 `npx expo install --fix`。

## 1b. 不用电脑，直接在 iPhone 上试（推荐）

1. 在 expo.dev 注册一个免费账号，到 Account settings → Access tokens 新建一个 token。
2. 在 GitHub 仓库 Settings → Secrets and variables → Actions 里加 secret：`EXPO_TOKEN`。
3. 到 Actions 页面运行 "Phone preview (Expo Go)"。跑完后点开这次运行的 Summary，里面有二维码。
4. iPhone 上装 Expo Go，用相机扫二维码。

以后改了代码推到 GitHub，它会自动重新发布，手机上重新打开就是新版。

## 2. 上架 App Store 和 Google Play

不需要 Mac，也不需要 Xcode 或 Android Studio。两个平台都在 Expo 的云端打包，在 Windows 上就能完成全部步骤。

先准备：
- 一个免费的 Expo 账号（expo.dev）
- Apple Developer Program：每年 99 美元（developer.apple.com/programs）
- Google Play 开发者账号：一次性 25 美元（play.google.com/console）。新的个人账号上线前，Google 要求先找至少 12 个人连续 14 天内测，留出这段时间。

然后：

1. `app.json` 里的 App ID 已经设成 `com.yumichelle32.curiositycapsule`（全世界唯一，想改就在上架前改，上架后不能再改）。把 `assets/icon.png` 换成你的图标（1024×1024，不透明）。
2. 安装命令行工具并登录：
   ```powershell
   npm install -g eas-cli
   eas login
   ```
3. 打包（证书和签名它会自动帮你生成和保管）：
   ```powershell
   eas build --platform ios --profile production
   eas build --platform android --profile production
   ```
4. 上传：
   ```powershell
   eas submit --platform ios --latest
   eas submit --platform android --latest
   ```
   安卓第一次上传要先在 Play Console 里手动建好这个 App，并按 Expo 文档设置一个 Google 服务账号密钥；之后就能自动上传。
5. 在 App Store Connect 和 Play Console 里填截图、描述、隐私信息（这个 App 不收集个人数据）和隐私政策链接，提交审核。苹果先用 TestFlight、安卓先用内部测试装到自己手机上试。

## 3. 每日热点扭蛋（金色扭蛋）

每天早上 GitHub 会自动跑 `scripts/generate-trends.mjs`：它让 Claude 带着网页搜索，找当天美国 TikTok 上真正火的 5 个话题，写进 `docs/trending.json`。这 5 个就是"开十个"里的 5 个金色热点，单抽时也有一半机会开到。
所有用户的 App 都读这同一个文件，所以不管多少人用，每天只花一次 API 的钱（大约几美分）。
文件没生成、过期（超过 2 天）或者内容不对，App 都会自动跳过，照常只开普通扭蛋。

设置一次就好：

1. 把整个项目推到你的 GitHub 仓库（公开仓库，GitHub Pages 免费）。
2. 在 console.anthropic.com 建一个 API key。到仓库的 Settings → Secrets and variables → Actions → New repository secret，名字填 `ANTHROPIC_API_KEY`，值填 key。
3. Settings → Pages：Source 选 "Deploy from a branch"，Branch 选 `main`，文件夹选 `/docs`，保存。
4. Actions 页面里找到 "Daily trending capsules"，点 "Run workflow" 手动跑一次，确认 `docs/trending.json` 里出现了今天的话题。
5. `config.js` 里的 `TRENDS_URL` 已经填好：`https://yumichelle32.github.io/curiosity-capsule/trending.json`。

**用 Azure 代替（Claude in Microsoft Foundry）：** 第 2 步换成这样。在 Foundry 里部署一个 Claude 模型，然后在部署的 Details 页复制 Key。仓库 Settings → Secrets and variables → Actions 里：
- Secrets 加 `FOUNDRY_API_KEY`（填 Azure 的 key），不用加 `ANTHROPIC_API_KEY`
- Variables 加 `FOUNDRY_RESOURCE`（你的 Azure 资源名，就是网址 `https://资源名.services.ai.azure.com` 里的那段）
- Variables 加 `TRENDS_MODEL`（你在 Foundry 里给这个部署起的名字）

之后每天 12:23 UTC（太平洋时间凌晨 4:23）自动更新。想换模型，在仓库的 Variables 里加 `TRENDS_MODEL`。

## 4. Windows 电脑版（可选）

```bash
cd desktop
npm install
npm run build:win
```

生成的程序在 `desktop/dist/Curiosity Capsule-win32-x64/`，双击 `Curiosity Capsule.exe`。
在 Windows 上点 "Search on TikTok" 会用默认浏览器打开 TikTok 搜索。
`npm start` 可以不打包直接预览。
