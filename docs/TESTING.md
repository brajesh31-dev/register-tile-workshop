# Verification and deployment

Run npm test from the repository root using Node20 or later. Eight native suites cover all81 possible position pairs against a separately authored fixed neighbor table, independent breadth-first search of exactly181,440 reachable states, all362,880 full permutations against independent numbered cycle parity and runtime inversion parity, runtime legal-neighbor and actual swap for every reached state, original scramble reconstruction and three complete inverse solve witnesses, correct/blank/legal receipt and nonadjacent no-op, bounded history/reset, native focus calculation, malformed/unsolvable catalogue rejection and static canonical/CSP/content version checks. The separate BFS uses string swaps and its own table; it never uses the runtime adjacency or solvable() to decide whether a newly encountered state is reachable. The complete parity enumeration uses cycle decomposition rather than inversion pair counting. No minimum move or difficulty claim is measured.

The native test suite is dependency-free, and node --check verifies both source modules and test files. The three SVG art files are distinct original sources. Content-version URLs use the first twelve SHA-256 hex digits of each source file. Update model/catalogue/art references in app first and recompute app hash in index; update CSS and original artwork links in index/custom404 as applicable. Hash references support cache freshness, not digital authentication.

The actual browser fixture uses pinned test-only Playwright1.62.1 and an already available Chrome-family browser in an approved environment with CHROMIUM_PATH. Do not download or install a browser. The fixture serves known local static paths through an ephemeral loopback HTTP server and returns the original custom404 for unknown requests. Eight journeys use widths1280,768,390,320 with both motion settings. They verify actual eight native tile buttons, blank and row-major model position through data attributes, legal marker count and exact receipt, same source fragment viewBox and original file reference, native illegal activation no-op, keyboard focus across blank and Space actual slide, settled bounding geometry showing the button physically moved from row3 to row2 with unchanged fragment identity. The transition duration is 0.15s in standard motion and0s reduced. Touch solves the first plate on narrow screens. All three authored inverse paths are played to the exact target via actual native buttons, with real disabled win state/Undo focus, disabled native click cannot add a slide, Undo and Reset restore state.

A separate intercepted local catalogue contains an explicitly unreachable odd-parity board; the app hides the workspace and disables selection, and Retry loads the original valid catalogue. Actual local custom404 is tested too. The fixture also asserts no document overflow, no outside runtime requests or uncaught page errors. Local native tests and a prepared browser fixture are not evidence of actual browser completion until the hosted or approved existing environment succeeds.

The Pages workflow pins all actions to full SHA and uses an existing hosted Chrome with test-only tooling installed without lifecycle scripts. It verifies model and browser before uploading only site, and grants Pages write/id-token permission solely in its deployment job. Separate CodeQL scans JS/TS and Actions with full SHA pins. No release, package registry, physical restoration or external service step is configured. Local exact HTTP byte checks are separate from a broad deployed public byte/custom404 audit, which remains deferred under the prior environment access boundary.

## Observed hosted and public native checks

For exact initial reviewed source commit `2f29a090f089585c3c57668fc44f964de3d4d7ee`, [Pages run 52425964789](https://github.com/brajesh31-dev/register-tile-workshop/actions/runs/52425964789) and [CodeQL run 52425965118](https://github.com/brajesh31-dev/register-tile-workshop/actions/runs/52425965118) both succeeded. Independently observed public native interaction receipts follow; they are actual observations, not inferred model values.

| Actual operation | Correct numbered tiles | Slides | Blank | Available legal moves |
| --- | ---: | ---: | --- | ---: |
| Register Bloom initial | 4/8 | 0 | R2C2 | 4 |
| Attempt tile1, status not adjacent | 4/8 | 0 | R2C2 | 4 |
| Space on tile4 | 4/8 | 1 | R3C2 | 3 |
| Slide tile5 | 4/8 | 2 | R3C1 | 2 |
| Slide tile7 | 5/8 | 3 | R2C1 | 3 |
| Slide tile4 | 6/8 | 4 | R2C2 | 4 |
| Slide tile5 | 7/8 | 5 | R3C2 | 3 |
| Slide tile8 | 8/8 | 6 | R3C3 | 0 |
| Undo | 7/8 | 5 | R3C2 | 3 |
| Reset | 4/8 | 0 | R2C2 | 4 |
| Offset Fold initial | 3/8 | 0 | R3C3 | 2 |

All eight actual native tile buttons were disabled on completion and focus moved to Undo. The observed visual result aligned the original printed rings with a lower-right blank well. The six-slide play-through is a constructive example, not a shortest-path assertion. The initial repository's four actual security alert lists had zero open alerts; main only, zero open PRs/issues, site URL, sixteen topics, Discussions and automatic branch cleanup were also verified. These are point-in-time observations, not a guarantee of future security. A broad public byte-by-byte HTTP audit and deployed custom404 audit were not performed because the prior host access boundary remains in effect.
