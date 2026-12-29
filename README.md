# 模型与推理强度

简体中文 · [English](https://github.com/iBobby-DSH-Plugins/dsh-thinking-slider/blob/main/README.en.md)

点击输入框下方的模型名称，直接切换模型或拖动滑块调整推理强度。

| 浅色 | 深色 |
|---|---|
| ![浅色模式下的推理强度滑块](https://raw.githubusercontent.com/iBobby-DSH-Plugins/dsh-thinking-slider/main/docs/slider-light.png) | ![深色模式下的推理强度滑块](https://raw.githubusercontent.com/iBobby-DSH-Plugins/dsh-thinking-slider/main/docs/slider-dark.png) |

已验证 DSH 0.4.0-rc.1 的源码、自动化检查及隔离 Web 加载，尚未在该版 Desktop 实测。

## 安装与使用

在 DSH Desktop 的「插件 → 添加插件 → Git 仓库」中粘贴以下地址，安装后完全退出并重新打开 DSH。

```text
https://github.com/iBobby-DSH-Plugins/dsh-thinking-slider.git
```

面板左上角切换模型，右上角团队图标开关智能体协作。协作开关仅在主会话可用。

没有可选推理档位时滑块自动隐藏。在「插件 → 我的 → 模型与推理强度 → 设置」选择「官方」即可恢复原生菜单。

未指定默认推理档位的模型支持选择「提供商默认」来清除手动档位。浏览器无法保存滑块模式时会提示仅本页生效。

## 来源与许可

基于[MuFeng262/dsh-thinking-slider](https://github.com/MuFeng262/dsh-thinking-slider) · [MIT](LICENSE)
