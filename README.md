# Surge 签到脚本仓库

个人 Surge 自动化脚本集合，目前包含哔哩哔哩每日任务与声荐小助手两个模块。脚本不含任何个人凭据，Cookie / Token 均保存在 Surge 本地 `$persistentStore`。

## 哔哩哔哩每日任务（BiliBili.js）

基于 ClydeTime 的「哔哩哔哩每日任务 V1.5」修补版：原脚本只认接口返回 `message=0` 为成功，国际版哔哩哔哩 App 的 access_key 接口返回 `message=OK`，会导致投币误判失败并重试多投。本仓库版本将 5 处成功判定改为同时接受 `OK`。

功能：登录 / 观看 / 分享 / 投币（默认每天 5 枚，可通过存储 `bilibili_daily_bonus` 的 `Settings.exec` 调整）/ 银瓜子兑换硬币 / 大会员相关任务。

在 Surge 配置 `[Script]` 段加入（示例为每天 07:30）：

```ini
B站每日任务 = type=cron,cronexp=30 7 * * *,script-path=https://cdn.jsdelivr.net/gh/FinnerGit/Surge-bilibili-checkin@main/BiliBili.js,timeout=120
B站获取Cookie(APP-国际版) = type=http-request,pattern=^https://app\.bilibili\.com/x/v2/account/mine\?,script-path=https://cdn.jsdelivr.net/gh/FinnerGit/Surge-bilibili-checkin@main/BiliBili.js,requires-body=false
```

注意：

- 抓取脚本需要 MitM 解密 `app.bilibili.com`；国际版 App 请求不带 Cookie 头、只有 access_key，Cookie 需另行写入存储，抓取脚本主要用于刷新 access_key。
- cron 脚本务必设置 `timeout`（建议 120），否则 Surge 默认 5 秒会截断任务。
- 新加入的远程脚本需在 Surge「脚本」页面手动更新一次才会下载。

## 声荐小助手（shengjian/）

由 [shengka-loon](https://github.com/FinnerGit/shengka-loon) 迁移而来。自动抓取微信小程序「声荐小助手」的 Token，并定时领取小红花与每日抽奖。

文件说明：

- `shengjian/shengjian.sgmodule`：Surge 模块文件（含 http-request 抓包规则、cron 定时任务、MITM 域名）。
- `shengjian/shengjian_cookie.js`：抓取并保存 Token。
- `shengjian/shengjian_task.js`：每日任务（领取小红花 + 每日抽奖）。
- `shengjian/shengjian.js`：统一脚本（自动区分抓包与定时任务）。

一键安装：在 Surge →「模块」→「安装新模块」中填入：

```text
https://cdn.jsdelivr.net/gh/FinnerGit/Surge-bilibili-checkin@main/shengjian/shengjian.sgmodule
```

使用步骤：

1. 安装并启用模块，确保 Surge 已开启 MITM 并信任 Surge CA 证书。
2. 打开微信进入「声荐小助手」小程序任意页面，收到「Cookie/Token 获取成功」通知即可。
3. 模块默认每天 10:00 自动执行任务，也可在 Surge「脚本」中手动执行「声荐小助手-每日任务」测试。

常见问题：

- 提示「凭据已失效 (HTTP 401/403)」：重新打开一次小程序即可自动刷新 Token。
- 无法触发抓取通知：检查 MITM 是否开启，以及 `[MITM]` 中是否包含 `xcx.myinyun.com:4438`。
