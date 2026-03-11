# openpig-okxalpha

OpenClaw + OKX OnchainOS 叙事感知自动交易代理。

## 定位

`openpig-okxalpha` 是一个 OpenClaw 原生的智能交易代理，结合了：

- **OKX OnchainOS** — 钱包、市场、路由、交易、链上数据能力层
- **6551 opennews** — 加密新闻与 AI 评分
- **6551 opentwitter** — Twitter/X 社交舆情与情绪分析
- **链上共振检测** — 聪明钱包 / KOL / 鲸鱼买入共振
- **AI 决策引擎** — BUY / SMALL_BUY / WATCH / SKIP 自动决策

## 核心理念

不是盲目跟单。而是：

1. 🔍 检测链上钱包共振信号
2. 📰 获取新闻与社交叙事上下文
3. 🧠 分析代币情绪、叙事热度和过热风险
4. ⚖️ 决策：买入 / 小仓试单 / 观察 / 跳过
5. 📝 在风控规则下执行（当前支持模拟交易）

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 填入你的 API Token
```

所需密钥：
- `OPENNEWS_TOKEN` — 6551 新闻 API Token ([获取](https://6551.io/mcp))
- `OPENTWITTER_TOKEN` — 6551 推特 API Token ([获取](https://6551.io/mcp))
- `OKX_API_KEY` / `OKX_SECRET_KEY` / `OKX_PASSPHRASE` — OKX API 密钥（可选，模拟/演示脱机模式不需要）

### 3. 运行

```bash
# 模拟模式运行（默认）
npm run dev

# 或指定 demo 模式
npm run demo
```

### 4. 自定义监控钱包

编辑 `src/data/monitored-wallets.json`：

```json
[
  {
    "label": "smart-money-1",
    "address": "0x...",
    "chain": "base",
    "note": "描述"
  }
]
```

## 配置项

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `TRADE_MODE` | `paper` | 执行模式: observe / paper / semi-auto / auto |
| `DEFAULT_CHAIN` | `base` | 默认扫描链 |
| `MAX_SLIPPAGE_BPS` | `300` | 最大滑点 (basis points, 300=3%) |
| `MAX_BUDGET_PER_TRADE` | `100` | 单笔最大预算 (USD) |
| `MIN_RESONANCE_COUNT` | `2` | 最小共振数 |
| `SIGNAL_WINDOW_MINUTES` | `60` | 信号回溯窗口 (分钟) |
| `OVERHEAT_THRESHOLD` | `80` | 过热阈值 (0-100) |

## 模块结构

```
src/
├── index.js                    # 主入口 — 核心循环
├── config/
│   ├── env.js                  # 环境变量加载器
│   └── defaults.js             # 默认配置值
├── core/
│   ├── types.js                # 共享数据类型
│   └── logger.js               # 结构化日志
├── signal-monitor/
│   ├── wallet-resonance.js     # 钱包共振检测 (onchainos signal-list)
│   └── candidate-builder.js    # 候选信号构建器
├── narrative-fetcher/
│   ├── opennews-client.js      # 6551 新闻 API 客户端
│   ├── opentwitter-client.js   # 6551 推特 API 客户端
│   └── narrative-summary.js    # 叙事摘要构建器
├── decision-engine/
│   ├── score-signal.js         # 信号评分
│   ├── score-narrative.js      # 叙事评分
│   └── decide-action.js        # 最终决策
├── risk-manager/
│   ├── slippage-check.js       # 滑点检查
│   ├── budget-check.js         # 预算检查
│   ├── overheat-check.js       # 过热/FOMO 检查
│   └── run-risk-checks.js      # 风控聚合入口
├── execution-engine/
│   ├── modes.js                # 执行模式抽象
│   ├── okx-trade-adapter.js    # OKX 交易适配器
│   ├── paper-executor.js       # 模拟交易执行器
│   └── semi-auto.js            # 半自动提案生成
├── openclaw/
│   └── adapter.js              # OpenClaw 兼容输出适配层
├── portfolio-panel/
│   ├── position-store.js       # 持仓存储
│   └── pnl.js                  # 盈亏计算
└── data/
    ├── monitored-wallets.json  # 监控钱包列表
    └── state.json              # 持仓状态
```

## 执行模式

| 模式 | 说明 |
|------|------|
| `observe` | 👁 仅记录信号和决策，不执行任何交易 |
| `paper` | 📝 模拟执行，记录虚拟持仓和盈亏 |
| `semi-auto` | ⚡ 生成用户确认后再执行的半自动交易提案（当前不真实下单） |
| `auto` | 🤖 自动执行真实交易（待实现，需谨慎） |

## 决策示例

```
🟢 DEMO → BUY (信心=75%)
   链上共振信号强劲，多个聪明钱包买入
   新闻与社交叙事支撑强
   链上与叙事信号同步看好，建议正常仓位买入

🟡 TOKEN-X → SMALL_BUY (信心=58%)
   链上共振强，但推特舆情已过热，建议小仓位试单

👀 TOKEN-Y → WATCH (信心=42%)
   信号不足以立即行动，建议继续观察

⛔ TOKEN-Z → SKIP (信心=25%)
   综合信号不足，暂不建议参与
```

## 技术栈及当前集成状态

为了确保演示的稳定性和代码透明度，以下是当前系统的真实集成边界说明：

- **Runtime**: Node.js (ESM)
- **Agent Host**: OpenClaw
- **链上数据 (OKX OnchainOS)**: 
  - **设计上支持**: 通过 `onchainos` CLI 动态拉取真实市场信号。
  - **Fallback Demo Mode**: 如果当前环境中未安装/配置 `onchainos` CLI，系统将自动降级并使用确定性的桩数据（Stub）提供完整的信号演示闭环。
- **交易执行 (OKX Adapter)**: 
  - 已验证只读能力：`market signal-chains`、`market price`、`swap quote`
  - 真实交易 (`executeSwap`) 目前仍为 **Unverified Stub**。MVP 只支持模拟盘与半自动提案。
- **新闻与社交数据 (6551)**: 
  - 使用直接的 HTTP REST 客户端调用 6551 开放接口（`opennews`, `opentwitter`），以保证主代理系统的轻量和快速响应。**注意：当前版本不是通过 MCP Skill 的形式来调用 6551 的。**

## 上线与接入文档

- `docs/OPENCLAW_INTEGRATION.md`
- `docs/GO_LIVE_CHECKLIST.md`
- `docs/QUICKSTART_FOR_OTHERS.md`
- 运行脚本：`scripts/run-openpig.sh`

## 后续开发

如需接手续建，请参考：
- `docs/DEV_SPEC.md` — 完整开发规格
- `docs/HANDOFF_PROMPT.md` — 交接提示
- `docs/integration-notes.md` — 集成说明
- `docs/secrets-setup.md` — 密钥配置

### 待实现功能

- [ ] 真实交易执行 (semi-auto / auto 模式)
- [ ] 多阶段止盈规则
- [ ] 动态止损
- [ ] 卖出信号触发的退出
- [ ] 路由比较解释
- [ ] UI Dashboard
- [ ] 每链策略模板
- [ ] 社交信号权重调整

## 注意事项

⚠️ **请勿在代码中提交真实 API 密钥。** 使用 `.env` 文件或环境变量。

⚠️ 当前版本支持 `observe`、`paper` 与 `semi-auto`（提案模式）。真实交易功能 (`auto` 与真正下单执行) 尚未实现，请勿尝试。
