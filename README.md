# My Skills

个人 Agent Skills 集合（共 **90** 个独立 Skill），按 **8 大功能分类**组织在 `skills/<category>/<skill-name>/` 下，已剔除 Codex 内置/系统自带技能与重复副本，兼容 `npx skills`、Codex、Claude Code、Antigravity 等工具使用。

## 目录结构

```text
my_skills/
├── README.md
└── skills/
    ├── yp/                  # 原创 / 自研定制（8）
    │   ├── frontend/        # 前端与交互动效（2）
    │   ├── career/          # 求职面试与简历（2）
    │   ├── agent-eval/      # Agent 评测与质检（2）
    │   ├── content-ops/     # 内容与账号运营（1）
    │   └── life/            # 生活与升学工具（1）
    ├── dev-workflow/        # 研发工作流与工程验证（24）
    ├── prompt-thinking/     # 思考追问、代码拆解与写作表达（9）
    ├── frontend-ui/         # 前端设计与 UI 规范（3）
    ├── academic-research/   # 学术科研与论文发表（26）
    ├── video-hyperframes/   # 视频制作与动效复刻（6）
    ├── startup-minimalist/  # 极简创业与商业方法论（10）
    └── tools-productivity/  # 效率工具、部署与产品（4）
```

## 快速安装

使用 [skills CLI](https://github.com/vercel-labs/skills) 按需安装：

```bash
# 交互式选择安装本仓库中的 Skill
npx skills add dadsfda/my_skills

# 安装单个指定 Skill（示例）
npx skills add dadsfda/my_skills --skill artist-frontend-polish
```

若手动安装到本地 Agent（如 Codex / Antigravity），请将具体技能目录（例如 `skills/yp/frontend/artist-frontend-polish`）复制到 `~/.agents/skills/` 或 `~/.codex/skills/` 下的一级目录即可。

---

## 分类目录

### 1. 原创 / 自研定制 · `skills/yp/`（8）

#### `yp/frontend/` · 前端与交互动效（2）

| Skill | 简介 |
| :--- | :--- |
| [`artist-frontend-polish`](skills/yp/frontend/artist-frontend-polish/SKILL.md) | 艺术家审美的前端界面美化、视觉打磨与动效参考。 |
| [`webgl-splash-cursor`](skills/yp/frontend/webgl-splash-cursor/SKILL.md) | React 页面多彩 WebGL 水墨鼠标滑动特效（含组件源码）。 |

#### `yp/career/` · 求职面试与简历（2）

| Skill | 简介 |
| :--- | :--- |
| [`interview-prep`](skills/yp/career/interview-prep/SKILL.md) | AI 应用开发工程师模拟技术面试官（含多风格追问与报告）。 |
| [`resume-writer`](skills/yp/career/resume-writer/SKILL.md) | AI 应用开发工程师简历项目经历定制生成器。 |

#### `yp/agent-eval/` · Agent 评测与质检（2）

| Skill | 简介 |
| :--- | :--- |
| [`experiment-result-audit`](skills/yp/agent-eval/experiment-result-audit/SKILL.md) | 实验与 Agent 任务产物、评分脚本与能力标签人工核验。 |
| [`spreadsheet-grader-repair`](skills/yp/agent-eval/spreadsheet-grader-repair/SKILL.md) | 表格 Agent 评测平台 Python 评分脚本审查与修复。 |

#### `yp/content-ops/` · 内容与账号运营（1）

| Skill | 简介 |
| :--- | :--- |
| [`xiaohongshu-account-ops`](skills/yp/content-ops/xiaohongshu-account-ops/SKILL.md) | 小红书账号全流程运营（定位、选题、写作、封面、合规与复盘）。 |

#### `yp/life/` · 生活与升学工具（1）

| Skill | 简介 |
| :--- | :--- |
| [`guangdong-gaokao-volunteer`](skills/yp/life/guangdong-gaokao-volunteer/SKILL.md) | 广东高考志愿填报助手（排位定位、院校专业组与风险分级）。 |

### 2. 研发工作流与工程验证 · `skills/dev-workflow/`（24）

| Skill | 简介 |
| :--- | :--- |
| [`using-superpowers`](skills/dev-workflow/using-superpowers/SKILL.md) | 对话启动时识别与调用相关 Skill 的入口约定。 |
| [`brainstorming`](skills/dev-workflow/brainstorming/SKILL.md) | 需求澄清、方案发散与设计文档评审。 |
| [`writing-plans`](skills/dev-workflow/writing-plans/SKILL.md) | 编码前编写多步骤实施计划。 |
| [`executing-plans`](skills/dev-workflow/executing-plans/SKILL.md) | 按书面实施计划分阶段执行并设置检查点。 |
| [`subagent-driven-development`](skills/dev-workflow/subagent-driven-development/SKILL.md) | 在当前会话中通过子代理分派独立任务并执行双重审查。 |
| [`dispatching-parallel-agents`](skills/dev-workflow/dispatching-parallel-agents/SKILL.md) | 并行处理多个无共享状态的独立任务。 |
| [`using-git-worktrees`](skills/dev-workflow/using-git-worktrees/SKILL.md) | 使用 Git Worktree 隔离功能开发分支。 |
| [`test-driven-development`](skills/dev-workflow/test-driven-development/SKILL.md) | 测试驱动开发（Red-Green-Refactor）规范。 |
| [`systematic-debugging`](skills/dev-workflow/systematic-debugging/SKILL.md) | 系统化根因排查与调试流程。 |
| [`requesting-code-review`](skills/dev-workflow/requesting-code-review/SKILL.md) | 完成重要功能或合并前发起代码审查。 |
| [`receiving-code-review`](skills/dev-workflow/receiving-code-review/SKILL.md) | 技术性评估与落实现有代码审查反馈。 |
| [`verification-before-completion`](skills/dev-workflow/verification-before-completion/SKILL.md) | 宣称完成或提交前的强制验证检查。 |
| [`finishing-a-development-branch`](skills/dev-workflow/finishing-a-development-branch/SKILL.md) | 开发完成后的分支合并、PR 或清理决策指南。 |
| [`writing-skills`](skills/dev-workflow/writing-skills/SKILL.md) | 新建、重构与验证 Agent Skill 的编写指南。 |
| [`code-simplifier`](skills/dev-workflow/code-simplifier/SKILL.md) | 在保持行为完全一致的前提下精简代码、提升可维护性。 |
| [`handoff`](skills/dev-workflow/handoff/SKILL.md) | 将当前会话浓缩为交接文档，便于新会话无缝接手。 |
| [`create-verification-skill`](skills/dev-workflow/create-verification-skill/SKILL.md) | 为具体项目生成模拟真实用户行为的端到端验证 Skill。 |
| [`maintain-verification-skill`](skills/dev-workflow/maintain-verification-skill/SKILL.md) | 定期审计与维护项目本地验证 Skill 与功能映射表。 |
| [`code-review`](skills/dev-workflow/code-review/SKILL.md) | 基于指定基准点按编码规范与需求规格双维度并行审查变更。 |
| [`codebase-design`](skills/dev-workflow/codebase-design/SKILL.md) | 深度模块（Deep Modules）架构设计词汇表与接口划分原则。 |
| [`domain-modeling`](skills/dev-workflow/domain-modeling/SKILL.md) | 主动构建与打磨项目领域模型、`GLOSSARY.md` 术语表与 ADR 架构决策记录。 |
| [`improve-codebase-architecture`](skills/dev-workflow/improve-codebase-architecture/SKILL.md) | 扫描代码库架构深化机会、生成可视化 HTML 报告并逐项拷问重构方案。 |
| [`retro`](skills/dev-workflow/retro/SKILL.md) | 对编程会话执行复盘，提炼改进 Agent 工作环境与规范的建议。 |
| [`writing-for-agents`](skills/dev-workflow/writing-for-agents/SKILL.md) | 编写面向 AI Agent 的 Skill、`AGENTS.md` / `CLAUDE.md` 与上下文指引规范。 |

### 3. 思考追问、代码拆解与写作表达 · `skills/prompt-thinking/`（9）

| Skill | 简介 |
| :--- | :--- |
| [`bro`](skills/prompt-thinking/bro/SKILL.md) | 去掉黑话与术语，用直白人话重述上一条回复。 |
| [`grilling`](skills/prompt-thinking/grilling/SKILL.md) | 按决策树分轮深度拷问方案、需求或想法，消除模糊点。 |
| [`in-your-own-words`](skills/prompt-thinking/in-your-own-words/SKILL.md) | 用自己的话复述用户目标与核心问题以对齐理解。 |
| [`reframe`](skills/prompt-thinking/reframe/SKILL.md) | 提炼领域专业术语与相邻学科映射，重构问题表述。 |
| [`sharpen`](skills/prompt-thinking/sharpen/SKILL.md) | 从专业视角把任务打磨得更深入而非更庞大，并重写 Prompt。 |
| [`how`](skills/prompt-thinking/how/SKILL.md) | 拆解子系统架构、运行链路与模块归属（How does X work）。 |
| [`why`](skills/prompt-thinking/why/SKILL.md) | 从提交历史与讨论记录追溯设计动机与权衡取舍（Why）。 |
| [`teach`](skills/prompt-thinking/teach/SKILL.md) | 联动 `how` 与 `why`，用通俗清晰的方式讲透一整块系统。 |
| [`unslop`](skills/prompt-thinking/unslop/SKILL.md) | 识别并消除文本中的典型 AI 腔调与模板化表达。 |

### 4. 前端设计与 UI 规范 · `skills/frontend-ui/`（3）

| Skill | 简介 |
| :--- | :--- |
| [`frontend-design`](skills/frontend-ui/frontend-design/SKILL.md) | 高辨识度、去模板化的前端界面设计与视觉方向把控（已更新至新版）。 |
| [`design-taste-frontend`](skills/frontend-ui/design-taste-frontend/SKILL.md) | 高级 UI/UX 视觉规范与反默认 LLM 审美约束。 |
| [`web-design-guidelines`](skills/frontend-ui/web-design-guidelines/SKILL.md) | 基于 Web Interface Guidelines 的 UI/无障碍代码审查。 |

### 5. 学术科研与论文发表 · `skills/academic-research/`（26）

| Skill | 简介 |
| :--- | :--- |
| [`nature-academic-search`](skills/academic-research/nature-academic-search/SKILL.md) | 多源文献检索、引文核对、MeSH 策略与严格他引分析。 |
| [`nature-citation`](skills/academic-research/nature-citation/SKILL.md) | 检索与核验 Nature/CNS 系列支撑文献并建立主张映射。 |
| [`nature-data`](skills/academic-research/nature-data/SKILL.md) | 起草与审查数据/代码可用性声明、数据仓库与 FAIR 元数据。 |
| [`nature-downloader`](skills/academic-research/nature-downloader/SKILL.md) | 合规学术全文获取（OA、出版社 API、机构访问与附件下载）。 |
| [`nature-experiment-log`](skills/academic-research/nature-experiment-log/SKILL.md) | 标准化实验日志记录（支持图文语音转带 frontmatter 的 Markdown）。 |
| [`nature-figure`](skills/academic-research/nature-figure/SKILL.md) | 科研配图与投稿级多面板图表制作、审计与导出（Python/R）。 |
| [`nature-image2ppt`](skills/academic-research/nature-image2ppt/SKILL.md) | 将幻灯片截图、扫描 PDF 或图片型 PPT 还原为可编辑 PPTX。 |
| [`nature-literature-pipeline`](skills/academic-research/nature-literature-pipeline/SKILL.md) | 自动化文献发现、六维评分、精读与定时推送流水线。 |
| [`nature-paper-card`](skills/academic-research/nature-paper-card/SKILL.md) | 单篇论文深度精读卡（方法拆解、证据链、局限与衍生想法）。 |
| [`nature-paper-to-patent`](skills/academic-research/nature-paper-to-patent/SKILL.md) | 将科研论文或发明材料转化为中文发明专利交底书与申请稿。 |
| [`nature-paper-trans`](skills/academic-research/nature-paper-trans/SKILL.md) | 英文论文 PDF 逐页保版式翻译为简体中文图片型 PDF。 |
| [`nature-paper-xray`](skills/academic-research/nature-paper-xray/SKILL.md) | 论文 X 光级精读（还原作者起点、核心赌注、公式推导与证据边界）。 |
| [`nature-paper2ppt`](skills/academic-research/nature-paper2ppt/SKILL.md) | 基于论文或阅读笔记生成中文学术汇报 / 组会 / 答辩 PPTX。 |
| [`nature-paper2word`](skills/academic-research/nature-paper2word/SKILL.md) | 将学术 Markdown 编译为符合期刊或学位规范的 Word（`.docx`）。 |
| [`nature-polishing`](skills/academic-research/nature-polishing/SKILL.md) | 学术英文润色、翻译与正文精简（严守事实与术语边界）。 |
| [`nature-proposal-writer`](skills/academic-research/nature-proposal-writer/SKILL.md) | 研究计划书、开题报告与基金申请书撰写与审查（兼容名 `researchwrite`）。 |
| [`nature-reader`](skills/academic-research/nature-reader/SKILL.md) | 生成带图表公式对齐的中英文对照论文精读材料。 |
| [`nature-ref-verifier`](skills/academic-research/nature-ref-verifier/SKILL.md) | 多源交叉校验参考文献元数据（作者、卷期、页码、DOI 冲突）。 |
| [`nature-response`](skills/academic-research/nature-response/SKILL.md) | 审稿意见逐点回复信、返修说明与修订稿整理。 |
| [`nature-reviewer`](skills/academic-research/nature-reviewer/SKILL.md) | 基于证据的模拟同行评审与投稿前自审。 |
| [`nature-rockmech`](skills/academic-research/nature-rockmech/SKILL.md) | 岩石力学与采矿工程英文期刊（IJRMMS/RMRE/TUST 等）稿件诊断与改写。 |
| [`nature-shared`](skills/academic-research/nature-shared/SKILL.md) | Nature Skills 套件共享参考支持包（供其他 `nature-*` 技能按需加载）。 |
| [`nature-social-science`](skills/academic-research/nature-social-science/SKILL.md) | 社会科学选题构思、文献综述、论证组织与“审稿人2”式攻击自检。 |
| [`nature-statistics`](skills/academic-research/nature-statistics/SKILL.md) | 论文统计报告规范审查（实验单元、重复设计、检验与图注统计）。 |
| [`nature-writing`](skills/academic-research/nature-writing/SKILL.md) | 科研论文论证结构搭建、章节起草与首次投稿材料撰写。 |
| [`rebuttal-and-response-to-reviewers`](skills/academic-research/rebuttal-and-response-to-reviewers/SKILL.md) | 顶会（ICLR/NeurIPS/CVPR/ACL 等）与期刊 Rebuttal 回复策略与起草。 |

### 6. 视频制作与动效复刻 · `skills/video-hyperframes/`（6）

| Skill | 简介 |
| :--- | :--- |
| [`hyperframes`](skills/video-hyperframes/hyperframes/SKILL.md) | HyperFrames（HTML 渲染视频）制作、动画编排与渲染总入口。 |
| [`hyperframes-cli`](skills/video-hyperframes/hyperframes-cli/SKILL.md) | HyperFrames CLI 脚手架、帧检查、时间轴编辑、预览与渲染指南。 |
| [`hyperframes-registry`](skills/video-hyperframes/hyperframes-registry/SKILL.md) | 450+ 可编辑 HyperFrames 视觉组件、转场、字幕、图表与 3D 镜头库。 |
| [`media-use`](skills/video-hyperframes/media-use/SKILL.md) | 视频素材制备与混音（配乐、音效、抠图、调色、配音与口播）。 |
| [`reverse-any-video`](skills/video-hyperframes/reverse-any-video/SKILL.md) | 逐帧拆解并复刻任意视频为可编辑 HyperFrames 工程。 |
| [`style-sampling`](skills/video-hyperframes/style-sampling/SKILL.md) | 套用成熟视频风格（拼贴科普、财经解说、3D 品牌等）制作新内容。 |

### 7. 极简创业与商业方法论 · `skills/startup-minimalist/`（10）

| Skill | 简介 |
| :--- | :--- |
| [`find-community`](skills/startup-minimalist/find-community/SKILL.md) | 识别与评估适合切入的目标社区。 |
| [`validate-idea`](skills/startup-minimalist/validate-idea/SKILL.md) | 用极简创业框架验证商业想法。 |
| [`processize`](skills/startup-minimalist/processize/SKILL.md) | 将想法拆解为可立即手动交付的流程。 |
| [`mvp`](skills/startup-minimalist/mvp/SKILL.md) | 遵循“手动 → 流程化 → 产品化”构建 MVP。 |
| [`first-customers`](skills/startup-minimalist/first-customers/SKILL.md) | 获取前 100 位付费客户的冷启动策略。 |
| [`pricing`](skills/startup-minimalist/pricing/SKILL.md) | 产品与服务的极简定价策略。 |
| [`marketing-plan`](skills/startup-minimalist/marketing-plan/SKILL.md) | 以内容与受众建设为核心的极简营销计划。 |
| [`grow-sustainably`](skills/startup-minimalist/grow-sustainably/SKILL.md) | 基于可持续盈利视角评估业务增长决策。 |
| [`company-values`](skills/startup-minimalist/company-values/SKILL.md) | 定义极简公司的价值观与文化原则。 |
| [`minimalist-review`](skills/startup-minimalist/minimalist-review/SKILL.md) | 用极简创业视角审视商业决策与方案。 |

### 8. 效率工具、部署与产品 · `skills/tools-productivity/`（4）

| Skill | 简介 |
| :--- | :--- |
| [`obsidian-markdown`](skills/tools-productivity/obsidian-markdown/SKILL.md) | Obsidian 风格 Markdown 编写规范（双链、Callouts、属性与嵌入）。 |
| [`agent-browser`](skills/tools-productivity/agent-browser/SKILL.md) | 面向 AI Agent 的浏览器自动化 CLI 使用指南。 |
| [`edgeone-pages-deploy`](skills/tools-productivity/edgeone-pages-deploy/SKILL.md) | 将前端与全栈项目部署到腾讯云 EdgeOne Pages。 |
| [`product-manager-toolkit`](skills/tools-productivity/product-manager-toolkit/SKILL.md) | 现代产品经理方法论、需求优先级与交付工具箱。 |
