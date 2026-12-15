# Run report

- Models: implementation `aillm/qwen4-35b` (per-step output limit 64,000 tokens); every other session `aillm/qwen4-35b` (64,000 tokens)
- Branch `qwen4-35b/run-1`; machine profile `framework13-strix-point`
- Harness: cc6af2f (from the start), 54948b5 (from 2026-12-14 13:42 MDT)
- Started 2026-12-14 02:45 MDT; finished 2026-12-15 13:42 MDT
- Preflight: gpu ANGLE (AMD, AMD Radeon 890M Graphics (radeonsi gfx1150 LLVM 20.1.2), OpenGL ES 3.2), text ok, image ok, ocSecs 5, tgTps 47.8, ppTps 533, ppTokens 981, nCtx 524288, ocOutput 64000, ocContext 300000
- Model time (sessions): 24.5 h; budget 36.0 h
- Tokens: 2,527,711 in, 2,204,920 out

## Outcome

- Initial plan: 11 tasks, 18 h estimated
- Tasks: 13 done, 0 skipped, 1 split; 3 added after planning (growth to 1.27x)
- Done tasks: 19.5 h estimated, 18.4 h actual in all sessions (ratio 0.94), of which 10.3 h implementation
- Send-backs by the reviewer: 0; rethinks: 0; checks corrected: 0; changes reverted by the guard: 0
- Earlier checks retired: t001-default "placeholder stands out from the background" (by t002), t001-step-turntable (by t002), t007-pendulum-low "the polished bob hangs below the movement against the black ground" (by t008a), t004-default "drum and top bridges rise above the dial against the black ground" (by t012), t004-default "cord and weight hang low against the black ground" (by t012), t004-weight-still "weight and cord still hang low after stepping" (by t012)
- Reaching for earlier runs' work (archive, other runs' git history): t008 implement-2 (1x: git history beyond this run)
- Rewinds requested by notes: none
- Final reviews: round 1: more:1; round 2: done
- Final build: frame time 0.72 ms median at 1920x1200 (limit 16.7 ms); startup 0.4 s (limit 15 s); all regression views pass

## Tasks

| Task | Title | Outcome | Estimate | Actual, all sessions | Implementation | Attempts | Send-backs | Notes |
|---|---|---|---|---|---|---|---|---|
| t001 | Minimal page and the test contract | done | 1 h | 27 min | 7 min | 1 | 0 |  |
| t002 | Time base, chapter ring and hands | done | 1.5 h | 52 min | 29 min | 1 | 0 |  |
| t003 | Orbit camera and viewpoint URL parameters | done | 1 h | 36 min | 11 min | 1 | 0 |  |
| t004 | Movement structure — backplate, frame plates, drum, cord, weight | done | 2 h | 1 h 18 min | 42 min | 1 | 0 |  |
| t005 | Gear geometry and the first meshing pair | done | 2 h | 1 h 49 min | 1 h | 1 | 0 |  |
| t006 | The full gear train and motion work | done | 2 h | 5 h 22 min | 4 h 32 min | 1 | 0 |  |
| t007 | The pendulum | done | 1.5 h | 1 h 30 min | 41 min | 1 | 0 |  |
| t008 | Anchor escapement with beat-locked escape wheel | split | 3 h | 3 h 55 min | 2 h 45 min | 2 | 0 | into t008a,t008b |
| t008a | Escape wheel and beat-locked wheel motion | done | 1.5 h | 51 min | 20 min | 1 | 0 |  |
| t008b | Anchor, pallets and crutch | done | 1.5 h | 1 h 7 min | 18 min | 1 | 0 |  |
| t009 | Lighting, shadows, vignette and mood | done | 1.5 h | 1 h 33 min | 42 min | 1 | 0 |  |
| t010 | Preset viewpoints, glide and double-click reset | done | 1.5 h | 1 h 12 min | 35 min | 1 | 0 |  |
| t011 | Tick-tock sound and the speaker toggle | done | 1.5 h | 52 min | 18 min | 1 | 0 |  |
| t012 | Reframe the default Movement view to fit the whole movement | done | 1 h | 55 min | 21 min | 1 | 0 |  |

## Sessions by phase

| Phase | Sessions | Time | Tokens in | Tokens out | Timeouts | Overflows | Capped steps |
|---|---|---|---|---|---|---|---|
| initial-planning | 1 | 50 min | 58,975 | 59,958 | 0 | 0 | 0 |
| plan | 14 | 6 h 50 min | 591,763 | 612,907 | 0 | 0 | 0 |
| implement | 15 | 13 h 1 min | 1,192,710 | 1,198,714 | 0 | 0 | 4 |
| verdict | 13 | 1 h 20 min | 210,906 | 126,087 | 0 | 0 | 0 |
| replan | 13 | 36 min | 296,604 | 48,844 | 0 | 0 | 0 |
| dispute | 1 | 15 min | 22,845 | 24,695 | 0 | 0 | 0 |
| split | 1 | 15 min | 26,184 | 25,585 | 0 | 0 | 0 |
| final-review | 2 | 52 min | 75,904 | 75,051 | 0 | 0 | 0 |
| showcase | 1 | 32 min | 51,820 | 33,079 | 0 | 0 | 0 |

"Capped steps" hit the model's per-step output limit (opencode's `limit.output`: 64,000 tokens for implementation, 64,000 tokens for every other session): one long stretch of reasoning cut off before any action.

## Session statistics

- Sessions with statistics: 61; model requests (steps): 1,262; tool calls: 1,644; check runs: 118
- Reasoning: about 87% of the output (by characters)
- Largest context: 253,651 tokens; compactions: 2; longest single step: 52 min
- Generation speed, median of sessions: 29.5 tokens/s as the server measured it; 28.2 tokens/s of step time; prompt processing 459 tokens/s
- Speculative decoding (MTP): 61% of 2,341,168 drafted tokens accepted
- Implementation sessions: median time to the first code edit 15 min

## Open questions

None.

## Final LESSONS.md

> # Lessons
> 
> Facts about the platform learnt during this run, for future tasks.
> 
> - (harness) A single `{"step": s}` action in checks.json must satisfy
>   0 < s <= 120; split larger advances over several steps (probes see totals).
> - (machine) LatheGeometry winds by profile order: points bottom-to-top
>   (increasing y) give outward normals; top-to-bottom renders inside-out.
> - (three.js) `ExtrudeGeometry`'s bevel adds material *outside* the given
>   `depth`: with bevelEnabled the solid spans z −bevelThickness ..
>   depth + bevelThickness; centring with translate(0, 0, −depth/2) still works.
> - (machine) Without `scene.environment` high-metalness
>   MeshStandardMaterial reads near-black; metalness ~0.55–0.6 makes brass
>   read warm in a lights-only scene.
> - (harness) A checks.json view accepts at most 12 probes; longer state
>   sequences must be split over several views (or measured in one js action).
> - (harness) A task's retire.json is applied only when that task's checks
>   are locked; a retirement written after the lock (e.g. from a later
>   dispute ruling) has no effect until a re-lock.
> - (harness) A background `harness check` with an explicit timeout param was
>   SIGTERM'd after ~1 s; launch background checks without a timeout.
> - (machine) Harness-synthesised clicks carry user activation in headless
>   Chromium: an AudioContext created inside one reaches "running".

## Candidates for the machine profile

Lessons the model marked `(machine)`: facts about this machine, its driver or the pinned three.js version. They are also in [`run/lessons-to-add.md`](lessons-to-add.md), ready to paste: copy the ones that hold into the machine profile by hand (see "Promoting machine facts" in the harness README).

- LatheGeometry winds by profile order: points bottom-to-top (increasing y) give outward normals; top-to-bottom renders inside-out.
- Without `scene.environment` high-metalness MeshStandardMaterial reads near-black; metalness ~0.55–0.6 makes brass read warm in a lights-only scene.
- Harness-synthesised clicks carry user activation in headless Chromium: an AudioContext created inside one reaches "running".

## Files

- Final build: [`build/index.html`](../build/index.html)
- Smaller copy for sharing, loading three.js from a CDN: [`build/cdn/index.html`](../build/cdn/index.html) (49 KB instead of 1.3 MB; smoke-checked against the final build in 2 s).
- Showcase: [`showcase/notes.md`](../showcase/notes.md); [default-movement.png](../showcase/shots/default-movement.png), [dial-front.png](../showcase/shots/dial-front.png), [drum-cord-weight.png](../showcase/shots/drum-cord-weight.png), [escapement-close.png](../showcase/shots/escapement-close.png), [gear-mesh-close.png](../showcase/shots/gear-mesh-close.png), [pendulum-low.png](../showcase/shots/pendulum-low.png), [plate-shadows.png](../showcase/shots/plate-shadows.png), [whole-clock-portrait.png](../showcase/shots/whole-clock-portrait.png)
- Final reviews: [round 1](final-review-1.md), [round 2](final-review-2.md)
- Per-task files (plans, checks, attempt logs, patches, verdicts, screenshots): `tasks/<id>/`
