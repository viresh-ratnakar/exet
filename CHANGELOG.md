# Changelog

### Exet v1.11.5, December 24, 2026

- Support Exolve's inline `+` enum suffix (e.g., `(5,5)+`) for linked clues
  that should count shared cells twice in their combined enumeration and
  solution: preserve `+` in Exet's clue editor, auto-adjust the enum when
  toggling `+`, keep `+` across grid edits and fill selections, and hide `+`
  in the rendered clue list.
- Update Exolve references to v1.75.4.

### Exet v1.11.4, December 19, 2026

- Change the Save menu's "Download grid image SVG file..." option to
  "Download grid image PNG file..." (saving `exet-<title>-solution-grid.png`
  and `exet-<title>-blank-grid.png` via Exolve's `saveGridImgFile()`).
- Update Exolve references to v1.75.

### Exet v1.11.3, December 19, 2026

- Strip HTML tags (such as `<i>`/`</i>`, replacing `<br>` with spaces) in
  `exetLexicon.depunct()`.
- Add a "Linking words from ClueClinic" link to the research/lists links in
  `exet.html`.

### Exet v1.11.2, December 13, 2026

- Tighten Nutrimatic queries for hidden and reverse-hidden wordplay
  (`nutrHiddenParam()` and `nutrRevHiddenParam()`) by wrapping `AA*` inside
  the prefix/suffix quotes (`"AA*<first>"<middle>"<last>AA*"`), avoiding
  extraneous spaces/words before or after the fodder while still allowing
  spaces within the hidden word.
- Harden printing, PDF/SVG export, and clipboard copying:
  - In `printWindower()`, reuse the versioned `exolve-m.js`/`exolve-m.css`
    URLs loaded by the page so the popup hits the browser cache, escape
    special characters in the embedded Exolve template literal, alert the user
    if pop-ups are blocked, and close via `afterprint` (or a short timeout for
    SVG downloads) instead of closing synchronously.
  - In `toClipboard()`, prefer `navigator.clipboard.writeText()` with a
    fallback to `document.execCommand("copy")` and report failure accurately.
- Harden startup, script loading, and version checks:
  - Extend `exetMissingScripts()` to also verify the Exolve scripts.
  - Bust cache on `exet-version.txt` and compare against the running version
    on initial load so stale cached tabs are detected immediately.
  - Use `exetConfig.language`/`exetConfig.script` in `ExetRevManager` so a
    failed non-English lexicon load doesn't crash before `exetLexiconInit()`.
- Harden `localStorage` and file reading:
  - Probe `setItem`/`removeItem` in `exetStorageAvailable()` to detect
    read-only storage while still allowing Exet to open when storage is merely
    full with existing puzzles.
  - Flush pending throttled revision saves on `pagehide` and
    `visibilitychange` (`hidden`).
  - Guard against null values, damaged JSON in `chooseRev()` and
    `saveAllRevisions()`, uninitialized `exet` in `saveLocal()`, and
    interrupted `getLocalStorageLeft()` probes (`try`/`finally`).
  - Add `FileReader` `onerror` alerts in `exetLoadFile()` and
    `mergeRevisionsFile()`.
- Update Exolve dependency to v1.74.10 (deferred `URL.revokeObjectURL()` in
  `fileDownload()`).

### Exet v1.11.1, November 28, 2026

- Add `numShortLights()` (and `numLights()` / `shortLightsOK()`) to
  `ExetAnalysis` to count lights of length 4 or less.
- Enforce that the number of short lights (length <= 4) does not exceed
  `Math.ceil(numLights / 6)` during automagic and assistive grid creation,
  and report this check in the Analysis tab.

### Exet v1.11, November 27, 2026

- Add an autofill option, "Place preferred fills symmetrically", which
  disallows candidates where a preferred fill is placed in a light whose
  symmetric counterpart has a non-preferred fill (or has no remaining viable
  preferred-fill choices). The checkbox is disabled on asymmetric grids or
  when no preferred fills have been set.
- When automagically adding bars to a barred grid, prefer candidate bars that
  do not increase the number of lights (most of the time), producing denser
  barred grids with more unches while keeping the total number of lights
  around the target (e.g., ~40 lights on a 12x12 grid).

### Exet v1.10.5, November 25, 2026

- At start-up, check that all js files have been loaded.

### Exet v1.10.4, November 16, 2026

- More documentation of functions.
- Some refactoring to dedupe repeated code.
- More tests.
- Replace deprecated `substr()` calls with `slice()`.
- When a preferred-list entry has alternatives, make the whole list bold
  when one of them has been used. Previously, it wasn't getting bolded
  at all. At some later point, perhaps we can add the tedious code
  to bold the actual alternative used instead of the whole line.
- Unify colors/ninas-related code as there was lots of duplication.

### Exet v1.10.3, November 13, 2026

- Add a suite of tests.
- All tests now work with fake localStorage, so that the test puzzles do
  not affect actual localStorage used by Exet.
- A couple of minor bug-fixes.
- Rename the 3d user-input that used to be called "Height" to "Layers".
- update `exetBlank3D()` parameter names.

### Exet v1.10.2, November 11, 2026

- More tidying up: minor bug/typo fixes.
- Add missing "const"s/"let"s.
- Fix window.alert() getting clobbered in corner cases.
- Fix some mal-formatted html.
- In regexp constraints, disallow g and y flags as they are stateful.
- Stricter checking of user inputs for exetBlank() dimensions.

### Exet v1.10.1, November 10, 2026

- Clean-ups, bug-fixes, refactorings.
- Move lots of Analysis code from exet.js to exet-analysis.js (most are
  functions within Exet, but that's OK, we just also move exet-analysis.js
  &lt;script&gt; tag to go after exet.js in the html files.
- Actually use `xet-barred-id` (not `xet-id`) for barred grid creation.
- Update set of allowed exolve sections in "Other".
- Fix bug in changing lexicon region (entries in anagrams and phones were not
  getting swapped correctly).
- Fix bug: use `REV_CREATED_AUTOBAR` when warranted.
- In Assistive Grid Building, if the user manually enters a situation where
  both bars and blocks are present, then we quit the assistive mode.
- Many README typo-fixes nd clean-ups.
- Add a new test file, `exet-test-lexicon.html` that tests some of the lexicon
  code using a small toy lexicon.

### Exet v1.10, November 10, 2026

- Add a "Build grid assistively" Edit menu option. This brings up an interface
  in which block/bar suggestions (only valid ones, and scored for
  fill-viability) are shown and can be clicked on. Clue-editing is disabled.
  The user can also continue to fill the grid.
- Take fill-viability into account for "automagic" editing too. This makes it
  slower (and also makes new automagic grid creation) slower. Mitigate that
  by showing an status bar that also allows you to interrupt the process through
  a "Stop" button.
- Add support for automagic bars too (previously only blocks were automagic).
  Use WSJ specs as the standard to strive for when adding bars.
- In grid analysis, for grids with unches show a distibution of
  #unches/light-length combinations (also identify bad combinations, using the
  WSJ specs).
- Be more aggressive in weeding out bad fill candidates in the background,
  making it more likely that a shown light-fill candidate, when selected, will
  continue to keep the fill viable.
- For automagically added blocks/bars, highlight them for a short while so
  that the user can see which ones were added (esp. useful for bars).
- Refactor, creating a new exet-grid-edits.js file. Move more of the
  storage-related code to exet-storage.js.

### Exet v1.09.2, October 25, 2026

- When there are unches, show the distribution of "#unches + light-length" in
  the Analysis panel. This is particularly useful for barred puzzles, where
  publications such as WSJ have specific expectations.
- Refactor the analysis code a bit.

### Exet v1.09.1, October 21, 2026

- Set showNinasOnRevealAll in Exolve, as it no longer does that by default,
  but from Exet we do want to show ninas.

### Unnumbered bug fix

- Typo: lightRegexpC should be lightRegexpsC

### Exet v1.09, October 18, 2026

- Allow preflexes to have bar-separated lines like "beatles|floyd", letting you
  create groups of preferred entries our of which at most one can be used in
  the grid.
- Remember and reuse the last research tab selection as we navigate from light
  to light.
- Add an "Edit regexp constraints" entry to the Edit menu. It brings up a panel
  for editing any of the light regexps in a single view. Remoce the per-light
  regexp constraint editing option.
- In the above panel, allow using "macros" -- convenient shorthands for regexp
  bits that can be reused across multiple lights. See README.md for details.
- Add Puzzmo to the Research tab

### Exet v1.08.1, August 19, 2026

- Changes from ianfhunter: add support for jumping through most constrained
  unfilled lights. Use keyboard shortcut "!" for this (changing the prefilled-
  shortcut to "0")

### Exet v1.08, August 15, 2026

- Wrap anagram wordplay chunks in `xet-nowrap` spans that discourage splitting
  them at line breaks.
- Use CSS vars to responsively resize tab buttons (width, font-size, padding,
  with and without hovering). This was sorely needed as we have a lot of tabs
  now.
- Reorganize tabs: move anagrammed deletions to the Anagrams tab (cleaving them
  away from Charades, where they didn't really belong).
- Move Containers into their own tab, cleaving them away from Anagrams.
- Render Containments in a better way, using comma-separated entries rather than
  one-line-per entry. This now creates a wider table, better utilizing the
  full available width.
- Throttle handler response to resizing, adding a `throttledReposition()`
  function that calls `reposition()` after accumulating over 400ms.
- Add all clueclinic pages to the indicator Lists. Note that xlufz now
  allow-lists these, so we can also highlight entries related to any theme.
- Add a "group:" optional field to indicator list entries, to group the
  now rather long menu using optgroups.
- Organize the indicator lists better. My (subjective, but good, IMO!)
  preferred lists are at the top.
- We had some code in `reposition()` that would compare `this.puz.viewportDim`
  with `this.puz.getViewportDim()` and if the difference was more than 25
  and the original grid had been scaled down (< 31), then we would call
  `updatePuzzle()` to scale up the grid to use the bigger space that's now
  available. However, this was buggy, esp. on mobile, as
  `this.puz.getViewportDim()` would always return a bigger number as it used
  the window's rendereed width, which used Exet elements too. So, moved this
  check to use the same post-exet-rendering width as the comparison point
  (rather than `this.puz.viewportDim`). Also made this resizing happen at
  most once. The main use case is that Chrome sometimes restarts the window
  in a minimal state, which makes Exet start with a very small grid. When
  that window is resized to normal, the grid expands (but as a one-time thing
  only).

### Exet v1.07.6, August 11, 2026
- Add tab for Acrostics and Terminal Acrostics via Nutrimatics
- e.g. "Empress Xian established the (EXET) foremost (acrostic indicator) crossword application (definition)"

### Exet v1.07.5, August 2, 2026

- Add Open English Wordnet as a Research source.
- Fix: 1.07.4 was from a PR that had not merged 1.07.3.
- The nutrimatic zoom from 1.07.4 (0.55) was too aggressive: it often made
  results too small to read (if they were not high-scoring phrases). Change
  it to 0.75.

### Exet v1.07.4, August 2, 2026

- Improve appearance of Nutrimatic results used by Hidden, Alternations, and
  the Nutrimatic web-fill source by scaling those iframes down (Nutrimatic's
  score-based fonts are otherwise huge). Purely client-side; no proxy/server.

### Exet v1.07.3, August 2, 2026

- When the top clue overlaps title/setter/preamble, we blur the latter.
  However, this was done too aggressively. With this release, we make it
  less likely that they get blurred.
- And when they do get blurred, we now do a slow transition, so that the
  use can see what's happening. We also leave the end-state slightly more
  visible.

### Exet v1.07.2, July 31, 2026

- Merriam-Webster also does not allow embedding in iframes any more.
  The enshittification of the web continues :-(.

### Exet v1.07.1, July 28, 2026

- Add a "Research" link to fodder.ing (provides def/wordplay analysis).

### Exet v1.07, July 12, 2026

- Add support for indicating a regional preference for spellings, for both
  the English lexicons ("Lufz" and "Nediger List").
- The heavy-lifting for this is done in the lufz codebase, which now adds
  regional variants swaps to the lexicon file as well as `dontBanish` lists
  (see below).
- When switching to a spellings region, we apply swaps in exetLexicon.lexicon[]
  so that the regionally-preferred variant gets the higher rank/score. We also
  update the lookup indices (for patterns, anagrams, phonemes) to take these
  swaps into account.
- The less-preferred variant is taken out of consideration, unless it is
  retained via an entry in `dontBanish`. This mechanism is used, for example,
  to allow both `realise` and `realize` be used when the spellings region is
  "Britain".
- The regional preference is now stored in exet's state.
- Display each word's stem when it is hovered over, in the fill choices list.
- Update the two English word lists. "Nediger List" uses the list updated
  at the source site on July 9. "Lufz" adds new words scoured from various
  dictionary updates. In addition, I went through a lot of 99-scoring
  entries from Nediger List and added some of them. Mainly, I tried to keep out
  common but non-dictionary words such as "Venmoed" and "sadpost".

### Exet v1.06, June 26, 2026

- For English add a second word list, the "Nediger List" word list.
- Add support for switching word lists among a set of fixed word lists.
- The listing of available word lists is done through `the exetConfig`
  object defined in exet.html.
- Allow word list js files to be split into multiple files (mainly
  to avoid the 25 MB limit on adding files to github repos via their
  web interface). Each file is written to augment the `exetLexicon`
  object creating it if it does not exist).
- We keep the old way of loading word list files (through a single .js
  file specified in a script tag), for exet-hindi.html and exet-brazilian.html.
- Add support for scored word lists (as opposed to the Lufz lists that we've
  been using, where the Wikipedia popularity of each entry was use to sort the
  lists, but the popularity score itself was not included). In Nediger List,
  we use the word scores manually curated by Will Nediger (25, 49, 51, and 99:
  each one has specific meaning). In addition, I have augmented those scores
  to contain a decimal part that reflects the word's Wikipedia popularity.
- For word lists with scores, we let the user specify a minimum score
  threshold instead of a minimum popularity percentile.
  - When switching between word lists wit scores and word lists with only
    popularity percentiles, we try to map the minimum threshold from one
    to the other.
- Add a modal "uiFreexer" element that ensures that the interface is kept
  frozen when the user initiates a word list switch, until the switch is
  complete. The uiFreezer element displays a waiting message such as 
  "Changing the word list from Foo to Bar..."
- Display popularity rank and score (the latter only for word lists with
  scores) when an entry in the Fill Choices list is hovered over.
- Word list choice is saved in Exet's state and persists when the page
  is reloaded.
- Tweak the proper-noun code to avoid calling phrases such as "I do" and
  "I beg to differ" proper nouns, by adding a check for the "I <lowercase>..."
  pattern.
- Update code comments and documentation to use the term "word list" instead
  of "lexicon" is most places.

### Exet v1.05.1, May 22, 2026

- Make the long-fodder-warning icon a button, and when it's clicked, it
  adds an exclamation mark at the end and triggers reprocessing of the
  fodder.
- Minor bug-fix: when clicking on a dark cell, call puz.deactivator()
  rather than puz.deactivateCurrCell(), so that the active clue is also
  deactivated.
- Add a description of the autofill algorithm to README.md.
- Remove version string from most files (to reduce future headaches
  about updating them all). exet-version.txt and the header in exet.js
  are enough.

### Exet v1.05, April 28, 2026

- Refactoring changes, largely, mostly for autofill code, slowly working
  towards letting autofill mutate the grid to maximize placement of preferred
  fills.
- Use a set called `preflexUsed` instead of an object dict with `true` values,
  called `preflexInUse`.
- Make `killInvalidatedClues()` a function in ExetFillState (so that we can use
  it on any fill-state, not just the current global fill-state in the Exet
  object).
- Add code to ExetAutofill to note which parities in row/col indices have
  lights (this will be used for future grid-mutation-in-autofill).
- Move the autofill panel UI code to a static function within ExetAutofill.
- For anagrams, charades, and containments, if the fodder is too long
  (longer than 13), now we trim it down and indicate this trimming by
  showing it in red and showing exclamation marks next to it. You can
  generate the wordplay for the full untrimmed fodder by appending an
  exclamation mark at the end (this can be SLOW and may lock up your
  browser for a short while).

### Exet v1.04.2, April 11, 2026

- Make the UI more responsive: figure out the available space to the right
  of the grid, and resize the panel accordingly.
- The scratchpad was making this difficult. It's hardly ever used. It's
  now been reverted back to its original place in Exolve: under the
  grid, hidden by default, and revealed by clicking the "Jotter" link
  (which is no longer hidden now).
- To the right of the lights choice panel, we now place the fill-settings
  block and the clues, in a column. Use flex/shrink to let the part to the
  right of light choices fill up all remaining width.
- When the RHS panel is smaller than a cutoff, then reduce the font-size
  of the top menu entries.
- Render Analysis and Autofill to the left of their parents, as that's
  where there's more space, especially in lower width settings.

### Exet v1.04.1, March 28, 2026

- Make the ipad-friendly changes from 1.04 for Brazilian and Hindi too.
- Bug fix in exet-brazilian.html (a typo had creeped in)

### Exet v1.04, March 24, 2026

- Update the English lexicon to v0.09.
- 846 new entries.
- Use JSON to wrap the exetLexicon struct in lufz-en-lexicon.js as it makes
  the JavaScript parser on iPads choke otherwise (with stack overflow).

### Minor update: Exet v1.03.4, February 14, 2026

- Prepare for Exolve's plan to remove the above-clue next/prev buttons by
  making Exet add its own versions.

### Minor update: Exet v1.03.3, January 24, 2026

- More autofill refactoring and some bug-fixes.
- Autofill refactoring is towards making grid mutations to maximize preflex
  packing (in a future release). We move the core functionality of
  resetViability() to an ExetFillState function rather than an Exet function,
  so that we can apply it to any ExetFillState object (and not just
  exet.fillState).
- Autofill: In setScore(), preflex scoring boost was inconsistent between
  entries already in lexicon vs not-from-lexicon (latter were getting more
  boost!). Fix that.
- Autofill: Call refineLightChoices() on the starting candidate too.
- In makeExolve(), if there's an exception in Exolve(), then call destroy()
  on the temp Exolve object.
- In updatePuzzle(), even when called for reposition() (from the last update),
  if an ongoing autofill is active, abort it and show the "Aborted" status to
  the user.

### Minor update: Exet v1.03.2, January 8, 2026

- Make reposition() handle the case of the window getting bigger when the
  grid is known to be smaller than normal (likely because the grid was created
  when the window was in some minimal state for some reason, such as a browser
  restart). We were not letting Exolve do its own grid resizing (because
  we Exet saves cetain extra things in puz.grid). The change is pretty simple
  actually: we just call updatePuzzle(revType=0), which recreates the Exolve
  puz but does not (unnecessarily) save again.

### Minor update: Exet v1.03.1, January 5, 2026

- When saving as PDF, the temp window created was too small, which created
  tiny grids. Make it a 1000x1500 window.

### Exet v1.03, December 26, 2025

- Change thefreedictionary.org to use newTab=true as they too have now sadly
  started setting x-frame-options to sameorigin.

### Exet v1.02, December 18, 2025

- Add support for [Exost](https://xlufz.ratnakar.org/exost.html), my new
  crossoword hosting service. You can upload to it directly from Exet,
  with or without solutions. Uploading again will update the previously
  uploaded copy.
- Oops, lots of refactoring (code moving from exet.js to exet-autofill.js)
  also sneaked into this version, inadvertently! Should be OK, just preparing
  for optionally incorporating grid mutations into autofill.

### Exet v1.01, November 14, 2025

- Mainly a substantial refactoring, moving all the autofill-related code
  to exet-autofill.js.
- The exet.autofill object is not of a new ExetAutofill class that encapsulates
  most of the logic. The current fill state is in an ExetFillState object.
- This will help in the upcoming feature for allowing automatic grid mutations
  alongside autofill (the hope is to be able to pack more thematic words
  into a grid).
- Minor bug-fix in autofill: when looking for a "pattern of death" (which
  is an unfilled crosser with identical filled letters running through it
  in Across anf Down lights), we were overlooking the possibility of linked
  lights.
- Add a convenient status display for autofill to the Edit menu itself.
- When autofill fails, revert fill-state instead of keeping the failed
  state (accepting which would not make sense) as leaving it in place
  unnecessarily makes the subsequent autofill call fail.

### Exet v1.00, October 31, 2025

- Add sorting by timestamp, space, title, id, in the choosePuzRev().
- When sorting or after deleting some revisions, keep the chosen puzzle id
  selected.
- When selecting to open a puzzle, make the default sorting be by timestamp
  decreasing.
- When selecting to manage storage, make the default sorting be by space
  decreasing.
- When deleting a single revision, if it is the only remaining revision,
  add a confirmation (basically falling into the "delete all revisions" flow).
- Other minor tweaks to choosePuzRev (increase puz-choice table width, etc.)
- Add filled entries to dupe-reporting in clue texts in Analysis.

### Minor update: Exet v0.99.1, October 28, 2025

- Increase the font size in the format panel a bit. Update its screenshot.

### Exet v0.99, October 28, 2025

- Move the prev/next clue buttons to go above the clue-editing panel. This
  reduces clutter, and also allows us to:
- Add a hamburger menu above the current clue. This menu features access
  to some already-existing features (link/unlink, clear, reverse), and
  a new one: regexp constraint.
- Through the hamburger menu, allow setting/editing a light-specific
  regular expression that is used as an additional constraint on fill
  choices for that light.
- Add an optional regexp parameter to ExetLexicon.getLexChoices().
- When a light has a regexp constraint, show a "chain link" icon in its
  fill-choices list. Clicking on this icon also brings up the regexp
  setting/editing panel.
- Add code to killInvalidatedClues() to remove/move regexp constraints
  as dictated by grid mutations, reversals.
- Font size/colour tweaks for a few above-clue-editing widgets.
- When the mouse enters an Exet menu item, any existing modal is cleared.
  This is wai when that modal was from another Exet menu item, but it
  did not make sense for other modals (such as the regexp editing panel).
  Add a check to only clear the existing modal if it's from another
  Exet menu item (i.e., has class xet-dropdown-content).
- Add a confirmation dialog before doing light reversal.
- Remove horizontal scroll bar that had started appearing in the clues
  list. This was because the inner panel had an unnecessary width
  (which probably got violated by Chrome deciding to make the vertical
  scroll bar slightly thicker).

### Minor update: Exet v0.98.1, October 17, 2025

- Bug fix: `ExetRevManager.mergeRevisionsFile()` had a bug introduced by
  a recent change: need to refer to the `exetRevManager` object, not `this`
  in a particular context.

### Exet v0.98, October 6, 2025

- Increase limit on number of preflexes from 10,000 to 50,000.
- Process preflex updates in chunks, to keep the UI responsive.
- Change color of "Web sources" button text to black from green (to
  avoid conflating with preferred fills), but add a light background.
- In the fill-choices list, show preferred words entries in
  green. Mention these colour semantics in the tooltip.
- Allow min popularity threshold to be set to 100 (and make that
  set "indexMinPop" to 1, effectively limiting word choices
  to those in the preferred fills list.
- Re-format the fill settings box (and add a tooltip) to bring more
  clarity to the fact that preferred fills are tried first and
  then the top K words from the lexicon that meet the popularity
  threshold (which could be no words at all, with threshold = 100).
- Add "Auto-Free!" storage option. This is a short-cut to first
  save all current revisions, and then free up space by purging
  some old revisions. For each crossword, the latest 25 revisions
  as well as any revisions created within the previous hour are
  retained. Amon the other revisions, every other one is deleted.
- When going through local storage keys, skip Exolve/ExolvePlayer
  keys. For other keys, add console logs for any weird ones
  encountered.
- When parsing local storage, always log error messages for weird
  stuff. Skip Exolve and Exolve Player keys though.

### Minor update: Exet v0.97.2, October 4, 2025

- On Windows, with Chrome as well as Edge, printing or saving PDFs
  was not working. This is a bug in these platforms, but some
  research indicated that changing `window.print()` to
  `document.exetCommand('print')` would fix the issue. Verified
  (details in https://github.com/viresh-ratnakar/exet/issues/41).

### Minor update: Exet v0.97.1, September 21, 2025

- Delete saved state for the temp Exolve puzzles created for printing.
- Override Ctrl-s (Cmd-s for Mac) to save the puzzle as HTML (Exolve)
  with solutions. Add a tip for that. Add the shortcut info to the
  Save menu entry.
- For other uses of Ctrl key (such as when formatting), also allow the
  Cmd key on macs.
- In the documentation, consistently use the lower-case letter after
  Ctr-/Cmd- (except for Ctrl-q and Ctrl-Q, which are different).

### Exet v0.97, September 16, 2025

- Refactor local-storage-related code into exet-storage.js
- Change the way we save preflexes and unpreflexes to local storage.
  Used to be the case that we would save the full list with every
  saved revision. This was wasteful and made us limit the size of
  preflexes to only 100. We now save preflexes and unpreflexes
  under separate local storage keys (that look like
  `<special-prefix>-{preflex,unpreflex}-<id>`).
- The entries in these saved preflex/unpreflex local storage entries
  are objects keyed by the hash of the preflex/unpreflex arrays (the
  values stored are the arrays themselves).
- From the saved revision, we locate the needed array of preflex/unpreflex
  by having preflexHash/unpreflexHash stored in the revision.
- We make the code backward compatible for states saved the old way.
- We garbage-collect old hash-keys in preflex/unpreflex storage when
  - preflex/unpreflex is updated
  - puzzle/revision deletion is invoked
  - all revisions are saved
  - if we have just detected that local-storage (that was running low) has
    been freed up.
- Also, in the old way, we were storing lexicon indices of unpreflex
  entries, which was buggy as it would have created problems after
  lexicon updates. We now save the words themselves.
- Update the max size of preflex entries to be 10,000 now.
- Refactor the old "Open" menu into separate "New"/"Open" menus.
- When checking if the latest saved revision was the same as the
  current state, we had a bug: the compared "exolve" strings
  would always differ because the current one included the current
  timestamp. Fixed by comparing after removing the Timestamp line.
- Abandoned WIP for adding support for custom wordlists (rationale
  is now listed in `README.md`, but TLDR: too much complexity).
- Reuse Exolve.protype.fileDownload() instead of replicating its
  code for all file-downloading needs.
- Combine with/without-solutions entries in the Save menu, using
  a submenu in each case.
- Add Save menu options to download SVG image of the grid. Do this
  by creating a temp HTML page. Share code for that with the
  similarly done printing/PDF creation code.

### Minor update: Exet v0.96.2, July 5, 2025

- All changes relate to automagic blocks.
- Bug-fix: we were skipping x = minwhby2 if w and h were different.
- Shuffle rowcol spans.
- When invoking automagic blocks from the edit menu, do not set
  a target num-clues.
- For chequered grids, increase the target num-clues slightly.

### Minor update: Exet v0.96.1, May 26, 2025

- Restore functionality to insert a space between clue and enum if
  missing, when enums are required.

### Exet v0.96, May 18, 2025

- Allow reading and writing .ipuz files.
- Reorder the new-grid menu.
- Whether or not enums are used (and enforced) is now a crossword-specific
  option that you specify from the menu choice for a blank grid. When loading
  an existing puzzle, if all clues in the puzzle have enums, then requireEnums
  is set to true, otherwise it's falsse (allowing a US-style enum-less puzzle).
- Adjust the desired max number of lights to 78 (when adding automagic blocks
  to a 15x15 US-style grid) by adjusting the factor.

### Minor update: Exet v0.95.2 April 25, 2025

- In Exolve v1.62, we added exolve-to-puz.js, factoring out code from Exet.
  This version makes Exet switch to using that code, deleting its own.
- A couple of clue text formatting functions also moved from Exet to Exolve,
  with this change, we update Exet to use those variants, deleting its own.

### Minor update: Exet v0.95.1 March 17, 2025

- Bug fix: unsetting css color needs to be via 'inherit' not 'default'.

### Version: Exet v0.95, March 12, 2025

- Separated out local storage menus and backing up menus into a
  new menu called "Storage"
- Added check to periodically monitor available local storage and last backup
  time (did this by extending and renaming the function that was periodically
  checking version).
- If available storage is too low, or last backup is too stale (1 week), then
  the Storage menu is turned red and a tool tip is shown on it, encouraging
  the user to take steps to remedy the situation.
- The last backup time initially is set to the current time, so the first
  warning will be seen a week after this update is adopted.
- Upgrade "Toggle block" to be a top-level member of the Edit menu (apparently
  some folks didn't find it)
- Make automagic-block-adding loop till a minimal number (heuristically
  derived) of lights exists, so that auto-created grids start out in a more
  directly usable state.
- Refactor the "New crossword" menus, using the phrase "lattice grid" instead
  of "chequered grid", and upgrading the the creation of a US-style grid to be
  a top-level menu item.
- Make the order of the Exet tab menus be more natural:
  Open, Edit, Analysis, Save, Storage.

### Minor update: Exet v0.94.6 October 21, 2024

- Bug-fix: when a preferred fill entry was not in the lexicon, recent
  stemming changes were crashing as stemGroup() did not expect it. Fixed.

### Minor update: Exet v0.94.5 October 18, 2024

- Add crosswordtracker.com as a research tool. It looks like a good db of
  non-cryptic clues.
- Add option "noPunct: true" to research tools, to strip away spaces, dashes,
  quotes from the solution words, for using in a research tool URL.

### Minor update: Exet v0.94.4 October 15, 2024

- Bug-fix: the "pattern of death" detection implemented in v0.94.3 was
  buggy: it used only already committed solution letters. It should have
  used current letters from the candidate, now does.
- Bug-fix: set numCells correctly (for autofill-taking-too-long detection)
  for 3d crosswords too.

### Minor update: Exet v0.94.3 October 10, 2024

- Autofill-tweak: detect a pattern of death (that occurs non-trivially
  often) and fail early. The pattern is that you have an unfilled cell,
  and both its crossing lights have all other letters filled in identically.
- Add hover text to explain that in the Analysis of clues that shows
  common word stems, what's shown is the most popular word form, for each
  stem.

### Minor update: Exet v0.94.2 October 9, 2024

- Augment stem overrides with all (hopefuly) irregular verb forms.
  These would now get stemmed correctly (eg: 'swam'->'swim').

### Minor update: Exet v0.94.1 October 7, 2024

- Bug-fix: had missed a couple of places where dontReuse is augmented.
  Hence, stem-dupe-avoidance was not happening sometimes.

### Version: Exet v0.94, October 6, 2024

- Update the English lexicon to Lufz v0.08:
  - This adds around 850 new words.
  - The lexicon now includes an efficient datastructure to find words with
    common stemmed forms.
- Add an option (on be default), to avoid suggesting fill choices (or using
  them in autofill) that share a stem with any existing entry.
- When reporting word duplication across clues in the Analaysis page, count
  words with the same stemmed forms as duplicates.
- Make autofill quit if it reaches a step greater than 3 times the number of
  cells. This is because there are some rare cases in which autofill will
  start looping.

### Minor update: Exet v0.93.3 July 10, 2024

- When trying to find duplicate words across clues, also ignore quotes and
  hyphens.
- Bug-fix: depunct() needs to be prepared to see whitespace other than
  regular space.

### Minor update: Exet v0.93.2 June 18, 2024

- Add a top row in both columns in the anagrams table (unused fodder,
  extra in draft) to show the letters getting anagrammed. This is useful
  to avoid confusion when there *are* letters left, but they do not form any
  anagrams.
- Add a min-width to the anagrams column.

### Minor update: Exet v0.93.1 June 17, 2024

- Increase the number of anagrammed deletions we look for, from 100 to 1000.
  At 100, we sometimes miss catching even all possible single-letter deletions.

### Version: Exet v0.93, June 17, 2024

- This version mainly reorganizes the wordplay tabs a bit, adding some
  new functionality.
- Anagram displays now use a common scheme (implemented in
  `ExetLexicon.displayAnagrams()`):
  - Single-letter parts and longer parts that are present intact as
    substrings in the fodder are coloured green.
  - Parts are annotated with `*` (anagram) or `<<` (reversal) or
    nothing, based upon how they appear in the fodder.
  - Enclosing parenthesis are used when needed.
- We add Containments to the Anagrams tab (renaming it as `Anagrams/()`).
  Earlier, containments were buried in the Charades tab, but this
  promotion now recognizes their higher status.
- We add "Anagrammed deletions" to the Charades tab (renaming it
  as `Charades/-`).
  - These are wordplays of the form `*(A - B*)`. This includes the
    special case of forming an anagram with one extra letter than
    the given fodder.
  - Anagrammed deletions are shown together, above charades, in the same
    table. You can easily scroll past them if needed.
  - Anagrammed deletions are implemented using
    `ExetLexicon.getSupersetAnagrams()`. Similar to `getSubsetAnagrams()`,
    this implementaion also uses "salient letter keys" to identify candidates.
  - In charades, we try to not show anagrams/containments that are already
    shown in the `Anagrams/()` tab.
- Add gray border to the Charades/- tab rows, to make them easier to read,
  especially for rows that wrap over.
- Add "press escape to restore" to the Anagrams tab's fodder input area too.
  Simplify the presentation of composite anagrams.

### Version: Exet v0.92, June 6, 2024

- Remove the "Clear light" button. Add it as a choice in the Edit menu.
  This creates space frothe "Web sources" button.
- Add a "Web sources" button to find additional grid-fill possibilities.
  - This button replaces the 'Clear light' button. Clearing the current
    light is now a choice in the Edit menu (just above "Clear all the
    lights!). The keyboard shortcut for it (Ctrl-q) is probably the
    more convenient way to clear the current light.
  - The extra sources are added via a configurable list of entries in
    `exetConfig.webFills` in `exet.html`. I've used Nutrimatic, Onelook,
    and Qat as the web sources.
  - Clicking on the `Web sources` button brings up a modal panel under it,
    which shows the matching results in an iframe. Note that these
    sources are cross-domain sources, so Exet can't directly access
    their data, so you have to manually enter into the grid a choice that
    you find there and deem acceptable. But given that using web sources
    would be a rare last-resort, this should be OK.
  - The button and the modal panel have a distinctive background color
    (lavender), to underscore the fact that these are not normal lexicon
    results. A caveat is also shown.
- Add a link to the Exlve-Exet-Etc Google Group to README,md as well as
  about-exet.html.

### Minor update: Exet v0.91.4 June 1, 2024

- Documentation update: add tips on using nutrimatic for Hidden/Alternations.

### Minor update: Exet v0.91.3 May 15, 2024

- Bug-fixes in corner cases with linked clues: when a linked clue
  snakes to the beginning, or continues from the last cell, we do
  not want to double-count the cell. The unlinking part also needed some fixing.
- Bug-fix: If you tried to set a clue for an entry that was not filled,
  it was leading to a crash.
- Add some through-cut documentation to README.

### Minor update: Exet v0.91.2 May 15, 2024

- Bug-fix: The 'xet-linking' element was getting added multiple times in
  come cases (breaking linking/unlinking clues).

### Minor update: Exet v0.91.1 January 25, 2024

- In `depunct()`, replace '/' and '&' with spaces.

### Version: Exet v0.91, January 9, 2024

- Refactor some of the autofill code into exet-autofill.js
- Refactor "grid analysis" functions into exet-analysis.js
- Add a "min through cut" analysis: this finds minimal (not guaranteed to be
  optimal, but usually is) horizontal and vertical "cuts"--light cells that
  can be turned dark to completely slice the grid into two parts.
  - Crossword grids with small cut sizes are no ideal. The Analysis
    panel now reports these cut sizes. The report can be hovered upon
    to see the cells highlighted on the grid.
  - When Exet itself is creating grids ("Add automagic blocks"), we now
    make sure that the cut sizes are not smaller than a fourth of the
    grid size along each dimension.
  - For 3d-grids, min through cuts are not implemented for now.

### Version: Exet v0.90, December 5, 2023

- In the "Analysis" panel, also show a histogram of duplicated substrings
  of length 3 or longer in solution entries.

### Version: Exet v0.89, November 25, 2023

- Make the RHS of the UI responsive, adapting to the available height.
- This is done by making a few containers inside the RHS (such as for the
  clues, the anagrams, the light choices, etc.) grow to utilize the available
  space.

### Minor update: Exet v0.88.2 November 14, 2023

- Disallow Exolve puzzles that have the `rebus-cells` option set.

### Minor update: Exet v0.88.1 October 20, 2023

- Vertically-top-align the text in various "plot stats" tables on the
  Analysis tab.

### Version: Exet v0.88 October 7, 2023

- Updated lufz-en-lexicon.js. Somehow, the previous update to it did not
  pick up some changes in Lufz/English. Specifically, accented characters were
  present in the Lexicon, and they were creating incorrect anagram suggestions.

### Minor update: Exet v0.87.3 September 15, 2023

- Bug fix: Exolve has renamed resizeCurrClue() to resizeCurrClueAndControls().
- Prepare for next Exolve release: use currClueInner if available.

### Minor update: Exet v0.87.2 September 14, 2023

- Limit the width of the Exolve scratchpad container (to
  deal with Exolve v1.52).

### Minor update: Exet v0.87.1 August 30, 2023

- Hide the new Exolve element, "Jotter"

### Version: Exet v0.87 July 15, 2023

- Move the "Tips" menu to the RHS.
- Move the "asymmetry" setting to Preferences.
- If there is a preamble, do save it in the Notes section in .puz files.

### Minor update: Exet v0.86.1 July 1, 2023

- Update the URL for the "Mythic beasts" abbreviations list.

### Version: Exet v0.86 May 13, 2023

- Major expansion of English wordlist (now 268,740 entries instead of 250,192).
- Addition of support for Hindi (exet-hindi.html) and Portuguese-Brazilian
  (exet-brazilian.html).
- The above changes required some code tweaks:
  - Add support for IPA as phonetic language (in addition to ARPAbet used
    in CMUdict),
  - The lexicon code files (lufz-en-lexicon.js, lufz-hi-lexicon.js,
    lufz-pt-br-lexicon.js) are updated versions created using
    [Lufz v0.06](https://github.com/viresh-ratnakar/lufz).
  - Disable upper-case-start-based proper-noun detection for non-Latin
    languages.
  - Fix JavaHash implementation for UTF8: encode to UTF8 and convert bytes
    to signed ints.
  - Lexicon indexing keys now use uppercase letters.
  - Use the vector-of-letters representation wherever possible, instead
    of doing redundant conversions.
  - Factor out language-specific configurations (resources, links, default
    dimension, default popularity threshold, etc.) into an exetConfig
    dictionary that we set in exet\*.html.
- Minor CSS tweaks/fixes.

### Version: Exet v0.85 May 3, 2023

- In creating embeddable Exolve, use a new, random div ID everytime.
- Towards creating language-specific Exets:
  - Refactor, moving all language-specific tabs and tools into configurable
    lists of objects that are set in the language-specific exet\*.html file.
  - Remove Nutrimatic anagrams. Exet's own anagrams are pretty much equally
    good now and will work for all languages.
  - Reorganize the anagrams tab a bit. When no draft anagram is entered,
    we show a simplified view. Move the tab to go before Charades.
- Chambers does not allow embedding in iframes any more. Create links that open
  in new tabs. Add Wiktionary as a (nice!) research resource.

### Version: Exet v0.84 April 3, 2023

- Bug fix: setting colour/nina at the "light" level was buggy for linked clues.
- Feature added: can import .puz files now.
- Use https: link to Exet in exolve-maker.

### Version: Exet v0.83 March 24, 2023

- Oops, quick bug fix. Had accidentally commented out a couple of lines,
  and that led to rampant attempts to repeatedly save, leading to quick
  runs on local storage!

### Version: Exet v0.82 March 24, 2023

- More refactoring about supporting more languages and scripts.
- Rename makeLexKey() to lexkey() and make it return an array of letters
  instead of a string now. Its use involves comparing to letters in
  candidates that have to be turned into arrays (to account for multi-char
  letters), so this is more convenient.
- The special key used in local storage for saving Exet state is now
  qualified by lang/script/maxCarCodes if any of them has a non-default
  value.
- When loading an Exolve puzzle, reject if it has a solution letter not in
  the lexicon.
- Bug fix: a negative lexicon index was not (in a couple of places) abs()'d
  before looking up its entry.
- Bug fix: when a cell letter is forced (as there is only one possible
  choice, this now enters all the implied entry choices into dontReuse{}.
  Note that there could be more than one as the same letter sequence can have
  two or more entries.
- When makeExolve() fails, fall back to a new blank puzzle (except when it
  somehow fails while creating a blank puzzle!).
- Always create Exolve grid specs with enough spaces around cell letters.

### Version: Exet v0.81 March 20, 2023

- Some refactoring towards getting non-English/Latin to work (including
  compound-letter languages such as Hindi): Make all iterations over letters
  in a string behave correctly for `maxCharCodes > 1`. Do this by confining them
  to be within the `ExetLexicon` functions `partsOf()`, `lettersOf()`,
  `letterString()`. For the `maxCharCodes == 1` case, the implementations are
  fast, making use of `for (let ch of str)`.

### Version: Exet v0.80 March 16, 2023

- Bug fix: letterHist() function was not counting As at all after the last
  version!
- Start noting maxCharCodes in the lexicon.

### Version: Exet v0.79 March 13, 2023

- Refactor, moving css/js into separate files, leaving a slim exet.html.
  This will be useful to create exet-<lang>.html versions for other
  languages.
- Fix minor bug in getAnagramKey() (it was not stripping dashes etc.).
- Remove links to Highlights Press as they seem to have taken down
  their indicator list pages.

### Version: Exet v0.78.1 January 27, 2023

- Reduce textarea cols for Preamble/Explanations/Other Sections editables
  to 55 from 80. Also make horizontal scrollbars appear to when needed.

### Version: Exet v0.78 January 16, 2023

- Reduce the cursor-jumping-around behaviour when editing the list of
  preferred words.

### Version: Exet v0.77 November 12, 2022

- Bug fix: when replacing within exolve spec to paste in the preview id, do
  not assume the old restrictions on what letters the id may have.
- Make selection saving/restoring more robust:
  - Save locations using string lengths of selection range and the selection
    range adjusted to start at the beginning.
  - Go up as much as needed to find a parent element with an ID.
  - Only save selection if this parent element isContentEditable.
  - For restoring, locate and use the appropriate internal nodes if any.

### Minor update: Exet v0.76.4 October 29, 2022

- Use Exolve's destroy() to clean up preview versions of puzzles.

### Minor update: Exet v0.76.3 October 2, 2022

- Allow exolve-email as an editable section.

### Minor update: Exet v0.76.2 September 22, 2022

- Make the upcoming Notes link in Exolve hidden. Refactor
  to use a function for all such hiding, including an existence check.

### Minor update: Exet v0.76.1 September 15, 2022

- Set .hltOverwrittenMillis to 0 in Exolve, to avoid activating its
  new feature of briefly highlighting overwritten letters.

### Version: Exet v0.76 September 7, 2022

- Bugfix: do not keep adding duplicate selectionChange listeners.

### Version: Unnumbered minor tweak August 19, 2022

- Reduce the height of the Autofill panel in the constrained pangram
  options part.

### Version: Exet v0.75 August 19, 2022

- Use a contenteditable div to display "Preferred fills" instead of a textarea.
- Show the currently used preferred fills in bold (the previous change was
  needed for this).
- Lots of improvements to Autofill:
  - Use multiple (2 for now) refinement sweeps for each step, which results
    in a more reliable viability score.
  - This allows us to simplify the code by making doubly-checked and
    chequered cases more similar (eg, equal progressBoost, no special-case
    for pangrams for doubly-checked).
  - Add a "popularity score" component to the score. This makes us now
    prefer more popular entries.
  - Handle preferred fills better: seed the beam with a few states, each
    one containing a random subset of preferred fills placed in the grid.
  - Keep track of hashes of candidate fills, to avoid cycling.

### Version: Unnumbered minor tweak July 30, 2022

- For indicator queries on cryptics.georgeho.org, get 1000 rows by default.
  While slightly slower, a more comprehensive list is more useful, and it
  also works better with highlighting.
- Add alternation indicators from cryptics.georgeho.org.

### Version: Unnumbered minor tweak July 29, 2022

- Simplify the highlighting menu wording and add tooltips with details.

### Version: Unnumbered minor tweak July 29, 2022

- When the Lists url is empty, just return without trying to highlight,
  even if a highlighting keyword is present.

### Version: Unnumbered minor tweak July 29, 2022

- Allow fiddling with the highlighting menu even when highlighting keyword is
  not set.

### Version: Exet v0.74 July 28, 2022

- On the Lists tab, add a feature that lets you highlight words related
  to a keyword using any of the options provided by the
  [Datamuse words API](https://www.datamuse.com/api/). This is powered by the
  [Xlufz web service](https://github.com/viresh-ratnakar/xlufz)
  that I host at [xlufz.ratnakar.org](https://xlufz.ratnakar.org).

### Version: Unnumbered minor tweak July 26, 2022

- Say 'count of' not 'counts of' when the count is 1 (in Analysis).

### Version: Exet v0.73 July 26, 2022

- Add stats on word-lengths of non-draft clues to Analysis.
- Reorganize Analysis tabs, using two columns to save some vertical space.
- Automatically showTip() about Analysis if a long clue is entered.
- Suppress a showTip() identical to the last one, if within 5 mins of it.

### Version: Exet v0.72 June 21, 2022

- When an edited enum does not specify a length, do not revert to previous enum.
- Add a set of "Tips" and a menu button to show them, with Next/Prev/Random
  buttons. Allow relevant tips to be surfaces through showTip().
- When exolve-option: ignore-enum-mismatch is used, allow enum mismatches when
  editing enums.
- Use showTip() to show a Tip about ignore-enum-mismatch when an enum is
  reverted.

### Version: Exet v0.71 June 12, 2022

- Exolve v1.38 removes xlv-curr-clue-parent (as it now make xlv-curr-clue have
  CSS "position: sticky"). Deal with that, esp for xet-linking and xet-format.

### Version: Minor tweak and typo fixes, May 13, 2022

- Link to a consolidated table of indicators from `cryptics.georgeho.org` in
  the "Lists" tab.

### Version: Minor tweak and typo fixes, May 8, 2022

- Link to Onelook with a more useful URL.
- Minor doc typo-fixes.

### Version: Unnumbered minor tweak May 8, 2022

- Add Merriam-Webster dictionary and thesaurus to the Research tab

### Version: Exet v0.70 February 24, 2022

- Add "Loading..." messages for all iframe loads of external URLs.
- Update dictionaryapi.dev URL to v2, and correct its name from Google
  Dictionary to DictionaryAPI.
- Refactor lexicon related code into exet-lexicon.js (for reuse by other
  apps).
- Load the bulky exetLexicon object using "defer". Show a 'loading lexicon'
  message until it loads.

### Version: Exet v0.69 February 14, 2022

- Before moving away from the current clue, finish processing any buffered
  pending edits to the clue.

### Version: Exet v0.68 February 12, 2022

- When creating or breaking a linked clue, preserve any
  clue text that's already there, only adjust the enum.

### Version: Exet v0.67 February 6, 2022

- s/cryptics.eigenfoo.xyz/cryptics.georgeho.org/g

### Version: Unnumbered minor tweak January 31, 2022

- Continued fine-tuning of #anagrams: make it length-dependent.

### Version: Unnumbered minor tweak January 30, 2022

- Reduce #anagrams from 500 to 100 to make the Anagrams panel faster

### Version: Unnumbered minor tweak January 29, 2022

- Sort multi-word anagrams by ascending #words first.
- In the multi-word anagram algo, vary more common letter counts in
  inner loops, to get a better distributed mix for them in the early
  anagrams.

### Version: Exet v0.66 January 28, 2022

- Add support for multi-word anagrams. This required some fun algorithms as
  the anagram index cannot be extended (within memory constraints) to include
  multiple words. The details are described in a comment in exet.html (look
  for "Multi-word anagrams". A limit on the #anagrams is used to limit
  computation.
- Now that our anagram implementation doesn't have the old "single-word-only"
  limitation, make it the first column in the Anagrams tab, relegating
  Nutrimatic (slower and requires Internet connectivity) to the second column.
- In the Charades tab too, include multi-word anagrams. But use a small limit
  for #anagrams, and disallow substrings (only enforced for 2-word anagrams)
  as they are convered by other charade possibilities.
- When reading an Exolve file, set minpop to 0 (as there may already be
  entries below the default popularity threshold).

### Version: Exet v0.65 December 15, 2021

- Make the "Do not force symmetry" option sticky. Previously, it applied
  to just the next bar/block change. If someone's likely to break symmetry,
  they are likely to do that across a puzzle rather than just at a few cells,
  so for them the old way was painful. Make this option stick with the specific
  crossword (so that for a new crossword we default to enforcing symmetry).
- Use a new revision type (for the above option, for example) called
  REV_OPTIONS_CHANGE.

### Version: Unnumbered minor bug-fix December 10, 2021

- Increase the lag tolerance for input when looking at clues. Especially
  enum changes need more time than 400 ms!

### Version: Unnumbered minor bug-fix November 30, 2021

- Each exolve-question needs to include any specified enum (bug-fix).

### Version: Exet v0.64 November 22 2021

- Add support for trying to get constrained pangrams (pangrams over
  a subset of cells).
- Tweak Autofill/Pangram algorithm/scoring.
- Add option to "Loop till pangram"
- Bug-fix: saving as Exolve without solutions was not clearing out
  definition markers.
- Tweak "proper-noun" hack to exclude words like X-ray that begin with
  a capital letter but have a hyphen right after it.
- Do not carry over autofill-pangram settings across puzzles.

### Version: Exet v0.63 November 9 2021

- Add an option to "try reversals" for grid-fills and autofill.
- The option is set to false by default for 2-D grids and true for 3-D grids.
- In auto-fill, when "try reversals" is true, show the number of lights
  reversed.
- Implement reversals by using negative lexicon indices (this required
  a minor update to Lufz, to ensure the entry at lexicon[0] is a useless
  empty string.
- Reversed fills are placed in priority *after* all unreversed ones.
- Some tricky code to get light-filling and grid-fill-suggesting and reversals
  behave correctly in the presence of linked clues, including those where some
  last-cell == next-first-cell-hence-skipped, and "snake"s ending on the same
  cell.
- When accepting a reversed grid-fill for a linked group, for example, you
  have to first reverse the order of the linked group, and then reverse
  each light in the group.
- Bug-fix: updating displayed clue lables when reversing has to take dir
  suffixes into accoung, can't just map numbers.
- Bug-fix: in the clue lists, sort clues by number.


### Version: Exet v0.62 November 7 2021

- Bug-fix: Setting/removing light-level colours/ninas was broken.
- Bug-fix: Grid changes and light reversals were not dealing properly
  with light-level colours/ninas.
- Avoid saving state when there is an error.

### Version: Exet v0.61 November 5 2021

- When a light is reversed, its existing clue is lost. Update the README to
  say this (instead of the misleading statement that was previously present,
  saying "reverse of reverse = original"). Add confirmation for reversals
  when a light has already been filled or when the light is part of a linked
  group.

### Version: Exet v0.60 November 3 2021

- Add support for creating 3-D crosswords.
- Add support for reversing lights.
- Bug-fix: viablots and darkness were not getting centered in non-square cells.
- Add the 3-d vertical direction to the connectivity-checking algorithm.
- Bug-fix: in 3-D, when the "darkness" square sits atop a dark background
  cell-square (as opposed to a large grid-sized background), stop the click
  event from propagating.
- Simplify the code for linked-clue creation by always requiring the direction
  suffix explicitly.
- Show a helpful message when auto-fill fails, suggesting reducing constraints.

### Version: Unnumbered quick-fix

- The "stop after 5 reloads" was not really doing what it intended, removed.

### Version: Exet v0.59 October 31 2021

- Add support for 3-D crosswords. Right now, the support only is for loading
  already drafted puzzles. Will add better and lots more support soon.
- When there is a bug that leads exet to reload repeatedly, it's hard to
  debug. Stop after 5 reloads now.
- Minor bug-fix for the research tab (reload the indicators research link
  when the clue has changed, even in some corner cases that were missed).

### Version: Exet v0.58 October 18 2021

- If you modify the enum part in the clue to something that indicates a
  multi-word phrase (for example, by changing "(10)" to "(4,6)") then the
  grid-fill suggestions will now be reordered to prefer entries that match the
  implied punctuation, i.e., the presence of interword space/dash/apostrophe
  characters.
- Ditto for the list of rejected entries shown in purple.

### Version: Exet v0.57 October 8 2021

- Disable Exolve's fancy printing (as it does not work on the Exet screen).
- Add "pulished crosswords" (cryptics.eigenfoo.xyz) resources:
  - indicator lists
  - look up definitions that other setters may have used
  - look up cryptic indicators (from your clues) that other setters may
    have used.

### Version: Exet v0.56 September 16 2021

- Grid-fill suggestions that are seemingly not viable were simply not
  shown earlier. With this change, they get shown, but below the viable
  suggestions, and with a distinctive purple background. This is to
  help the use-case of setters designing the grid and doing the grid-fill
  simultaneously (as they can potentially modify the grid to turn a
  non-viable entry that they really like into a viable entry).
- Show tool-tips in addition to the distinctive backgrounds to identify
  viable and non-viable entries.
- Do not stop pruning fill suggestions after the current state is determined
  to be non-viable.

### Unnumbered minor tweak

- Make saved file names actually be \*-with-solutions.html and
  \*-sans-solutions.html (as had already been intended from v0.54).

### Version: Exet v0.55 September 9 2021

- Deal with missing/hidden annos in loaded Exolve files properly.
- When patching up clues formats for an exolve file, do all of them
  together.

### Version: Exet v0.54 August 25 2021

- Make clues and clue linkages survive grid changes (with renumbering
  as needed) if their constituent cells have remained intact.
- Rename tab to 'Edits, Sounds' to avoid the speaker emoji.
- Allow creating .PUZ even when there are linked clues.
- Rename '-solved.html' and '-unsolved.html' to '-with-solutions.html'
  and '-sans-solutions.html' respectively.
- Show grid warnings in red in Analysis.
- Add a grid warning in Analysis if there are lights that have too
  many unches in a blocked grid.

### Version: Exet v0.53 August 21 2021

- When getting pronunciations, even if you've found something, still
  look for alternatives by splitting on space/hyphen.
- Hide the postscript section if present, but show it while
  "Other Exolve sections" is being edited.
- Show some space between rows of alternatives in xet-edits, unifying
  with xet-charades.

### Version: Exet v0.52 August 10 2021

- Bugfix: make the param input area in charades/edits/homophones/Spoonerisms
  show wordplay candidates for manually entered phrases even when there is
  currently active light in the grid.

### Version: Exet v0.51 August 10 2021

- Bugfix: in getPhones() don't limit getLexChoices() to one result
  (but still have a limit of 5, guarding against wanton use of wildcard ?s
  in user-entered phrases in the UI).
- Bugfix: set noProperNouns to false in getPhones() and in checking
  preflex/unpreflex.

### Version: Exet v0.50 August 9 2021

- When getting pronunciations of a phrase, split of hyphen if present,
  if there is no space in the phrase.
- Call getPhones() only once when we have to get both homophones and
  Spoonerisms.
- Create Spoonerisms from non-vowel spans beyond the second one too!
- Minor tweak to Spoonerisms: after you have lists of Spoonerisms as
  well as homophones, delete any Spoonerisms that are also homophones
  (this can happen with the swapped parts in the Spoonerism have
  the same sound).

### Version: Exet v0.49 August 7 2021

- Update the lexicon to a new version, adding CMUdict pronunciations.
- Add Homophones and Spoonerisms!
- Rename the "Del+subs" tab to "Edits + &#x1F56A;" and make it show
  both edits (substitutions, insertions, deletions) as well as homophones
  and Spoonerisms.
- To the tops of charades, edits, and homophones/spoonerisms sections,
  add a text input field where you can make changes to the entry, possibly
  to try out alternatives. Hitting escape in the field will restore the
  value taken from the grid.
- Sort the Edits results by a form of edit distance (substitutions count
  for max(plus-length, minus-length)).
- Minor code-cleanup (more semicolons, mostly).

### Version: Exet v0.48 August 1 2021

- Add deletion/insertion/substitution wordplay candidates in a new tab.

### Version: Exet v0.47 July 9 2021

- Bug-fix: When setting preferred/not-preferred words, look everywhere
  in the lexicon, not just beyond the current popularity threshold.
- Respect "no enums" when saving as .puz.
- Minor css tweak.

### Version: Exet v0.46 June 15 2021

- Bug-fix: When showing a question for editing, quotes in the question
  were dealt with badly.

### Version: Exet v0.45 June 1 2021

- Bug-fix: Marking the def-part (or any other special formatting) in a clue
  was broken when the clue contained quotes.

### Version: Exet v0.44 May 14 2021

- Bug-fix: Ctrl-q/Q should not clear nina cells.

### Version: Exet v0.43 May 12 2021

- Expurgated some crap from the lexicon.
- Split words on "—" too when analyzing annos.

### Version: Exet v0.42 April 26 2021

- Bug fix: when detecting whether selection is part of the insides of an HTML
  tag take into account the possibility of "<<" (often used in annos).

### Version: Exet v0.41 April 23 2021

- Bug-fix: for non-square grids, automagic block-creation had a bug (was
  swapping  w/h incorrectly).

### Version: Exet v0.40 April 13 2021

- Bug-fix: The clue linking/unlinking panel had become invisible with some
  recent changes.
- Make some of the other Exolve sections (exolve-option, for one) available
  through a new Edit menu option. Make this feature check the added sections
  thoroughly by parsing them into a temp puzzle and reporting any errors found.
- Add an Edit -> Preferences menu option, and add the option there to
  enable/disable spellchecks in clues/annos.

### Version: Exet v0.39 April 11 2021

- Allow adding/editing the following sections/features: preamble, explanations,
  question, nina, colour.
- For nina and colour, show a panel where you can modify the following: whether
  the cell or the light is added, which colour to use.
- Also add an edit menu option to clear all cell markings (circles, prefills,
  ninas, colours).
- Modify the Edit menu to accomodate all the above options, using grouped
  submenus.
- For preamble, explanations, question, you edit in a separate panel, but you
  can see the results in the appropriate section rendered as you type (which
  is useful if you're using HTML tags).
- Make the border of all the "modal" panels be green (chocolate in the case
  of fill entries to avoid). Make the text in preferred/avoidable fill choices
  be green/chocolate respectively.
- Make the modal panels get dismissed if the Esc key is pressed inside them
  (in addition to clicks/typing anywhere outside).
- Make "clear this" and "clear all" not clear ninas.
- In the background sweep to weed out light-fill choices using autofill,
  look at more candidates per light (we were too pessimistically determining
  that no fill choices were possible, in some cases). Haven't really noticed
  any reduction in UI responsiveness with this, but that is the concern, as
  this examination locks up the CPU in spurts.

### Version: Exet v0.38 April 4 2021

- Bugfix: update the storage available/free numbers on the "Open" menu after
  deleting any old revisions through "Manage local storage."
- When extracting indicator words from annotations (for clue analysis),
  ignore words containing HTML tags (as they are likely to be fodder).
- Add a call to maybeShowFormat() when there is any input in the clue/anno.
  Just relying on selectionchange is apparently not enough for some corner
  cases.
- Sometimes there is no selected text (in the clue or anno) in some corner
  cases, where there is an active cursor, but there is still a separation
  between the anchor and focus offsets. Use selection.type != 'Range' to
  catch this case (and not show formatting buttons).

### Version: Exet v0.37 March 29 2021

- Make "try to get a pangram" *actually* work. Now it does, most of the time.
  - Use letter rarities (in addition to cell viabilities) to decide which cell
    to fill next, when looking to get a pangram.
  - Add a score boost for rare letters, when looking to get a pangram.
- When Autofill finds a pangram, declare that boldly, on the Autofill panel.
- Make beam search faster by using a heap instead of an array, for storing the
  current beam. The "double heap" needed for top-k-with-extract-max is
  implemented in the ExetDher class.
- Show Autofill progress in terms of individual cells as well (in addition to
  fully filled lights).
- Set default min-popularity down to 80%ile instead of 85.

### Version: Exet v0.36 March 22 2021

- Slight tweaks to how title/setter/preamble get blurred when overlapping the
  current clue:
  - Make the blur colour closer to white.
  - Turn off spellcheck on title/setter/preamble (also clue/anno/copyright,
    while we're at it), so they don't show a squiggly underline for the
    inevitably out-of-dictionary words making up setter/title etc.
  - Make overlap detection take into account the possibility  of format buttons
    appearing atop the clue.
  - Add hover-text to blurred elements ('Click to make visible').

### Version: Exet v0.35 March 21 2021

- Follow-up tweaks/fixes to the new formatting UI.
- Fixes for narrow layouts:
  - Limit the width of the format preview panel so that it does not get cut.
  - Exolve v1.09 has already made long clue+anno panels get a vertical scroll
    bar.
  - When the clue panel overlaps with title/setter/preamble, colour them
    gray to reduce clutter. Clicking on them will restore them (as it
    would hide the current clue, a change pushed out in Exolve v1.09 for
    setter/preamble -- was already the case for title).
- After smart-formatting, continue to show the selection as highlighted (this
  requires a bit of book-keeping to track changes needed to the selection after
  formatting, now implemented).
- Since this continues to activate the smart-editing buttons, order the buttons
  so that the same type is likely to show up in the same spot. Specifically,
  for b/i/u/s/def, the do/undo buttons now show up in the same spot.
- In the format preview panel, show the selected text highlighted.

### Version: Exet v0.34 March 19 2021

- Add some convenient "rich" formatting UI for clue/anno. When you
  select some text in the clue/anno, you get format buttons as well as
  keyboard shortcuts that let you set/unset the following:
  - Clue: def, italic, clear
  - Anno: italic, bold, underline, strikethrough, toggle-case,
    alternates, clear
- The implementation has some minor idiosyncrasies, noted in README.md.
- Bug-fix: show changes to anno HTML immediately in the clues list.
- Do not allow adding junk text after the enum in the clue.

### Version: Exet v0.33 March 13 2021

- Move the min popularity score threshold setting to a more prominent
  place (along with the "disallow proper nouns" setting), above the
  clues table (reduce the width of the rarely-used scratch pad to
  accommodate).
- Set default min popularity to 85%ile instead of 0.
- Clean up the code, limiting exet.html to 80 columns.

### Version: Exet v0.32 March 6 2021

- Keep track of clues in [DRAFT] mode, which is the default for a new grid
  or a cleared light. A [DRAFT] button is shown when editing the current
  clue, and it can be clicked to toggle draft mode for that clue. Clues in
  draft mode also get their clue number shown in gray in the list of clues. 
- The "Save" menu shows warnings when the crossword has unfilled lights or
  has clues still in draft mode.
- Some other minor tweaks.

### Version: Exet v0.31 February 26 2021

- Add menu entries to (1) save entire local storage revision history to a file,
  and (2) merge revision history from a file saved like this. Useful for
  back-up as well as transferring to a different computer.
- Make puzzle id visible under the grid.
- Add exolve-maker sections to puzzles saved as Exolve.
- Recover enums from loaded Exolve files where enums have been suppressed using
  asterisks.
- Bug-fix: revision wasn't getting saved after fillLight()'s grid-fill change.
- Bug-fix: when reading an exolve file with missing clues/enums, updatePuzzle()
  was getting too soon—before `otherSections` had been set.
- Add several new reference lists as well as the Onelook dictionary.

### Version: Exet v0.30 February 15 2021

- A recent Chrome update makes the cursor jump to the start after a
  clue span's innerText is set. Work around that by saving the cursor
  position and restoring it.
- Bug fix: new blank puzzles were getting prefix/suffix carried over
  from the last exolve file loaded. Reset them to blank.

### Version: Exet v0.29 February 11 2021

- CSS tweaks to get things to look OK in Firefox.

### Version: Exet v0.28 February 10 2021

- Add support for printing/saving as PDF.
- Minor CSS tweaks.

### Version: Exet v0.27 January 22 2021

- Add support for linked clues. You can create linked clues and you can
  break up an existing group of linked clues. The interface for these actions
  is brought up by clicking on the clue number of the current clue above the
  grid.

### Version: Exet v0.26 January 20 2021

- Allow individual "Toggle block/bar" actions to temporarily suspend symmetry
  enforcement.
- Do not clutter up Exolve's local storage by saving state there (Exet
  revisions anyway save state).
- Slightly increase the weight of grid fullness in autofill.

### Version: Exet v0.25 December 18 2020

- Actually use iso-8859-1 encoding (as required by the format) for .puz files.

### Version: Exet v0.24 December 15 2020

- Bug fix in saving .puz: circles section header (GEXT) wasn't getting written.
- Avoid fancy quotes/emdash/ellipsis when saving as .puz.
- Saving options added:
  - Skip enums
  - Specify URL prefix for exolve files.

### Version: Exet v0.23 November 19 2020

- Add an Exet > Analysis tab. Clicking on this shows an analysis of the
  grid, the grid-fill, and the clues.
  - The analysis catches things like consecutive unches in the grid,
    repetitions of words in clues, etc. It can be sliced by All/Across/Down
    clues.
  - The "anno" stats try to enmerate various clue types. Unfortunately,
    there's no widely accepted  standard for specifying annos that I know of.
    So, these stats are biased towards parsing how *I* specify annos, for now.
    If you want this to be useful, please mimic my anno style :-) or give me
    better ideas.
  - Stats are shown as bar graphs. Hovering over the bars shows details
    (for example, the specific clue numbers that have that stat value).
- Alert instead of console.log(), on unsupported grids such as diagramless ones.
- Consolidate dictionaries under a single tab. Add Chambers.
- Move anagrams and alternations to separate tabs. And to the alternations tab,
  add reversed alternations as well.
- Show an alert confirming that widget code has been copied to the clipboard,
  when the user clicks on the menu options for that.
- Add the puzzle title to downloaded file names.
- Slightly reduce the probability of automagic blocking not adding a block at
  all to a row/col span.
- When creating the very first grid (or otherwise having no previous grid to
  load), add automagic blocks to chequered templates.
- Change default puzzle title to just "Crossword" instead of "Exet Crossword."

### Version: Exet v0.22 October 23 2020

- Argh, roll-back the cache-busting in v0.21. Had jumped the gun because
  v0.20 version-check was seemingly not working, but had never actually
  pushed it to serving!

### Version: Exet v0.21 October 23 2020

- Add a cache-busting random query string to the version-check request.
- Reduce version-checking frequencey from 10min to 30min

### Version: Exet v0.20 October 23 2020

- Minor style changes (avoid red/blue text in preflex panels, color the Pause
  button reddish in the autofill panel, etc.).
- Allow restricting to top k words by popularity.
- Correctly set preflex settings in the autofill panel, after they change.
- After clicking 'Start' in autofill, let UI update before starting
  computations.

### Version: Exet v0.19 October 20 2020

- Bugfix: unpreflex update was buggy.

### Version: Exet v0.18 October 19 2020

- Improve beamsearch scoring: essentially use sum of log probs, treating
  each cell viability as an independent probability. But add a heavy boost
  for completed fraction.
- With the improved scoring, preflex fills is working much better now,
  after some more changes in this version: use a preliminary phase where
  we just try to place each preflex entry somewhere.
- "Try to get a pangram" is not really working. Take it out of scoring
  and just move to using some heuristics. Will try to improve later.
- Add a file called exet-version.txt and enable periodic version checking,
  along with a prompt to reload to update older versions.

### Version: Exet v0.17 October 19 2020

- Turn off chosing entire lights in the autofill beam search for now.
  It works much better like this for American-style grids and for
  barred grids.

### Version: Exet v0.16 October 18 2020

- Add autofill using beam search.
  - Current best candidate is displayed as we go along
  - Alternate between making choices for lights vs cells (lights every
    4th step)
  - Try to prefer any "preferred words/phrases" provided by having an
    initial phase where we try to make choices for lights compatible
    with some preferred words. Note that preferred words appear ahead
    of other in computed lists of choices.
- Add "undesired fills"
- Add option to allow/disallow proper nouns.
- Apart from passing "clear curr" and "clear all" to Exolve, also
  take the implied actions in Exet.

### Version: Exet v0.15 September 30 2020

- In "add automagic blocks", NYT-style grids created were mostly leaving
  long full-length column lights with no blocks in the 2nd and 3rd
  columns. Made a couple of changes to reduce that (increased probability
  of creating a block when there is only one choice in a row/col, and
  alternate between rows and cols).

### Version: Exet v0.14 September 29 2020

- Add the ability to specify a set of words/phrases (up to 100) to prefer
  for filling the grid (referred to below as "preflex").
- The preflex is saved in the revisions. If you save to an exolve file and
  you load that file later, the preflex is taken from the last revision.
- The preflex can be modified at any time. A status message shows how many
  words it has and how many of those are used in the grid.
- Remove words already used in the grid from suggestions for other lights.
- When editing the enum, if you make a mistake and provide an enum that
  does not add up to the right number of cells, the previous buggy behaviour
  was to reset it to "(#)" (with # being the total number of cells). Now
  fixed to reset it to whatever it was, before getting mangled (so, we do
  not turn something like "(1,8)" into "(9)" when we accidentally edit it.

### Version: Exet v0.13 September 26 2020

- Add options to "add automagic blocks" (with randomization). This can be
  checked/unchecked when creating a new blank puzzle (checked by defualt) and
  can also be invoked at any time from the Edit menu.
- If the starting point is an American-style blocked grid (every white
  square is checked across as well as down), then that property is maintained.
- Else if the starting point is a British-style blocked grid (chequered,
  and no consecutive unchecked cells), then that property is maintained.
- Display across and down clue counts.

### Version: Exet v0.12 September 24 2020

- Add "Manage storage" menu option.
- When selecting puzzle IDs and revisions, fix the non-intuitive behaviour
  that we had where you could select a row and still hovering over another
  row would highlight it in green.
- Show sizes used for all puzzles as well as total storage used/free.

### Version: Exet v0.11 September 20 2020

- Do not show "deadend" light choices in magenta anymore. We now load
  all possible light choices and weed them out, so the deadends list
  might become too long.
- Show a flashing viablot-like indicator at the bottom right just under
  the grid when Exet is doing a sweep to weed out non-viable grid-fill
  suggestions.
- Show puzzle titles in the dialog to open a previous crossword.
- Use a grid-cell-based viability value directly, using the # of possible
  letter choices, instead of deriving it from a light-based scheme.
- If light choices for a light are exactly the same as its last set,
  after some part of the background sweep, do not change the innerHTML
  of the light choices box (to avoid losing clicks).
- Display the current lexicon id.
- When an unfilled grid cell has exactly one possible choice, show
  that forced letter in gray.
- Add a control ('=', also in the Edit menu) to accept all forced letters
  shown.
- Lots of changes to the background sweep to compute viability and to
  update grid-fill suggestions:
  - Do some look-ahead in the current clue.
  - Chunk all the work better to make the UI responsive.
  - Do not consider filled cells/lights (they might have been filled
    out-of-lexicon).
  - Limit the # of light choices looked at.
  - End the sweep when some unfillable cells are found (rather than
    continuing and marking all remaining cells unfilled).

### Version: Exet v0.10 September 19 2020

- Mainly CSS changes, make the panels not move around, limit scroll bars, etc.
- Scroll to the current clue in the clues list.

### Version: Exet v0.09 September 18 2020

- Bug-fix: strip any newlines entered in clue/anno/title/setter/copyright.

### Version: Exet v0.08 September 17 2020

- Remember what was open in the "inds" tab when updating the puzzle,
  and return to that if the inds tab is the current tab.

### Version: Exet v0.07 September 17 2020

- Handle searching for anagrams natively now. So, charades also include
  anagrams and the composite anagram panel now does not use Nutrimatic.

### Version: Exet v0.06 September 17 2020

- Added a tab to show candidate charades and containers. Had to make it
  do its work in throttled chunks.

### Version: Exet v0.05 September 16 2020

- Replace the Composite Anagrams iframe with a more native
  implementation similar to http://martindemello.net/wgn.html (except
  with added Nutrimatic anagrams of the unused and extra parts).

### Version: Exet v0.04 September 15 2020

- Add a url param called newgrid. If set to 'blank' and there is no
  previous grid, start with a blank 15x15 grid instead of a blocked one.
  the exet.html?newgrid=blank URL will be useful for new users who might
  look to create US-style (non-"chequered") blocked grids.

### Version: Exet v0.03 September 15 2020

- Persist scratchpad contents across edits.
- Don't reload a tabbed iframe if the param does not change.
- Make the displayed URLd for tabbed iframes be links that
  open in a new tab.

### Version: Exet v0.02 September 14 2020

- Use icons for new blank grid templates.
- Add a "composite anagram" link, but pack it into the anagrams/alternations
  tab. Also generalize the tabs to allow packing more links.
- Add target="\_blank" to all links in about-exet.html (as it is shown in
  an iframe).

### Version: Exet v0.01 September 13 2020

- localStorage might contain junk for a website (as I discovered when I
  hosted on my github site). Need to parse the stored value to check if
  it's an Exet saved revision.

### Version: Exet v0.00 September 13 2020

- First check-in. Exet aims to be a state-of-the-art free open source
  web app for creating crosswords.


