# Register Tile Workshop

![Original Register Bloom target graphic with reserved blank well](site/art/register.svg)

**Back into register.** A quiet original three-by-three sliding-tile workshop. Move numbered print fragments into a single blank well until every tile returns to its original position. Three deterministic original plates, actual legal geometric slides, real fragment movement, a visible target proof, exact progress, native keyboard operation and Undo/Reset.

This is an independent fictional print-themed digital game, not an actual restoration or printing service. No timer, ranking, prize, account, payment, tracking, audio or outside service is included.

## Contents

- [Open locally](#open-locally)
- [Play the workshop](#play-the-workshop)
- [Three original print plates](#three-original-print-plates)
- [Exact legal moves and receipt](#exact-legal-moves-and-receipt)
- [Independent reachability proof](#independent-reachability-proof)
- [Concept and original artwork](#concept-and-original-art)
- [Project guides](#project-guides)

## Open locally

Use Node 20 or later for the native tests with no package installation. Serve the static folder over ordinary HTTP:

```sh
npm test
python3 -m http.server 8080 --directory site
```

Open http://localhost:8080/. Direct file URLs cannot support the same-origin catalogue fetch. All three target compositions are original bundled SVG images. Every visible puzzle tile displays a clipped view of its original region, not an externally fetched photograph or simulated screenshot. Refresh returns to the first starting plate. Actual browser verification separately uses an approved existing Chrome-family executable and pinned test-only tool.

## Play the workshop

1. Choose Register Bloom, Offset Fold or Orbit Ledger. Each is an original fictional print design with eight graphic fragments numbered1–8 and a deliberately reserved blank lower-right well in its target composition. The complete target proof is displayed separately so the goal is explicit: row-major ordered numbers and the last cell blank.
2. Activate a tile directly adjacent to the current blank well to slide it into the well. Its source position becomes the new blank. Tile number and original clipped image portion remain fixed together. No diagonal, wrapping, jumping, arbitrary swap or automatically moved neighbor is allowed.
3. A small pale marker identifies a tile that is currently legal to slide. An illegal tile activation displays an explanatory status and leaves the arrangement, move count and Undo history unchanged. The progress receipt counts numbered tiles currently in their original positions (out of eight), actual current-path slides, current blank coordinate, and currently available legal slides.
4. Restore all eight numbered positions with the blank at lower right. The full numeric order is the exact win condition, not visual resemblance, a score threshold, animation completion or any hidden test.
5. When complete, all eight actual native tile buttons become disabled, the win state appears, and focus moves to Undo. The model independently rejects further moves in a won state. Undo or Reset restores play; switching to another plate also initializes a new unsolved state.
6. Undo restores the last arrangement and decreases the current-path slide count. The latest128 prior arrangements are retained. Reset restores the selected original authored scramble, zero slides and an empty history. There is no timer, achievement reward, minimum-move target or externally stored score.

Keyboard focus moves spatially relative to current tile positions. Arrow keys move along the row or column, skip a blank position and stop at edges if no occupied neighbor exists. Home/End select first/last occupied tile of current row; Ctrl+Home/End reach the first/last occupied position of the full plate. Space and Enter activate the focused native tile. Navigation alone never slides a tile. Touch and pointer activation use the same native click path. A successful slide moves the same button to its new visual location; its artwork fragment and identity stay intact.

## Three original print plates

| Plate | Starting row-major order (0 = blank) | Initial correct | Crafted inverse witness length |
| --- | --- | ---: | ---: |
| Register Bloom | 1 2 3 / 7 0 6 / 5 4 8 | 4 | 6 |
| Offset Fold | 4 1 3 / 7 5 6 / 8 2 0 | 3 | 10 |
| Orbit Ledger | 5 3 0 / 2 1 8 / 4 6 7 | 0 | 14 |

Register Bloom is an original circular registration motif using rust, warm brass and ink. Offset Fold is a separate diagonal interleaving pattern with cooler petrol-blue accent. Orbit Ledger has its own inclined orbital graphic and dark ink field. The original artwork intentionally leaves its lower-right square empty; restoring the eight fragments and well produces the shown target, rather than falsely claiming a missing ninth graphic tile exists.

Each authored scramble is a list of valid adjacent tile moves beginning at the solved arrangement. The model rebuilds that path during local catalogue validation and compares the resulting permutation to the explicit intended initial board. A legal reversal of the path restores the target. The six, ten and fourteen slide witnesses are constructive play-throughs that demonstrate reachability, not a stated minimum difficulty or optimal strategy.

## Exact legal moves and receipt

The internal board is a nine-position row-major permutation of distinct integers0–8, where0 denotes the blank. Tile1 belongs at internal index0 and tile8 at index7. The model validates the entire permutation and uses Manhattan distance on its row/column coordinates. The only legal move exchanges the chosen numbered tile with the current blank when the distance is exactly one. Position2 and position3 are on different rows and are not adjacent despite their consecutive indices.

The exact goal is 1 2 3 / 4 5 6 / 7 8 0. The receipt counts correct numbered tiles but the progress count need not increase on a useful legal move: temporarily shifting a correct tile can be necessary to restore the rest. The blank location and legal-move count reflect the actual current board; after the solved lock the interface reports zero available gameplay slides, even though the underlying geometric permutation would have two adjacency options.

At Register Bloom's starting position, the blank is row2 column2, four tiles are correct, four numbered tiles can slide and moves are zero. Tile1 is not adjacent; attempting it leaves all receipts unchanged. Slide tile4: its graphic moves from row3 column2 to row2 column2, blank moves to row3 column2, correct count stays4/8, legal count becomes3, moves becomes1. Undo restores the exact prior permutation. The constructive numbered sequence 4,5,7,4,5,8 restores the target in six actual slides. No minimum claim is made.

```text
 validated legal scramble + initial permutation
                  |
    adjacent numbered tile / blank swap
                  |
        genuine current permutation
           /                 \
 stable SVG fragments     correct / blank / moves
           |                 |
        CSS movement      exact ordered goal
                  |
         bounded snapshot Undo / Reset
```

## Independent reachability proof

The native model test uses a separate breadth-first search from the target with an independent fixed 3×3 adjacency table and string swaps. The enumeration reaches exactly181,440 distinct permutations. It then recursively enumerates all 362,880 permutations of nine symbols and independently derives parity from the cycle decomposition of the eight numbered tiles after removing blank. Membership in the BFS set agrees with the even-numbered permutation parity for all boards; the runtime inversion parity checker is also compared for every permutation. The oracle checks each runtime legal-neighbor set and actual swap for all reached states and cross-checks the three authored start paths and constructive reversed solve witnesses. It does not compute or advertise minimum solves. See [MODEL.md](docs/MODEL.md).

## Concept and original artwork

The official [Global Game Jam history](https://globalgamejam.org/history/) lists Repair as its 2020 theme, and its [official theme announcement](https://v3.globalgamejam.org/news/theme-ggj-2020-%E2%80%A6) corroborates it. Register Tile draws only on the broad idea of repair or restoration. It is independently authored, not an entrant submission, participant adaptation, prize, award, affiliation or official game. No entrant asset, game board, code, media or screenshot was used.

The three original SVG print plates were separately authored. Each has a distinctive simple geometric composition and deliberately blank bottom-right well. Native SVG tile viewBoxes show the corresponding fixed original fragment while CSS positions the same native button in its current grid slot. No photo, audio, music, external font, protected imagery or actual printing record is bundled. The complete target and fragments are both based on the same original source, not real clients or physical restoration methods.

## Verified hosted source preview

The initial reviewed source commit `2f29a090f089585c3c57668fc44f964de3d4d7ee` passed [Pages and browser verification](https://github.com/brajesh31-dev/register-tile-workshop/actions/runs/52425964789) and [CodeQL](https://github.com/brajesh31-dev/register-tile-workshop/actions/runs/52425965118). The public [workshop](https://brajesh31-dev.github.io/register-tile-workshop/) was independently exercised through its visible native interface: an illegal tile attempt left the initial four correct tiles, zero slides and four legal moves unchanged; keyboard activation performed a legal slide. A six-slide constructive play-through aligned all eight numbered fragments, locked the native tiles and focused Undo. Undo and Reset restored actual board states; the separate Offset Fold starting position was also checked. See [the exact observed receipts](docs/TESTING.md#observed-hosted-and-public-native-checks). No minimum-move claim is made.

The initial repository review observed zero open alerts across four GitHub security categories, main only, no open PRs/issues, and the configured site, sixteen topics, Discussions and automatic branch cleanup. Broad public byte-by-byte HTTP and deployed custom404 checks remain deferred. This evidence describes the initial source verification, not a new distribution grant.

## Project guides

- [Exact permutation model and independent exhaustive BFS](docs/MODEL.md)
- [Artwork, levels and inspiration provenance](docs/PROVENANCE.md)
- [Native keyboard and accessibility](docs/ACCESSIBILITY.md)
- [Verification and deployment](docs/TESTING.md)
- [Security and privacy](SECURITY.md)
- [Contribution guide](CONTRIBUTING.md)
- [Support](SUPPORT.md)
- [Rights notice](NOTICE.md)

Source preview only. No separate distribution license, package registry or release is provided.
