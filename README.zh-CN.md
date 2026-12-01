# cae — 控制一切工程

**用代码控制任何软件。两个工具，一段脚本，可 await 的事件。**

[快速开始](#快速开始) · [安装技能](#安装技能) · [方法](#方法) · [控制阶梯](#控制阶梯) · [无法 hook 时](#无法-hook-时) · [案例](#案例) · [English](README.md)

`cae` 是一个智能体技能与参考工具包，可把**任何**程序——游戏、桌面应用、网页、命令行、设备——变成智能体能观察、能操作的对象。

不再提供几十个零碎工具，只提供两个操作——形态可以是 **MCP 工具，也可以是 CLI**，按你的智能体而定：

| 工具 | 作用 |
|---|---|
| `search` | 发现目标的文件、操作与事件 |
| `execute` | 运行脚本：读状态、改状态、**await 事件** |

观测是**虚拟文件**，操作是**编辑文本**，时间是 **`await`**。

## 快速开始

需要 Node 18+，模板零依赖。

```bash
git clone https://github.com/LIghtJUNction/cae
cd cae/skills/cae/templates/node-mcp
npm test
```

也可以不用 MCP，直接用 CLI：

```bash
node cli.mjs search
echo "return cae.read('/state/temp.txt')" | node cli.mjs execute -
```

在 MCP 客户端注册：

```json
{ "mcpServers": { "demo": { "command": "node", "args": ["/path/to/cae/skills/cae/templates/node-mcp/server.mjs"] } } }
```

然后把 `adapters/demo.mjs` 换成你自己目标的适配器。

## 安装技能

```bash
npx skills add LIghtJUNction/cae
```

然后对智能体说：“用 cae 控制 `<软件>`”。

手动方式：`git clone https://github.com/LIghtJUNction/cae && ./cae/scripts/install.sh`。

## 方法

1. 选定目标与授权范围。
2. 在控制阶梯上选最高可用一级。
3. Hook：API、插件、Mod、补丁、代理、无障碍或模拟。
4. 监听：把状态变化变成带序号的事件（先差分轮询，需要精确时再打补丁）。
5. 状态暴露为虚拟文件，操作为文本编辑。
6. 只提供 `search` 与 `execute`：MCP、CLI 或两者皆可。
7. 脚本内 await 事件，带预算与超时。
8. 在真实目标上、以目标自身日志验证。

## 控制阶梯

0 官方 API · 1 插件 · 2 Mod/进程内 · 3 开放协议 · 4 状态与文件 · 5 拦截代理 · 6 二进制补丁/重实现 · 7 虚拟化（模拟器/VM） · 8 从外部感知与操作（无障碍、OCR、[zuse](https://github.com/LIghtJUNction/zuse)） · 9 物理/HID · 10 交给人类。

详见 [`control-ladder.md`](skills/cae/references/control-ladder.md)。

## 无法 hook 时

沿阶梯下行：读文件与网络、外部插桩、放进 VM/模拟器、驱动无障碍树、读屏并发送受校验的输入、硬件 HID、或交给人类。最终都落到同一个 `search` + `execute`。见 [`no-hook-playbook.md`](skills/cae/references/no-hook-playbook.md)。

仅控制你拥有或获授权的对象，遵守服务条款、反作弊与 DRM。

## 案例

- [OniMcp](skills/cae/references/case-study-onimcp.md)：缺氧 Mod 由几十个工具收敛为一个 `code_mode` 脚本工具。
- [zuse](https://github.com/LIghtJUNction/zuse)：从外部以有界脚本控制桌面软件。

## 许可

MIT
