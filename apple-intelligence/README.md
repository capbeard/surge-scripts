# Apple Intelligence 准入分流（Surge）

给已经改好 MobileGestalt 地区、但网络出口不在美国的设备用：

- Siri 核心域名（guzzoni / siri / dejavu / sequoia / smoot）直连并使用真实 IP，避免 Siri 报错。
- Apple Intelligence 准入（gspe1-ssl）、匿名令牌签发（issuer / ropes）与隐私计算中继（mask / apple-relay 等）走美国节点。

## 安装

在 Surge →「模块」→「安装新模块」填入链接并启用：

```text
https://cdn.jsdelivr.net/gh/capbeard/surge-scripts@main/apple-intelligence/apple-intelligence.sgmodule
```

## 使用

1. 在模块参数里把 `policy` 改成你配置里已有的美国策略组或节点名（默认「美国-稳」）。该节点需支持 UDP/QUIC。
2. 不要对模块里的域名开启 MitM 解密重写。
3. 启用后划掉「设置」重开，或连着 Surge 重启一次，让准入状态刷新。

停用模块即可回滚，不改动原配置。
