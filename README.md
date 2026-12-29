# Surge 脚本

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE) [![GitHub stars](https://img.shields.io/github/stars/capbeard/surge-scripts?style=flat)](https://github.com/capbeard/surge-scripts/stargazers)

给 iPhone Surge 用的模块与脚本合集。安装方式统一：在 Surge →「模块」→「安装新模块」，填入对应链接并启用。

## 模块一览

| 模块 | 用途 | 安装链接 |
| --- | --- | --- |
| 哔哩哔哩每日任务（国际版） | 每天自动登录、观看、分享、投币 | `https://cdn.jsdelivr.net/gh/capbeard/surge-scripts@main/BiliBili.sgmodule` |
| 声荐小助手 | 自动领小红花与每日抽奖 | `https://cdn.jsdelivr.net/gh/capbeard/surge-scripts@main/shengjian/shengjian.sgmodule` |
| Apple Intelligence 准入分流 | Siri 核心域名直连、AI 准入与隐私计算走美国节点 | `https://cdn.jsdelivr.net/gh/capbeard/surge-scripts@main/apple-intelligence/apple-intelligence.sgmodule` |
| 机场用量面板 | Surge 首页显示各机场已用/总量、百分比与到期天数 | `https://cdn.jsdelivr.net/gh/capbeard/surge-scripts@main/airport-panel/airport-panel.sgmodule` |
| 69云每日签到 | 每天自动在 69云官网签到 | `https://cdn.jsdelivr.net/gh/capbeard/surge-scripts@main/69cloud/69cloud.sgmodule` |
| Solare 直连 | Solare 走直连，避免代理 IP 被注册风控拦截 | `https://cdn.jsdelivr.net/gh/capbeard/surge-scripts@main/solare/solare.sgmodule` |
| 网易云音乐 | 广告拦截与界面/权益增强（上游 your98k，需 MitM） | `https://cdn.jsdelivr.net/gh/capbeard/surge-scripts@main/netease/netease.sgmodule` |
| 唯品会每日签到 | 自动签到与收藏/加购任务（实验中） | `https://cdn.jsdelivr.net/gh/capbeard/surge-scripts@main/vipshop/vipshop.sgmodule` |

带独立说明的模块见各目录内 README（69cloud / airport-panel / apple-intelligence / solare）。

## 哔哩哔哩每日任务（国际版）

每天自动完成登录、观看、分享与投币任务（默认投币 5 枚）。

使用：

1. 在 Surge 首页长按「哔哩哔哩扫码登录」面板。
2. 收到二维码通知后，用哔哩哔哩 App 扫一扫确认登录，收到成功通知即可。
3. 每天 07:30 自动执行，也可在 Surge「脚本」中手动运行「B站每日任务（国际版）」。

登录态失效时重复第 1、2 步重新扫码即可。

## 声荐小助手

自动抓取微信小程序「声荐小助手」登录态，每天领取小红花与每日抽奖。

使用：

1. 开启 MitM 并信任 Surge CA 证书。
2. 打开微信进入「声荐小助手」小程序，收到「Cookie/Token 获取成功」通知即可。
3. 每天 10:00 自动执行，也可在 Surge「脚本」中手动运行「声荐小助手-每日任务」。

如提示凭据失效，重新打开一次小程序即可自动刷新。
