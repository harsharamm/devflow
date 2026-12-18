# Code0 activity log

This log distinguishes completed CodeZero activity from attempts that were blocked. It records only prompts actually sent and results actually observed in the CodeZero VS Code extension (v2.3.4). No activity below should be described as a successful review unless its result is recorded here.

## Setup observed

- CodeZero was signed in as the user's account, and OpenRouter showed as connected on the free tier (50 requests/day).
- Before the first chat, CodeZero disclosed that prompts and repository code go to OpenRouter and the serving model provider. The user explicitly approved proceeding under that notice.
- CodeZero's Files pane initially showed “No repositories connected to CodeZero yet.” The first prompt ran but could not inspect this workspace because no repository was indexed.
- Adding the workspace then reported that it was not a Git repository. VS Code Source Control showed the workspace was unsafe because the folder owner differed from the current user. The workspace was marked safe in VS Code and the project was committed locally with message `feat: build DevFlow issue and project management platform`.
- After that commit, the user approved adding DevFlow to the CodeZero team graph. CodeZero displayed a confirmation saying “Only the index leaves this machine, never the source.” The confirmation is still unresolved; therefore no graph indexing or successful repository analysis is claimed.

## Activity 1 — Architecture analysis (attempted, blocked)

**Exact prompt submitted:**

> Analyze this DevFlow repository's actual architecture. Describe the frontend, API layers, MongoDB models, authentication flow, and how projects/issues connect. Identify any implementation gaps or risks from the files you can inspect. Do not edit files or run commands. Return a concise, evidence-based architecture review.

**Actual CodeZero response:**

> The organization has no indexed repositories, so I cannot analyze "DevFlow" — it is not present in the indexed codebase. To proceed, you must first connect a repository to CodeZero so it gets indexed. Once indexed, I can analyze its architecture using the available tools.

**Observed execution:** 34 seconds, 6 tools. The result did not analyze the app; it identified the missing CodeZero index.

**Independent verification:** CodeZero Files showed no connected repositories. VS Code Source Control later showed the local initial commit, confirming the workspace is now a Git repository. CodeZero's team-graph share confirmation remains pending, so successful indexing and a re-run have not been verified.

**Result:** Blocked. This is a genuine CodeZero attempt, not a completed architecture review.

## Activities 2–5 — Not run

| # | Required activity | Status |
| --- | --- | --- |
| 2 | Issue workflow mapping | Not run; needs CodeZero to access the indexed repository. |
| 3 | Authentication implementation review | Not run; needs CodeZero to access the indexed repository. |
| 4 | Debugging a real API/database issue | Not run in CodeZero. |
| 5 | Code refactoring and review | Not run in CodeZero. |

## Remaining CodeZero steps

1. In VS Code, bring the CodeZero window to the foreground and confirm the team-graph Share action. The user approved this specific indexing action. CodeZero states the index leaves the machine, not the source tree.
2. Verify that CodeZero's Files pane lists the repository, then rerun Activity 1 and record its new prompt, complete output, and independent checks.
3. Run the remaining three read-only review prompts through CodeZero and document their real results. For Activity 4, first reproduce an API/database issue using the app/tests, then ask CodeZero to diagnose that observed error. Do not ask it to invent a failure.
4. For Activity 5, ask for a narrow behavior-preserving refactor, review the proposed change, and independently run relevant checks before recording the result.

## Prompt drafts for activities not yet run

These drafts are not evidence of use. Replace them with the exact prompt sent and observed result after each real CodeZero session.

2. **Issue workflow mapping:** “Map the end-to-end create, list/filter, edit, assign, and delete issue workflow from the UI through Axios, Express validation/auth, controller logic, Mongoose references, and dashboard counts. Return a concise sequence diagram and call out any step where the client and API behavior differ.”
3. **Authentication review:** “Review the actual registration, login, JWT middleware, route protection, password model, and client token handling. Check password hashing, token expiry/signature validation, error responses, and user scoping. Report only issues supported by these files, with severity and file/function references.”
4. **API/database debugging:** Use the exact API/test failure reproduced at the time. Ask CodeZero to trace its cause, propose the smallest safe fix, and a regression test. Record the raw error and independent reproduction; do not reuse a hypothetical issue as if observed.
5. **Refactoring/review:** “Review the project and issue controllers for duplicated ownership checks and error handling. Propose one small behavior-preserving refactor with exact files and tests. Avoid broad rewrites; identify regression risks before making changes.”

