---
name: handoff
description: Compact the current conversation into a handoff document for another agent to pick up.
argument-hint: "What will the next session be used for?"
disable-model-invocation: true
---

Write a handoff document summarising the current conversation so a fresh agent can continue the work. Save handoff documents in `docs/handoffs/` under the active project root on all platforms. Resolve the root of the project being handed off (for Git projects, use `git rev-parse --show-toplevel` from that project), even when working in a subdirectory. Create `docs/handoffs/` if missing. If the project is ambiguous or the directory is unavailable, ask the user where to save the handoff. Use a unique, readable filename such as `<project>-handoff-YYYYMMDD-HHmmss.md` and provide a direct link so the user can delete the file after handoff.

Start the document with the date and time you wrote it, and tell the next agent that every claim was true then but may have moved on: check any state (branches, PRs, issues) before acting on it.

Include a "suggested skills" section in the document, naming which skills the next agent should call the Skill tool for.

Do not duplicate content already captured in other artifacts (specs, plans, ADRs, issues, commits, diffs). Reference them by path or URL instead.

Redact any sensitive information, such as API keys, passwords, or personally identifiable information.

If the user passed arguments, treat them as a description of what the next session will focus on and tailor the doc accordingly.
