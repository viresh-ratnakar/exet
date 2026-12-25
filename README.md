# Exet

## A web app for crossword construction

#### Version: Exet v1.11.5, December 24, 2026

#### Author: Viresh Ratnakar

Exet is free, open source software for setting crosswords.
You can use Exet from my serving site:

- English: [exet.app or https://viresh-ratnakar.github.io/exet.html](https://exet.app).
- Hindi: [https://viresh-ratnakar.github.io/exet-hindi.html](https://viresh-ratnakar.github.io/exet-hindi.html).
- Portuguese (Brazilian): [https://viresh-ratnakar.github.io/exet-brazilian.html](https://viresh-ratnakar.github.io/exet-brazilian.html).

You can also download and use/serve your own copy of the software. For that,
you need files from this repository as well as a few files from
[Exolve](https://github.com/viresh-ratnakar/exolve), the companion software
that enables interactive crossword solving in a browser.

These are all the files needed from this repository:

- [`exet.html`](exet.html),
- One set from the following word list files should be used:
  - English ("Lufz" word list):
    - [`lufz-en-lexicon.js`](lufz-en-lexicon.js),
    - [`lufz-en-lexicon-stems.js`](lufz-en-lexicon-stems.js),
  - English ("Nediger List" word list):
    - [`nediger-list-part-1.js`](nediger-list-part-1.js),
    - [`nediger-list-part-2.js`](nediger-list-part-2.js),
    - [`nediger-list-stems.js`](nediger-list-stems.js),
  - Hindi ("Lufz" word list):
    - [`exet-hindi.html`](exet-hindi.html),
    - [`lufz-hi-lexicon.js`](lufz-hi-lexicon.js),
  - Portuguese (Brazilian) ("Lufz" word list):
    - [`exet-brazilian.html`](exet-brazilian.html),
    - [`lufz-pt-br-lexicon.js`](lufz-pt-br-lexicon.js),
- [`exet.js`](exet.js),
- [`exet-grid-edits.js`](exet-grid-edits.js),
- [`exet-autofill.js`](exet-autofill.js),
- [`exet-analysis.js`](exet-analysis.js),
- [`exet.css`](exet.css),
- [`exet-lexicon.js`](exet-lexicon.js),
- [`exet-storage.js`](exet-storage.js),
- [`about-exet.html`](about-exet.html),
- [`exet-version.txt`](exet-version.txt),
- [`no-unches.png`](no-unches.png),
  [`t-unches.png`](t-unches.png),
  [`l-unches.png`](l-unches.png),
  [`tl-unches.png`](tl-unches.png),

(The `exet-test-*.html` pages and `exet-test-common.js` are only for testing:
you do not need them to run Exet. See
[Exet coding and testing](#exet-coding-and-testing).)

And here are the files needed from Exolve:

- [`exolve-m.css`](https://raw.githubusercontent.com/viresh-ratnakar/exolve/master/exolve-m.css),
- [`exolve-m.js`](https://raw.githubusercontent.com/viresh-ratnakar/exolve/master/exolve-m.js),
- [`exolve-from-puz.js`](https://raw.githubusercontent.com/viresh-ratnakar/exolve/master/exolve-from-puz.js).
- [`exolve-to-puz.js`](https://raw.githubusercontent.com/viresh-ratnakar/exolve/master/exolve-to-puz.js).
- [`exolve-from-ipuz.js`](https://raw.githubusercontent.com/viresh-ratnakar/exolve/master/exolve-from-ipuz.js).
- [`exolve-to-ipuz.js`](https://raw.githubusercontent.com/viresh-ratnakar/exolve/master/exolve-to-ipuz.js).
- [`exolve-exost.js`](https://raw.githubusercontent.com/viresh-ratnakar/exolve/master/exolve-exost.js).

Exet comes with a permissive MIT license. The full license notice is provided in
the [`LICENSE`](LICENSE) file as well as reproduced at the bottom of this file.

Exet has no library/package/software dependencies. You should be able to use it
from any modern browser. The experience may not be great on smaller screens like
phones, though. I would recommend using Chrome or Firefox on a desktop or laptop
computer, with Page zoom set to fill up your screen (125% for my setup).

Exet saves all revisions of all crosswords that you work on, in the browser's
local storage (you can back up all of Exet's local storage into a file). Exet
never sends your crosswords to wherever it might be getting served from.

You can download the crosswords that you create with Exet in the
[Exolve](https://github.com/viresh-ratnakar/exolve) format, in the .puz/.ipuz
formats, and as PDFs. You can also grab embeddable HTML code for adding your
crossword to any web site or blog, using Exolve (but see the
[known caveats in the Exolve
documentation](https://github.com/viresh-ratnakar/exolve#exolve-widget)).

In late 2025, I set up a free, no-strings-attached crossword hosting
service called [Exost](https://xlufz.ratnakar.org/exost.html). You can upload
crosswords to it from its own site, or from Exolve Player, or from Exet.

As of now, Exet only suggests English, Hindi, and Portuguese (Brazilian).
I'll add support for more languages over time.

I welcome [bug reports and feature
requests](https://github.com/viresh-ratnakar/exet/issues/new).
You may contact me via email too, at [viresh@exet.app](mailto:viresh@exet.app).
There's also a discussion group for the community:
["Exolve-Exet-Etc"](https://groups.google.com/g/exolve-exet-etc).

If you use Exet and like it, please consider posting links to it and/or writing
reviews, to help spread the word.

## Word List, aka, Lexicon

For English, Exet provides two word list options that you can switch between
(and it remembers your choice and sticks with it). You can do this from the
"Word list" setting shown under the grid.

### English: Lufz

The "Lufz" list of English words used by Exet for providing grid-fill
suggestions is a modified version of the "UKACD" words list, which comes with
its own copyright notice that is reproduced near the bottom of this page. I made
the following modifications to the UKACD words list:

- Added a variety of words, idioms, proverbs collated from several web
  sources.
- Replaced all accented characters with non-accented ones.
- Deleted all punctuation characters other than spaces, hyphens, and
  apostrophes.
- Removed lots of swear words and offensive words.
- Attached a popularity score to each word/phrase using a
  dump of all of Wikipedia's English-language articles.
- Attached pronunciations (when available) using CMUdict.
- Created an index of the lexicon suitable for use by my JavaScript
  code. Source code for the last few steps is available in my
  [Lufz GitHub repository](https://github.com/viresh-ratnakar/lufz).
- I also added stemming info and regional spelling variants. Stemming info
  is added using the Porter2 algorithm implementation in
  [wink-porter2-stemmer](https://github.com/winkjs/wink-porter2-stemmer)
  (but I added many more stemming overrides). Details are in the Lufz README
  file.
- I have been periodically updating the lexicon, adding words and
  phrases scoured from various web sources, and from 99-scoring entries
  from "Nediger List".

This list is sorted by popularity in Wikipedia, and the rank of an
entry reflects its popularity (1 = highest).

### English: Nediger List

In June 2026, I added support for an additional word list, the
["Nediger List"](https://codeberg.org/bewilderingly/Nediger-list),
that now has 348,311 entries that were manually curated and scored by
Will Nediger. I have not added or removed anything from this list (and
will continue to update it periodically to keep it sync with its source).

I have updated the scores used in this list. The original scores were from
this set and with these semantics (paraphrased from Will Nediger's notes):

- 25 (entries to use only if absolutely necessary)
- 49 (entries that are likely too racy for many mainstream venues),
- 51 (entries that can be used in most circumstances),
- 99 (for up to 7 letters, entries that are very easy and/or inferable, and for 8 or more letters, entries that would be considered assets in many venues).

In the version used by Exet, the entries are secondarily sorted by popularity
of occurrences in Wikipedia's English-language articles (using a process
similar to the one that I use for Lufz). The scores have been augmented by
a decimal component (e.g., 51.42845) that captures the popularity ranking.

### Hindi

The Hindi "Lufz" lexicon, including popularity scores and pronunciations, is
taken from
[Verma et al. (2020) Shabd: A Psycholinguistic Database for Hindi.
(submitted).](https://osf.io/fygme/)

### Portuguese (Brazilian)

The Portuguese (Brazilian) "Lufz" lexicon was assembled from the following sources:

- The entries come from
  [Dictionary collection in Portuguese (pt-BR)](https://github.com/fserb/pt-br)
  by Fernando Serboncini. Its MIT License is copied below.
- Pronunciations are taken from
  [dicionario-fonetico](https://github.com/iwmo/dicionario-fonetico),
  which is derived from the
  [Common Orthographic Vocabulary of the Portuguese
  Language](http://www.portaldalinguaportuguesa.org/index.php?action=fonetica&act=list).
- I trimmed away some swear words (using my English exclusion list).
- I added importance score using occurrences in Portuguese Wikipedia.
- The lexicon was huge, so I retained only entries that I found at least 1 occurrence for
  in Wikipedia.

### Using `exetLexicon` in other apps

The `exetLexicon` JavaScript object can be set up in other apps too,
by loading two script files.

- One of these word-list-specific sets of files:
  - [`lufz-en-lexicon.js`](lufz-en-lexicon.js),
    [`lufz-en-lexicon-stems.js`](lufz-en-lexicon-stems.js)
  - [`nediger-list-part-1.js`](nediger-list-part-1.js),
    [`nediger-list-part-2.js`](nediger-list-part-2.js),
    [`nediger-list-stems.js`](nediger-list-stems.js)
  - [`lufz-hi-lexicon.js`](lufz-hi-lexicon.js)
  - [`lufz-pt-br-lexicon.js`](lufz-pt-br-lexicon.js)
- [`exet-lexicon.js`](exet-lexicon.js)

This provides functionality such as getting anagrams, homophones, spoonerisms,
and words/phrases matching a pattern.

### User-specified custom word lists are *not* supported (*but*):

Exet is a webapp. Most of the memory usage comes from the large lexicon and
supporting indices (for word look-ups, anagrams, pronunciations, etc.).
Allowing users to point to a word list file of their own and have that be used
instead of Exet's default lexicon *is* possible, in theory. It would bring in
a whole bunch of additional complexity. Like, using `indexedDB` to store the
base lexicon and variants, so that the user can switch between lexicons.
Like, adding background workers to "prepare" a new word list before it can
be used, which would involve building indices, borrowing pronunciations from
the base lexicon where possible, etc.). I did go down this path and was about
60% done, before deciding to abandon it, in September 2025. I abandoned that
path primarily because of the substantial additional complexity (without
commensurate pay-off, in my opinion).

You can use the "preferred fills" feature as a substitute for full custom
word lists: just load your custom word list as the list of preferred fills,
and then set the minimum popularity threshold to 100% (which will prevent
any words outside the preferred fills list from getting suggested or used
in autofill). The only limitation is that you're limited to 50,000 words
(which is probably sufficient for most users).

Just like "Nediger List", I can add support for loading other word lists by
processing it myself, creating indexed lexicon file(s) to load, and providing
an option in the "Word list" menu. If you know of a suitable candidate, please
let me know. I'll only do this for open-source lists with MIT Licenses or
similar.

## Crossword construction walk-through

To use Exet, you simply open a link to `exet.html`, such as [this one on
my site](https://viresh-ratnakar.github.io/exet.html), in a browser.

The first time you open Exet, it might take a few seconds to load, as it fetches
a large (25 MB for English) lexicon file.

After it loads, your browser screen should look something like this:

![Screeshot of Exet upon starting up](starting-screenshot.png)

Normally, Exet would start with the last crossword that you were working
on. When you open Exet for the very first time, it creates a 15x15
blocked grid of the "Commonwealth" variety (i.e., a standard chequered grid,
as opposed to a U.S.-style grid where each square is doubly checked), with
blocks added "automagically" (see below). You can pass a URL option to default
to a completely blank grid as the first grid it creates:
[exet.html?newgrid=blank](exet.html?newgrid=blank). You can always use the
menu to create a "New" grid of the sort you need.

There are three phases in crossword construction:

- Constructing the grid
- Filling the grid
- Providing the clues

Of course, setters often go back and forth and can overlap the phases (and Exet
certainly lets you do that). But a walk-through of Exet is perhaps best done by
separating out and describing these three phases individually.

For a demonstration of some of these steps, please check out this short,
introductory [tutorial video on YouTube](https://youtu.be/pDJ7bkImbWk),
made by Debsamita Basu.

### Constructing the grid

The "New" menu allows you to start with several "new grid" options (many of
them use "automagic" block/bar addition, which is explained in detail later).
Each option uses the grid size that you enter in the menu (the barred and 3-D
options have their own size inputs), and a **Unique ID** for the new crossword.
The ID is an alphanumeric string that must begin with a letter. Exet suggests a
random one, but please change it to something meaningful, so that you can
recognize the crossword later: it becomes the `exolve-id` of the puzzle, and
Exet uses it to keep track of the crossword's saved revisions in your browser,
and to list it in the "Open" menu. Use a different ID for every crossword.

- New US-style doubly checked grid (with blocks added)
  - This creates a U.S.-style crossword (each square is doubly checked), with
    blocks added automagically to create a reasonable grid. You can always
    edit it further by adding or removing blocks or using the
    add-automagic-blocks Edit menu option.
- New blocked lattice grid (with blocks added)
  - This allows you to create one of four variants of a chequered grid, with
    blocks added automagically to create a reasonable grid. You can always
    edit it further by adding or removing blocks or using the
    add-automagic-blocks Edit menu option. This is the standard blocked grid
    type used in "commonwealth" puzzles (i.e., non-U.S.-style).
- New blocked lattice grid (no added blocks)
  - This allows you to create one of four variants of a chequered grid, with
    no further blocks added. You can add blocks to such a grid manually or
    automagically at any later point in time.
- New blank grid (add blocks/bars later)
  - This is a completely blank grid to which you would manually add blocks
    or bars (or both). A sub-menu lets you choose whether you want the grid to
    be a U.S.-style puzzle without enums.
- New barred grid
  - A new barred grid is created, with automagically added bars. You can always
    edit it further by adding or removing bars or using the add-automagic-bars
    Edit menu option.
- New 3-D grid
  - A new 3-D grid is created. In a 3-D grid, there are multiple "layers," with
  "down" clues running through the layers and "across" and "away" clues within
  the layers. You specify the *Width* (the length of "across" lights), the
  number of *Layers* (the length of "down" lights), and the *Depth* (the length
  of "away" lights, i.e., the number of rows in each layer). All three have to
  be positive odd numbers. (Internally, a 3-D grid is a 2-D grid whose height
  is Layers &times; Depth.) See the
  [Exolve documentation](https://github.com/viresh-ratnakar/exolve/blob/master/README.md)
  for details on 3-D crosswords.

#### Toggling blocks/bars

From the Edit menu, or using the special keys `.`, `_`, and `|`, you can
toggle blocks and bars in the grid. This manual editing should be done
carefully, to ensure that the grid adheres to expected standards (which
you can do by checking the Analysis report). Better approaches for grid
creation are "Build grid assistively" and "Add automagic blocks/bars",
described in the next sub-section.

When you add or remove blocks/bars, that invalidates all the lights
whose lists of cells changes as a result of the modification. Other lights
may be impacted only with a number change (other than that impact, they
continue their previous state made up of any existing clues, linked
group memberships, regexp constraints). Invalidated lights get reset (they
lose any existing clues, regexp constraints, and any linked groups that
they were a part of get broken up).

#### Build grid assistively

You can get assistance in grid-building through the "Build grid assistively"
interface, accessible from the Edit menu. In this interface, you're shown
candidate locations for blocks/bars. The candidates are scored based upon grid
validity and fill-viability (darker green suggestions are better). You can
click on a suggested block/bar to put it into the grid (one nuance is that you
can click on any suggestions _except_ the one in the currently active cell; but
you can easily work around that by first navigating away from that cell).

You can also fill lights/cells with letters while in this interface (but you
cannot edit clues). The suggested block/bar locations get updated after each
grid/fill revision. You can also choose to toggle a bar/block in any cell using
the Edit menu (but you cannot add automagic blocks/bars). You can exit the
interface by clicking on the Exit button within the interface, or by pressing
the Escape key.

For experts wishing to create themed grids, this might be the best option.
Note that if you have provided "preferred entries" then they are taken
into account when suggesting candidate locations for blocks/bars.

#### Add automagic blocks/bars

When you create a new grid with automagically added blocks/bars, or when you
use the Edit menu option (or special keys `#` for blocks and `+` for bars),
the software automatically adds blocks/bars to the current grid, while
ensuring that the grid remains valid (in terms of connectivity, unches, etc.)
and prioritizing fill-viability.

This is generally the best option if you don't have a strong preference on
shaping grid design.

The first time this option is used (from the Edit menu, or when a new grid
is created), it targets a certain number of lights, heuristically chosen.
You can use "Add automagic blocks/bars" repeatedly even after that first
use. On the subsequent calls, it only mutates the grid minimally on each
call.

"Add automagic blocks" adds blocks while maintaining the British chequered
format (that has no consecutive unchecked cells) or the American format (that
has all cells checked), whichever of the two formats is the state of the grid
at that time.

More details on automagic blocks/bars are
[provided in the appendix](#automagic-blocks-bars).

### Open menu

The "Open" menu lets you open previously created crosswords, or return to
an older revision of the current crossword, or open an Exolve file or a
.puz/.ipuz file. When you open an existing HTML file that contains a puzzle
in the Exolve format, the software remembers the HTML part that comes before
and after the Exolve part, and will replicate it whenever you save again
in the Exolve format.

### Edit menu

Next to the "Open" menu is the "Edit" menu, useful for tweaking the grid,
autofilling it, and adding/modifying crossword features such as ninas:

- Toggle block in cell (.)
- Toggle bar in cell:
  - Toggle bar-after (|)
  - Toggle bar-under (\_)
- Build grid assistively
  - _Leads to an interactive grid-builder interface._
- Add automagic blocks (#)
- Add automagic bars (+)
- Autofill
  - _Leads to an autofill options panel._
- Accept autofilled entries (=)
- Jump through most constrained unfilled lights (!)
- Mark grid cell:
  - Toggle encircling (@)
  - Toggle marking prefilled (0)
  - Toggle nina ($)
  - Toggle colouring (^)
  - Clear all markings!
- Clear current light (Ctrl-q)
- Clear all the lights! (Ctrl-Q)
- Reverse current light
- Add/edit special sections:
  - Preamble
  - Explanations
  - Questions
  - Other Exolve sections
- Edit regexp constraints
- Preferences:
  - \[ \] Spellcheck clues/annos
  - \[ \] Allow asymmetry

For the actions that modify the grid in non-cosmetic ways (`.`, `|`, `_`),
symmetric changes are automatically applied to the other end of the grid. This
can be turned off by checking the "Allow asymmetry" checkbox in the
"Edit &rarr; Preferences:" submenu. The chosen setting for this toggle will
persist for that particular crossword (but will reset to the default of
enforcing symmetry for a new crossword). The "Allow asymmetry" preference
is also respected by "Build grid assistively" and "Add automagic blocks/bars".

#### Reversing the current light
When you choose the option to reverse a light from the Edit menu, the
orientation of the cell is reversed. This entails the following direction changes:
- Across (a) &harr; Back (b)
- Down (d) &harr; Up (u)
- Across (ac) &harr; Back (ba) in 3-D
- Away (aw) &harr; Towards (to) in 3-D
- Down (dn) &harr; Up (up) in 3-D

Exet will prompt you to confirm before going ahead with a reversal (as it
is such a drastic action).

When you reverse a light, you retain the clue (and annotation) that you might
have already written for it (but you will probably need to revise it!). You will
also retain any linked group that the light may be a part of (but the order of
cells in the group will change!). Reversing a light has no impact on other
lights/clues (except that their numbering may change).

If there was a regexp constraint on the light, it is retained after reversal
(it now gets applied in the reversed direction).

### Filling the grid

You can fill any light by typing into its cells. You can also use grid-fill
suggestions shown to the right of the grid (in the "Exet" tab). These grid-fill
suggestions are ordered by their popularity in English Wikipedia articles.

The grid-fill suggestions include phrases and hyphenated words. When you pick
these, the clue enum is automatically adjusted. For example, for 1A, if you
pick "birds of a feather," then the enum will automatically change to
(5,2,1,7).

If you modify the enum part in the clue to something that indicates a multi-word
phrase (for example, by changing "(10)" to "(4,6)") then the grid-fill
suggestions will be reordered to prefer entries that match the implied
punctuation, i.e., the presence of interword space/dash/apostrophe characters.

Note that if you start with a US-style crossword, enums are not shown in clues,
unless you explicitly add them.

To the right of the fill suggestions table, near the top, you have some
settings that control the nature of fill suggestions. These are:

- A minimum "popularity" threshold (or "score" threshold, for word lists such
  as Nediger List that have scores attached). The English word list "Lufz", as
  of July 2026, has 286,585 entries and the English word list "Nediger List"
  has 346,931 entries. Providing a popularity/score threshold can be useful
  to avoid obscure words as well as to make autofill go faster.
  If you are an experienced setter, you may want to set this to 0 to see the
  widest possible set of choices for each fill. This popularity threshold is
  set to **80** by default (and the score threshold is also set at the 80th
  %ile by default). Here's a guide to the number of entries that you will limit
  to, at various thresholds, in the English Lufz word list (recall that
  popularity is derived from occurrences in Wikipedia articles):

  | Threshold | #Entries | Last included entries    |
  |-----------|----------|--------------------------|
  |       0   | 276,585  | neuralizing, sticherons |
  |       25  | 214,938  | pierceable, In my beginning is my end |
  |       50  | 143,292  | elegists, deck-hands |
  |       60  | 114,633  | gardenias, commendators |
  |       70  |  85,974  | piano man, railbed |
  |   **80**  |**57,316**|**rounds on, Chirico, tsars** |
  |       85  |  42,986  | in-box, lending library |
  |       90  |  28,657  | natural science, deliberations, Wiesbaden |
  |       95  |  14,328  | fragmentation, exclude, Josephine |

- Whether to exclude proper nouns.
- Whether to avoid reusing words with common "stems". This option only works
  for English. It's ON by default. If, say SWIM has been picked as a grid
  entry, then this option prevents SWIMS and SWIMMING getting suggested
  for other unfilled entries (as well as in autofill).
  - Caveat: I have significantly expanded the notion of stemming beyond the
    algorithm used in Porter Stemmer. Any heuristic stemming approach is always
    going to be imperfect, and there are likely to be false positives as well
    as false negatives. Please file a bug if you find a stem-deduplication
    error, and I can try to fix it in the next version.
  - You can see the stemmed form of the word, by hovering over it whenever it
    is presented as a fill choice. The stemmed form is the highest ranked
    word within the group of words that are deemed to have the same stem.
  - You can also see the rank/score of a word in the word list too, when you
    hover over it in the fill choices list.
- For English, Exet also provides a "Spellings:" option to indicate a spellings
  region preference. Currently, the choices are, "No preference", "Britain",
  "US", "Canada". This swaps certain word pairs in the lexicon, so that
  the regionally preferred variant gets ranked/scored higher, and also removes
  the regionally non-preferred variant from consideration in finding pattern
  matches through `getLexChoices()`. For example, "honor" will be used instead of
  "honour" with "US", but vice-versa for "Britain"/"Canada". Please file bugs
  if you notice any mistakes. The "No preference" option simply uses the
  preference inherent in the word list's own ranking/scoring. For the Nediger
  List, this results in low scores for "Britain" variants.
- Whether to allow grid-fill suggestions (and autofill) to try to reverse
  lights (and linked lights). This is false by default for 2-D crosswords, and
  true by default for 3-D crosswords. When true, if there is a reversed
  grid-fill suggestion (shown with a &lArr; prefix in the list of suggestions)
  that you decide to accept, the light will be reversed (clue numberings may
  change). If the light is part of a linked group, the whole group will get
  reversed.

As you progress through filling the grid, the software will try to help by
showing viability indicators (I call them "viablots"). These are red circles
that appear in light cells that have only a few available grid-fill choices.
The bigger the size, the more constrained a cell is. If you find yourself
in a state where absolutely no viable grid-fill is possible for some cells
(at least from the lexicon the software is using), the viablots in such
cells will be large and coloured purple. Your best recourse at that point is
to back-track by clearing out some neighbouring grid-fills, or use some other
lexicon source to find a word/phrase that works. Instead of filling in lots
of large purple viablots, only a few are coloured in a stand-out fashion, and
the rest are coloured in a non-distracting, near-transparent manner.

To jump quickly to the most constrained unfilled light, press **!** 
(or click the **!** button next to the previous/next-clue buttons above the
current clue). Unfilled lights are sorted by how few viable fill suggestions
remain—lights with no viable fills (shown with a purple background in the
suggestions list) come first—and focus moves to the top of that list. If you
press **!** again within two seconds while still on a light you reached this
way, focus moves to the next light in the list (successively less constrained),
wrapping around to the most constrained again after the last entry. Navigating
to a different light manually resets this cycling.

The grid-fill suggestions shown for a light take into account a limited
amount of look-ahead. What that means is that the software evaluates
each candidate suggestion for a light (that matches its crossing letters)
by checking if the choice leads to a dead-end for any of the crossing
clues. This sweep to weed out non-viable grid-fill suggestions happens in
the background, and also updates the viablots. When this background sweep
is going on, a flashing red indicator is shown under the grid, in the
bottom-right corner. You may notice grid-fill suggestions getting
modified while such a sweep is going on. Grid-fill suggestions that lead
to dead ends are moved to the bottom of the list and are shown with a purple
background (and a warning tooltip).

Hovering over a grid-fill suggestion will show its rank (and score, if
available) in the word list.

When Exet determines (using its lexicon) that for some unfilled cell, exactly
one letter choice is viable, it shows that letter choice in gray. You can use
the Edit menu's "Accept autofilled entries (=)" (or Edit > Autofill > Accept)
to accept all such autofilled letter suggestions.

#### Preferred and excluded words/phrases

You can provide up to 50,000 preferred words/phrases for using in the grid, by
clicking on the button labelled "Set preferred fills" in the Exet tab.
When showing fill suggestions, the words entered here will be shown first
(in green). When using autofill, these words will be preferred (even if
they do not meet the minimum popularity threshold).

Similarly, you can provide a set of words that you do *not* want to appear
in the crossword, by clicking on the "Set fill exclusions" button.

If a line begins with '#" in the text entered in these panels, then it will be
ignored.

Clicking anywhere outside the panel shown for preferred fills or fill
exclusions dismisses it.

The button for preferred fills is followed by a "used/total" count, showing
how many of your preferred fills the grid currently uses. In the preferred-fills
panel, the lines that the grid uses are shown in bold (for a line that lists a
group of alternatives, see below, that means that at least one of them is
used). The panel keeps this up to date as you fill the grid, except while you
are typing in it.

Note that if you specify preferred fills, and you set the minimum popularity
threshold to 100%, then you are effectively using the preferred fills list
as your custom word list, as no words outside of that list will be shown in
fill suggestions or used in autofill.

#### Mutually exclusive groups in preferred fills

You can create groupings within the list of preferred words/phrase by listing a
group on a single line, separated by the pipe character (|), as shown on the
first two lines below:

```
table|chair|sofa
living room|dining room|kitchen
single
```

If any one of the words in a group (say `table`) is present in the grid-fill,
then no other member of its group (e.g., `chair`) will be suggested as a
grid-fill. If the "No stem dupes" option has been selected, then even
stem-variants of other members of its group (e.g., `chairs`) will not be
suggested. The same exclusion will apply in fills generated by autofill.

#### Light-specific menu
Just above the editable version of the current clue (shown above the grid),
there are four buttons shown. The first one has a hamburger menu (&#9776;)
and the other three are for navigating to the previous clue, the next clue,
and the most constrained unfilled light (!, keyboard shortcut **!**).

The **!** button (or **!** while in the grid) jumps focus to the most constrained
unfilled light—see above for how constraint is measured. Pressing **!**
again within two seconds cycles to the next most constrained light.

The hamburger menu provides convenient access to a few features that are
available from other places (linking/unlinking, clearing, reversing).

#### Regexp constraints and regexp macros

From the `Edit` menu, you can select `Edit regexp constraints` to see and edit
regexp constraints on lights, all together in a panel. This panel also lets you
create "regexp macros", which are simply convenient shorthands for regexp
components that you can reuse across several lights. For example, if you want
to experiment and find a set of letters X such that you can make the first two
down clues use only letters from this set and the next two down clues use only
letters outside this set, you can experiment easily using the following set-up
in `Edit regexp constraints`:

```
Macros:
X = aeghi
IN = [${X}] 
OUT = [^${X}] 

Lights:
1d. ^${IN}*$
2d. ^${IN}*$
3d. ^${OUT}*$
4d. ^${OUT}*$
```

Each light regexp would be tested against entries in the lexicon (that fit any
existing crossing letters), including spaces and capitalizations. Any entries
that do not match the regexp would be removed from consideration. Clearing a
previously-specified regexp would make the light entry unconstrained again.
Any changes you make are automatically applied after a short lag.

This is a powerful mechanism, but it does require a good understanding
of [JavaScript RegExp workings and
features](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/RegExp).

Here are some illustrative examples of regexp usage:

- `^[ae]` would only allow entries starting with "a" or "e".
- `/egg/i` would match entries containing the substring "egg", ignoring case.
  You can use the `/.../..` syntax to add regexp flags.
- `(.)\1$` would only allow entries that end with two identical characters.
- `^(.)(.).\2\1$` would only allow 5-letter palindromes.
- `^[belgium]*$` would only allow entries that contain letters from the
  word "belgium".

When a regexp constraint is active for a light, an icon with the chain-link
symbol (&#128279;) is shown in the list of available light choices. Clicking
on this icon also brings up the regexp editing panel.

Note the syntax for using a macro: `${<macro-name>}`. Also note that macros
can themselves use macros (but not recursively).

#### Going back-and forth between filling the grid and changing the grid

Sometimes, setters design the grid first (or use a pre-designed grid) and then
fill it. But sometimes, setters choose to do the grid-design and the grid-fill
together. As mentioned above, entries that agree with the letters filled so
far but that are not viable towards a complete grid-fill (in the current state
of the grid) are still shown as possible choices for lights (albeit below the
viable entries, and with a distinctive purple background). Such entries may be
particularly useful for this use case, as you can select one of them that you
like, and then modify the grid itself to make it viable.

#### Autofill

You can click on "Autofill" in the "Edit" menu to try to get the software to
fill all remaining entries. This may take a few minutes, but you can monitor
the progress and intervene if needed: From the Autofill menu panel, you can
click on "Pause"  to pause the Autofill (clicking on "Start" will resume it).
You can accept or clear the Autofill suggestions by clicking on the "Accept"
/ "Clear" buttons, respectively, when Autofill is paused or has finished.

While Autofill runs, its panel shows how it is doing: "Preferred fills used"
(how many entries from your preferred-fills list the current best candidate
uses), "Trying reversals" (whether reversals are allowed, and how many entries
of the current candidate are reversed), "Letters used" (how many different
letters the candidate has used so far, and how many of those are in pangram
cells, if you have asked for a pangram), "Step" (the number of steps taken),
"Score" (the current best candidate's score, followed by its three components:
viability, popularity, and fullness, which are explained in the [Autofill
algorithm](#autofill-algorithm)), "Time taken", "Beam size" (the number of
candidates currently being considered), and "Last status".

When Autofill is running, it won't stop just because of you moving away from
its control panel and hiding it (by moving the mouse out): you can return to
monitoring its status again by clicking again on "Autofill" in the "Edit" menu.

Note that Autofill tries to prefer words/phrases in the "preferred fills" list.
Autofill also respects fill preferences settings (min-popularity, exclusion of
proper nouns and entries in the explicitly forbidden list, stem-dupes avoidance,
light-specific regexp constraints) and the setting for allowing reversals. As
noted earlier, if you've set min-popularity threshold to 100%, then you're
effectively limiting autofill to words in the preferred fills list (i.e.,
treating it like a custom word list). If
[mutually exclusive word groups](#mutually-exclusive-groups-in-preferred-fills)
have been specified in preferred fills, then autofill only picks up to one from
each group, and extends stem-dupes avoidance (if selected) to the whole group.

On symmetric grids, you can also check "Place preferred fills symmetrically" on
the Autofill panel to disallow candidates where a preferred fill is placed in a
light whose 180°-symmetric counterpart has a non-preferred fill (or cannot be
filled by any remaining preferred entry). This option is disabled when the grid
is not symmetric or no preferred fills have been set.

If Autofill fails, you can try to rerun it a few times. It may succeed
on a subsequent run, because of the slight randomness in the choices that it
makes. If it fails consistently, you should reduce constraints by doing one
or more of:
- Increase "beam search" width (this allows it to explore more options,
  at the expense of speed).
- Reduce minimum word/phrase popularity threshold.
- Allow proper nouns if they have been disallowed.
- Allow reversals if they have been disallowed.
- Remove words/phrases from the "fill exclusions" list.
- Clear some previously filled entries.
- Break up some long lights by inserting blocks/bars.

You can ask Autofill to "Try to get a pangram" via an option on the Autofill
panel. This will try to fill the grid in a way such that every letter is
used at least once. The algorithm usually succeeds in doing this, especially
for British-style grids that have unchecked cells (but may take longer to
finish). If it fails then you can retry, and if that too fails to find a pangram
repeatedly, then you can try to reduce constraints as listed above. When
Autofill succeeds in finding a pangram, the Autofill panel displays "Pangram!"
near its bottom.

You can also try to restrict the pangram to a subset of cells by opening the
panel that says "Try to constrain the pangram to these cells:" and then
choosing some of these options:

- Checked
- Unchecked
- Circled
- Starts
- Ends

Do note that the more cells you allow as pangram cells, the more likely
you are to succeed in creating a pangram. When Autofill succeeds in
finding a pangram within any specified cell constraints, the Autofill
panel displays this at the bottom: "Pangram *with* constraints!".

Normally, if you've asked to try to get a pangram, and Autofill is able to
fill the grid completely but without getting a pangram, it will just stop. But
there's an option to "Loop until pangram", which will make Autofill keep trying
to get a pangram (with any cell constraints that you specified) until it
finds one, or until there is failure.

#### Autofill and pangram tips

- Autofill randomizes its choices to an extent. You can run it repeatedly
  to get different results every time, until you are satisfied with the fills.
- A good way to make use of Autofill is to stop it as soon as it picks a
  word that you do not like. You can then accept the suggestions and clear
  the word(s) that you do not like (you may also consider adding them to the
  "Set fill exclusions" list). Then, you can resume Autofill and repeat the
  process.
- U.S.-style crosswords (with doubly-checked cells) are harder to fill and are
  harder for the pangram algorithm. Working with fewer constraints for such
  grids (smaller popularity threshold, etc. as listed in the previous
  section) is better.
- If you monitor Autofill's progress and you can see that it is not making
  progress, you may want to pause, clear, and re-try (a smaller beam size
  might have made it fail faster in situations like this).

#### Web sources

The "Web sources" button is shown in the grid-fill choices area (only for
supported languages for which we have readily available web sources). This
lets you see additional fill choices from some web sources (currently only
for English). This may be a last-resort option to complete a grid-fill, when
no word/phrase from the word list fits. You have to use your own judgment to
decide whether a word or phrase obtained from a web source is usable, as
these matches may not necessarily be dictionary entries or common phrases.

Listings for web sources do *not* use any light-specific regexp constraints
that you may have specified.

For English, the web sources made available are Nutrimatic, Onelook, and Qat.
My personal experience is that Nutrimatic can sometimes find
common-enough-to-be-fair-in-crosswords phrases that are missing from the
word list.

After clicking on the "Web sources" button, you can dismiss the panel that
appears by clicking anywhere outside it. Pressing the Escape key should also
dismiss it most of the time (but some sites such as Onelook may grab input
focus, in which case the Escape key may not work: just click anywhere outside
the box if the Escape key does not work).

### Providing the clues

The clue for the entry in the current light is shown above the grid and can be
edited in place right there. You can navigate through the clues using standard
controls such as clicking on a cell or a clue, using the arrow keys, or
using the tab and shift-tab keys.

When you create a new crossword, all clues are set to be in "draft" mode and
are shown with a distinctive `[DRAFT]` marker. You should clear this marker
when you have set a clue and are satisfied with it. You can clear the marker
by clicking on the `[DRAFT]` marker for the current clue (above the grid).
You can always put a clue back in draft mode (if you realize it has some
issues), by clicking again on the ~~`[DRAFT]`~~ marker above the current clue.
In the clues list in the Exet panel (to the right of the grid), clues in
draft mode get shown with a `[DRAFT]` marker and their clue numbers get shown
coloured gray.

In a puzzle where enums are required (i.e., non-US-style), you can also edit the
enum part of the clue, but the software will reset it to the previous value if
it does not add up to the needed number. For example, if a light spans 10
cells, and you edit the enum part to be "(5-4)," the software will reset it to
"(10)," (or "(5,5)" or whatever was the last value). When it does this, Exet
will also surface a relevant tip under the "Tips" area, showing how you can use
`exolve-option: ignore-enum-mismatch` to avoid this strict checking, if desired.

You can also leave an enum incompletely specified, as in these examples:
"(one word)", "(2 wds)". You can specify the total length and omit the
word break locations too, like this: "(9, two words)" or "(10, 3 wrds)".

When the enum does specify a length and it does not match the light length but
you *want* it like that (for example, in a variety cryptic where you're asking
solvers to delete or add some letters before entry, for some of the entries),
then you should use
*Edit -> Add/Edit special sections: -> Other Exolve sections* and add this line:
```exolve-option: ignore-enum-mismatch```
This will relax the requirement that enums have to match light lengths.

You can optionally provide annotations for clues. These annotations are
typically used in cryptic crosswords to describe the cryptic wordplay when
a solution to a clue is revealed.

The text-editing panel for the current clue/anno disables spellcheck by
default. You can turn it on or off through the "Edit &rarr; Preferences:"
menu. This setting persists in Exet, across different crosswords. Note that
if you change the setting, depending on some browser peculiarities, the
updated setting may only become active after you have navigated to a new
clue and/or clicked on the clue or anno.

#### Modifying the grid after some clues have been provided

If you make changes to the grid (such as adding/removing blocks/bars) that
result in a modified numbering of clues, any clues or annotations that you
may already have provided, for lights that survive the grid changes, will
remain intact. This is the case even when their clue numbers get modified
because of the grid changes. Moreover, any linked clues that you may have
created will survive (with automatic renumbering if needed), as long as
all the lights involved survive the grid change.

#### Formatting clues and annotations

Note that when editing the current clue or annotation, you are working with
raw HTML, and you can use any HTML tags for specialized formatting if you want
to. In particular, if you want to present a clue in verse form (a style
occasionally seen in jigsaw-style cryptic crosswords), you can insert
linebreaks by inserting `<br>` tags. Generally speaking though, clues in most
publications tend to _not_ make use of fancy formatting (except for some
italicization in some cases).

Annotations, on the other hand, _should_ make use of rich formatting, to
illustrate cryptic wordplay elements clearly.

You can wrap one or more parts of the clue using the special `~{...}~`
"def wrapper" that Exolve supports, for marking the "definition part" in a
cryptic clue. The wrapped text gets shown distinctively (with a green
underline, usually) when the solver reveals the solution to the clue.

The clues and the annotations are shown in the clues lists (to the right of
the grid, in the Exet tab)  with all the HTML markup properly rendered (and
all "def wrappers" shown in their revealed state).

When you select some text in the current clue or annotation, you can make use
of some formatting shortcuts via helper buttons that appear above and to
the right of the current clue above the grid. Hovering the mouse over a helper
button will show a preview of the changes it will make when clicked. The
following screenshot shows an example:

![Screeshot of rich formatting helpers](exet-format.png)

Some of these formatting shortcuts can also be applied with special keystrokes
after selecting some text in the current clue or annotation. Here is the list
of supported formatting shortcuts along with details including keystrokes (when
applicable).

| Format | Keystrokes | Context | Notes          |
|--------|------------|---------|----------------|
| Def | Ctrl-d | Clue | Toggles wrapping/unwrapping in the def wrapper, `~{...}~` |
| _I_      | Ctrl-i | Clue/Anno | Toggles wrapping/unwrapping in `<i>...</i>` |
| **B**        | Ctrl-b | Anno | Toggles wrapping/unwrapping in `<b>...</b>` |
| <u>U</u>   | Ctrl-u | Anno | Toggles wrapping/unwrapping in `<u>...</u>` |
| ~S~ | Ctrl-s | Anno | Toggles wrapping/unwrapping in `<s>...</s>` |
| CAPs   |  | Anno | Toggles capitalization of letters |
| **A**l**T**s   |  | Anno | Marks every odd letter as bold and in upper case |
| ~_*T*_~   |  | Clue/Anno | Clears formatting |

On Macs, the Cmd key can be used instead of the Ctrl key.

This feature is not intended to be a fancy WYSIWYG editor, and has some
idiosyncrasies:

- If you select some text that already contains some HTML tags (or the def
  wrapper), you do not get any shortcuts for adding more tags to it. However,
  you get a shortcut button for clearing the formatting in such a selection.
  Format clearing only gets rid of tags that are fully matched with closing
  tags within the selected text.
- If you select some text that is fully enclosed within a `<b>..</b>`,
  `<i>..</i>`, `<u>..</u>`, `<s>..</s>` tag, or in the `~{..}~` def wrapper,
  then the shortcut for that particular format will toggle it, clearing away
  the existing formatting of that specific type. However, it will do that by
  simply removing the enclosing tags, _even if you have not selected all the
  text enclosed by them_. This is to avoid the complication of having to
  close/reopen any other markup that might also be enclosing the current
  selection.

#### Linked clues

You can link clues, creating sequences of lights that make up a single solution
that is clued using the "parent" clue (the first one in the sequence). To
create such linkages, you can click on the clue number of the current clue,
which will bring up a panel through which you can add a linked clue to the
current clue. There is also a hamburger menu button (&#9776;) above the current
clue, from which you can access this panel.

You have to specify the clue to be linked by providing its
number as well as direction suffix ("7d" or "9a" or "6u" or "13b" or—in
3-D—"7dn" or "9ac" or "8aw" or "12up" or "19ba" or "3to", etc.). The same panel
also provides a button for breaking up a group of
previously linked clues. When you break up a group of linked clues, any existing
clue text from them will also get deleted. Grid-fill suggestions as well as
autofill work as you might expect with linked clues.

When you add a linked clue that continues on from the last cell of the
current clue, then the enum does not double-count that cell. Similarly,
if you create a "snake" out of linked clues, where the last cell is the
same as the first cell, then we do not double-count that cell. If you *do*
want such shared cells to be counted twice in the combined enumeration and
solution, append a `+` immediately after the enum (e.g., `(5,5)+`). The `+`
is shown in Exet's clue editor, but is not rendered to solvers.

#### Resources for clues

When creating a clue for a word or a phrase, setters typically like to
look at the definition of the word/phrase, look at its synonyms, examples of
usage, pronunciation, and etymology. The "Research" tab lets you do that
by using reputed online resources, conveniently linking directly to the
word/phrase in the current light:

- **Wiktionary**: [en.wiktionary.org](https://en.wiktionary.org)
- **Open English WordNet**: [en-word.net](https://en-word.net)
- **Onelook**: [onelook.com](https://onelook.com)
- **DictionaryAPI**: [api.dictionaryapi.dev](https://api.dictionaryapi.dev)
- **Etymonline**: [www.etymonline.com](https://www.etymonline.com)
- **The Free Dictionary**: [thefreedictionary.com](https://thefreedictionary.com)
- **Chambers Dictionary & Thesaurus**: [chambers.co.uk](https://chambers.co.uk).
- **Merriam-Webster Dictionary & Thesaurus**: [www.merriam-webster.com](https://www.merriam-webster.com)

Note that The Free Dictionary, Chambers, Merriam-Webster do not allow
embedding their pages in iframes, so these links open in new tabs.

In addition, the "Research" tab lets you search
[**cryptics.georgeho.org**](https://cryptics.georgeho.org/), which is an excellent
database of published cryptic clues, for:

- Definitions that others might have used for an entry, in cryptic clues.
- Phrases from the clue that others might have used as cryptic indicators. In
  particular, if you have used a cryptic indicator that you're not sure about,
  this is an excellent research tool for checking whether any setters in
  published newspapers have used it in the same way. Only 1-word and 2-word
  phrases from the clue are searched for by default, but you can easily edit
  the SQL query to add any longer phrase that you may have used as an indicator.

The "Research" tab also lets you research definitions from
[**Puzzmo**](https://puzzmo.com) and definition and cryptic wordplay ideas
from [**Fodder** (fodder.ing)](https://fodder.ing).

We also provide a link to **crosswordtracker.com** (a good database of mostly
non-cryptic-crossword clues) for looking up published definitions. This too opens
in a new tab.

For cryptic crosswords, there are some additional tabs that setters may find
useful. In all of these (other than "Lists"), the wordplay candidates are shown
for the entry in the currently selected light. However, you can generate wordplay
candidates for any other word or phrase, by editing the input field(s) near the
top in each tab. These tabs are:

- **Anagrams**: Shows anagrams, composite/extended anagrams, and anagrammed
  deletions for the current entry ("fodder").
  - For anagrams, there is an interactive slot for drafting a
    tentative anagram—you can use that to craft composite/extended anagrams,
    as the software automatically updates anagrams of any unused letters from
    the fodder that have not yet been used in the draft, as well
    as anagrams of any extra letters in the draft that are not present in the
    fodder. The suggested anagrams include multi-word anagrams. Since each
    single letter is included as a word in the word list, the list of anagrams
    shown also includes anagrams of the fodder with just one letter left
    out.
  - Anagrams components that are present intact as substrings in the fodder
    are shown in green. This means that single-letter parts are also shown
    in green.
  - Anagram components are marked with `*` (anagram) or `<<` (reversal) or
    nothing, as appropriate, depending upon how they are seen in the fodder.
  - For anagrams, charades, and containments, if the fodder is too long
    (longer than 13), then we trim it down and indicate this trimming by
    showing it in red and showing exclamation marks next to it. You can
    generate the wordplay for the full untrimmed fodder by appending an
    exclamation mark at the end or clicking on the shown exclamation mark (this
    can be SLOW and may lock up your browser for a short while).
  - Anagrammed deletions (`*(A - B*)`) are shown together above charades
    (for convenience: you can easily scroll past them if needed). Anagrammed
    deletions exclude the common special case where the anagrammed part has
    one extra letter than the fodder (as those are covered in Edits).
    Anagrammed deletions are sorted to show shorter deletions first.
- **Containers**:: Shows containments (A around B) in a tabular form, with all
    anagrams of A and B. The anagram colouring/annotating scheme described
    above is used here too.
- **Charades**: Shows candidate charades.
    - Charades are listed in decreasing order of the average length of
      components.
    - We try to avoid duplicating what's already covered by
      anagrams/containments, so these are generally not included in charades.
    - The anagram colouring/annotating scheme described above is used here too.
- **Edits, Sounds**:
  - Shows candidate wordplays for deletion, insertion,
    substitution (direct, not anagrammed), sorted in increasing order of a
    kind of edit distance (sum of lengths of deletions, insertions,
    substitutions, with the length of a substitution being the max of the plus
    and minus term lengths).
  - Also shows homophones and Spoonerisms (derived using the Carnegie Mellon
    Pronouncing Dictionary—see their copyright notice at the end of this
    document).
- **Hiddens**: Uses [nutrimatic.org](https://nutrimatic.org) to show meaningful
  "hidden word" and "reversed hidden word" wordplay possibilities for the
  entry in the current light. Setters can tweak the wordplay as they choose.
- **Alternations**: Uses [nutrimatic.org](https://nutrimatic.org) to show
  "alternation" and "reversed alternation" wordplays for the entry in the
  current light.
- **Acrostics**: Uses [nutrimatic.org](https://nutrimatic.org) to show
  "acrostic" (initials of successive words), "tail acrostic" (final letters
  of successive words, aka telestichs), and "both ends" (first and last
  letters of successive words) wordplays for the entry in the current light.
  For odd-length both-ends answers, the leftover letter is a one-letter word
  at the end of the query (you can move it if you prefer it elsewhere).

  <details>
    <summary>
      <b>Tips on using nutrimatic.org for Hidden/Alternations</b>
    </summary>

    - Hidden answer and Alternation searches in Exet are simply links
      to nutrimatic searches (shown scaled down so Nutrimatic's large
      score-based fonts are easier to skim). If these searches do not
      produce results, or if you want to impose additional/different
      constraints, then you may want to learn how to tweak the search
      queries (you can edit them directly in the search box shown in
      Exet). Here's the
      [relevant documentation on nutrimatic.org](https://nutrimatic.org/2024/usage.html).
    - The first thing to try is to click (repeatedly) on the "Try harder"
      link that is shown. In my experience, complex Alternations sometimes
      show up only after the third or fourth "Try harder" click! The
      "Try harder" clicks may eventually show an error message, in
      which case you may want to tweak the query.
    - Exet composes the most generic search queries for nutrimatic, by
      default. For example, for the entry CREATED, for finding a hidden
      answer possibility, Exet crafts this query:

      > [`https://nutrimatic.org/?q=A*"Ac"reate"dA"A*`](https://nutrimatic.org/?q=A*"Ac"reate"dA"A*)

      The query uses `"Ac"` to indicate that we want something that has
      some letter before the `c`, and with no intervening space. This yields
      no results, as the constraints prove too computationally expensive
      for nutrimatic. But you can help nutrimatic by guessing that there
      may be possibilities where the `at` in the middle is split out as
      a single word, with something preceding it (ending in `cre`) and
      something following it (beginning with `ed`). The following query
      does show possibilities (after a few "Try harder" clicks!) such as
      `massacre at Edinburgh`:

      > [`https://nutrimatic.org/?q="AA*cre at edAA*"`](https://nutrimatic.org/2024/?q=%22AA%2Acre%20at%20edAA%2A%22)

    - For alternations, the default is to search for "every-second-letter"
      possibilities. But if you want to search for "every-third-letter"
      possibilities (say), then you can modify the query to be something
      like this:

      > [`https://nutrimatic.org/2024/?q=cAArAAeAAaAAtAAeAAd`](https://nutrimatic.org/2024/?q=cAArAAeAAaAAtAAeAAd)

  </details>

- **Lists**: This is not specific to the current light. This tab provides
  convenient links to curated lists of wordplay indicators (for wordplays of
  various types) and cryptic abbreviations. The sources are:
  [Crossword Unclued](https://www.crosswordunclued.com), Wikipedia,
  [Mythic beasts (updated)](https://longair.net/mark/random/indicators/),
  [Clue Clinic](http://www.clueclinic.com/index.php/clinical-data/), and
  [cryptics.georgeho.org](https://cryptics.georgeho.org/).
  - You can highlight certain words when looking at any of these lists, by
    supplying a keyword and selecting a highlighting option from the menu
    next to the List selection menu. This can be very useful to craft natural
    (and deceptive!) cryptic clue surfaces. For example, you can highlight
    anagrinds related to *alcohol* (*abuse*, *drunk*, *production*, etc.
    would get highlighted). This feature is powered by the
    [Xlufz web service](https://github.com/viresh-ratnakar/xlufz)
    that I host at [xlufz.ratnakar.org](https://xlufz.ratnakar.org).

### Final touches

Do give your crossword a meaningful title, and provide your name/pseudonym as
the setter. These fields can be seen at the top of the page and can be directly
edited. Similarly, you can edit the copyright notice for the puzzle. All three
of these editable fields are optional, and you can simply edit them to be
empty.

### Exost

In late 2025, I set up a free, no-strings-attached crossword hosting
service called [Exost](https://xlufz.ratnakar.org/exost.html). You can upload
crosswords to it from its own site, or from Exolve Player, or from Exet.
On that site, you can use exolve, puz, or ipuz formats. From Exolve Player
and from Exet, you can upload the current crossword to Exost. From
Exolve Player, you have the additional ability to start from just the text
of the clues. From Exet, you have an additional option of uploading a
crossword without its solutions. This can be useful if you want to first
put up a crossword without solutions and then perhaps after some time
replace it with a version that does provide solutions.

You can access this functionality from the "Save" menu's
"Upload for hosting at Exost" option.

### Downloading Exolve or .puz or .ipuz files

The "Save" menu lets you download or grab the puzzle in various ways. In the
following, \<title\> in a filename stands for the puzzle title.

- **Download Exolve HTML file...**
  - **With solutions (exet-exolve-\<title\>.html)**:
    Download an HTML file that uses Exolve and that allows solvers to check/see
    solutions. Such files can also be opened by Exet from the "Open" menu and
    can be further edited. This might be useful, for example, when you want to
    edit an old crossword that you have deleted from Exet's limited local
    storage. **Shortcut: Ctrl-s** (this most common saving operation overrides
    the browser's default "Save").
  - **Without solutions (exet-exolve-\<title\>-sans-solutions.html)**:
    Download an HTML file that uses Exolve and does not allow solvers to
    check/see solutions.
- **Print or download PDF file...**
  - **With solutions**: Print the crossword, or save
    it as a PDF file, in a compact, two-column format, with solutions.
  - **Without solutions**: Print the crossword, or save
    it as a PDF file, in a compact, two-column format, without solutions.
- **Download PUZ file (exet-\<title\>.puz)**: Download a .puz file. Note that
  .puz does not support many crossword features (afaik) such as barred grids.
  The software will alert you if it is not able to provide a .puz download.
  Note also that when exporting the crossword in the .puz format, any rich
  formatting in clues will get stripped out as the .puz format does not support
  it (.puz does not support annotations either).
- **Download IPUZ file (exet-\<title\>.ipuz)**: Download a .ipuz file. Note that
  .ipuz does not support many crossword features (afaik). The software will alert
  you if it is not able to provide a .ipuz download.
- **Download grid image PNG file...**
  - **With solutions (exet-\<title\>-solution-grid.png)**: Download
    the grid image as a PNG file, with solution letters (and ninas).
  - **Without solutions (exet-\<title\>-blank-grid.png)**: Download
    the blank grid image as a PNG file, without solution letters or ninas.
- **Copy Exolve HTML widget code...**
  - **With solutions 📋**: Copy (into the clipboard)
    embeddable Exolve widget HTML code (with solvers able to check/see solutions).
  - **Without solutions 📋**: Copy (into the clipboard)
    embeddable Exolve widget HTML code (with solvers not able to check/see
    solutions).
- **Upload for hosting at Exost**

In the "Save" options that download a file, a file with the name shown will be
downloaded into the browser's Downloads directory/folder. If there already
exists a file with that name, the system will use a variant of the name
as per its usual conventions (such as appending "(1)" to the name).

Note that Ctrl-s/Cmd-s would not save the crossword when you're editing
a clue annotation (Ctrl-s is used for adding "strike-through" formatting in that
context). You can simply click somewhere outside the annotation-editing box
and then use Ctrl-s to save the crossword, if desired.

The Save menu also lets you change some settings:

- **Exolve URL prefix**: You can change this to your own custom location
  of the `exolve-m.css` and `exolve-m.js` files in downloaded Exolve files.
  You can press the Escape key inside the text entry area to revert to the
  default value of `https://viresh-ratnakar.github.io/`. Note also that if you
  load an existing HTML file containing an Exolve-formatted puzzle, then when
  you modify the puzzle and download as Exolve subsequently, the downloaded
  file will simply copy everything (other than the modified puzzle specs)
  from the original file, including the URL prefix (i.e., this setting will
  not get used). Note that this has no impact on "Upload for hosting at Exost".

These Save settings are sticky: Exet saves their current values in local
storage.

The Save menu shows warning messages if the crossword has unfilled entries
or has clues still in `[DRAFT]` mode. For clues in `[DRAFT]` mode, the
prefix "[DRAFT] " is shown in the downloaded/printed versions of the crossword
(as noted earlier, you can clear the `[DRAFT]` marker from the current clue
by clicking on it, when it is being edited above the grid).

### Going back to older versions

The "Open" menu lets you pick any old revision of any crossword. It also shows
a preview of the puzzle revision that you select.

### Storage

Browsers typically limit the amount of local storage (5 MB in Chrome as of
October 2025). When this limit is reached, Exet will warn you that it cannot
save crossword revisions. You can use the "Manage local storage" menu option in
the "Storage" menu at any time to delete old revisions of some crosswords and/or
entirely delete old crosswords (after saving a backup or after downloading
Exolve files with solutions for your crosswords, as these files can be opened
in Exet to recover the crosswords completely).

### Backing up the crosswords to a file

The "Storage" menu has a "Back up all current crosswords to ..." option,
which saves the entire revision history to a JSON file
(named exet-backup-_timestamp_.json), as a way of having a back-up beyond the
browser's local storage. Apart from using as a back-up mechanism, you can also
use this to transfer all the crosswords that you're working on to a different
computer. The companion option, "Merge saved back-ups file," lets you read a
saved JSON file, merging all revision state from it. This allows limiting to
just the latest version of each crossword (instead of its full revision
history). The revisions are _merged_: in the sense that if a revision already
exists then it is not duplicated.

Exet also keeps track of when you last did a back up, and alerts you if over
a week has passed since you backed up.

### Auto-Free!

There's a convenient menu option under Storage called "Auto-Free!" that can be
used for saving a back-up file _plus_ purging some old revisions to free up
space. It first saves all current versions to a back-up file (as described in
the previous section), and then, for each crossword, it deletes some old
versions. The latest 25 revisions as well as any revisions saved within the last
hour are left untouched. Revisions prior to these cutoffs are trimmed in half
(only every other revision is deleted).

If you're low on space and Auto-Free fails to free up space, that probably
means that you have too many active crosswords. Auto-Free would display an
alert to that effect in that scenario, and would point you to use the
"Manage local storage" option to delete some revisions manually.

## Analysis

The Exet tab also has an "Analysis" link. When you click on that, a panel opens
up, showing various analyses of the grid, the grid-fill, the clues, and the
annotations.

These analyses are useful to setters to control the following desirable
properties of crosswords:

- Grids should be connected, symmetric, and free from consecutive unches.
- The Analysis tab also shows two (vertical and horizontal) "through-cut"
  sizes for blocked grids. A through cut is a group of light cells that,
  if turned dark, would split the grid into two (or more parts). Grids
  that have very small through cut sizes may be harder for solvers, as
  they may not be able to get footholds into some parts. I like both
  vertical and horizontal through cut sizes to be at least 4, in 15x15
  grids. You can see the specific cells highlighted when you hover over
  a through-cut in the Analysis panel.
- There should not be too many consecutive blocks/bars along any direction.
  We limit to at most 2 consecutive bars and at most 4 consecutive blocks.
- Solution entry length distributions should not be too skewed towards
  very short or very long.
- Words (other than very common ones) should not be repeated in clues,
  especially if they are used as cryptic wordplay indicators. For
  English, the Analysis page reports duplication in terms of stemmed
  forms of words. We include solution entries too, when checking for such
  dupes in clue texts.
- Long common substrings in solution entries may not be desirable.
- The number of long and very long clues should ideally be limited.
- Wordplay types in cryptic clues should have a good mix of variety.
- Use of uncommon solution entries should be limited. Clues for
  uncommon entries should be a bit easier.

Here is an illustrative example of the kinds of analyses shown:

> **Grid**
> 
> - 225 cells, dimensions: 15 × 15
> - All light cells are connected
> - Symmetric
> - 70 (31.11%) blocked cells
> - No bars
> - No consecutive unches
> - Smallest "through cuts" found (hover over the lists to see the squares highlighted in the grid):
>   - Vertical: (4 squares): \[r13c8 r9c8 r7c8 r3c8\]
>   - Horizontal: (3 squares): \[r7c4 r8c8 r9c12\]
> - Num-unches + light-lengths distribution
    - (This is only shown for barred grids)
> 
> **All/Across/Down Grid-fill and Clues**
> 
> - Number of lights: 29
> - Number of entries: 29
> - Filled entries: 29 (100.00%)
> - Set clues (i.e., not \[DRAFT\]): 29 (100.00%)
> 
> - Entry lengths:
>   - 2	counts of	4	
>   - 4	counts of	5	
>   - 6	counts of	6	
>     ...
>       Distinct values: 8
>       Range: 4 - 15
>       Average: 7.3
>       Median: 7
> - Word/phrase popularities:
>   - 3	counts of	65	
>     ...
>   - 2	counts of	90	
>   - 7	counts of	95	
>   - 3	counts of	100	
>       Distinct values: 13
>       Range: 0 - 100
>       Average: 75.3
>       Median: 85
> - Letters used:
>   - 20	×	E	
>   - 15	×	A	
>   - 13	×	I	
>     ...
>       Distinct values: 21
> - Words repeated in set clues:
>   - 6	×	of	
>   - 4	×	to	
>   - 3	×	perhaps	
>   - 2	×	wild	
>     ...
>     Distinct values: 23
> - Substrings repeated in solution entries:
>   - 4	×	INE	
>   - 2	×	FIELD
>     ...
>     Distinct values: 7
> - Word-lengths of set clues:
>   - 1	count of	4	
>   - 6	counts of	5	
>   - 5	counts of	8	
>     ...
>       Distinct values: 10
>       Range: 4 - 12
>       Average: 8.3
>       Median: 8
> - Annotations provided in clues: 29 (100.00%)
>   - 6	×	charade or other	
>   - 3	×	anagram around	
>   - 3	×	anagram	
>   - 2	×	in	
>   - 2	×	in anagram	
>     ...
>       Distinct values: 17

### A few notes about these analyses:

- You can toggle between "All" and "Across" and "Down" when looking at the
  analyses of grid-fills and clues/annotations.
- All histograms are shown with adjoining bar graphs.
- You can hover the mouse over the bars to see details (lists of relevant
  clues/lights).
- The analysis of annotations is a somewhat experimental feature that
  tries to provide a breakdown of clue types by assuming a specific
  annotation style in which clue type names and cryptic wordplay operations
  are interspersed with indicators, fodders shown within parantheses or curly
  braces. For example:

  - \~{Old car}\~ part, later redesigned to limit wastage, essentially (10)
     PARTLATER\* {... redesigned} around {... to limit ...} (-was)T(-age)
     {... essentially}.
  - \~{Instrument}\~ platform's bottom aboard rickety boat leaked water (10)
    (-platfor)M {...'s bottom} in {aboard} BOAT\* {rickety ...} + URINE
    {leaked water}.

  Note that the definition part is marked above with \~{...}\~, as per the
  Exolve convention.

## Supported crossword features

Most of these features are applicable only to the Exolve format, not the
.puz format (circled cells work in .puz too). Features that get shown with
"Reveal all" (such as annotations, ninas, etc.) are only provided to solvers
with the downloaded Exolve files that have solutions included.

### Annotations

As noted in the "Analysis" section, the definition part of a cryptic clue
can be marked with  \~{...}\~ in the clue itself. This can be done with
the ctrl-D shortcut after selecting a part of the clue text.

### Preamble and Explanations

From the Edit menu, you can choose to add or edit the "preamble," which is
introductory text shown at the top of the crossword, and might include any
special instructions or notes. The editing is done in a separate "modal"
panel. Similarly, you can provide setter's notes and other explanations
in the "explanations" section, which gets shown to the solver at the end,
upon clicking on "Reveal all."

You can include HTML tags in the preamble and in the explanations. As you
edit the raw HTML, the updated rendering gets shown in the respective section.

### Questions

In some crosswords, setters like to pose additional questions to solvers,
such as deciphering some additional meta-puzzle, or simply asking for feedback.
From the Edit menu, you can also add/edit/delete such questions. Like the
preamble and explanations section, questions may include HTML tags, and
rendered questions are shown under the grid as you make changes.

You can specify how much answer space to provide for a question by providing
an enum (just like in a crossword clue). The enum can be hidden from the
solvers by appending a \* to it (which is useful for long-form answers).
You can also specify the correct answer to a question, to be shown after
"Reveal all."
The questions-editing panel shows some examples that illustrate the
[available question-formatting
options](https://github.com/viresh-ratnakar/exolve#exolve-question).

For receiving filled answers to questions from solvers, you can add
an `exolve-submit` line using the "Other Exolve sections" menu option. See
details on how to set up submission (including details on using Google Forms
for receiving submissions), in [the exolve-submit
documentation](https://github.com/viresh-ratnakar/exolve#exolve-submit).

### Other Exolve sections

You can specify and edit some of the other Exolve features through this menu
option. Here is the list of sections that you can add:

- [exolve-credits](https://github.com/viresh-ratnakar/exolve#exolve-credits)
- [exolve-option](https://github.com/viresh-ratnakar/exolve#exolve-option)
- [exolve-postscript](https://github.com/viresh-ratnakar/exolve#exolve-postscript)
- [exolve-relabel](https://github.com/viresh-ratnakar/exolve#exolve-relabel)
- [exolve-submit](https://github.com/viresh-ratnakar/exolve#exolve-submit)
- [exolve-force-{bar,hyphen}-{below,right}](https://github.com/viresh-ratnakar/exolve#exolve-force-hyphen-right-exolve-force-hyphen-below-exolve-force-bar-right-exolve-force-bar-below)
- [exolve-cell-size](https://github.com/viresh-ratnakar/exolve#exolve-cell-size)
- [exolve-email](https://github.com/viresh-ratnakar/exolve#exolve-email)
- [exolve-no-rebus](https://github.com/viresh-ratnakar/exolve#rebus-cells)
- [exolve-cell-decorator](https://github.com/viresh-ratnakar/exolve#exolve-cell-decorator)

If there are any problems in parsing the specified text, then the error is shown
in red and the specified text is not used until the error is fixed. The
specified Exolve sections, when free from errors, are updated as you type (with
a short lag).

The  `exolve-postscript` section is typically used to show site-specific
navigational elements. This section (if present) is normally hidden in Exet.
The only exception is when you are actively editing "Other Exolve sections"
(as you may want to edit the `exolve-postscript` section itself and see what the
results look like).

### Circles and prefills

From the Edit menu, and through keyboard shortcuts in the grid itself,
you can toggle the circling of a cell, and you can toggle whether a cell is
"prefilled." While a cell has been marked as prefilled, its contents will not
get cleared with "Clear light" or "Clear all the lights!".

### Ninas and colours

You can mark some cells (or entire lights) as ninas, or with a special colour.
This can be done from the Edit menu as well as using a keyboard shortcut in
the grid itself ("$" for nina and "^" for colour). Both the nina and colour
controls work as toggles: if you use them in a cell/light that has already been
marked, that marking gets cleared.

The interfaces for ninas and colours are very similar. The idea is that
pressing the shortcut key (or selecting the menu option) in a cell is
all that you need to do in the common case: it will mark that cell
as belonging to the last nina or colour group that you used. But, after
marking, it brings up a panel next to the grid through which you can
make changes to the markings: you can switch to marking the whole light instead
of just the cell, and you can change the colour group to any group used
earlier or to a new colour (which gets picked with some default value,
but can be modified and set to any valid HTML colour name or code).
This panel (like other "modal" panels in Exet) gets dismissed when you
click or type anywhere outside it, or if you press Esc within it.
In the common use-case, you can ignore the panel and simply navigate
to each desired grid cell successively and just press "$" or "^" in each one.
You cannot "bring back" the panel once it is dismissed (I wanted to avoid the
additional complexity that would have entailed). However, it's easy enough to
make changes by getting rid of the nina/colour and then re-adding it, with just
two successive presses of the shortcut key.

If you are hiding ninas in the grid, it's generally a good idea to do
that early in the grid-fill process. Cells/lights marked as ninas do not
get cleared by the "Clear light" and "Clear all the lights!" options.
Ninas do not get displayed to the solver until they press "Reveal all"
or "Show ninas."

In the rare case of a cell belonging to multiple ninas or colour groups,
"toggling" will let you add a new one only after all the existing ones are
cleared away successively.

The "Edit &rarr; Mark cells:" submenu also offers an option to clear
*all* current cell markings (circles, prefills, ninas, colours), after asking
for confirmation.

### Features easy to add with some post-editing

In the Exolve format, you can simply edit the downloaded file (which is in a
simple plain-text format described in detail in the
[Exolve README file](https://github.com/viresh-ratnakar/exolve/blob/master/README.md))
to add any of the following features.

- Diagramless puzzles
- Jigsaw puzzles
- Submission link

I hope to add support for more languages and word lists to Exet,
at some point.

### Tips

Clicking on the "Tips" button in the Exet tab shows you one useful tip at a
time, and lets you cycle through the available tips or jump to a random one.
Occasionally, a tip may get proactively surfaced, if the software deems it
to be very relevant to some recent action that you took.

## Notes and acknowledgements

- [Qxw](https://www.quinapalus.com/qxw.html) is excellent free software for
  crossword construction that I have used extensively. I found myself
  jumping from Qxw to various online resources during the clue-setting phases
  of crossword construction, and have tried to make these resources
  readily accessible in-context within Exet.
- Qxw also provides [links to the original versions of many word
  lists](https://www.quinapalus.com/xwfaq.html), (including UKACD18, the one
  that I used).
- The "viablots" that I display in Exet are inspired by a similar construct
  in Qxw.
- I added Wikipedia-importance scores to the lexicon using code
  ([Lufz](https://github.com/viresh-ratnakar/lufz)) inspired by the code
  used in the [Nutrimatic project](https://github.com/egnor/nutrimatic).
- I used this [.puz format
  documentation](https://code.google.com/archive/p/puz/wikis/FileFormat.wiki)
  to write code to create .puz-formatted output. This mostly worked, except
  that I had to fix a bug (the checksum computation needs to make sure that
  it does not overflow beyond 16 bits). I found the bug by looking at the
  [puzpy code](https://github.com/alexdej/puzpy).
- The composite anagram builder was inspired by similar constructs in Qxw
  as well as in
  [martindemello.net/wgn.html](http://martindemello.net/wgn.html).
- The excellent and versatile
  [Datamuse words API](https://www.datamuse.com/api/) powers my
  [Xlufz web service](https://github.com/viresh-ratnakar/xlufz) used on the
  "Lists" tab to highlight words related to a keyword when showing lists of
  cryptic indicators or abbreviations.

## Exet coding and testing

For anyone looking to send pull requests: the Exet codebase is big enough and
complex enough at this point (November 2026) that changes need to be done quite
carefully. Bug reports and feature requests are welcome, and I usually get to
them promptly. But if you do want to add code yourself, here are a few notes:

- I'll be more receptive to bug-fixes with localized scope.
- Before proposing PRs to add features, please discuss them first, on the
  repo's [Discussion page](https://github.com/viresh-ratnakar/exet/discussions)
  and/or the
  [Exolve-Exet-Etc group](https://groups.google.com/g/exolve-exet-etc).
- Adhere to the coding style in terms of formatting, variable names, etc.
- Do not bring in any external dependencies.
- Make sure to run all the tests from [exet-test-all.html](exet-test-all.html),
  both automated and manual, before sending a Pull Request.

### The test pages

The tests are web pages that you open in a browser, from the same place that
you serve `exet.html` from (they use the same Exet and Exolve files):

- [exet-test-all.html](exet-test-all.html) runs all the automated test pages
  below, one after another, and summarizes the results.
- [exet-test-lexicon.html](exet-test-lexicon.html): a tiny synthetic lexicon,
  to test proper nouns, stem groups, and spelling-region swaps.
- [exet-test-regexps.html](exet-test-regexps.html): regexp constraints and
  macros.
- [exet-test-blank-grids.html](exet-test-blank-grids.html): creating grids
  (every option of the "New" menu, invalid sizes, 3-D, automagic blocks and
  bars, and saving and reloading). Add `?multi=1` to run the same tests with a
  lexicon that has multi-character letters.
- [exet-test-grid-edits.html](exet-test-grid-edits.html): blocks, bars,
  circles, prefills, ninas, and colours.
- [exet-test-load-and-format.html](exet-test-load-and-format.html): opening
  files, clues and annotations with awkward characters, and the Format panel.
- [exet-test-storage.html](exet-test-storage.html): saved revisions, backups,
  merging, and auto-free.
- [exet-test-autofill.html](exet-test-autofill.html): autofill and viability,
  on a small grid with a known solution.
- [exet-test-preferred-fills.html](exet-test-preferred-fills.html): the
  bolding of used preferred fills, and the used/total count.
- [exet-test-exost.html](exet-test-exost.html): the Exost panel (nothing is
  uploaded).
- [exet-test-startup.html](exet-test-startup.html): loading the saved state and
  crossword, including damaged saved data. Its variants `?case=state`,
  `?case=puzzle-json`, and `?case=puzzle-exolve` damage the saved data *before*
  Exet starts, to check that Exet still comes up.
- [exet-test-multichar.html](exet-test-multichar.html): for manual testing of
  multi-character letters. It has no automated checks.

Things worth knowing:

- Every test page uses an in-memory replacement for `localStorage`, installed
  by `exet-test-common.js`, so that running tests never touches your real saved
  crosswords. Add `?realstorage` to a test page's URL if you do want it to use
  the real storage.
- Add `?autorun` to an automated test page's URL to run its checks as soon as it
  loads (otherwise, click on "Run automated checks"). Each page also has a short
  list of manual checks to do.
- To add a test, add an `ExetTest.add('name', async t => {...})` call to the
  relevant page (the existing ones show the style: `t.ok()`, `t.eq()`, and
  `t.info()`). To add a new test page, copy the structure of an existing one
  (include `exet-test-common.js` first, set up a lexicon with
  `ExetTest.setup()`, and end with `ExetTest.start()`), and add it to the
  `TESTS` list in `exet-test-all.html` and to `PAGES` in `exet-test-common.js`.

## Appendix

### Automagic blocks/bars

Here's what "Add automagic blocks/bars" does, in detail (whether you use it when
creating a new blank grid or whether you invoke it on an existing grid):
- It ensures that any added blocks/bars continue to maintain full cell
  connectivity (i.e., there is a path from every light cell to every other light
  cell, going through light cells only).
- It generates a list of potential mutations that keep the grid design viable,
  and scores them using heuristics for fillability (taking preferred entries
  into account, if any).
- If an existing grid is of the American variety with every white square
  being a part of an across light as well as a down light (i.e., is "checked"),
  then, ensure that:
  - Every light is at least 3 letters in length.
  - Every white square is checked.
  - There are at most 4 consecutive horizontal or vertical blocks.
  - (Note that when you choose the "No blocks" menu choice while creating a new
    blank grid, "Add automagic blocks" will create an American grid variety.)
- Else, if an existing grid is of the blocked British variety where the grid is
  chequered but there are no two adjacent unchecked cells, then, ensure that:
  - Every light is at least 4 letters in length.
  - There are no two adjacent unchecked cells.
  - There are at most 4 consecutive horizontal or vertical blocks.
  - Lights have fewer than or equal to as many unchecked cells as checked cells,
    unless they have 9 or more letters, in which case they can have one more
    unchecked cell than checked cells.
- Else, if an existing grid is of the barred variety, then ensure that:
  - Every light is at least 4 letters in length.
  - There are no two adjacent unchecked cells.
  - There are at most 2 consecutive horizontal or vertical bars.
  - The number of unchecked cells `u` in a light of length `n` has these
    limits:
    | `n`     | `max u`     |
    |---------|-------------|
    | `<= 5`  | `1`         |
    | `<= 7`  | `2`         |
    | `<= 9`  | `3`         |
    | `<= 12` | `4`         |
    | `> 12`  | `ceil(n/3)` |
  - Denser barred grids are created (with more bars/unches while keeping the
    number of lights reasonable): candidate bars that do not increase the number
    of lights are preferred most of the time.
- No cell where you've already entered a grid-fill letter will be turned into a
  block. No consecutive group of filled cells that was not already a light will
  be turned into a light.
- The number of short lights (length 4 or less) does not exceed
  `Math.ceil(numLights / 6)`.
- Symmetry is maintained, unless the "Allow asymmetry" preference has been
  selected in the Edit menu.
- The above procedure loops until a heuristically-determined minimum number of
  lights is reached. The procedure can be repeated (the limit is successively
  raised, until no more blocks/bars can be added).

### Autofill algorithm

The autofill algorithm uses beam search to avoid backtracking. Here are some
details:

- Maintain a “beam” of K best candidates (my default is K = 64).
- At each step, pull out the best candidate from the beam and generate a bunch
  of its refinements (use randomness) by filling out one unfilled cell with
  one letter from its available choices. Prefer filling out a cell that is more
  constrained.
- Score these refinements and add the ones to the beam that are better than
  what’s already in the beam.
  - We need a score that reflects the *viability* of a candidate (i.e., the
    likelihood that it can be extended into a complete grid-fill).  Would also
    like to reward the algo for making forward progress.
  - Each light that is not fully filled in a candidate has a list of possible
    solutions (that can be efficiently retrieved using from the indexed
    lexicon).
  - These retrieved lists then imply, for each unfilled cell, lists of letters
    that can fill the cell. For checked cells, the choices are the intersection
    of the choices implied by the lights that intersect at that cell.
  - *viability(row, col)* maps the number of choices for that cell to the range
    *0..5*:
    ```
      viability = (#choices == 0) ? 0 : 1 + min(4, log2(#choices))
    ```
  - Heuristic: treat *viability(row, col) &divide; 5* as the independent
    probability of an unfilled cell being fillable.
  - *ScoreV = (∑{unfilled cells (r,c)} log(viability(r,c))) &divide; 100*
  - *ScoreV* is heuristically proportional to the probability that the
    current candidate can be fully filled. Note that if any *viability(r,c)* is
    0 then this candidate is already not viable. (The division by 100 just
    puts *ScoreV* on a scale comparable to the other two terms.)
  - Preference for popular words: *ScoreP* is the average, over all the lights
    (leaving out the child parts of linked clues), of the popularity of the
    best remaining choice for the light. This popularity is *1.0* for a word in
    the preferred-fills list, and otherwise it is *(N - rank) &divide; N*, where
    *rank* is the position of the word in the lexicon (which is sorted by
    decreasing popularity) and *N* is the lexicon's size. A light with no
    remaining choices contributes 0.
  - Boost for making progress: *ScoreF = 0.3 &times; (#filled cells)*. (When
    trying for a pangram, *ScoreF* also gets a bonus for every pangram letter
    that has been used so far, weighted by how rare that letter is.)
  - *Score = ScoreP + ScoreV + ScoreF* (the 0.3 was settled on after some
    experimentation).




## Copyright notices

### UKACD18

The original version of this list is available as
[a gzipped txt file at the Quinapalus site](https://www.quinapalus.com/UKACD18plus.txt.gz).

```
UKACD18
Copyright (c) 2009 J Ross Beresford
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions
are met:

1. Redistributions of source code must retain the above copyright
   notice, this list of conditions and the following disclaimer.

2. Redistributions in binary form must reproduce the above copyright
   notice, this list of conditions and the following disclaimer in the
   documentation and/or other materials provided with the distribution.

3. The name of the author may not be used to endorse or promote products
   derived from this software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE AUTHOR "AS IS" AND ANY EXPRESS OR
IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES
OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED.
IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY DIRECT, INDIRECT,
INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT
NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE,
DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY
THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT
(INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF
THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
```

### [Nediger List](https://codeberg.org/bewilderingly/Nediger-list),

```
MIT License

Copyright (c) 2026 bewilderingly

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
associated documentation files (the "Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the
following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial
portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO
EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
USE OR OTHER DEALINGS IN THE SOFTWARE.
```

### [CMUdict](http://www.speech.cs.cmu.edu/cgi-bin/cmudict)

```
CMUdict
-------

CMUdict (the Carnegie Mellon Pronouncing Dictionary) is a free
pronouncing dictionary of English, suitable for uses in speech
technology and is maintained by the Speech Group in the School of
Computer Science at Carnegie Mellon University.

The Carnegie Mellon Speech Group does not guarantee the accuracy of
this dictionary, nor its suitability for any specific purpose. In
fact, we expect a number of errors, omissions and inconsistencies to
remain in the dictionary. We intend to continually update the
dictionary by correction existing entries and by adding new ones. From
time to time a new major version will be released.

We welcome input from users: Please send email to Alex Rudnicky
(air+cmudict@cs.cmu.edu).

The Carnegie Mellon Pronouncing Dictionary, in its current and
previous versions is Copyright (C) 1993-2014 by Carnegie Mellon
University.  Use of this dictionary for any research or commercial
purpose is completely unrestricted. If you make use of or
redistribute this material we request that you acknowledge its
origin in your descriptions, as per the license information included
in the dictionary file (a Simplified BSD lincense).

If you add words to or correct entries in your version of this
dictionary, we would appreciate it if you could send these additions
and corrections to us (air+cmudict@cs.cmu.edu) for consideration in a
subsequent version. All submissions will be reviewed and approved by
the current maintainer, Alex Rudnicky at Carnegie Mellon University.

----------------------------------------------------------------------
The current version of cmudict is now cmudict-0.7b 
[First released November 19, 2014]

Note that the first '.' in the file name has changed to a '-' as it
was observed that file systems occasionally get confused about the
scope of the extension.

Please note that the dictionary is modified incrementally, to correct
errors are incorporate new words. If you require a unique version, be
sure to specify a revision when you check it out.

cmudict-0.7b includes various systematic fixes and additional words.
As always please let us know if you see a problem or want to suggest a
word.

----------------------------------------------------------------------
```

### [Dictionary collection in Portuguese (pt-BR)](https://github.com/fserb/pt-br)

```
MIT License

Copyright 2021 Fernando Serboncini

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies
of the Software, and to permit persons to whom the Software is furnished to do
so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Exet

```
MIT License

Copyright (c) 2020 Viresh Ratnakar

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

The latest code and documentation for Exet can be found at:
https://github.com/viresh-ratnakar/exet
```

