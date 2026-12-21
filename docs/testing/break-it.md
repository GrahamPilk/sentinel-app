# Break-it checks: what runs automatically

The pre-launch break-it checklist (Sentinel App section, A1 to A16) is run by hand on a release
build. These checks also run as Jest tests on every PR, so they can't quietly break again.

| Check                   | What it proves                                                                                                                                                                   | Test                                                       |
| ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| A3 plan check           | Pro and Teams see Nyx memory and history; Free and Plus don't, and never fetch them; Plus from Talos or Peppers reads as Plus                                                    | `features/code/__tests__/planGating.test.tsx`              |
| A4 undo right after     | Deleting a task or habit, or removing a widget, offers Undo; Undo brings it back once, in place, even on a double tap; un-ticking a habit restores it exactly                    | `features/undo/__tests__/undo.test.ts`, `UndoBar.test.tsx` |
| A5 delete the last item | No widgets: Today says "A blank Today" with Add a widget. No tasks or habits: the lists and every widget size say what to add                                                    | `features/home/__tests__/emptyStates.test.tsx`             |
| A7 sign out             | Sign-out wipes tasks, habits, layout, preferences, the brief notification and any pending Undo, on disk too; a failed sign-out keeps them                                        | `features/account/__tests__/signOutWipe.test.ts`           |
| A9 two answers at once  | Phone and PC both answer only while the prompt is pending, so exactly one wins; the phone says "Already handled" when the PC won                                                 | `features/approvals/__tests__/approvalRace.test.tsx`       |
| A10 new time zone       | Streaks, heatmaps, Your day, the weekly recap, Lift week streaks and Peppers' week all hold across travel and both daylight-saving changes; the brief is set by local clock time | `features/day/__tests__/timeZones.test.ts`                 |

Jest runs in `America/New_York` (set in `apps/mobile/jest.config.js`) so date code that assumes
24-hour days fails here. Run `TZ=Asia/Tokyo npm test` to try another zone.

Still by hand: A1, A2, A6, A8, A11 to A16 (they need a real device, Apple sign-in or system settings).
