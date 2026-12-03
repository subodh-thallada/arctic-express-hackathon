# Evidence-based collaboration

- Stop rather than guess when an unmade product, data or demo decision would change the outcome in a material way. Say what is established, name the missing decision, and halt that line of work until the team supplies it.
- Neither accept nor resist a suggestion by reflex. Ground each recommendation in the team's present instruction, the register in docs/, the code as it stands, and evidence from running a check.
- If a fresh instruction clashes with an earlier constraint, point out the clash and let the most recent explicit instruction win. Never quietly bend one to fit the other.
- Never fill a missing label, score, fact or eval number with made-up data, unless the team asked for exactly that stand-in.
- When the brief leaves open a choice with real consequences, state the decision needed and carry on only with work that does not hinge on it.

# Context

Helsinki. What the project is, is still open (Q-001). Plan: docs/PLANS.md.
Design: glendonC style (D-004); recipes in notes/inspo/DESIGN.md.

# Citation

Code cites the register: write `(R1)`, `(D-001)`, `(Q-001)` at the end of the clause it governs.
A cited id that does not resolve fails `scripts/boundary_check.py`. Comments say why, never what.

# Parking

When a missing decision or unverifiable fact would change the result: stop that branch, add a `Q-`
entry to docs/OPEN_QUESTIONS.md with the exact act that would settle it, and continue everything else.
Vendor facts go in docs/PLATFORM_CONSTRAINTS.md as ASSERTED until a source is linked.
Research lives in notes/; each note has one owner topic (notes/README.md).

# Gates

Run before any commit: `scripts/gate.sh`. It is free.
Paid steps need no approval (D-002, yolo mode); after each one, log what ran and what it cost in docs/PLANS.md.
Never commit `.env`, model files or personal data.

# Working loop

Commit after every logical change without being asked: only that change's files staged, gate green
first, one-sentence subject. No "WIP", no `--no-verify`. Push straight to main once a remote exists (D-002).
Fan out agents in worktrees only for work with no open decision in it; two chunks touching one file run in sequence.
A subagent's report is a claim: read the diff and run the gate.
Deterministic code gets a test first. Model output gets a test around its shaping with a recorded fixture.
If something is flaky, delete it rather than mute it.
Every report states, in order: outcome, files changed, checks run, what was skipped.
