<p align="center">
  <img src="assets/logo.svg" width="300" alt="cae">
</p>

<h1 align="center">控制一切工程</h1>

<!-- readmeter:views -->
![README](https://github.com/LIghtJUNction/gh-readmeter/releases/download/portfolio-readmeters/repo-1479679925.gif)![README views (estimated)](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fapi.github.com%2Frepos%2FLIghtJUNction%2Fgh-readmeter%2Freleases%2Fassets%2F872112238&query=%24.download_count&label=README%20%E6%9F%A5%E7%9C%8B%E6%AC%A1%E6%95%B0%EF%BC%88%E4%BC%B0%E7%AE%97%EF%BC%89&style=flat-square&labelColor=24292f&color=087f70)
<!-- /readmeter:views -->

<p align="center"><b>用代码控制任何软件。两个工具，一段脚本，可 await 的事件。</b></p>

<p align="center">
  <a href="https://github.com/LIghtJUNction/cae/releases"><img src="https://img.shields.io/github/v/release/LIghtJUNction/cae?style=flat-square&color=6366f1" alt="release"></a>
  <a href="https://github.com/LIghtJUNction/cae/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/LIghtJUNction/cae/ci.yml?branch=main&style=flat-square&label=CI" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/LIghtJUNction/cae?style=flat-square&color=06b6d4" alt="license"></a>
  <a href="https://github.com/LIghtJUNction/cae/stargazers"><img src="https://img.shields.io/github/stars/LIghtJUNction/cae?style=flat-square&color=f59e0b" alt="stars"></a>
  <a href="https://github.com/LIghtJUNction/cae/commits/main"><img src="https://img.shields.io/github/last-commit/LIghtJUNction/cae?style=flat-square" alt="last commit"></a>
  <img src="https://img.shields.io/badge/node-%E2%89%A520-339933?style=flat-square&logo=node.js&logoColor=white" alt="node">
  <img src="https://img.shields.io/badge/MCP-search%20%2B%20execute-6366f1?style=flat-square" alt="MCP">
  <img src="https://img.shields.io/badge/agent%20skill-npx%20skills-000?style=flat-square" alt="agent skill">
  <img src="https://img.shields.io/badge/dependencies-0-brightgreen?style=flat-square" alt="zero dependencies">
  <img src="https://img.shields.io/badge/PRs-welcome-brightgreen?style=flat-square" alt="PRs welcome">
</p>

<p align="center">
  <a href="#快速开始">快速开始</a> ·
  <a href="#安装技能">安装技能</a> ·
  <a href="#方法">方法</a> ·
  <a href="#控制阶梯">控制阶梯</a> ·
  <a href="#无法-hook-时">无法 hook 时</a> ·
  <a href="#案例">案例</a> ·
  <a href="README.md">English</a>
</p>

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
