# 上游 Skill 同步说明

本目录提供一套零第三方依赖（仅需 Node.js 与 `git`）的上游 Skill 同步脚本，用于维护 `dadsfda/my_skills` 中来自外部仓库的技能。

## 常用命令

```bash
# 1. 仅检查上游是否有更新（不改本地文件）
node scripts/sync-upstream.mjs --dry-run

# 2. 执行同步并更新 sources.lock.json
node scripts/sync-upstream.mjs

# 3. 仅同步某一个来源（对应 sources.json 里的 name）
node scripts/sync-upstream.mjs --source superpowers

# 4. 执行同步并将 Markdown 报告导出到文件（用于 PR 描述）
node scripts/sync-upstream.mjs --report sync-report.md
```

## 本地改过的 Skill 怎么保护？

在根目录 `sources.json` 中，可以为每个 `source` 的 `overrides` 字段单独指定同步策略：

```json
{
  "name": "startup-minimalist",
  "overrides": {
    "mvp": "merge",
    "pricing": "notify-only",
    "validate-idea": "exclude"
  }
}
```

支持的 4 种模式：

| 模式 | 适用场景 | 同步行为 |
| :--- | :--- | :--- |
| `"mirror"`（默认） | 原样同步上游 | 镜像更新；若 Markdown 中包含 `LOCAL_OVERRIDE` 标记块会自动保留 |
| `"merge"` | 改过正文、希望自动合并上游更新 | 基于 `sources.lock.json` 记录的上次上游 SHA，使用 `git merge-file` 三方合并；有冲突则写入冲突标记并在报告中提示 |
| `"notify-only"` | 深度定制或全文汉化 | **不修改本地文件**，仅在同步报告中列出上游差异和 GitHub compare 链接 |
| `"exclude"` | 已脱离上游成为独立维护 | 完全跳过 |

### 在 `mirror` 模式下追加个人规范（零冲突）

如果你只是在原版 `SKILL.md` 末尾补充少量个人偏好（例如要求中文输出），直接包在下面这对注释里即可，后续 `mirror` 同步时会自动保留：

```markdown
<!-- LOCAL_OVERRIDE_START -->
## 本地补充规范
- 默认使用简体中文回答
<!-- LOCAL_OVERRIDE_END -->
```

## 开启 GitHub Actions 每周自动提 PR

仓库已附带现成的工作流模板 [`scripts/github-workflow.sync-upstream.yml`](github-workflow.sync-upstream.yml)。  
将其移动或复制到 `.github/workflows/sync-upstream.yml` 并开启仓库设置中的 **Settings → Actions → General → Allow GitHub Actions to create and approve pull requests**，即可每周一自动检测上游更新并创建 PR 供你审阅合并。
