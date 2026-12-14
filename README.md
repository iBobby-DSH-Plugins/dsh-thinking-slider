# dsh-thinking-slider

在 DeepSeek Harness 输入栏点击模型名称，就能直接拖动滑块调整思考深度。模型没有可选档位时，滑块自动隐藏。

| 浅色 | 深色 |
| --- | --- |
| ![DeepSeek V4.1 Pro 浅色滑块，High 已选中](docs/slider-light.png) | ![DeepSeek V4.1 Pro 深色滑块，High 已选中](docs/slider-dark.png) |

图中以 DeepSeek V4.1 Pro 为例，展示 Low、High、Max 三档。实际档位由 DSH 的模型配置决定。

- 点面板左上角的模型名切换模型。
- 点右上角的团队图标开关智能体协作，仅主会话可用。
- 在「设置 → 通用 → 推理滑块」切换样式，选「官方」可恢复内置菜单。

已适配 [Liquid Glass](https://github.com/iBobby-DSH-Plugins/dsh-liquid-glass)。启用后，滑块面板和模型列表自动使用 Regular 玻璃。

## 安装

适用于 DSH `0.3.0-rc.1`。在插件管理中选择本地安装，指向本仓库目录即可，无需构建。

## 开发

```sh
pnpm install --frozen-lockfile
pnpm build:runtime
pnpm check
```

基于 [MuFeng262/dsh-thinking-slider](https://github.com/MuFeng262/dsh-thinking-slider) 修改，采用 [MIT 许可](LICENSE)。
