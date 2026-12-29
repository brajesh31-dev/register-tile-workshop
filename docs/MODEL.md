# Exact sliding-tile permutation model

## Representation and legal moves

A board consists of nine row-major positions, each holding a distinct integer from0 through8. Zero is the blank; 1–8 identify immutable numbered fragments. A model position i represents row floor(i/3), column i modulo3. User labels use one-based row/column. The target is [1,2,3,4,5,6,7,8,0]. The blank's target position is8. The model accepts only dense arrays of exactly nine distinct integers in range. Duplicate, missing, sparse, negative, fractional and out-of-range values are invalid.

For two positions a,b, the distance is the absolute row difference plus the absolute column difference. They are adjacent only when that value equals1. This excludes diagonal adjacency, consecutive indices across row boundaries and wrap. A successful move specifies a numbered tile identity, locates it and the blank in the current permutation, and swaps those positions only if adjacent. The previous board is not mutated. A valid but nonadjacent identity returns exactly the previous arrangement. An invalid identity outside1–8 is rejected.

After each move, the receipt calculates the position of the blank, the list of currently adjacent numbered tile IDs, and the number of tiles currently at their original positions. Blank is excluded from the eight numbered correct count. The goal is true only when all eight are in place and blank is at index8. The model's slide primitive describes geometric possibilities even for goal, but the gameplay move function returns the solved state unchanged. The UI disables native tile buttons, removes legal markers and reports zero available gameplay slides at win. Therefore an actual solved lock is not merely a cosmetic status.

## Reachability and catalogue

An odd-width 3×3 board has a parity invariant: remove blank and count inversions among the eight numbered identities. The runtime computes all pairs i<j with nonzero entries and higher-left value, and accepts an initial permutation only when that count is even. Horizontal adjacent blank swaps preserve numbered order. Vertical moves traverse two other numbered entries in the blank-removed sequence and therefore do not change inversion parity. The runtime also requires a non-solving initial state and rejects unexpected IDs, duplicate plate entries, malformed or overlong scramble lists.

Each original catalogue record includes its explicit initial permutation and authored sequence of numbered tile moves from the goal. The validator rebuilds the sequence, checking that every move swaps a legal adjacent tile, then verifies the final arrangement exactly equals initial. It does not perform a runtime BFS, calculate a shortcut or output a solver. This construction itself supplies reachability evidence; inversion parity serves as additional validation.

The three starting states use these legal scrambles:

- Register Bloom: from goal [8,5,4,7,5,4], resulting [1,2,3,7,0,6,5,4,8]. Its reverse witness is [4,5,7,4,5,8].
- Offset Fold: from goal [6,5,2,1,4,7,8,2,5,6], resulting [4,1,3,7,5,6,8,2,0]. Its reverse witness is [6,5,2,8,7,4,1,2,5,6].
- Orbit Ledger: from goal [8,7,4,5,2,1,5,2,6,8,7,6,1,3], resulting [5,3,0,2,1,8,4,6,7]. Its reverse witness is [3,1,6,7,8,6,2,5,1,2,5,4,7,8].

These witness sequences consist of identities, not positions. The reversal applies the same identity that previously moved into blank, making each reversal legal. They are constructed examples, not a claim of minimal solving length.

## Independent exhaustive proof

The native test builds an independent adjacency table for all nine positions, with an explicit list of legal neighbors per position. It represents a permutation as a nine-character string, swaps characters directly to produce all neighbors, and uses a set plus expanding queue to perform breadth-first search from target string123456780. It does not reuse the runtime Manhattan-neighbor generation or permutation parity to discover states. The test reaches exactly181,440 distinct states. At each reached state it also compares the runtime legal identity list with independently located neighbors and compares each runtime swap to the independently swapped string.

A separate full permutation enumeration recursively chooses each symbol once, visiting all9! =362,880 permutations. For every board, it removes blank and interprets the eight numbered values minus one as a permutation of indices0–7. The cycle decomposition independently calculates sign: parity is even if8 minus number of cycles is even. This parity check does not use the runtime inversion loop. The test verifies that exactly181,440 permutations have even numbered parity; BFS membership equals that parity on every board, and runtime solvable(board) equals it too. All three actual catalogue initial states are members of the independently enumerated reachable set. Separate tests reconstruct their legal scramble and inverse solve witnesses using independent fixed neighbors.

This proves the complete state-space reachability characterization for the exact 3×3 rules in the game. It does not infer human difficulty, route quality or optimal move count, and no shortest route is exposed.

## History and UI geometry

Current gameplay state consists of selected original plate, current board, exact current-path slide count and previous snapshots. A legal move copies the board and adds the previous copy to history; each meaningful swap increments moves by one. An illegal move is a no-op and does not update history. The latest128 previous arrangement snapshots are retained. Undo restores the last snapshot and decreases moves by one. Once the cap has dropped the oldest snapshots, undo may stop with positive current-path moves, preserving honest count. Reset reconstructs the original selected starting arrangement and clears history; choosing a different plate sets its own original default.

A stable native tile button holds an immutable numbered fragment. Its nested SVG viewBox corresponds to the tile's goal row/column region: tile4 always uses 0 100 100 100 inside the original 300×300 vector composition regardless of current position. The app updates each button's finite data-pos attribute after a model move. The CSS translates the position into actual 3×3 visual placement using nine authored transform values. The moved button transitions from its previous grid slot to next while its image region and number persist. Reduced-motion removes the transition. The blank has its own reserved well visual and finite position transform. No position is faked by changing the tile's identity, number, art or source crop.

The native browser fixture verifies both genuine DOM permutation and settled visual geometry, immutable fragment viewBox, actual target art references, transition duration, win lock, keyboard focus and undo. All game state lives in memory only. No external solver, service, personal data, timer, scoring economy or physical restoration use is present.
