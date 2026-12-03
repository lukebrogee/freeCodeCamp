# New Session Instructions forClaude

## Required New-Session Workflow

When the user gives a prompt, complete the following steps before writing or editing implementation code:

1. Briefly restate the requested change and the current understanding of the problem in the conversation window. Include a concise explanation of the reasoning or approach being considered; do not present private hidden chain-of-thought.
2. Inspect the relevant repository context, including applicable files under `.github/`, and identify the code path, tests, or documentation that matters.
3. Provide a report containing:
	- The proposed plan.
	- The files planned for editing or adding.
	- Any discrepancies between the user's prompt and the instructions or guidance found in the `.github/` folder at the repository root.
	- Any questions, assumptions, or decisions that require the user's input.
4. Stop and wait for the user's feedback on every discrepancy and question, plus any additional notes.
5. Do not write implementation code, modify implementation files, or add files until the user explicitly approves starting the work. Approval may be given after the report or in a later message that clearly says the agent is allowed to write code.
6. After approval, implement the agreed plan within the agent's permitted editing area, validate the changes, and report what was changed and what checks were run.

## Approval Rule

A report is not approval. Until explicit approval is received, agents must remain in analysis and repository-inspection mode and must not make implementation edits.
