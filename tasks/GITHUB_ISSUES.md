# GitHub Issue Synchronization

Status: APPROVED | Updated: 2026-12-31

Issue-link reconciliation: DONE after human validation; the approved phase sequence is unchanged. Issue #95 was closed after the user explicitly authorized closure.

Repository: `EduardoVitorInocencio/WearCraft`. Use existing `.github/ISSUE_TEMPLATE/tech-task.yml`, `feature.yml`, and `documentation.yml` fields. Correlate by task ID before create; never reopen a closed Issue. This mapping is updated only from actual connector responses. Issue bodies link to the existing planning-branch snapshot; the local Issue-link corrections remain unpublished until an authorized push. Labels/milestones are applied only when verified. Issue descriptions remain in English.

## Phase renumbering history (old task → new scope)

The Issue number in this historical table identifies the original discussion. Split tasks now have separate primary Issues in the current mapping below. Historical Issues #25, #27, #31 and #35 remain open for human triage and link to the tasks that cover their scope.

| Old task | Old phase | New task | New phase | Issue | Note |
| --- | --- | --- | --- | --- | --- |
| P02-T001 | P02 Design System | P02-T001 | P02 Frontend Setup | #8 | Split: setup extracted |
| P02-T002 | P02 Design System | P03-T001 | P03 Design System & Playground | #9 | Renumbered |
| P02-T003 | P02 Design System | P03-T003 / P04-T001 | P03/P04 | #10 | Split: controls + primitives |
| P02-T004 | P02 Design System | P03-T004 | P03 Design System & Playground | #11 | Renumbered |
| P03-T001 | P03 Shell | P05-T001 | P05 Application Shell | #12 | Renumbered |
| P03-T002 | P03 Shell | P05-T002 | P05 Application Shell | #13 | Renumbered |
| P03-T003 | P03 Shell | P05-T003 | P05 Application Shell | #14 | Renumbered |
| P03-T004 | P03 Shell | P05-T004 | P05 Application Shell | #15 | Renumbered |
| P04-T001 | P04 Rendering | P06-T001 | P06 3D Rendering | #16 | Renumbered |
| P04-T002 | P04 Rendering | P06-T002 / P06-T003 | P06 3D Rendering | #17 | Split: deps + scene/loader |
| P04-T003 | P04 Rendering | P06-T004 / P06-T005 | P06 3D Rendering | #18 | Split: camera/views + lighting |
| P04-T004 | P04 Rendering | P06-T006 / P06-T007 | P06 3D Rendering | #19 | Split: error/disposal + mobile |
| P05-T001 | P05 Material | P07-T008 | P07 Garment Customization | #20 | Renumbered to executor |
| P05-T002 | P05 Material | P07-T002 | P07 Garment Customization | #21 | Renumbered |
| P05-T003 | P05 Material | P07-T003 | P07 Garment Customization | #22 | Renumbered |
| P05-T004 | P05 Material | P07-T004 | P07 Garment Customization | #23 | Renumbered |
| P06-T001 | P06 Print | P07-T006 | P07 Garment Customization | #24 | Renumbered |
| P06-T002 | P06 Print | P07-T006 | P07 Garment Customization | #25 | Renumbered |
| P06-T003 | P06 Print | P07-T007 | P07 Garment Customization | #26 | Renumbered |
| P06-T004 | P06 Print | P07-T006 / P07-T007 | P07 Garment Customization | #27 | Split: removal/lifecycle |
| P07-T001 | P07 AI Mock | P08-T001 | P08 Mock AI | #28 | Renumbered |
| P07-T002 | P07 AI Mock | P08-T002 | P08 Mock AI | #29 | Renumbered |
| P07-T003 | P07 AI Mock | P08-T004 | P08 Mock AI | #30 | Renumbered |
| P07-T004 | P07 AI Mock | P08-T001 / P08-T004 | P08 Mock AI | #31 | Split: UI + confirmation |
| P08-T001 | P08 Designs | P08-T006 | P08 Mock AI + Persistence | #32 | Merged into P08 |
| P08-T002 | P08 Designs | P08-T007 | P08 Mock AI + Persistence | #33 | Merged into P08 |
| P08-T003 | P08 Designs | P08-T008 | P08 Mock AI + Persistence | #34 | Merged into P08 |
| P08-T004 | P08 Designs | P08-T008 | P08 Mock AI + Persistence | #35 | Merged into P08 |

## Current task-to-issue mapping

| Task | Issue | URL | Task status |
| --- | --- | --- | --- |
| P00-T001 | #1 | https://github.com/EduardoVitorInocencio/WearCraft/issues/1 | DONE (Issue closed) |
| P00-T002 | #2 | https://github.com/EduardoVitorInocencio/WearCraft/issues/2 | DONE (Issue closed) |
| P00-T003 | #3 | https://github.com/EduardoVitorInocencio/WearCraft/issues/3 | DONE (Issue closed) |
| P00-T004 | #95 | https://github.com/EduardoVitorInocencio/WearCraft/issues/95 | DONE (Issue closed) |
| P01-T001 | #4 | https://github.com/EduardoVitorInocencio/WearCraft/issues/4 | DONE (Issue closed) |
| P01-T002 | #5 | https://github.com/EduardoVitorInocencio/WearCraft/issues/5 | DONE (Issue closed) |
| P01-T003 | #6 | https://github.com/EduardoVitorInocencio/WearCraft/issues/6 | DONE (Issue closed) |
| P01-T004 | #7 | https://github.com/EduardoVitorInocencio/WearCraft/issues/7 | DONE (Issue closed) |
| P02-T001 | #8 | https://github.com/EduardoVitorInocencio/WearCraft/issues/8 | DONE (Issue closed) |
| P02-T002 | #76 | https://github.com/EduardoVitorInocencio/WearCraft/issues/76 | DONE (Issue closed) |
| P02-T003 | #77 | https://github.com/EduardoVitorInocencio/WearCraft/issues/77 | DONE (Issue closed) |
| P02-T004 | #78 | https://github.com/EduardoVitorInocencio/WearCraft/issues/78 | DONE (Issue closed) |
| P03-T001 | #9 | https://github.com/EduardoVitorInocencio/WearCraft/issues/9 | DONE (Issue closed) |
| P03-T002 | #79 | https://github.com/EduardoVitorInocencio/WearCraft/issues/79 | DONE (Issue closed) |
| P03-T003 | #10 | https://github.com/EduardoVitorInocencio/WearCraft/issues/10 | DONE (Issue closed) |
| P03-T004 | #11 | https://github.com/EduardoVitorInocencio/WearCraft/issues/11 | DONE (Issue closed) |
| P04-T001 | #80 | https://github.com/EduardoVitorInocencio/WearCraft/issues/80 | DONE (Issue closed) |
| P04-T002 | #81 | https://github.com/EduardoVitorInocencio/WearCraft/issues/81 | DONE (Issue closed) |
| P04-T003 | #82 | https://github.com/EduardoVitorInocencio/WearCraft/issues/82 | DONE (Issue closed) |
| P04-T004 | #83 | https://github.com/EduardoVitorInocencio/WearCraft/issues/83 | DONE (Issue closed) |
| P05-T001 | #12 | https://github.com/EduardoVitorInocencio/WearCraft/issues/12 | DONE (Issue closed) |
| P05-T002 | #13 | https://github.com/EduardoVitorInocencio/WearCraft/issues/13 | DONE (Issue closed) |
| P05-T003 | #14 | https://github.com/EduardoVitorInocencio/WearCraft/issues/14 | DONE (Issue closed) |
| P05-T004 | #15 | https://github.com/EduardoVitorInocencio/WearCraft/issues/15 | DONE (Issue closed) |
| P06-T001 | #16 | https://github.com/EduardoVitorInocencio/WearCraft/issues/16 | DONE (Issue closed) |
| P06-T002 | #85 | https://github.com/EduardoVitorInocencio/WearCraft/issues/85 | DONE (Issue closed) |
| P06-T003 | #17 | https://github.com/EduardoVitorInocencio/WearCraft/issues/17 | DONE (Issue closed) |
| P06-T004 | #18 | https://github.com/EduardoVitorInocencio/WearCraft/issues/18 | DONE (Issue closed) |
| P06-T005 | #84 | https://github.com/EduardoVitorInocencio/WearCraft/issues/84 | DONE (Issue closed) |
| P06-T006 | #19 | https://github.com/EduardoVitorInocencio/WearCraft/issues/19 | DONE (Issue closed) |
| P06-T007 | #86 | https://github.com/EduardoVitorInocencio/WearCraft/issues/86 | DONE (Issue closed) |
| P06-T008 | #87 | https://github.com/EduardoVitorInocencio/WearCraft/issues/87 | DONE (Issue closed) |
| P07-T001 | #88 | https://github.com/EduardoVitorInocencio/WearCraft/issues/88 | DONE (Issue closed) |
| P07-T002 | #21 | https://github.com/EduardoVitorInocencio/WearCraft/issues/21 | DONE (Issue closed) |
| P07-T003 | #22 | https://github.com/EduardoVitorInocencio/WearCraft/issues/22 | DONE (Issue closed) |
| P07-T004 | #23 | https://github.com/EduardoVitorInocencio/WearCraft/issues/23 | DONE (Issue closed) |
| P07-T005 | #89 | https://github.com/EduardoVitorInocencio/WearCraft/issues/89 | DONE (Issue closed) |
| P07-T006 | #24 | https://github.com/EduardoVitorInocencio/WearCraft/issues/24 | DONE (Issue closed) |
| P07-T007 | #26 | https://github.com/EduardoVitorInocencio/WearCraft/issues/26 | DONE (Issue closed) |
| P07-T008 | #20 | https://github.com/EduardoVitorInocencio/WearCraft/issues/20 | DONE (Issue closed) |
| P07-T009 | #90 | https://github.com/EduardoVitorInocencio/WearCraft/issues/90 | DONE (Issue closed) |
| P07-T010 | #91 | https://github.com/EduardoVitorInocencio/WearCraft/issues/91 | DONE (Issue closed) |
| P07-T011 | #92 | https://github.com/EduardoVitorInocencio/WearCraft/issues/92 | DONE (Issue closed) |
| P08-T001 | #28 | https://github.com/EduardoVitorInocencio/WearCraft/issues/28 | TODO |
| P08-T002 | #29 | https://github.com/EduardoVitorInocencio/WearCraft/issues/29 | TODO |
| P08-T003 | #93 | https://github.com/EduardoVitorInocencio/WearCraft/issues/93 | TODO |
| P08-T004 | #30 | https://github.com/EduardoVitorInocencio/WearCraft/issues/30 | TODO |
| P08-T005 | #94 | https://github.com/EduardoVitorInocencio/WearCraft/issues/94 | TODO |
| P08-T006 | #32 | https://github.com/EduardoVitorInocencio/WearCraft/issues/32 | TODO |
| P08-T007 | #33 | https://github.com/EduardoVitorInocencio/WearCraft/issues/33 | TODO |
| P08-T008 | #34 | https://github.com/EduardoVitorInocencio/WearCraft/issues/34 | TODO |
| P09-T001 | #36 | https://github.com/EduardoVitorInocencio/WearCraft/issues/36 | TODO |
| P09-T002 | #37 | https://github.com/EduardoVitorInocencio/WearCraft/issues/37 | TODO |
| P09-T003 | #38 | https://github.com/EduardoVitorInocencio/WearCraft/issues/38 | TODO |
| P09-T004 | #39 | https://github.com/EduardoVitorInocencio/WearCraft/issues/39 | TODO |
| P10-T001 | #40 | https://github.com/EduardoVitorInocencio/WearCraft/issues/40 | TODO |
| P10-T002 | #41 | https://github.com/EduardoVitorInocencio/WearCraft/issues/41 | TODO |
| P10-T003 | #42 | https://github.com/EduardoVitorInocencio/WearCraft/issues/42 | TODO |
| P10-T004 | #43 | https://github.com/EduardoVitorInocencio/WearCraft/issues/43 | TODO |
| P11-T001 | #44 | https://github.com/EduardoVitorInocencio/WearCraft/issues/44 | BLOCKED |
| P11-T002 | #45 | https://github.com/EduardoVitorInocencio/WearCraft/issues/45 | TODO |
| P11-T003 | #46 | https://github.com/EduardoVitorInocencio/WearCraft/issues/46 | TODO |
| P11-T004 | #47 | https://github.com/EduardoVitorInocencio/WearCraft/issues/47 | TODO |
| P12-T001 | #48 | https://github.com/EduardoVitorInocencio/WearCraft/issues/48 | TODO |
| P12-T002 | #49 | https://github.com/EduardoVitorInocencio/WearCraft/issues/49 | TODO |
| P12-T003 | #50 | https://github.com/EduardoVitorInocencio/WearCraft/issues/50 | TODO |
| P12-T004 | #51 | https://github.com/EduardoVitorInocencio/WearCraft/issues/51 | TODO |
| P13-T001 | #52 | https://github.com/EduardoVitorInocencio/WearCraft/issues/52 | TODO |
| P13-T002 | #53 | https://github.com/EduardoVitorInocencio/WearCraft/issues/53 | TODO |
| P13-T003 | #54 | https://github.com/EduardoVitorInocencio/WearCraft/issues/54 | TODO |
| P13-T004 | #55 | https://github.com/EduardoVitorInocencio/WearCraft/issues/55 | TODO |
| P14-T001 | #56 | https://github.com/EduardoVitorInocencio/WearCraft/issues/56 | TODO |
| P14-T002 | #57 | https://github.com/EduardoVitorInocencio/WearCraft/issues/57 | TODO |
| P14-T003 | #58 | https://github.com/EduardoVitorInocencio/WearCraft/issues/58 | TODO |
| P14-T004 | #59 | https://github.com/EduardoVitorInocencio/WearCraft/issues/59 | TODO |
| P15-T001 | #60 | https://github.com/EduardoVitorInocencio/WearCraft/issues/60 | TODO |
| P15-T002 | #61 | https://github.com/EduardoVitorInocencio/WearCraft/issues/61 | TODO |
| P15-T003 | #62 | https://github.com/EduardoVitorInocencio/WearCraft/issues/62 | TODO |
| P15-T004 | #63 | https://github.com/EduardoVitorInocencio/WearCraft/issues/63 | TODO |
| P16-T001 | #64 | https://github.com/EduardoVitorInocencio/WearCraft/issues/64 | TODO |
| P16-T002 | #65 | https://github.com/EduardoVitorInocencio/WearCraft/issues/65 | TODO |
| P16-T003 | #66 | https://github.com/EduardoVitorInocencio/WearCraft/issues/66 | TODO |
| P16-T004 | #67 | https://github.com/EduardoVitorInocencio/WearCraft/issues/67 | TODO |
| P17-T001 | #68 | https://github.com/EduardoVitorInocencio/WearCraft/issues/68 | TODO |
| P17-T002 | #69 | https://github.com/EduardoVitorInocencio/WearCraft/issues/69 | TODO |
| P17-T003 | #70 | https://github.com/EduardoVitorInocencio/WearCraft/issues/70 | TODO |
| P17-T004 | #71 | https://github.com/EduardoVitorInocencio/WearCraft/issues/71 | BLOCKED |
| P18-T001 | #72 | https://github.com/EduardoVitorInocencio/WearCraft/issues/72 | TODO |
| P18-T002 | #73 | https://github.com/EduardoVitorInocencio/WearCraft/issues/73 | TODO |
| P18-T003 | #74 | https://github.com/EduardoVitorInocencio/WearCraft/issues/74 | TODO |
| P18-T004 | #75 | https://github.com/EduardoVitorInocencio/WearCraft/issues/75 | TODO |

The 47 current frontend tasks in P02–P09 now have distinct primary Issues. Existing Issue numbers remain attached to the closest original scope; Issues #76–#94 provide separate tracking for split or newly introduced tasks. Their bodies describe the current dependency, acceptance, tests, phase branch and five planned commits. Issues #25, #27, #31 and #35 preserve historical discussions and were not closed. No code branch or application implementation was published by this reconciliation. Issue labels and milestones were not changed.
