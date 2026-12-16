# Surge 脚本

## 哔哩哔哩每日任务（国际版）

每天自动完成登录、观看、分享与投币任务（默认投币 5 枚）。

安装：在 Surge →「模块」→「安装新模块」填入链接并启用：

```text
https://cdn.jsdelivr.net/gh/FinnerGit/surge-scripts@main/BiliBili.sgmodule
```

使用：

1. 在 Surge 首页长按「哔哩哔哩扫码登录」面板。
2. 收到二维码通知后，用哔哩哔哩 App 扫一扫确认登录，收到成功通知即可。
3. 每天 07:30 自动执行，也可在 Surge「脚本」中手动运行「B站每日任务（国际版）」。

登录态失效时重复第 1、2 步重新扫码即可。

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
