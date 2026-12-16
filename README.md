# Surge 脚本

## 哔哩哔哩每日任务（国际版）

每天自动完成登录、观看、分享与投币任务（默认投币 5 枚）。

安装：在 Surge →「模块」→「安装新模块」填入链接并启用：

```text
https://cdn.jsdelivr.net/gh/FinnerGit/surge-scripts@main/BiliBili.sgmodule
```

使用：

1. 开启 MitM 并信任 Surge CA 证书。
2. 打开哔哩哔哩 App，收到「cookie存储成功」通知即可。
3. 每天 07:30 自动执行，也可在 Surge「脚本」中手动运行「B站每日任务（国际版）」。

如打开 App 未抓到登录态：长按模块编辑参数，将 `script_QrCode` 改为「B站Cookie(扫码)」、`script_APP` 改为 `#`，再打开 App 按通知扫码；成功后把 `script_QrCode` 改回 `#`。

## 声荐小助手

自动抓取微信小程序「声荐小助手」登录态，每天领取小红花与每日抽奖。

安装：在 Surge →「模块」→「安装新模块」填入链接并启用：

```text
https://cdn.jsdelivr.net/gh/FinnerGit/surge-scripts@main/shengjian/shengjian.sgmodule
```

使用：

1. 开启 MitM 并信任 Surge CA 证书。
2. 打开微信进入「声荐小助手」小程序，收到「Cookie/Token 获取成功」通知即可。
3. 每天 10:00 自动执行，也可在 Surge「脚本」中手动运行「声荐小助手-每日任务」。

如提示凭据失效，重新打开一次小程序即可自动刷新。
