#!/usr/bin/env node
/**
 * 上游 Skill 同步脚本（零第三方依赖，仅依赖 Node.js + git）
 *
 * 用法：
 *   node scripts/sync-upstream.mjs                    # 执行同步并更新 sources.lock.json
 *   node scripts/sync-upstream.mjs --dry-run          # 仅检查变更，不改本地文件
 *   node scripts/sync-upstream.mjs --source superpowers
 *   node scripts/sync-upstream.mjs --report sync-report.md
 *
 * 每个 Skill 支持的同步模式（在 sources.json 的 overrides.<skillName> 中配置）：
 *   - "mirror"（默认）：用上游最新版同步，同时自动保留 Markdown 文件中的
 *                       <!-- LOCAL_OVERRIDE_START --> ... <!-- LOCAL_OVERRIDE_END --> 区块
 *   - "merge"：基于 sources.lock.json 记录的上次上游 SHA，使用 git merge-file 三方合并
 *   - "notify-only"：不修改本地文件，仅在同步报告中列出上游变更和 compare 链接
 *   - "exclude"：完全跳过
 */

import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SOURCES_PATH = path.join(ROOT, "sources.json");
const LOCK_PATH = path.join(ROOT, "sources.lock.json");

const OVERRIDE_RE = /<!--\s*LOCAL_OVERRIDE_START\s*-->[\s\S]*?<!--\s*LOCAL_OVERRIDE_END\s*-->/g;

function parseArgs(argv) {
  const args = { dryRun: false, source: null, report: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--dry-run" || a === "--check") {
      args.dryRun = true;
    } else if (a === "--source" && argv[i + 1]) {
      args.source = argv[++i];
    } else if (a === "--report" && argv[i + 1]) {
      args.report = argv[++i];
    }
  }
  return args;
}

function runGit(args, cwd) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

function runGitSafe(args, cwd) {
  try {
    const stdout = execFileSync("git", args, {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { status: 0, stdout };
  } catch (err) {
    return {
      status: typeof err.status === "number" ? err.status : 1,
      stdout: err.stdout?.toString?.("utf8") ?? "",
      stderr: err.stderr?.toString?.("utf8") ?? "",
    };
  }
}

function listFilesRecursive(dir, baseDir = dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(full, baseDir));
    } else if (entry.isFile()) {
      results.push(path.relative(baseDir, full).replace(/\\/g, "/"));
    }
  }
  return results.sort();
}

function hashBuffer(buf) {
  return crypto.createHash("sha256").update(buf).digest("hex");
}

function hashDirectory(dir) {
  const files = listFilesRecursive(dir);
  const h = crypto.createHash("sha256");
  for (const rel of files) {
    h.update(rel);
    h.update("\0");
    h.update(fs.readFileSync(path.join(dir, rel)));
    h.update("\0");
  }
  return h.digest("hex");
}

function isBinaryBuffer(buf) {
  const len = Math.min(buf.length, 4096);
  for (let i = 0; i < len; i++) {
    if (buf[i] === 0) return true;
  }
  return false;
}

function normalizeLineEndings(buf) {
  if (isBinaryBuffer(buf)) return buf;
  return Buffer.from(buf.toString("utf8").replace(/\r\n/g, "\n"), "utf8");
}

function buffersEqualContent(a, b) {
  if (a.equals(b)) return true;
  if (isBinaryBuffer(a) || isBinaryBuffer(b)) return false;
  return normalizeLineEndings(a).equals(normalizeLineEndings(b));
}

function applyLocalOverrideBlock(localPath, upstreamBuf) {
  if (!localPath.toLowerCase().endsWith(".md") || !fs.existsSync(localPath)) {
    return upstreamBuf;
  }
  const localText = fs.readFileSync(localPath, "utf8").replace(/\r\n/g, "\n");
  const blocks = localText.match(OVERRIDE_RE);
  if (!blocks || blocks.length === 0) {
    return upstreamBuf;
  }
  let upstreamText = upstreamBuf
    .toString("utf8")
    .replace(/\r\n/g, "\n")
    .replace(OVERRIDE_RE, "")
    .trimEnd();
  const preserved = blocks.join("\n\n");
  return Buffer.from(`${upstreamText}\n\n${preserved}\n`, "utf8");
}

function cloneUpstream(repo, branch, fromPath, includeSkills, tmpBase, needHistory) {
  const safeName = repo.replace(/[^a-zA-Z0-9._-]/g, "_");
  const cloneDir = path.join(tmpBase, safeName);
  const url = `https://github.com/${repo}.git`;
  const args = [
    "clone",
    "-c",
    "core.autocrlf=false",
    "--branch",
    branch,
    "--single-branch",
    "--filter=blob:none",
    "--no-checkout",
    "--sparse",
  ];
  if (!needHistory) {
    args.push("--depth", "1");
  }
  args.push(url, cloneDir);
  runGit(args, tmpBase);

  // 仅检出需要的子目录，避免把大型 monorepo 的无关资产全部下载下来
  const sparsePaths =
    includeSkills && includeSkills.length > 0
      ? includeSkills.map((s) => `${fromPath.replace(/\/+$/, "")}/${s}`)
      : [fromPath.replace(/\/+$/, "")];
  runGit(["sparse-checkout", "set", "--cone", ...sparsePaths], cloneDir);
  runGit(["checkout", "HEAD"], cloneDir);

  const headSha = runGit(["rev-parse", "HEAD"], cloneDir);
  return { cloneDir, headSha };
}

function exportBaseTree(cloneDir, baseSha, relPath, outDir) {
  const check = runGitSafe(["cat-file", "-e", `${baseSha}^{commit}`], cloneDir);
  if (check.status !== 0) return false;
  const ls = runGitSafe(["ls-tree", "-r", "--name-only", baseSha, relPath], cloneDir);
  if (ls.status !== 0 || !ls.stdout.trim()) return false;
  const files = ls.stdout.trim().split(/\r?\n/);
  for (const f of files) {
    const sub = path.relative(relPath, f);
    if (!sub || sub.startsWith("..")) continue;
    const dest = path.join(outDir, sub);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const content = execFileSync("git", ["show", `${baseSha}:${f}`], {
      cwd: cloneDir,
      stdio: ["ignore", "pipe", "pipe"],
    });
    fs.writeFileSync(dest, content);
  }
  return true;
}

function syncSkillMirror(upstreamDir, localDir, dryRun) {
  const upFiles = new Set(listFilesRecursive(upstreamDir));
  const localFiles = new Set(listFilesRecursive(localDir));

  const added = [];
  const updated = [];
  const removed = [];
  let preservedOverride = false;

  for (const rel of upFiles) {
    const srcPath = path.join(upstreamDir, rel);
    const dstPath = path.join(localDir, rel);
    const rawUp = fs.readFileSync(srcPath);
    const finalBuf = applyLocalOverrideBlock(dstPath, rawUp);
    if (finalBuf !== rawUp) preservedOverride = true;

    if (!fs.existsSync(dstPath)) {
      added.push(rel);
      if (!dryRun) {
        fs.mkdirSync(path.dirname(dstPath), { recursive: true });
        fs.writeFileSync(dstPath, finalBuf);
      }
    } else {
      const curBuf = fs.readFileSync(dstPath);
      if (!buffersEqualContent(curBuf, finalBuf)) {
        updated.push(rel);
        if (!dryRun) {
          fs.writeFileSync(dstPath, finalBuf);
        }
      }
    }
  }

  for (const rel of localFiles) {
    if (!upFiles.has(rel)) {
      removed.push(rel);
      if (!dryRun) {
        fs.rmSync(path.join(localDir, rel), { force: true });
      }
    }
  }

  return {
    changed: added.length + updated.length + removed.length > 0,
    added,
    updated,
    removed,
    preservedOverride,
    conflicts: [],
  };
}

function syncSkillMerge(upstreamDir, baseDir, localDir, dryRun, tmpBase) {
  const upFiles = new Set(listFilesRecursive(upstreamDir));
  const baseFiles = new Set(listFilesRecursive(baseDir));
  const localFiles = new Set(listFilesRecursive(localDir));
  const allFiles = new Set([...upFiles, ...baseFiles, ...localFiles]);

  const added = [];
  const updated = [];
  const removed = [];
  const conflicts = [];

  for (const rel of [...allFiles].sort()) {
    const upPath = path.join(upstreamDir, rel);
    const basePath = path.join(baseDir, rel);
    const locPath = path.join(localDir, rel);

    const hasUp = upFiles.has(rel);
    const hasBase = baseFiles.has(rel);
    const hasLoc = localFiles.has(rel);

    if (hasUp && !hasBase && !hasLoc) {
      added.push(rel);
      if (!dryRun) {
        fs.mkdirSync(path.dirname(locPath), { recursive: true });
        fs.copyFileSync(upPath, locPath);
      }
      continue;
    }

    if (!hasUp && hasBase && hasLoc) {
      const baseBuf = fs.readFileSync(basePath);
      const locBuf = fs.readFileSync(locPath);
      if (buffersEqualContent(baseBuf, locBuf)) {
        removed.push(rel);
        if (!dryRun) fs.rmSync(locPath, { force: true });
      } else {
        conflicts.push(`${rel}（上游已删除，但本地有修改，已保留本地版本）`);
      }
      continue;
    }

    if (hasUp && hasLoc) {
      const upBuf = fs.readFileSync(upPath);
      const locBuf = fs.readFileSync(locPath);
      if (buffersEqualContent(upBuf, locBuf)) continue;

      if (!hasBase || isBinaryBuffer(upBuf) || isBinaryBuffer(locBuf)) {
        conflicts.push(`${rel}（无共同基线或二进制文件，跳过覆盖）`);
        continue;
      }

      const baseBuf = fs.readFileSync(basePath);
      if (buffersEqualContent(baseBuf, upBuf)) {
        // 上游未变，仅本地有改动，保留本地
        continue;
      }
      if (buffersEqualContent(baseBuf, locBuf)) {
        // 本地未变，仅上游有改动，直接快进
        updated.push(rel);
        if (!dryRun) fs.writeFileSync(locPath, upBuf);
        continue;
      }

      // 双方均改过，用 git merge-file 三方合并（统一 LF 避免跨平台假冲突）
      const tmpOurs = path.join(tmpBase, `merge-ours-${crypto.randomBytes(6).toString("hex")}`);
      const tmpBaseFile = path.join(tmpBase, `merge-base-${crypto.randomBytes(6).toString("hex")}`);
      const tmpTheirs = path.join(tmpBase, `merge-theirs-${crypto.randomBytes(6).toString("hex")}`);
      fs.writeFileSync(tmpOurs, normalizeLineEndings(locBuf));
      fs.writeFileSync(tmpBaseFile, normalizeLineEndings(baseBuf));
      fs.writeFileSync(tmpTheirs, normalizeLineEndings(upBuf));
      const res = runGitSafe(
        ["merge-file", "-L", "local", "-L", "base", "-L", "upstream", tmpOurs, tmpBaseFile, tmpTheirs],
        tmpBase
      );
      const mergedBuf = fs.readFileSync(tmpOurs);
      fs.rmSync(tmpOurs, { force: true });
      fs.rmSync(tmpBaseFile, { force: true });
      fs.rmSync(tmpTheirs, { force: true });

      updated.push(rel);
      if (res.status > 0) {
        conflicts.push(`${rel}（存在合并冲突，已写入冲突标记）`);
      }
      if (!dryRun) {
        fs.writeFileSync(locPath, mergedBuf);
      }
    }
  }

  return {
    changed: added.length + updated.length + removed.length > 0,
    added,
    updated,
    removed,
    preservedOverride: false,
    conflicts,
  };
}

function diffSkillNotifyOnly(upstreamDir, localDir) {
  const upFiles = new Set(listFilesRecursive(upstreamDir));
  const localFiles = new Set(listFilesRecursive(localDir));
  const diffs = [];
  for (const rel of new Set([...upFiles, ...localFiles])) {
    const upPath = path.join(upstreamDir, rel);
    const locPath = path.join(localDir, rel);
    if (!upFiles.has(rel)) {
      diffs.push(`仅本地: ${rel}`);
    } else if (!localFiles.has(rel)) {
      diffs.push(`上游新增: ${rel}`);
    } else {
      const a = fs.readFileSync(upPath);
      const b = fs.readFileSync(locPath);
      if (!buffersEqualContent(a, b)) diffs.push(`有差异: ${rel}`);
    }
  }
  return diffs;
}

function formatReport(results, dryRun) {
  const lines = [];
  const now = new Date().toISOString().slice(0, 10);
  lines.push(`## 上游 Skill 同步报告（${now}）`);
  lines.push("");
  if (dryRun) {
    lines.push("> 当前为 `--dry-run` 检查模式，未写入本地文件。");
    lines.push("");
  }

  lines.push("| 来源 | 上游仓库 | Commit | 状态 | 变更摘要 |");
  lines.push("| :--- | :--- | :--- | :--- | :--- |");

  const detailBlocks = [];

  for (const r of results) {
    const shortNew = r.headSha.slice(0, 7);
    const commitCell = r.prevSha && r.prevSha !== r.headSha
      ? `[\`${r.prevSha.slice(0, 7)}..${shortNew}\`](https://github.com/${r.repo}/compare/${r.prevSha.slice(0, 7)}...${shortNew})`
      : `[\`${shortNew}\`](https://github.com/${r.repo}/commit/${shortNew})`;

    const updatedSkills = r.skills.filter((s) => s.status === "updated");
    const conflictSkills = r.skills.filter((s) => s.conflicts && s.conflicts.length > 0);
    const notifySkills = r.skills.filter((s) => s.status === "notify-only" && s.diffs.length > 0);
    const unchangedCount = r.skills.filter((s) => s.status === "unchanged").length;

    let badge = "已是最新";
    if (conflictSkills.length > 0) badge = "需解决冲突";
    else if (updatedSkills.length > 0) badge = `${dryRun ? "可同步" : "已同步"} ${updatedSkills.length} 个`;
    else if (notifySkills.length > 0) badge = `有 ${notifySkills.length} 个待人工审阅`;

    const summaryParts = [];
    if (updatedSkills.length > 0) summaryParts.push(`更新 ${updatedSkills.length}`);
    if (notifySkills.length > 0) summaryParts.push(`提醒 ${notifySkills.length}`);
    if (conflictSkills.length > 0) summaryParts.push(`冲突 ${conflictSkills.length}`);
    if (unchangedCount > 0) summaryParts.push(`无变化 ${unchangedCount}`);

    lines.push(
      `| \`${r.name}\` | [${r.repo}](https://github.com/${r.repo}) | ${commitCell} | ${badge} | ${summaryParts.join(" / ") || "-"} |`
    );

    const interesting = r.skills.filter(
      (s) => s.status !== "unchanged" && s.status !== "excluded"
    );
    if (interesting.length > 0) {
      const sub = [];
      sub.push(`### \`${r.name}\`（[${r.repo}](https://github.com/${r.repo})）`);
      for (const s of interesting) {
        if (s.status === "updated") {
          const parts = [];
          if (s.added.length) parts.push(`+${s.added.length} 新增`);
          if (s.updated.length) parts.push(`~${s.updated.length} 更新`);
          if (s.removed.length) parts.push(`-${s.removed.length} 删除`);
          if (s.preservedOverride) parts.push("已保留 LOCAL_OVERRIDE");
          sub.push(`- **${s.skill}**（\`${s.mode}\`）：${parts.join("，")}`);
          const changedFiles = [
            ...s.added.map((f) => `+ ${f}`),
            ...s.updated.map((f) => `~ ${f}`),
            ...s.removed.map((f) => `- ${f}`),
          ];
          if (changedFiles.length <= 12) {
            for (const cf of changedFiles) sub.push(`  - \`${cf}\``);
          } else {
            for (const cf of changedFiles.slice(0, 8)) sub.push(`  - \`${cf}\``);
            sub.push(`  - ... 共 ${changedFiles.length} 个文件`);
          }
          for (const c of s.conflicts || []) {
            sub.push(`  - **冲突**：${c}`);
          }
        } else if (s.status === "notify-only" && s.diffs.length > 0) {
          sub.push(`- **${s.skill}**（\`notify-only\`，未覆盖本地）：检测到 ${s.diffs.length} 处差异`);
          for (const d of s.diffs.slice(0, 8)) {
            sub.push(`  - \`${d}\``);
          }
        }
      }
      detailBlocks.push(sub.join("\n"));
    }
  }

  if (detailBlocks.length > 0) {
    lines.push("");
    lines.push("---");
    lines.push("");
    lines.push(detailBlocks.join("\n\n"));
  }

  lines.push("");
  lines.push("---");
  lines.push(
    "_由 `node scripts/sync-upstream.mjs` 自动生成。如需保护本地修改的 Skill，请在 `sources.json` 的 `overrides` 中设为 `\"notify-only\"`、`\"merge\"` 或 `\"exclude\"`，或在 Markdown 末尾使用 `<!-- LOCAL_OVERRIDE_START --> ... <!-- LOCAL_OVERRIDE_END -->` 区块。_"
  );

  return lines.join("\n") + "\n";
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const config = JSON.parse(fs.readFileSync(SOURCES_PATH, "utf8"));
  const lock = fs.existsSync(LOCK_PATH)
    ? JSON.parse(fs.readFileSync(LOCK_PATH, "utf8"))
    : { version: 1, updatedAt: null, sources: {} };

  const targetSources = args.source
    ? config.sources.filter((s) => s.name === args.source)
    : config.sources;

  if (targetSources.length === 0) {
    console.error(`未找到匹配的 source: ${args.source}`);
    process.exit(1);
  }

  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), "my-skills-sync-"));
  const results = [];

  try {
    for (const src of targetSources) {
      const overrides = src.overrides || {};
      const needHistory = Object.values(overrides).includes("merge");
      const prevLock = lock.sources[src.name] || null;

      console.log(`[sync] 拉取 ${src.repo}@${src.branch} (${src.name})...`);
      const { cloneDir, headSha } = cloneUpstream(
        src.repo,
        src.branch,
        src.from,
        src.include,
        tmpBase,
        needHistory
      );

      const fromRoot = path.join(cloneDir, src.from);
      if (!fs.existsSync(fromRoot)) {
        throw new Error(`上游路径不存在: ${src.repo}/${src.from}`);
      }

      const skillNames = src.include && src.include.length > 0
        ? src.include
        : fs
            .readdirSync(fromRoot, { withFileTypes: true })
            .filter((d) => d.isDirectory() && fs.existsSync(path.join(fromRoot, d.name, "SKILL.md")))
            .map((d) => d.name)
            .sort();

      const skillResults = [];
      const newSkillHashes = { ...(prevLock?.skills || {}) };

      for (const skill of skillNames) {
        const mode = overrides[skill] || src.defaultMode || "mirror";
        if (mode === "exclude") {
          skillResults.push({ skill, mode, status: "excluded" });
          continue;
        }

        const upstreamSkillDir = path.join(fromRoot, skill);
        if (!fs.existsSync(upstreamSkillDir)) {
          console.warn(`  [warn] 上游缺少 skill 目录: ${src.repo}/${src.from}/${skill}`);
          continue;
        }
        const localSkillDir = path.join(ROOT, src.to, skill);
        const upstreamHash = hashDirectory(upstreamSkillDir);

        if (mode === "notify-only") {
          const diffs = diffSkillNotifyOnly(upstreamSkillDir, localSkillDir);
          skillResults.push({
            skill,
            mode,
            status: diffs.length > 0 ? "notify-only" : "unchanged",
            diffs,
          });
          newSkillHashes[skill] = {
            mode,
            upstreamHash,
            syncedSha: prevLock?.skills?.[skill]?.syncedSha || headSha,
          };
          continue;
        }

        if (mode === "merge") {
          const baseSha = prevLock?.skills?.[skill]?.syncedSha || prevLock?.commit;
          let outcome;
          if (!baseSha) {
            const diffs = diffSkillNotifyOnly(upstreamSkillDir, localSkillDir);
            skillResults.push({
              skill,
              mode: "notify-only",
              status: diffs.length > 0 ? "notify-only" : "unchanged",
              diffs: diffs.map((d) => `[首次无基线SHA] ${d}`),
            });
            newSkillHashes[skill] = { mode, upstreamHash, syncedSha: headSha };
            continue;
          }
          const baseDir = path.join(tmpBase, `base-${src.name}-${skill}`);
          fs.mkdirSync(baseDir, { recursive: true });
          const exported = exportBaseTree(cloneDir, baseSha, `${src.from}/${skill}`, baseDir);
          if (!exported) {
            const diffs = diffSkillNotifyOnly(upstreamSkillDir, localSkillDir);
            skillResults.push({
              skill,
              mode: "notify-only",
              status: diffs.length > 0 ? "notify-only" : "unchanged",
              diffs: diffs.map((d) => `[无法检出基线 ${baseSha.slice(0, 7)}] ${d}`),
            });
            continue;
          }
          outcome = syncSkillMerge(upstreamSkillDir, baseDir, localSkillDir, args.dryRun, tmpBase);
          skillResults.push({
            skill,
            mode,
            status: outcome.changed || outcome.conflicts.length > 0 ? "updated" : "unchanged",
            ...outcome,
          });
          newSkillHashes[skill] = { mode, upstreamHash, syncedSha: headSha };
          continue;
        }

        // mirror 模式
        const outcome = syncSkillMirror(upstreamSkillDir, localSkillDir, args.dryRun);
        skillResults.push({
          skill,
          mode,
          status: outcome.changed ? "updated" : "unchanged",
          ...outcome,
        });
        newSkillHashes[skill] = { mode, upstreamHash, syncedSha: headSha };
      }

      results.push({
        name: src.name,
        repo: src.repo,
        branch: src.branch,
        prevSha: prevLock?.commit || null,
        headSha,
        skills: skillResults,
      });

      lock.sources[src.name] = {
        repo: src.repo,
        branch: src.branch,
        commit: headSha,
        syncedAt: new Date().toISOString(),
        skills: newSkillHashes,
      };
    }

    if (!args.dryRun) {
      lock.updatedAt = new Date().toISOString();
      fs.writeFileSync(LOCK_PATH, JSON.stringify(lock, null, 2) + "\n", "utf8");
    }

    const report = formatReport(results, args.dryRun);
    console.log("\n" + report);

    if (args.report) {
      const reportPath = path.resolve(ROOT, args.report);
      fs.writeFileSync(reportPath, report, "utf8");
    }
  } finally {
    fs.rmSync(tmpBase, { recursive: true, force: true });
  }
}

main();
