/*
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

Current version: v1.11.5, December 24, 2026
*/

function ExetModals() {
  this.modal = null;
  document.addEventListener('click', this.handleClick.bind(this));
  document.addEventListener('keydown', this.handleClick.bind(this));

  /**
   * UI freezer disables the entire UI (used for disruptive changes such as
   * switching lexicons).
   */
  this.uiFreezer = document.createElement('div');
  this.uiFreezer.style.display = 'none';
  this.uiFreezer.id = 'xet-ui-freezer';
  this.uiFreezer.className = 'xet-ui-freezer';
  this.uiFreezer.innerHTML = `
    <div id="xet-ui-freezer-msg" class="xet-ui-freezer-msg">
    </div>
  `;
  document.body.insertAdjacentElement('afterbegin', this.uiFreezer);
  this.uiFreezerMsg = document.getElementById('xet-ui-freezer-msg');
};

ExetModals.prototype.freezeUI = function(msg) {
  this.unfreezeUI();
  this.uiFreezerMsg.innerHTML = msg;
  this.uiFreezer.style.display = '';
}

ExetModals.prototype.unfreezeUI = function() {
  this.uiFreezerMsg.innerHTML = '';
  this.uiFreezer.style.display = 'none';
  if (this.freezeUnfreezeTimer) {
    clearTimeout(this.freezeUnfreezeTimer);
    this.freezeUnfreezeTimer = null;
  }
}

/**
 * func must be a bound func if it is from an object. Keep calling func
 * until it returns the empty string. When it does not, update the "freeze"
 * displayed msg with the return string.
 * Adds a button to the message to allow the user to quit.
 */
ExetModals.prototype.freezeCallUnfreeze = function(msg, func, ...args) {
  const msgPlus = `
  ${msg}
  <button class="xlv-small-button" onclick="exetModals.unfreezeUI()">Stop</button>
  `;
  this.freezeUI(msgPlus);
  this.freezeUnfreezeTimer = setTimeout(() => {
    const m = func(...args);
    if (m) {
      this.freezeCallUnfreeze(m, func, ...args);
    } else {
      this.unfreezeUI();
    }
  }, 1);
}

ExetModals.prototype.handleEscape = function() {
  if (this.modal) {
    this.hide();
  }
  if (exet.gridBuildingMode) {
    exet.exitGridBuildingMode();
  }
}

ExetModals.prototype.handleClick = function(e) {
  if (e.key == "Escape") {
    this.handleEscape();
  }
  if (this.modal && !this.modal.contains(e.target)) {
    this.hide();
  }
}

// If caller calls this in response to a click event e, then caller should also
// call e.stopPropagation().
ExetModals.prototype.showModal = function(elt) {
  this.hide();
  if (!elt) {
    return;
  }
  this.modal = elt;
  this.modal.style.display = 'block';
}

ExetModals.prototype.hide = function() {
  if (!this.modal) {
    return
  }
  if (exet.postscript && this.modal.id == 'xet-other-sections') {
    exet.postscript.style.display = 'none';
  }
  this.modal.style.display = 'none'
  this.modal = null;
}

/**
 * The Exet application object. There is a single instance, the global `exet`.
 * It wraps an Exolve puzzle (this.puz), holds the settings that go with the
 * puzzle (fill preferences, light regexps, the preferred and excluded word
 * lists, etc.), and owns the UI. Most of its methods are defined in the other
 * exet-*.js files, by adding to Exet.prototype.
 *
 * Whenever the crossword changes, its Exolve specs are regenerated from this
 * state by getExolve(), and the puzzle is rebuilt by updatePuzzle(), which
 * ends up calling setPuzzle() (the Exolve customizer) to re-create all of the
 * UI around the new puzzle.
 */
function Exet() {
  this.version = 'v1.11.5, December 24, 2026';
  this.puz = null;
  this.prefix = '';
  this.suffix = '';
  this.exolveOtherSec = '';
  this.preflex = [];
  this.preflexGroups = new Map;  // from lex index to array
  this.preflexSet = {};
  this.preflexHash = null;
  /**
   * preflexPidOf maps from the text of a preferred fill to its lex index,
   * used to determine which entries have been used and hence need bolding
   * in the rendering.
   */
  this.preflexPidOf = {};
  this.unpreflex = [];
  this.unpreflexSet = {};
  this.unpreflexHash = null;
  this.noProperNouns = false;
  this.requireEnums = true;
  this.noStemDupes = exetLexicon.hasOwnProperty('stems');
  this.region = '';
  this.asymOK = false;
  this.tryReversals = false;
  /**
   * lightRegexps has clue-index-like keys (which are only retained if
   * they are valid clue indices), and other keys (that do not look like
   * 'A5', 'D17', etc.) that are simply macros.
   */
  this.lightRegexps = {};
  /**
   * Only the clue-index-like keys from lightRegexps are present in
   * lightRegexpsC, which has compiled REs.
   */
  this.lightRegexpsC = {};
  this.minpop = 0;
  this.minscore = 0;
  this.setMinPop(exetConfig.defaultPopularity);  /** Also sets exet.minscore if exetLexicon has scores. */
  this.DRAFT = '[DRAFT]';
  this.CLUE_NOT_SET = 'Set clue and clear draft marker...';
  this.MENU_SEPARATOR = '<option disabled>' +
    '&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;' +
    '&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;' +
    '&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;&#9472;' +
     '</option>'; 
  this.TOP_CLEARANCE = 36;
  this.formatTags = {
    clear: {inClue: [true, false]},
    def: {open: '~{', close: '}~', inClue: [true]},
    i: {open: '<i>', close: '</i>', inClue: [true, false]},
    b: {open: '<b>', close: '</b>', inClue: [false]},
    u: {open: '<u>', close: '</u>', inClue: [false]},
    s: {open: '<s>', close: '</s>', inClue: [false]},
    caps: {inClue: [false]},
    alt: {inClue: [false]},
  }

  /**
   * Are we in assistive grid-building mode, where automagic suggestions are
   * shown for blocks/bars (and clue-editing is disabled).
   */
  this.gridBuildingMode = false;

  /**
   * Max lengths of preferred/disallowed word lists.
   */
  this.MAX_PREFLEX = 50000;
  /**
   * Max fodder length for anagramming/charades/containments listing.
   */
  this.MAX_FODDER_LENGTH = 13;

  // Start in the Exet tab
  this.currTab = "exet"
  this.savedIndsSelect = ""

  // State for Research tab
  this.researchTabChoice = 0;

  // State for throttled handlers
  this.throttledGridTimer = null;
  this.throttledPreflexTimer = null;
  this.throttledUnpreflexTimer = null;
  this.throttledClueTimer = null;
  this.throttledMetadataTimer = null;
  this.throttledCharadeTimer = null;
  this.throttledRepositionTimer = null;
  this.viabilityUpdateTimer = null;
  this.throttledRegexpTimer = null;
  this.inputLagMS = 400;
  this.longInputLagMS = 2000;
  this.sweepMS = 500;

  // State for "jump to most constrained" feature
  this.jumpConstrainedLastAt = 0;
  this.jumpConstrainedLastClue = '';
  this.jumpConstrainedViaFeature = false;
  this.jumpConstrainedJumping = false;

  // Params for light choices shown.
  this.sweepMaxChoices = 5000;
  this.sweepMaxChoicesSmall = 1000;
  this.shownLightChoices = 200;

  /**
   * Local storage usage. Filled by the first call to checkStorage().
   */
  this.lsUsed = -1;
  this.lsUsedAtStart = -1;
  this.lsLeftAtStart = -1;
  this.lsLeftIsAmple = true;

  /**
   * Tips, in the order in which they get shown. Each is [name, html]. Tips
   * that are also shown in a specific situation (not just in rotation) are
   * looked up by name, through the TIP_* indices computed below.
   */
  const tips = [
    ['enumMismatch', `If you want to allow enum mismatches, then add the line
     <blockquote>exolve-option: ignore-enum-mismatch</blockquote>
     using
     <i>Edit &gt; Add/Edit special sections: &gt; Other Exolve sections</i>.`],
    ['preferredFills', `You can specify up to ${this.MAX_PREFLEX} desired words to fill, using
     the <span style="color:green">"Set preferred fills"</span> button near
     the bottom. These words will be prioritized in autofill as well
     as in the suggested fills list.`],
    ['definitionPart', `In a cryptic clue, you can specify a part of the clue to be the definition
     part using Ctrl-d after selecting it. This part gets underlined when
     the solution is revealed.`],
    ['indicatorTopics', `When looking at any list of indicators through the "Lists" tab, you
     can type a topic word that describes the clue surface that you're
     trying to craft (in the blank provided near the top-right corner), and
     hit Enter, to highlight all words that might be related to that topic.`],
    ['analysis', `The "Analysis" button shows useful information about the grid, the
     grid-fill, and the clues. You can use it to check for issues such
     as: grids that are not fully connected, consecutive unchecked cells,
     too many long clues, too many uncommon entries, etc.`],
    ['ninas', `When setting a crossword with ninas, enter the nina letters first
     and mark them using <i>Edit &gt; Mark grid cell: &gt; Toggle nina ($)</i>.
     While you fill the rest of the grid, clearing lights will not
     erase any nina cells.`],
    ['preamble', `You can add a preamble to the crossword (e.g., some special instructions)
     using
     <i>Edit &gt; Add/Edit special sections: &gt; Preamble</i>.`],
    ['wordplayTabs', `Wordplay tabs such as "Charades" and "Anagrams" show candidate wordplays
     for the currently selected entry. However, you can edit the fodder text
     directly in the tab to experiment with alternatives.`],
    ['saving', `Saving the crossword as HTML (Exolve format) with solutions included
     can be done using the keyboard shortcut Ctrl-s (Cmd-s on Mac). Exet
     overrides the browser's default "save" functionality.`],
    ['pangrams', `You can use autofill to create pangrams, and even <i>constrained</i>
     pangrams, where all the letters in the alphabet get used over some
     specified cells, such as circled cells and unchecked cells.`],
    ['regexps', `You can specify regular expressions that constrains fill-choices
     shown for lights (for example, forcing a palindrome, or a specific
     substring) using the "Edit regexp constraints" Edit menu option.`],
    ['threeD', `You can create a <i>3-D</i> crossword using
     <i>New &gt; New 3-D grid:</i>. You can also reverse some lights with
     <i>Edit &gt; Reverse current light</i>. You can let autofill suggest
     reversals using the "Try reversals: [ ]" option on the main Exet tab.
     Reversed lights are often seen in 3-D crosswords.`],
    ['longFodder', `For some wordplay suggestions (anagrams, charades, containments), if the
     fodder is too long (longer than ${this.MAX_FODDER_LENGTH}), then we trim
     it down and indicate this trimming by showing it in red and showing
     exclamation marks next to it. You can generate the wordplay for the
     full untrimmed fodder by appending an exclamation mark at the end (this
     will be SLOW and may lock up your browser for a short while).`],
  ];
  this.tipsList = tips.map(tip => tip[1]);
  this.tipIdx = -1;
  const tipIndex = (name) => tips.findIndex(tip => tip[0] == name);
  this.TIP_ENUM_MISMATCH = tipIndex('enumMismatch');
  this.TIP_ANALYSIS = tipIndex('analysis');
  this.TIP_LONG_FODDER = tipIndex('longFodder');
  this.lastTipShownTime = 0;
};


Exet.prototype.renderPreview = function(spec, eltId) {
  try {
    let newPuz = new Exolve(spec, eltId, null, false, 0, 400, false)
    document.getElementById(
        `${newPuz.prefix}-controls-etc`).style.display = 'none';
    document.getElementById(
        `${newPuz.prefix}-clear-area`).style.display = 'none'
    newPuz.showNinasOnRevealAll = true;
    newPuz.revealAll(false)
  } catch (err) {
    console.log(err);
  }
}

Exet.prototype.setMinPop = function(m) {
  if (m < 0) {
    m = 0;
  }
  if (m > 100) {
    m = 100;
  }
  this.minpop = m;
  this.indexMinPop = Math.max(
      1, Math.floor(exetLexicon.startLen * (100 - m) / 100));
  if (exetLexicon.scoresSummary) {
    this.minscore = exetLexicon.scores[this.indexMinPop - 1];
  }
}

Exet.prototype.setMinScore = function(s) {
  if (s < exetLexicon.scoresSummary.min) {
    s = exetLexicon.scoresSummary.min;
  }
  if (s > exetLexicon.scoresSummary.max) {
    s = exetLexicon.scoresSummary.max;
  }
  this.minscore = s;
  this.indexMinPop = 1 + exetLexicon.scoreToIndex(s);
  this.minpop = 100 * (1 - (this.indexMinPop / exetLexicon.startLen));
}

Exet.prototype.handleMinLexChange = function(evt) {
  const lex = this.minlexInput.value.trim();
  if (lex == '' || isNaN(lex)) {
    /** Restore old value */
    this.renderMinLex();
    return;
  }
  if (exetLexicon.scoresSummary) {
    this.setMinScore(Number(lex));
  } else {
    this.setMinPop(Number(lex));
  }
  this.renderMinLex();
  this.resetViability();
  exetRevManager.throttledSaveRev(exetRevManager.REV_FILL_OPTIONS_CHANGE);
}

Exet.prototype.renderMinLex = function() {
  if (exetLexicon.scoresSummary) {
    this.minlexInput.value = this.minscore;
    this.minlexName.innerHTML = 'score';
    const min = exetLexicon.scoresSummary.min.toFixed(2);
    const max = exetLexicon.scoresSummary.max.toFixed(2);
    this.minlexSuffix.innerHTML = `[${min}-${max}]`;
  } else {
    this.minlexInput.value = this.minpop;
    this.minlexName.innerHTML = 'popularity';
    this.minlexSuffix.innerHTML = '%ile';
  }
  this.numlexInUseSpan.innerText = Number(this.indexMinPop - 1).toLocaleString();
  this.numlexSpan.innerText = Number(exetLexicon.startLen - 1).toLocaleString();
  if (this.autofill) {
    this.autofill.reshowSettings();
  }
}

/**
 * Puts the cursor on the cell (row, col) (default: the top-left cell),
 * activating the light that runs in direction dir ('A', 'D', or 'Z' for 3-D).
 * If dir is not one of these, a direction that has a light through the cell
 * is chosen.
 */
Exet.prototype.startNav = function(dir='A', row=0, col=0) {
  if (!this.puz) return;
  if (row < 0 || row >= this.puz.gridHeight ||
      col < 0 || col >= this.puz.gridWidth) {
    row = 0;
    col = 0;
  }
  if (dir != 'A' && dir != 'D' && dir != 'Z') {
    dir = 'A';
    const gridCell = this.puz.grid[row][col];
    if (gridCell.isLight && !gridCell.acrossClueLabel) {
      if (gridCell.downClueLabel) {
        dir = 'D';
      } else if (gridCell.z3dClueLabel) {
        dir = 'Z';
      }
    }
  }
  this.puz.currRow = row;
  this.puz.currCol = col;
  this.puz.currDir = dir;
  if (this.puz.grid[row][col].isLight) {
    this.puz.activateCell(row, col);
  } else {
    this.navDarkness(row, col);
  }
}

Exet.prototype.hideExolveElement = function(suffix) {
  const elt = document.getElementById(this.puz.prefix + '-' + suffix);
  if (elt) {
    elt.style.display = 'none';
  }
}

/**
 * Exolve only records where lights start. This also records where they end,
 * by setting endsAcrossClue, endsDownClue, or endsZ3dClue (to the clue's
 * label) on the last cell of every light.
 */
Exet.prototype.markClueEnds = function() {
  for (let r = 0; r < this.puz.gridHeight; r++) {
    for (let c = 0; c < this.puz.gridWidth; c++) {
      const gridCell = this.puz.grid[r][c];
      if (!gridCell.isLight) {
        continue;
      }
      if (gridCell.startsAcrossClue) {
        const last =
            gridCell.startsAcrossClue[gridCell.startsAcrossClue.length - 1];
        const lastCell = this.puz.grid[last[0]][last[1]];
        lastCell.endsAcrossClue = gridCell.startsClueLabel;
      }
      if (gridCell.startsDownClue) {
        const last =
            gridCell.startsDownClue[gridCell.startsDownClue.length - 1];
        const lastCell = this.puz.grid[last[0]][last[1]];
        lastCell.endsDownClue = gridCell.startsClueLabel;
      }
      if (gridCell.startsZ3dClue) {
        const last =
            gridCell.startsZ3dClue[gridCell.startsZ3dClue.length - 1];
        const lastCell = this.puz.grid[last[0]][last[1]];
        lastCell.endsZ3dClue = gridCell.startsClueLabel;
      }
    }
  }
}

/**
 * The Exolve "customizer": Exolve calls this every time it has built a puzzle
 * (see makeExolve()). Puzzles that Exet cannot handle (diagramless, rebus,
 * nodir, or non-numeric clues, or a language that does not match the lexicon)
 * are rejected with an alert. Otherwise puz becomes this.puz, and everything
 * around it is (re)built: the tabs and menus, the editable current-clue area,
 * the viability markers, and the fill-state and autofill objects. Some of
 * Exolve's handlers are also replaced (see replaceHandlers()).
 */
Exet.prototype.setPuzzle = function(puz) {
  if (puz.hasDgmlessCells) {
    alert('Diagramless cells are not supported');
    return;
  }
  if (puz.hasNodirClues) {
    alert('Nodir clues not yet supported');
    return;
  }
  if (puz.hasRebusCells) {
    alert('Rebus cells are not supported');
    return;
  }
  if (Object.keys(puz.offNumClueIndices).length > 0) {
    alert('Non-numeric clues not yet supported');
    return;
  }
  if ((puz.language && puz.language != exetLexicon.language) ||
      (!puz.language && 'en' != exetLexicon.language) ||
      (puz.languageScript && puz.languageScript != exetLexicon.script) ||
      (!puz.languageScript && 'Latin' != exetLexicon.script)) {
    alert('The lexicon is in ' +
          exetLexicon.language + ' (' + exetLexicon.script + ') but the ' +
          'puzzle has ' + puz.language + ' (' + puz.languageScript + ')');
    return;
  }
  if (puz.langMaxCharCodes != exetLexicon.maxCharCodes) {
    alert('Lexicon has MaxCharCodes = ' + exetLexicon.maxCharCodes +
          ' but the puzzle has ' + puz.langMaxCharCodes);
    return;
  }
  if (puz.columnarLayout) {
    puz.columnarLayout = false;
  }
  puz.gridcluesContainer.className = 'xlv-grid-and-clues-flex';
  puz.cluesContainer.className = 'xlv-clues';
  let gridFillChanges = false;
  for (let i = 0; i < puz.gridHeight; i++) {
    for (let j = 0; j < puz.gridWidth; j++) {
      const gridCell = puz.grid[i][j];
      if (!gridCell.isLight) continue;
      if (gridCell.skipNum) {
        alert('Skipped-number cells not yet supported');
        return;
      }
      if (gridCell.solution == '0') {
        gridCell.solution = '?';
        gridFillChanges = true;
      }
      if (gridCell.solution != '?' &&
          !exetLexicon.letterSet[gridCell.solution]) {
        alert('Entry ' + gridCell.solution + ' in grid[' + i + '][' + j +
              '] is not present in the lexicon. Marking the cell as unfilled.');
        gridCell.solution = '?';
        gridFillChanges = true;
      }
    }
  }
  this.puz = puz;
  puz.useWebifi = false;
  puz.hltOverwrittenMillis = 0;
  puz.showNinasOnRevealAll = true;
  puz.revealAll(false);

  if (!this.prefix && !this.suffix) {
    this.prefix = '' +
        '<!DOCTYPE html>\n' +
        '<html lang="en">\n' +
        '<head>\n' +
        '<meta charset="utf-8"/>\n' +
        '<meta name="viewport" ' +
            'content="width=device-width, initial-scale=1"/>\n' +
        '<link rel="stylesheet" type="text/css" href="' +
            exetState.exolveUrl + 'exolve-m.css"/>\n' +
        '<script src="' + exetState.exolveUrl + 'exolve-m.js"><\/script>\n' +
        '<\/head>\n' +
        '<body>\n' +
        '<script>\n' +
        'createExolve(`'
    this.suffix = '' +
        '`);\n' +
        '<\/script>\n' +
        '<\/body>\n' +
        '<\/html>\n'
  }
  this.exolveOtherSec = '';

  const sectionsToSkip = ['begin', 'grid', 'width', 'height', 'id', 'title',
                          'setter', 'copyright', 'nina', 'colour', 'color',
                          'question', 'across', 'down', '3d', '3d-across',
                          '3d-away', '3d-down', 'prelude', 'preamble',
                          'explanations', 'maker', 'reversals', 'language'];
  const rangesToSkip = [];
  for (let sec of sectionsToSkip) {
    if (this.puz.sectionLines[sec]) {
      rangesToSkip.push(this.puz.sectionLines[sec]);
    }
  }

  for (let l = 0; l < puz.numLines; l++) {
    const line = puz.specLines[l].trim();
    if (line.startsWith('exolve-end')) {
      break
    }
    let shouldSkip = false;
    for (let section of sectionsToSkip) {
      if (line.startsWith('exolve-' + section)) {
        shouldSkip = true;
        break;
      }
    }
    if (shouldSkip) {
      continue;
    }
    for (let range of rangesToSkip) {
      if (l >= range[0] && l <= range[1]) {
        shouldSkip = true;
        break;
      }
    }
    if (shouldSkip) {
      continue;
    }
    this.exolveOtherSec = this.exolveOtherSec + puz.specLines[l] + '\n';
  }
  this.exolveOtherSec = this.exolveOtherSec.trim();

  if (gridFillChanges) {
    this.updatePuzzle(0);
    return;
  }

  let clueChanges = false;
  let numA = 0;
  let numD = 0;
  let numZ = 0;
  for (let idx in puz.clues) {
    let clue = puz.clues[idx];
    if (clue.dir == 'A') numA++;
    else if (clue.dir == 'D') numD++;
    else if (clue.dir == 'Z') numZ++;
    if (!clue.clue) {
      clue.clue = this.draftClue(idx);
      clueChanges = true;
      continue;
    }
    const parseEnum = this.puz.parseEnum(clue.clue);
    if (!parseEnum.enumStr && clue.enumStr) {
      // Restore enum hidden by *
      clue.clue += ' ' + clue.enumStr +
                   (clue.enumParse && clue.enumParse.countShared ? '+' : '');
      clueChanges = true;
      continue;
    }
    this.renderClue(clue);
  }
  if (clueChanges) {
    this.updatePuzzle(0);
    return;
  }

  // No more updatePuzzle() calls below inside this function: we're
  // satisfied with what we have and do not need to tweak it.

  puz.gridInput.addEventListener('keydown', this.handleKeyDown.bind(this));
  puz.gridInput.addEventListener('input', this.throttledGridInput.bind(this));

  const firstFewTabs = [
    {
      id: "exet",
      display: "Exet",
      hover: "Main Exet functions: load, save, grid-fill, edit, etc.",
      sections: [],
      url: "",
    },
    {
      id: "research",
      display: "Research",
      hover: "Research tools for the current word and clue",
      sections: [],
    },
    {
      id: "anagrams",
      display: "Anagrams",
      hover: "Anagrams, composite/extended anagrams, anagrammed deletions",
      sections: [
        {id: "xet-companag", maker: this.makeCAParam,
         title: "Anagrams, composite/extended anagrams",},
        {id: "xet-anagdel", maker: this.makeCharadeParam,
         title: "Anagrammed deletions"},
      ],
    },
    {
      id: "containers",
      display: "Containers",
      hover: "Containments and insertions",
      sections: [
        {id: "xet-containments", maker: this.makeCharadeParam,
         title: "Containments and insertions"},
      ],
    },
    {
      id: "charades",
      display: "Charades",
      hover: "Charades",
      sections: [
        {id: "xet-charades", maker: this.makeCharadeParam,
         title: "Charades"},
      ],
    },
    {
      id: "edits-and-sounds",
      display: "Edits, Sounds",
      hover: "Edits (small substitutions, insertions, deletions), " +
             "Homophones, Spoonerisms",
      sections: [
        {id: "xet-edits", maker: this.makeCharadeParam,
         title: "Edits (deletions, insertions, and substitutions)"},
        {id: "xet-sounds", maker: this.makeSoundsParam,
         title: "&#x1F56A; Homophones~ and &#x1F50A; Spoonerisms&lrhar;"},
      ]
    },
  ];
  const lastFewTabs = [
    {
      id: "inds",
      display: "Lists",
      hover: "Cryptic indicators and abbreviations lists",
      sections: [],
    },
  ];

  this.tabs = {};
  for (let tab of firstFewTabs) {
    this.tabs[tab.id] = tab;
  }
  for (let tab of exetConfig.extraTabs) {
    if (tab.sections.length > 0) {
      for (let section of tab.sections) {
        if (typeof section.maker == 'string') {
          section.maker = this.getNamedMaker(section.maker);
        }
      }
    }
    this.tabs[tab.id] = tab;
  }
  for (let tab of lastFewTabs) {
    this.tabs[tab.id] = tab;
  }

  this.replaceHandlers()

  this.hideExolveElement('controls');
  this.hideExolveElement('saving');
  this.hideExolveElement('tools-link');
  this.hideExolveElement('print');
  this.hideExolveElement('webifi');
  this.hideExolveElement('notes');
  this.hideExolveElement('report-bug');
  this.hideExolveElement('exolve-link');
  this.hideExolveElement('postscript');

  this.copyright = document.getElementById(`${this.puz.prefix}-copyright`);
  this.copyright.innerHTML = `<span class="xet-action">Edit optional
      copyright notice: Ⓒ &nbsp;</span><span
      class="xet-editable"
      id="xet-copyright" contenteditable=true spellcheck=false
      oninput="exet.updateMetadata()">${this.puz.copyright}</span>`;
  this.copyright.style.display = '';
  this.xetCopyright = document.getElementById('xet-copyright');
  this.xetCopyright.title = 'Click to edit copyright';

  this.title = document.getElementById(`${this.puz.prefix}-title`);
  this.title.innerHTML = `<span class="xet-action" id="xet-title-cta">Edit optional
      title:</span><span
      class="xet-editable"
      id="xet-title" contenteditable=true spellcheck=false
      oninput="exet.updateMetadata()">${this.puz.title}</span>`;
  this.title.style.display = '';
  this.xetTitle = document.getElementById('xet-title');
  this.xetTitle.title = 'Click to edit title';
  this.xetTitleCTA = document.getElementById('xet-title-cta');

  this.setter = document.getElementById(`${this.puz.prefix}-setter`);
  this.setter.innerHTML = `<span class="xet-action" id="xet-setter-cta">Edit optional
      setter(s):</span><span
      class="xet-editable"
      id="xet-setter" contenteditable=true spellcheck=false
      oninput="exet.updateMetadata()">${this.puz.setter}</span>`;
  this.setter.style.display = '';
  this.xetSetter = document.getElementById('xet-setter');
  this.xetSetter.title = 'Click to edit setter';
  this.xetSetterCTA = document.getElementById('xet-setter-cta');

  this.preamble = document.getElementById(`${this.puz.prefix}-preamble`);
  this.explanations = document.getElementById(`${this.puz.prefix}-explanations`);

  // Make clues-box divs wider
  const cbs = document.getElementsByClassName('xlv-clues-box');
  for (let x = 0; x < cbs.length; x++) {
    cbs[x].style.width = '600px';
  }

  const aLabel = document.getElementById(`${this.puz.prefix}-across-label`);
  aLabel.insertAdjacentHTML('beforeend', ` (${numA} clues)`);
  const dLabel = document.getElementById(`${this.puz.prefix}-down-label`);
  dLabel.insertAdjacentHTML('beforeend', ` (${numD} clues)`);
  const zLabel = document.getElementById(`${this.puz.prefix}-z3d-label`);
  zLabel.insertAdjacentHTML('beforeend', ` (${numZ} clues)`);

  this.frame = document.createElement('div');
  this.frame.className = 'xet-frame';
  this.frame.id = 'xet-frame';
  this.puz.gridPanel.after(this.frame);

  delete this.shownChoicesHash;
  this.populateFrame();

  // Make current cell closer to white (so nina/colour can be seen better
  // when overlapping).
  this.puz.colorScheme['input'] = '#ffc6c4';

  // No special printing from this page.
  this.puz.printAsIs = true;

  // Add darkness and viability indicators ("viablots").
  for (let i = 0; i < puz.gridHeight; i++) {
    for (let j = 0; j < puz.gridWidth; j++) {
      const gridCell = puz.grid[i][j]
      if (gridCell.isLight && gridCell.solution == '?') {
        const viablot =
            document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        viablot.setAttributeNS(
            null, 'cx', puz.cellLeftPos(j, puz.circleR + puz.GRIDLINE +
                                           (puz.cellW/2 - puz.circleR)));
        viablot.setAttributeNS(
            null, 'cy', puz.cellTopPos(i, puz.circleR + puz.GRIDLINE +
                                          (puz.cellH/2 - puz.circleR)));
        viablot.setAttributeNS(null, 'class', 'xlv-cell-circle');
        viablot.style.fill = 'transparent';
        viablot.setAttributeNS(null, 'r', puz.circleR * 0.1);
        gridCell.viablot = viablot;
        gridCell.cellGroup.appendChild(viablot);
        viablot.addEventListener('click', puz.cellActivator.bind(puz, i, j));
      } else if (!gridCell.isLight) {
        const border = 4;
        const darkness =
          document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        darkness.setAttributeNS(null, 'x', this.puz.cellLeftPos(
            j, this.puz.GRIDLINE + border));
        darkness.setAttributeNS(null, 'y', this.puz.cellTopPos(
            i, this.puz.GRIDLINE + border));
        darkness.setAttributeNS(null, 'width',
                                this.puz.cellW - (2 * border));
        darkness.setAttributeNS(null, 'height',
                                this.puz.cellH - (2 * border));
        darkness.style.fill = 'transparent';
        if (!gridCell.cellGroup) {
          gridCell.cellGroup = document.createElementNS('http://www.w3.org/2000/svg', 'g');
          this.puz.svg.appendChild(gridCell.cellGroup);
        }
        gridCell.cellGroup.appendChild(darkness);
        gridCell.darkness = darkness;
        gridCell.cellGroup.addEventListener('click', this.navDarkness.bind(this, i, j));
      }
    }
  }

  // Display word list info
  const status = document.getElementById(`${this.puz.prefix}-status`);
  status.insertAdjacentHTML(
      'afterbegin',
      `<div style="padding-bottom:2px">
         <b>Word list</b> (${exetLexicon.language}/${exetLexicon.script}):
         ${this.maybeLexiconOptions()} <span id="xet-lexicon-id">${exetLexicon.id}</span>
       </div>`);
  this.lexiconId = document.getElementById('xet-lexicon-id');
  // Make the puzzle ID visible. But in a div, saving vspace.
  const idPara = document.getElementById(this.puz.prefix + '-id');
  if (idPara) {
    status.insertAdjacentHTML(
        'beforebegin', `<div class="xlv-metadata">${idPara.innerHTML}</div>`);
  }

  // Display sweeping activity indicator
  this.puz.gridParent.insertAdjacentHTML('beforeend',
    `<div class="xet-sweeping-box"
       title="When there is a flashing red circle here, Exet is ` +
       'autofilling and/or pruning away non-viable grid-fill suggestions ' +
       'in the background"> ' +
       '<div class="xet-sweeping" id="xet-sweeping"></div></div>');
  this.sweepIndicator = document.getElementById('xet-sweeping');

  this.markClueEnds();  /** Needed for some autofill options */
  this.fillState = new ExetFillState(this.puz);
  /**
   * Rebuilding the puzzle aborts a running autofill (resetViability() does
   * that), and the new Autofill panel is a fresh one: carry over the news.
   */
  const autofillWasRunning = !!(this.autofill && this.autofill.running);
  this.resetViability();  /** Also calls autofill.reset() */

  this.autofill = new ExetAutofill();
  if (autofillWasRunning) {
    this.autofill.noteAborted();
  }

  this.updateSweepInd();
  this.reposition();
}

Exet.prototype.populateSpellingsRegionMenu = function() {
  this.regionMenu.style.display = 'none';
  const haveRegions = exetLexicon.hasOwnProperty('regions');
  if (!haveRegions) return;
  let regionOptions = '';
  regionOptions = `
              <option title="Just use the spellings ranking in the word list as-is"
                value=''${('' == this.region) ? ' selected' : ''}>No preference</option>
    `;
  for (const r in exetLexicon.regions) {
    const dontUseSize = exetLexicon.regions[r].dontUse.size;
    regionOptions += `
      <option title="Prefer spellings from ${r} higher in preference (excludes ${dontUseSize} entries)"
        value="${r}"${(r == this.region) ? ' selected' : ''}>${r}</option>`
  }
  this.regionInput.innerHTML = regionOptions;
  this.regionMenu.style.display = '';
}

/**
 * Builds the main "Exet" tab: the menu bar (New, Open, Edit, Save, Fill
 * options, Analysis, etc.), written as one large HTML template with inline
 * handlers, and the panels and inputs that the menus show. Called by
 * setPuzzle().
 */
Exet.prototype.makeExetTab = function() {
  let exetTab = this.tabs["exet"]
  const properNounOptions = (exetLexicon.script != 'Latin') ? '' : `
            <span>
              <b title="If checked, this excludes proper nouns from ` +
                `fill suggestions">No proper nouns:</b>
              <input id="xet-no-proper-nouns" name="xet-no-proper-nouns"
                  value="no-proper-nouns" type="checkbox">
              </input>
            </span>
            &nbsp;`;
  const stemmingOptions = (exetLexicon.language != 'en') ? '' : `
            <span>
              <b title="If checked, this excludes word choices that have ` +
                  `the same stemmed forms as any other entries (e.g., if ` +
                  `SWIM is picked, then SWIMS will not be considered)">` +
                  `No stem-dupes:</b>
              <input id="xet-no-stem-dupes" name="xet-no-stem-dupes"
                  value="no-stem-dupes" type="checkbox">
              </input>
            </span>
            &nbsp;`;
  exetTab.content.innerHTML = `
<div class="xet-controls-col">
  <div class="xet-menu">
    <ul>
      <li class="xet-dropdown">
        <div class="xet-dropbtn"
            title="Click to create a new puzzle">New</div>
        <div class="xet-dropdown-content">
          <div class="xet-dropdown-div">
            <div style="font-style:italic">
              <label for="xet-w">Width:</label>
              <input id="xet-w" name="xet-w" value="${exetConfig.defaultDimension}"
                type="text" size="3" maxlength="3" placeholder="W">
              </input>
              &times;
              <label for="xet-h">Height:</label>
              <input id="xet-h" name="xet-h" value="${exetConfig.defaultDimension}"
                type="text" size="3" maxlength="3" placeholder="H">
              </input>
              Unique ID:
              <input id="xet-id" name="xet-id"
                value="xet-${Math.random().toString(36).substring(2, 8)}"
                title="Please change to a meaningful alphanumeric id (beginning with a letter) to identify easily later"
                type="text" size="15" maxlength="30" placeholder="alphanumeric unique id">
              </input>
            </div>
          </div>
          <hr>
          <div class="xet-dropdown-item"
              title="Doubly checked U.S.-style blocked grid with already added blocks that you can modify as needed"
                onclick="exetBlankFromMenu('', true, false, false, false, false);">
              New U.S.-style doubly-checked grid (with blocks added)
          </div>
          <hr>
          <div class="xet-dropdown-div" style="padding-bottom:0"
              title="Chequered grid with already added blocks that you can modify as needed">
            New blocked lattice grid (with blocks added):
            <div class="xet-controls-row">
              <div class="xet-dropdown-item"
                   title="Blocked with no top/left unches"
                onclick="exetBlankFromMenu('', true, true, false, false);">
                <img class="xet-icon" src="no-unches.png"/>
              </div>
              <div class="xet-dropdown-item"
                   title="Blocked with top but not left unches"
                onclick="exetBlankFromMenu('', true, true, true, false);">
                <img class="xet-icon" src="t-unches.png"/>
              </div>
              <div class="xet-dropdown-item"
                   title="Blocked with left but not top unches"
                onclick="exetBlankFromMenu('', true, true, false, true);">
                <img class="xet-icon" src="l-unches.png"/>
              </div>
              <div class="xet-dropdown-item"
                   title="Blocked with top/left unches"
                onclick="exetBlankFromMenu('', true, true, true, true);">
                <img class="xet-icon" src="tl-unches.png"/>
              </div>
            </div>
          </div>
          <hr>
          <div class="xet-dropdown-div" style="padding-bottom:0"
              title="Starting point for a chequered grid to which you will manually add blocks (try 'Edit > Build grid assistively')">
            New blocked lattice grid (no added blocks):
            <div class="xet-controls-row">
              <div class="xet-dropdown-item"
                   title="Blocked with no top/left unches"
                onclick="exetBlankFromMenu('', false, true, false, false);">
                <img class="xet-icon" src="no-unches.png"/>
              </div>
              <div class="xet-dropdown-item"
                   title="Blocked with top but not left unches"
                onclick="exetBlankFromMenu('', false, true, true, false);">
                <img class="xet-icon" src="t-unches.png"/>
              </div>
              <div class="xet-dropdown-item"
                   title="Blocked with left but not top unches"
                onclick="exetBlankFromMenu('', false, true, false, true);">
                <img class="xet-icon" src="l-unches.png"/>
              </div>
              <div class="xet-dropdown-item"
                   title="Blocked with top/left unches"
                onclick="exetBlankFromMenu('', false, true, true, true);">
                <img class="xet-icon" src="tl-unches.png"/>
              </div>
            </div>
          </div>
          <hr>
          <div class="xet-dropdown-item"
              title="Blank starting-point-grid for a blocked or barred grid to which you will manually add blocks/bars (try 'Edit > Build grid assistively')">
            New blank grid (add blocks/bars later), choose style:
            <div class="xet-dropdown-submenu">
              <div class="xet-dropdown-subitem"
                  onclick="exetBlankFromMenu('', false, false, false, false, true);">
                With enums
              </div>
              <div class="xet-dropdown-subitem"
                  onclick="exetBlankFromMenu('', false, false, false, false, false);">
                Without enums (U.S.-style)
              </div>
            </div>
          </div>
          <hr>
          <hr>
          <div class="xet-dropdown-item">
            New barred grid:
            <div class="xet-dropdown-submenu">
              <div style="padding:4px;text-align:center">
                <div>
                  <label for="xet-barred-w">Width:</label>
                  <input id="xet-barred-w" name="xet-barred-w" value="12"
                    type="text" size="3" maxlength="3" placeholder="W">
                  </input>
                  &times;
                  <label for="xet-barred-h">Height:</label>
                  <input id="xet-barred-h" name="xet-barred-h" value="12"
                    type="text" size="3" maxlength="3" placeholder="H">
                  </input>
                </div>
                <br>
                <div>
                  Unique ID:
                  <input id="xet-barred-id" name="xet-barred-id"
                    value="xet-${Math.random().toString(36).substring(2, 8)}"
                    title="Please change to a meaningful alphanumeric id (beginning with a letter) to identify easily later"
                    type="text" size="15" maxlength="30" placeholder="alphanumeric unique id">
                  </input>
                </div>
              </div>
              <hr/>
              <div class="xet-dropdown-subitem"
                  onclick="exetBlankFromMenu('barred-', true, false, false, false, true, true);">
                Create new barred grid!
              </div>
            </div>
          </div>
          <hr>
          <hr>
          <div class="xet-dropdown-item">
            New 3-D grid:
            <div class="xet-dropdown-submenu">
              <div style="padding:4px;text-align:center">
                <div>
                  <label for="xet-3d-w">Width:</label>
                  <input id="xet-3d-w" name="xet-3d-w" value="7"
                    type="text" size="3" maxlength="3" placeholder="W">
                  </input>
                  &times;
                  <label for="xet-3d-h">Layers:</label>
                  <input id="xet-3d-h" name="xet-3d-h" value="5"
                    type="text" size="3" maxlength="3" placeholder="H">
                  </input>
                </div>
                <br>
                <div>
                  &times;
                  <label for="xet-3d-d">Depth:</label>
                  <input id="xet-3d-d" name="xet-3d-d" value="5"
                    type="text" size="3" maxlength="3" placeholder="D">
                  </input>
                </div>
                <br>
                <div>
                  Unique ID:
                  <input id="xet-3d-id" name="xet-3d-id"
                    value="xet-${Math.random().toString(36).substring(2, 8)}"
                    title="Please change to a meaningful alphanumeric id (beginning with a letter) to identify easily later"
                    type="text" size="15" maxlength="30" placeholder="alphanumeric unique id">
                  </input>
                </div>
              </div>
              <hr/>
              <div class="xet-dropdown-subitem"
                  onclick="exetBlank3D(document.getElementById('xet-3d-w').value, ` +
                    `document.getElementById('xet-3d-h').value, ` +
                    `document.getElementById('xet-3d-d').value, ` +
                    `document.getElementById('xet-3d-id').value);">
                Create new 3-D grid!
              </div>
            </div>
          </div>
        </div>
      </li>
      <li class="xet-dropdown">
        <div class="xet-dropbtn"
            title="Click to open a puzzle file or a previously saved puzzle">Open</div>
        <div class="xet-dropdown-content">
          <div class="xet-dropdown-item" id="xet-show-puz-chooser">
            Choose a puzzle previously opened with Exet
          </div>
          <div class="xet-dropdown-item" id="xet-show-rev-chooser">
            Go back to a specific revision of the current puzzle
          </div>
          <div class="xet-dropdown-item">
            Open Exolve or .puz or .ipuz file: <input id="xet-file"
                onchange="exetLoadFile();" type="file"></input>
          </div>
        </div>
      </li>
      <li class="xet-dropdown">
        <div class="xet-dropbtn"
            title="Click to make grid and other changes (please ` +
            `also note the listed keyboard shortcuts)">Edit</div>
        <div class="xet-dropdown-content">

          <div title="Toggle whether the current cell is a block or not" ` +
              `class="xet-dropdown-item" onclick="exet.handleKeyDown('.')">
            Toggle block in cell (.)
          </div>
          <div class="xet-dropdown-item">
            Toggle bar in cell:
            <div class="xet-dropdown-submenu">
              <div class="xet-dropdown-subitem"
                  title="Toggle bar after this cell"
                  onclick="exet.handleKeyDown('|')">
                Toggle bar-after (|)
              </div>
              <div class="xet-dropdown-subitem"
                  title="Toggle bar under this cell"
                  onclick="exet.handleKeyDown('_')">
                Toggle bar-under (_)
              </div>
            </div>
          </div>

          <hr>
          <div class="xet-dropdown-item"
              title="Interactively build grid, using automagic suggestions for good blocks/bars based upon fill-viability"
              onclick="exet.enterGridBuildingMode()">
            Build grid assistively
          </div>
          <div class="xet-dropdown-item"
              title="Try to automatically add random blocks while maintaining a valid grid"
              onclick="exet.handleKeyDown('#')">
            Add automagic blocks (#)
          </div>
          <div class="xet-dropdown-item"
              title="Try to automatically add random bars while maintaining a valid grid"
              onclick="exet.handleKeyDown('+')">
            Add automagic bars (+)
          </div>

          <hr>
          ${ExetAutofill.getUI()}

          <div title="Accept all current autofilled entries"
              class="xet-dropdown-item" onclick="exet.acceptAll()">
            Accept autofilled entries (=)
          </div>
          <div title="Jump to the most constrained unfilled light. Repeat within ${Math.round(this.longInputLagMS/1000)}s to navigate to successively less constrained lights"
              class="xet-dropdown-item"
              onclick="exet.jumpToMostConstrained()">
            Jump through most constrained unfilled lights (!)
          </div>
          <hr>

          <div class="xet-dropdown-item">
            Mark grid cell:
            <div class="xet-dropdown-submenu">
              <div class="xet-dropdown-subitem"
                title="Toggle encircling of cell"
                onclick="exet.handleKeyDown('@')">
                Toggle encircling (@)
              </div>
              <div class="xet-dropdown-subitem"
                title="Toggle marking cell prefilled"
                onclick="exet.handleKeyDown('0')">
                Toggle marking prefilled (0)
              </div>
              <div class="xet-dropdown-subitem" id="xet-toggle-nina"
                  title="Toggle marking cell/light as part of a nina">
                Toggle nina ($)
              </div>
              <div class="xet-dropdown-subitem"
                  id = "xet-toggle-colour" title="Toggle colouring cell/light">
                Toggle colouring (^)
              </div>
              <div class="xet-dropdown-subitem"
                  onclick="exet.clearAllMarkings()"
                  id = "xet-clear-all-markings"
                  title="Clear all circles, prefills, colours, ninas">
                Clear all markings!
              </div>
            </div>
          </div>

          <div class="xet-dropdown-item"
              title="Will not ask for confirmation before clearing."
              onclick="exet.puz.clearCurr()">
             Clear current light (Ctrl-q)
          </div>

          <div class="xet-dropdown-item"
              title="Will ask for confirmation before clearing."
              onclick="exet.puz.clearAll()">
             Clear all the lights! (Ctrl-Q)
          </div>

          <div class="xet-dropdown-item"
               title="Reverse the orientation of the currently active light (will ask for confirmation). If it's part of a linked group of clues, the linked group will get broken up."
               onclick="exet.reverseLight()">
             Reverse current light
          </div>

          <hr>

          <div class="xet-dropdown-item">
            Add/edit special sections:
            <div class="xet-dropdown-submenu">
              <div class="xet-dropdown-subitem" id="xet-edit-preamble"
                   title="Add or edit the 'preamble' section">
               Preamble
              </div>
              <div class="xet-dropdown-subitem" id="xet-edit-explanations"
                   title="Add or edit the 'explanations' section">
               Explanations
              </div>
              <div class="xet-dropdown-subitem" id="xet-edit-questions"
                   title="Add or edit the 'questions' section">
               Questions
              </div>
              <div class="xet-dropdown-subitem" id="xet-edit-other-sections"
                   title="Add or edit other Exolve sections">
               Other Exolve sections
              </div>
            </div>
          </div>

          <div class="xet-dropdown-item" id="xet-edit-regexps"
               title="Edit regexp constraints (and macros for using within them) for lights.">
             Edit regexp constraints
          </div>

          <div class="xet-dropdown-item">
            Preferences:
            <div class="xet-dropdown-submenu">
              <div class="xet-dropdown-subitem">
                <input type="checkbox" id="xet-spellcheck"></input>
                Spellcheck clues/annos
              </div>
              <div style="padding:10px"
                  title="If you check this, then 'Toggle block/bar' ` +
                  `will not automatically enforce symmetry for this crossword">
                <input id="xet-asymmetry-ok" name="xet-asymmetry-ok"
                  value="asymmetric" type="checkbox">
                </input>
                <i>Allow asymmetry</i>
              </div>
            </div>
          </div>

        </div>
      </li>
      <li class="xet-dropdown">
        <div class="xet-dropbtn" title="Click to see analyses of the ` +
            `crossword (grid, grid-fill, clues)">Analysis</div>
        <div class="xet-dropdown-content xet-analysis" id="xet-analysis">
        </div>
      </li>
      <li class="xet-dropdown">
        <div class="xet-dropbtn" title="Click to save, with some formatting options">Save</div>
        <div class="xet-dropdown-content" id="xet-save">
          <div class="xet-dropdown-div">
            <b>Settings:</b>
            <div title="Change this to your own URL prefix for exolve-m.js ` +
              `and exolve-m.css. Only used when saving as Exolve if the ` +
              `Exolve data did not already have these URLs. Press Esc after ` +
              `clicking in the box to revert to default.">
              Exolve URL prefix:<br>
              <input id="xet-xlv-url-prefix" name="xet-xlv-url-prefix"
                value="${exetState.exolveUrl}"
                placeholder="Press Esc after clicking in the box to revert ` +
                  `to default" type="text" size="40" maxlength="100">
              </input>
            </div>
          </div>
          <hr>
          <div id="xet-save-warnings" class="xet-dropdown-div xet-red"></div>
          <hr>
          <div class="xet-dropdown-item">
            Download Exolve HTML file...
            <div class="xet-dropdown-submenu">
              <div class="xet-dropdown-subitem" onclick="exet.download(true)">
                With solutions (Ctrl-s)<br>
                (exet-exolve-<span class="xet-filetitle"></span>.html)
              </div>
              <div class="xet-dropdown-subitem" onclick="exet.download(false)">
                Without solutions<br>
                (exet-exolve-<span class="xet-filetitle"></span>-sans-solutions.html)
              </div>
            </div>
          </div>
          <div class="xet-dropdown-item">
            Print or download PDF file...
            <div class="xet-dropdown-submenu">
              <div class="xet-dropdown-subitem" onclick="exet.print(true)">
                With solutions
              </div>
              <div class="xet-dropdown-subitem" onclick="exet.print(false)">
                Without solutions
              </div>
            </div>
          </div>
          <div class="xet-dropdown-item" onclick="exet.downloadDotPuz()">
              Download PUZ file<br>
              (exet-<span class="xet-filetitle"></span>.puz)
          </div>
          <div class="xet-dropdown-item" onclick="exet.downloadIPuz()">
              Download IPUZ file<br>
              (exet-<span class="xet-filetitle"></span>.ipuz)
          </div>
          <div class="xet-dropdown-item">
            Download grid image PNG file...
            <div class="xet-dropdown-submenu">
              <div class="xet-dropdown-subitem" onclick="exet.saveGridImg(true)">
                With solutions<br>
                (exet-<span class="xet-filetitle"></span>-solution-grid.png)
              </div>
              <div class="xet-dropdown-subitem" onclick="exet.saveGridImg(false)">
                Without solutions<br>
                (exet-<span class="xet-filetitle"></span>-blank-grid.png)
              </div>
            </div>
          </div>
          <div class="xet-dropdown-item">
            Copy Exolve HTML widget code...
            <div class="xet-dropdown-submenu">
              <div class="xet-dropdown-div">
                <textarea rows="15" cols="32" id="xet-xlv-widget">
                </textarea>
              </div>
              <div class="xet-dropdown-subitem"
                  onclick="exet.toClipboard(true, 'xet-xlv-widget')">
                With solutions &#128203;
              </div>
              <div class="xet-dropdown-subitem"
                  onclick="exet.toClipboard(false, 'xet-xlv-widget')">
                Without solutions &#128203;
              </div>
            </div>
          </div>
          <hr>
          <div id="xet-xst-show-panel" class="xet-dropdown-item">
            Upload for hosting at Exost
          </div>
        </div>
      </li>
      <li class="xet-dropdown">
        <div class="xet-dropbtn" id="xet-storage-heading">Storage</div>
        <div class="xet-dropdown-content" id="xet-storage">
          <div class="xet-dropdown-item" onclick="exetRevManager.autofree()"
              title="Back up all current crosswords to exet-backup-[timestamp].json and then purge every other old revision (keeping latest 25 and latest hour's revisions untouched). A convenient combination of the next two menu choices."
              id="xet-auto-free-space">
            <span class="xet-green">Auto-Free!</span>: Save back-up file, then purge some old revisions
          </div>
          <div class="xet-dropdown-item" id="xet-manage-storage">
            Manage local storage (Used =
                <span id="xet-local-storage-used"></span> MB,
            Available &asymp; 
              <span id="xet-local-storage-free"></span> MB)
          </div>
          <div class="xet-dropdown-item"
             onclick="exetRevManager.saveAllRevisions()">
            Back up all current crosswords to exet-backup-<i>timestamp</i>.json
            <br></br>
            <span id="xet-last-backup">Last backed up at:
              <span id="xet-last-backup-time"></span></span>
          </div>
          <div class="xet-dropdown-item">
            Merge saved back-ups file:
            <input id="xet-merge-revs-file"
               onchange="exetRevManager.mergeRevisionsFile()" type="file"
               accept=".json"></input><br>
            <input id="xet-merge-only-latest-revs"
               name="xet-merge-only-latest-revs"
              checked=true value="merge-only-latest-revs" type="checkbox">
            </input>
            Take only the latest revision per crossword
          </div>
          <hr>
          <hr>
        </div>
      </li>
      <li class="xet-dropdown" style="float:right;">
        <div class="xet-dropbtn" id="xet-about" title="Click to see notes, ` +
            `notices, and pointers about Exet...">About <span
            id='xet-outdated' style='display:none'>&#9888;</span></div>
        <div class="xet-dropdown-content"
            style="right:0;width:90ch;padding:8px;">
          <div id="xet-outdated-message" style="display:none"></div>
          <iframe id="xet-about-iframe" class="xet-about"
              src="about-exet.html">
          </iframe>
        </div>
      </li>
      <li class="xet-dropdown" style="float:right">
        <div class="xet-dropbtn"
            title="Review usage tips">Tips</div>
        <div class="xet-dropdown-content xet-tips" id="xet-tips"
            style="right:0">
          <button id="xet-prev-tip" title="See previous tip"
              onclick="exet.navTip(-1)"
              class="xlv-small-button">Prev</button>
          <button id="xet-random-tip" title="See another tip"
              onclick="exet.setRandomTip()"
              class="xlv-small-button">Random</button>
          <button id="xet-next-tip" title="See next tip"
              onclick="exet.navTip(1)"
              class="xlv-small-button">Next</button>
          <div class="xet-tip" id="xet-tip">
          </div>
        </div>
      </li>
    </ul>
    <div id="xet-rev-chooser" class="xet-rev-chooser" style="display:none">
    </div>
  </div>
  <hr class="xet-full-width"/>
  <div id="xet-temp" style="display:none">
  </div>

  <div class="xet-controls-row xet-high-tall-box">
    <div class="xet-controls-col xet-panel-left" style="position:relative">
      <span class="xet-light-regexp-icon"
          title="This light has a regexp constraint, click to view/edit."
          id="xet-light-regexp-icon">&#128279;</span>
      <div class="xet-fills-heading">
        <span style="font-weight:bold" title="Click on a suggestion below to ` +
            `select it.">Choose grid-fill:</span>
        <button class="xlv-small-button" style="padding:5px 4px;color:black"
            title="Click to see grid-fill possibilities from web sources of words and phrases"
            id="xet-show-web-fills">Web sources
          <div class="xet-web-fills-panel"
              title="Click anywhere outside this box to dismiss it"
              id="xet-web-fills-panel" style="display:none">
          </div>
        </button>
      </div>
      <div class="xet-choices-box" id="xet-light-choices-box">
        <table id="xet-light-choices"
          title="Click to choose this entry (green if in the preferred fills list)"
          class="xet-choices">
        </table>
        <table id="xet-light-rejects"
          title="Click to choose this entry that matches the letters filled so far, but does not seem viable towards a complete grid-fill (green if in the preferred fills list)"
          class="xet-choices">
        </table>
      </div>
      <div title="You can provide up to ${this.MAX_PREFLEX} preferred words/phrases to try ` +
          `and use in the grid-fill" class="xet-long-button">
        <button class="xlv-small-button" style="padding:5px 4px"
          id="xet-edit-preflex">Set preferred fills</button>
        <span class="xet-smaller-text">
          <span id="xet-preflex-used">0</span>/<span id="xet-preflex-size">${this.preflex.length}</span> used
        </span>
      </div>
      <div title="You can provide words/phrases to exclude from the ` +
        `grid-fill, set a minimum popularity, and include/exclude proper nouns"
          class="xet-long-button">
        <button class="xlv-small-button"
            style="padding:5px 4px;color:chocolate"
            id="xet-edit-unpreflex">Set fill exclusions</button>
        <span class="xet-smaller-text">
          <span id="xet-unpreflex-size">${this.unpreflex.length}</span> set
        </span>
      </div>
      <div class="xet-text-editor"
          title="Click anywhere outside this box to dismiss it"
          id="xet-preflex-editor" style="display:none">
        <div>
          List of preferred words/phrases (up to ${this.MAX_PREFLEX}):
          <span class="xet-processing" style="display:none"
              id="xet-preflex-processing">
            (processing...)
          </span>
        </div>
        <div class="xet-choices-box xet-mid-tall-box">
          <div style="height:100ch;width:30ch" id="xet-preflex-input"
            contenteditable="true" class="xet-preflex-entry"
            oninput="exet.throttledUpdatePreflex()"></div>
        </div>
      </div>
      <div class="xet-text-editor"
          title="Click anywhere outside this box to dismiss it"
          id="xet-unpreflex-editor" style="display:none">
        <div>
           List of words/phrases that you do not want as fills:
        </div>
        <div class="xet-choices-box xet-mid-tall-box">
          <textarea rows="100" cols="25" id="xet-unpreflex-input"
            class="xet-unpreflex-entry"
            oninput="exet.throttledUpdateUnpreflex()"></textarea>
        </div>
      </div>
    </div>
    <div class="xet-controls-col xet-panel-right">
      <div id="xet-fill-settings" class="xet-fill-settings">
        <div class="xet-controls-col">
          <div title="Limit fill suggestions to words/phrases above this ` +
              `percentile threshold of popularity. Set this to 100 to use ` +
              `only the preferred fills list.">
            <b>Minimum <span id="xet-minlex-name"></span>:</b>
            <input id="xet-minlex" name="xet-minlex" class="xlv-answer"
              size="4" maxlength="4" type="text"></input>
            <span id="xet-minlex-suffix"></span>
            <span class="xet-fill-settings-summary"
                title="Note that the number of lexicon entries indicated here could include some already counted in preferred fills, if there is overlap.">
              (<span id="xet-numlex-in-use">${Number(
                  this.indexMinPop - 1).toLocaleString()}</span> of
              <span id="xet-numlex">${Number(
                  exetLexicon.startLen - 1).toLocaleString()}</span>
              words/phrases)
            </span>
          </div>
          <div class="xet-controls-row">
            ${properNounOptions}
            ${stemmingOptions}
            <span id="xet-spellings-region-menu">
              <b title="Choose a spellings region preference">
                  Spellings:</b>
              <select id="xet-spellings-region" style="vertical-align:text-top">
              </select>
              &nbsp;
            </span>
            <span>
              <b title="If checked, this allows trying reversals of unfilled ` +
                  `lights, when finding fill suggestions. Caveat: reversed ` +
                  `lights are non-standard (generally only seen in 3-d crosswords)!">Try reversals:</b>
              <input id="xet-try-reversals" name="xet-try-reversals"
                  value="try-reversals" type="checkbox">
              </input>
            </span>
          </div>
        </div>
      </div>
      <div id="xet-clues" class="xet-panel xet-clues-panel xet-clues-box"
        title="You can edit the current clue as shown above ` +
          `the grid by clicking on it.">
      </div>
    </div>
  </div>
</div>
<div id="xet-preamble" class="xet-text-editor" style="display:none">
  <div style="padding:6px">
    <b>Edit the contents of the optional "preamble" section:</b><br>
    The preamble is shown at the top of the crossword, and includes any special
    instructions or notes that the setter might want to provide to solvers.
    HTML tags may be used in this section.
  </div>
  <div class="xet-choices-box xet-mid-tall-box">
     <textarea rows="100" cols="55" wrap="hard" id="xet-preamble-text">
     </textarea>
  </div>
</div>
<div id="xet-explanations" class="xet-text-editor" style="display:none">
  <div style="padding:6px">
    <b>Edit the contents of the optional "explanations" section:</b><br>
    The explanations section is shown under the crossword, after a fully
    correct solution is checked or the full solution is revealed. It might
    include notes from the setter about any special theme or features that
    the setter might want to share with solvers.
    HTML tags may be used in this section.
  </div>
  <div class="xet-choices-box xet-mid-tall-box">
     <textarea rows="100" cols="55" wrap="hard" id="xet-explanations-text">
     </textarea>
  </div>
</div>
<div id="xet-questions" class="xet-text-editor" style="display:none">
</div>
<div id="xet-tweak-colour-nina" class="xet-text-editor"
  style="display:none">
</div>
<div id="xet-regexps" class="xet-text-editor"
  style="display:none">
</div>
<div id="xet-other-sections" class="xet-text-editor" style="display:none">
  <div style="padding:6px">
    <b>Edit these additional Exolve sections here, if desired:</b><br>
    <ul>
    <li><a href="https://github.com/viresh-ratnakar/exolve#exolve-credits">exolve-credits</a>,
        <a href="https://github.com/viresh-ratnakar/exolve#exolve-email">exolve-email</a></li>
    <li><a href="https://github.com/viresh-ratnakar/exolve#exolve-force-hyphen-right-exolve-force-hyphen-below-exolve-force-bar-right-exolve-force-bar-below">exolve-force-{bar,hyphen}-{below,right}</a></li>
    <li><a href="https://github.com/viresh-ratnakar/exolve#exolve-option">exolve-option</a>,
        <a href="https://github.com/viresh-ratnakar/exolve#exolve-postscript">exolve-postscript</a>,
        <a href="https://github.com/viresh-ratnakar/exolve#rebus-cells">exolve-no-rebus</a></li>
    <li><a href="https://github.com/viresh-ratnakar/exolve#exolve-relabel">exolve-relabel</a>,
        <a href="https://github.com/viresh-ratnakar/exolve#exolve-submit">exolve-submit</a></li>
    <li><a href="https://github.com/viresh-ratnakar/exolve#exolve-cell-size">exolve-cell-size</a>,
        <a href="https://github.com/viresh-ratnakar/exolve#exolve-cell-decorator">exolve-cell-decorator</a></li>
    </ul>
    If there are any problems in parsing the text, then the error will be shown in red below and
    the text will not be used until the error is fixed.
  </div>
  <div id="xet-other-sections-error" style="min-height:20px" class="xet-red">
  </div>
  <div class="xet-choices-box xet-mid-tall-box">
     <textarea rows="80" cols="55" wrap="hard" id="xet-other-sections-text">
     </textarea>
  </div>
</div>
  `;
  // Set up menu click handling
  const menuButtons = exetTab.content.getElementsByClassName('xet-dropbtn');
  for (let i = 0; i < menuButtons.length; i++) {
    let menuPanel = menuButtons[i].nextElementSibling;
    menuButtons[i].addEventListener('click', e => {
      if (menuPanel.id && menuPanel.id == "xet-analysis") {
        exet.updateAnalysis(menuPanel);
      } else if (menuPanel.id && menuPanel.id == "xet-save") {
        exet.updateSavePanel(menuPanel);
      }
      exetModals.showModal(menuPanel);
      e.stopPropagation();
    });
    menuButtons[i].addEventListener('mouseenter', e => {
      if (!exetModals.modal ||
          !exetModals.modal.classList.contains('xet-dropdown-content')) {
        return;
      }
      exetModals.hide();
    });
  }
  this.tips = document.getElementById("xet-tips");
  this.tip = document.getElementById("xet-tip");
  this.setRandomTip();

  this.lChoices = document.getElementById("xet-light-choices");
  this.lRejects = document.getElementById("xet-light-rejects");
  this.webFillsPanel = document.getElementById("xet-web-fills-panel");
  this.showWebFillsButton = document.getElementById("xet-show-web-fills");
  if (!exetConfig.webFills || exetConfig.webFills.length == 0) {
    this.showWebFillsButton.style.display = 'none';
  } else {
    this.showWebFillsButton.addEventListener('click', e=> {
      exet.showWebFills();
      e.stopPropagation();
    });
  }

  this.fillSettings = document.getElementById("xet-fill-settings");
  this.numlexInUseSpan = document.getElementById("xet-numlex-in-use");
  this.numlexSpan = document.getElementById("xet-numlex");
  this.minlexInput = document.getElementById("xet-minlex");
  this.minlexName = document.getElementById("xet-minlex-name");
  this.minlexSuffix = document.getElementById("xet-minlex-suffix");
  this.renderMinLex();
  this.minlexInput.addEventListener('change', this.handleMinLexChange.bind(this));

  if (properNounOptions) {
    this.noProperNounsInput = document.getElementById("xet-no-proper-nouns");
    this.noProperNounsInput.checked = this.noProperNouns;
    this.noProperNounsInput.addEventListener('change', e => {
      this.noProperNouns = this.noProperNounsInput.checked;
      this.resetViability();
      exetRevManager.throttledSaveRev(exetRevManager.REV_FILL_OPTIONS_CHANGE);
    });
  }
  if (stemmingOptions) {
    this.noStemDupesInput = document.getElementById("xet-no-stem-dupes");
    this.noStemDupesInput.checked = this.noStemDupes;
    if (exetLexicon.hasOwnProperty('stems')) {
      this.noStemDupesInput.addEventListener('change', e => {
        this.noStemDupes = this.noStemDupesInput.checked;
        this.resetViability();
        exetRevManager.throttledSaveRev(exetRevManager.REV_FILL_OPTIONS_CHANGE);
      });
    } else {
      this.noStemDupesInput.disabled = true;
      this.noStemDupesInput.title = 'We do not yet have stemming data for this language';
    }
  }
  this.regionMenu = document.getElementById("xet-spellings-region-menu");
  this.regionInput = document.getElementById("xet-spellings-region");
  this.regionInput.addEventListener('change', e => {
    exetLexicon.preferRegion(this.regionInput.value);
    if (this.region == exetLexicon.region) return;
    this.region = exetLexicon.region;
    this.resetViability();
    exetRevManager.throttledSaveRev(exetRevManager.REV_FILL_OPTIONS_CHANGE);
  });
  this.populateSpellingsRegionMenu();

  this.tryReversalsInput = document.getElementById("xet-try-reversals");
  this.tryReversalsInput.checked = this.tryReversals;
  this.tryReversalsInput.addEventListener('change', e => {
    this.tryReversals = this.tryReversalsInput.checked;
    this.resetViability();
    exetRevManager.throttledSaveRev(exetRevManager.REV_OPTIONS_CHANGE);
  });

  this.lightRegexpIcon = document.getElementById("xet-light-regexp-icon");
  this.lightRegexpIcon.style.display = 'none';
  const boundLREShower = this.showLightRegexps.bind(this);
  this.lightRegexpIcon.addEventListener('click', boundLREShower);
  document.getElementById("xet-edit-regexps").addEventListener(
      'click', boundLREShower); 

  this.preflexUsedDisp = document.getElementById("xet-preflex-used");
  this.preflexSize = document.getElementById("xet-preflex-size");
  this.preflexEditor = document.getElementById("xet-preflex-editor");
  this.preflexInput = document.getElementById("xet-preflex-input");
  this.preflexWait = document.getElementById("xet-preflex-processing");
  this.renderPreflex();
  document.getElementById("xet-edit-preflex").addEventListener('click', e=> {
    exet.renderPreflex();
    exetModals.showModal(exet.preflexEditor);
    e.stopPropagation();
  });
  this.unpreflexSize = document.getElementById("xet-unpreflex-size");
  this.unpreflexEditor = document.getElementById("xet-unpreflex-editor");
  this.unpreflexInput = document.getElementById("xet-unpreflex-input");
  this.renderUnpreflex();
  document.getElementById("xet-edit-unpreflex").addEventListener('click', e=> {
    exetModals.showModal(exet.unpreflexEditor);
    e.stopPropagation();
  });

  this.revChooser = document.getElementById("xet-rev-chooser");
  let showPuzChooser = document.getElementById("xet-show-puz-chooser");
  showPuzChooser.addEventListener('click', e => {
    exetRevManager.choosePuzRev({
        elt: exet.revChooser,
        callback: exetFromHistory,
        sortBy: 'timestamp',
        sortOrder: 'decreasing'
    });
    exetModals.showModal(exet.revChooser);
    e.stopPropagation();
  })
  const showRevChooser = document.getElementById("xet-show-rev-chooser");
  showRevChooser.addEventListener('click', e => {
    exetRevManager.choosePuzRev({
        onlyPuz: this.puz,
        elt: exet.revChooser,
        callback: exetFromHistory,
    });
    exetModals.showModal(exet.revChooser);
    e.stopPropagation();
  })
  const manageStorage = document.getElementById("xet-manage-storage");
  this.lsUsedSpan = document.getElementById("xet-local-storage-used");
  this.lsFreeSpan = document.getElementById("xet-local-storage-free");
  this.storageHeading = document.getElementById("xet-storage-heading");
  manageStorage.addEventListener('click', e => {
    exetRevManager.choosePuzRev({
        forStorage: true,
        elt: exet.revChooser,
        sortBy: 'space',
        sortOrder: 'decreasing'
    });
    exetModals.showModal(exet.revChooser);
    e.stopPropagation();
  });

  // Saving options
  const exolveUrl = document.getElementById("xet-xlv-url-prefix")
  exolveUrl.addEventListener('change', e => {
    exolveUrl.value = exolveUrl.value.trim();
    if (exolveUrl.value.length > 0 &&
        exolveUrl.value[exolveUrl.value.length - 1] != '/') {
      exolveUrl.value = exolveUrl.value + '/';
    }
    exetState.exolveUrl = exolveUrl.value;
    exetRevManager.saveLocal(exetRevManager.SPECIAL_KEY, JSON.stringify(exetState));
  });
  exolveUrl.addEventListener('keyup', e => {
    if (e.key == "Escape") {
      exolveUrl.value = EXET_DEFAULT_EXOLVE_URL;
      exetState.exolveUrl = exolveUrl.value;
      exetRevManager.saveLocal(exetRevManager.SPECIAL_KEY, JSON.stringify(exetState));
    }
  });

  // Editing options
  const asymOKButton = document.getElementById("xet-asymmetry-ok")
  asymOKButton.checked = this.asymOK;
  asymOKButton.addEventListener('change', e => {
    exet.asymOK = asymOKButton.checked ? true : false;
    exetRevManager.throttledSaveRev(exetRevManager.REV_OPTIONS_CHANGE);
  });

  const preamble = document.getElementById("xet-preamble")
  this.preambleText = document.getElementById("xet-preamble-text")
  this.preambleText.value = this.preamble.innerHTML;
  this.preambleText.addEventListener('input', e => {
    const text = exet.preambleText.value.trim();
    this.preamble.innerHTML = text;
    this.preamble.style.display = text ? '' : 'none';
    exetRevManager.throttledSaveRev(exetRevManager.REV_METADATA_CHANGE);
  });
  document.getElementById("xet-edit-preamble").addEventListener('click', e => {
    this.puz.deactivator();
    exetModals.showModal(preamble)
    e.stopPropagation();
  })
  document.getElementById("xet-toggle-nina").addEventListener('click', e => {
    this.toggleNina(e);
    e.stopPropagation();
  })
  document.getElementById("xet-toggle-colour").addEventListener('click', e => {
    this.toggleColour(e);
    e.stopPropagation();
  })

  const explanations = document.getElementById("xet-explanations")
  const explanationsText = document.getElementById("xet-explanations-text")
  explanationsText.value = this.explanations.innerHTML;
  explanationsText.addEventListener('input', e => {
    const text = explanationsText.value.trim()
    this.explanations.innerHTML = text
    this.explanations.style.display = text ? '' : 'none'
    exetRevManager.throttledSaveRev(exetRevManager.REV_METADATA_CHANGE);
  });
  document.getElementById("xet-edit-explanations").addEventListener(
      'click', e => {
    exetModals.showModal(explanations)
    e.stopPropagation();
  })

  const questions = document.getElementById("xet-questions");
  document.getElementById("xet-edit-questions").addEventListener('click', e => {
    this.populateQuestions(questions);
    exetModals.showModal(questions)
    e.stopPropagation();
  });

  document.getElementById("xet-xst-show-panel").addEventListener(
      'click', e => {
    this.showExostPanel();
    e.stopPropagation();
  });

  this.tweakColourNina = document.getElementById("xet-tweak-colour-nina")
  this.tweakColourNina.style.left = "100%";
  document.getElementById(this.puz.prefix + '-grid-parent').appendChild(
      this.tweakColourNina);

  this.otherSecPanel = document.getElementById("xet-other-sections")
  this.otherSecText = document.getElementById("xet-other-sections-text")
  this.otherSecError = document.getElementById("xet-other-sections-error")
  this.otherSecText.spellcheck = false;
  this.otherSecText.addEventListener(
      'input', this.updateOtherSections.bind(this));
  document.getElementById("xet-edit-other-sections").addEventListener(
      'click', e => {
    this.puz.deactivator();
    if (this.postscript) {
      this.postscript.style.display = '';
    }
    this.otherSecText.value = this.exolveOtherSec;
    this.otherSecError.innerText = '';
    exetModals.showModal(this.otherSecPanel)
    e.stopPropagation();
  })

  const spellcheck = document.getElementById("xet-spellcheck");
  spellcheck.checked = exetState.spellcheck;
  spellcheck.addEventListener('change', e => {
    this.puz.deactivator();
    exetState.spellcheck = spellcheck.checked ? true : false;
    if (this.puz.currCellIsValid()) {
      const row = this.puz.currRow;
      const col = this.puz.currCol;
      if (this.puz.grid[row][col].isLight) {
        this.puz.activateCell(row, col)
      }
    }
    exetRevManager.saveLocal(exetRevManager.SPECIAL_KEY, JSON.stringify(exetState));
  });

  // Pull in the clues.
  this.cluesPanel = document.getElementById("xet-clues");
  this.cluesPanel.appendChild(document.getElementById(
        `${this.puz.prefix}-clues`))
}

Exet.prototype.stripInputLF = function(inp) {
  if (!inp) return
  if (inp.innerText.indexOf('\n') < 0) return
  inp.innerText = inp.innerText.replace(/\n/g, ' ')
}

/**
 * Copies the edited title, setter, and copyright text into the puzzle, after
 * a pause (so that it does not run on every keystroke), and then saves a
 * revision.
 */
Exet.prototype.updateMetadata = function() {
  if (!this.puz) {
    return
  }
  if (this.throttledMetadataTimer) {
    clearTimeout(this.throttledMetadataTimer);
  }
  this.throttledMetadataTimer = setTimeout(() => {
    this.saveCursor();
    if (this.xetTitle) {
      this.stripInputLF(this.xetTitle);
      this.puz.title = this.xetTitle.innerText;
    }
    if (this.xetSetter) {
      this.stripInputLF(this.xetSetter);
      this.puz.setter = this.xetSetter.innerText;
    }
    if (this.xetCopyright) {
      this.stripInputLF(this.xetCopyright);
      this.puz.copyright = this.xetCopyright.innerText;
    }
    this.restoreCursor();
    this.throttledMetadataTimer = null;
    exetRevManager.throttledSaveRev(exetRevManager.REV_METADATA_CHANGE);
  }, 2000);
}

/**
 * Applies the text of the "Other Exolve sections" editor. Only the sections
 * in ALLOWED_SECTIONS are accepted. The text is checked by building a throw-
 * away Exolve puzzle with it (with alert() silenced while doing so), and any
 * error is shown under the editor. If the text is valid, it is kept with the
 * puzzle.
 */
Exet.prototype.updateOtherSections = function() {
  if (!this.puz) {
    return
  }
  const ALLOWED_SECTIONS = {
    'exolve-cell-size': true,
    'exolve-credits': true,
    'exolve-email': true,
    'exolve-postscript': true,
    'exolve-submit': true,
    'exolve-option': true,
    'exolve-relabel': true,
    'exolve-no-rebus': true,
    'exolve-force-hyphen-right': true,
    'exolve-force-hyphen-below': true,
    'exolve-force-bar-right': true,
    'exolve-force-bar-below': true,
    'exolve-cell-decorator': true,
  }
  this.otherSecError.innerText = '';
  if (this.throttledOtherSecTimer) {
    clearTimeout(this.throttledOtherSecTimer);
  }
  this.throttledOtherSecTimer = setTimeout(() => {
    this.throttledOtherSecTimer = null;
    const text = this.otherSecText.value;
    const matches = text.match(/exolve-[a-zA-Z0-9-]+/g);
    for (let i = 0; matches && i < matches.length; i++) {
      const m = matches[i];
      if (!ALLOWED_SECTIONS[m]) {
        this.otherSecError.innerText = m + ' is not allowed here';
        return;
      }
    }
    const saved = this.exolveOtherSec;
    this.exolveOtherSec = text;
    const tempId = this.puz.id + '-temp'
    const specs = this.getExolve(tempId, true);
    let specsOK = true;
    const xetTemp = document.getElementById("xet-temp");
    xetTemp.innerHTML = ''
    try {
      const oldalert = window.alert;
      window.alert = function() {};
      try {
        const newPuz = new Exolve(specs, "xet-temp", null, false, 0, 0, false);
      } finally {
        window.alert = oldalert;
      }
    } catch (err) {
      specsOK = false;
      this.otherSecError.innerText = '' + err;
    }
    xetTemp.innerHTML = ''
    if (exolvePuzzles[tempId]) {
      exolvePuzzles[tempId].destroy();
    }
    if (specsOK) {
      this.updatePuzzle(exetRevManager.REV_METADATA_CHANGE);
      if (this.postscript) {
        this.postscript.style.display = '';
      }
    } else {
      this.exolveOtherSec = saved;
    }
  }, 2000);
}

Exet.prototype.uploadToExost = function(solved=true) {
  const exolve = this.getExolve('', false, solved);
  this.exost.uploadExolve(exolve, this.puz);
}

Exet.prototype.exostUploadCallback = function(result) {
  /** Can't use "this" as we detach this function before use */
  if (result.error) {
    console.log('Exost upload failed: ' + result.error);
    return;
  }
  if (result.url) {
    exet.exostState.url = result.url;
    exet.exostState.urlElt.href = result.url;
    exet.exostState.urlElt.innerText = result.url;
    exet.exostState.urlRow.style.display = '';
  }
}

/**
 * Shows the panel for exporting the crossword to Exost (a free
 * crossword-hosting service—see the README). The panel is created once and
 * reused across crosswords, so that the email address and password that were
 * typed in are retained.
 */
Exet.prototype.showExostPanel = function() {
  /**
   * We reuse an Exost panel across multiple crosswords so that the user's
   * email address and password fields are retained.
   */
  if (!this.exostState) {
    this.exostState = {id: ''};
    this.exostState.panel = document.createElement('div');
    this.exostState.panel.className = 'xet-xst-panel';
    this.exostState.panel.style.display = 'none';
    this.exostState.panel.innerHTML = `
      <p>
        <b>Upload/update at <a target="_blank"
           href="https://xlufz.ratnakar.org/exost.html">Exost</a>
           crossword hosting</b>
      </p>
      <table>
        <tr>
          <td colspan="2">
            <label for="xet-xst-email">Email: </label>
            <input type="email" class="xlv-answer" id="xet-xst-email" size="32" placeholder="your@email.address">
          </td>
        </tr>
        <tr>
          <td colspan="2">
            <label for="xet-xst-pwd">Password: </label>
            <input type="password" class="xlv-answer" id="xet-xst-pwd" size="28" placeholder="Retrievable via email">
          </td>
        </tr>
        <tr>
          <td>
            Get your password emailed to you:
          </td>
          <td>
            <button class="xlv-small-button" onclick="exet.exost.requestPwd()">Request</button>
          </td>
        </tr>
        <tr>
          <td colspan="2">
            <span class="xet-xst-status" id="xet-xst-pwd-status"></span>
          </td>
        </tr>
        <tr>
          <td>
            Upload/update Exost-hosted version:
          </td>
          <td>
            <button class="xlv-small-button" onclick="exet.uploadToExost(true)">With solutions</button>
            <button class="xlv-small-button" onclick="exet.uploadToExost(false)">Sans solutions</button>
          </td>
        </tr>
        <tr>
          <td colspan="2">
            <span class="xet-xst-status" id="xet-xst-upload-status"></span>
          </td>
        </tr>
        <tr id="xet-xst-url-row">
          <td colspan="2">
            Exost URL: <a class="xet-xst-status" target="_blank" id="xet-xst-url"></a>
            <button id="xet-xst-cpurl-u" onclick="exet.exost.copyURL(exet.exostState.url, false, 'xet-xst-cpurl-u')"
              title="Copy Exost URL">&#128279;</button>
            <button id="xet-xst-cpurl-e" onclick="exet.exost.copyURL(exet.exostState.url, true, 'xet-xst-cpurl-e')"
              title="Copy Exost iframe embed code">&lt;/&gt;</button>
          </td>
        </tr>
      </table>
      <p style="font-size:90%;font-style:italic">
        You can view the list of all your uploaded crosswords (and delete any,
        if you wish to) at the <a target="_blank"
          href="https://xlufz.ratnakar.org/exost.html">Exost</a> site. Please
        note that by uploading your crossword, you're agreeing to the simple
        terms and conditions listed on the Exost site. In particular, please
        note that if you've opened someone else's crossword on this page, you
        shouldn't be uploading it for hosting anywhere unless you've received
        explicit permission from them.
      </p>
    `;
  }
  this.frame.appendChild(this.exostState.panel);

  if (!this.exost) {
    /**
     * The panel's elements persist, so one ExolveExost (which just holds
     * references to them) is enough. They have to be in the document first.
     */
    this.exost = new ExolveExost({
      exostURL: 'https://xlufz.ratnakar.org/exost.html',
      apiServer: 'https://xlufz.ratnakar.org/exost.php',
      emailEltId: 'xet-xst-email',
      pwdEltId: 'xet-xst-pwd',
      pwdStatusEltId: 'xet-xst-pwd-status',
      uploadStatusEltId: 'xet-xst-upload-status',
      uploadCallback: exet.exostUploadCallback
    });
    this.exostState.urlRow = document.getElementById('xet-xst-url-row');
    this.exostState.urlElt = document.getElementById('xet-xst-url');
    this.exostState.uploadStatus = document.getElementById('xet-xst-upload-status');
  }
  if (this.exostState.id != this.puz.id) {
    this.exostState.id = this.puz.id;
    this.exostState.url = '';
    this.exostState.urlRow.style.display = 'none';
    this.exostState.uploadStatus.innerHTML = '';
  }
  exetModals.showModal(this.exostState.panel);
}

Exet.prototype.trimUrl = function(url) {
  if (url.length < 100) return url;
  return url.slice(0, 97) + '...';
}

Exet.prototype.loadIframe = function(iframe, url, urlElt) {
  const trimmedUrl = this.trimUrl(url);
  urlElt.innerText = trimmedUrl;
  urlElt.insertAdjacentHTML(
      'beforeend',
      ' <span class="xet-iframe-loading">Loading...</span>');
  urlElt.href = url;
  /* Nutrimatic uses huge score-based fonts; shrink those iframes via CSS.
   * Cross-origin pages can't be rewritten into a bullet list without a proxy. */
  if (/^https?:\/\/(?:www\.)?nutrimatic\.org\//i.test(url)) {
    iframe.classList.add('xet-nutrimatic-iframe');
  } else {
    iframe.classList.remove('xet-nutrimatic-iframe');
  }
  iframe.src = url;
  iframe.onload = () => {
    urlElt.innerText = trimmedUrl;
  };
}

Exet.prototype.indsTabNav = function() {
  let url = this.indsSelect.value;
  if (!url) {
    return;
  }
  this.indsKeyword.value = this.indsKeyword.value.trim();
  if (this.indsKeyword.value && this.indsHighlight.value == 'none') {
    this.indsHighlight.value = 'ml=';
  }
  if (this.indsKeyword.value) {
    let datamuseParam = this.indsKeyword.value;
    if (this.indsHighlight.value) {
      datamuseParam = this.indsHighlight.value +
                      encodeURIComponent(this.indsKeyword.value);
    }
    url = 'https://xlufz.ratnakar.org/xlufz.php?srcurl=' +
          encodeURIComponent(url) + '&max=1000&' + datamuseParam;
  }
  if (this.indsIframe.src == url) {
    return;
  }
  this.loadIframe(this.indsIframe, url, this.indsUrl);
}

/**
 * Builds the "Lists" tab: a chooser of lists of wordplay indicators
 * (exetConfig.listsLinks), with options for highlighting words that are
 * related to a keyword (using the Datamuse API).
 */
Exet.prototype.makeIndsTab = function() {
  const inds = [
    {name: "Please select:", url: ""},
    {name: "separator"},
  ].concat(exetConfig.listsLinks);
  const highlighters = [
    {name: "Optional: Using a keyword, choose a type of words to highlight:", key: "none"},
    {name: "Highlight words related to:", key: "ml="},
    {name: "Highlight words that often precede:", key: "rel_bgb="},
    {name: "Highlight words that often follow:", key: "rel_bga="},
    {name: "Highlight words using Datamuse words API parameters:", key: ""},
  ];
  const indsTab = this.tabs["inds"];
  let html = `
  <div>
  <select name="xet-inds-select" id="xet-inds-select"
    onchange="exet.indsTabNav()">`
  let groupName = "";
  for (const ind of inds) {
    if (ind.name == "separator") {
      html += this.MENU_SEPARATOR;
      continue;
    }
    let closeGroup = false;
    let openGroup = false;
    if (ind.group) {
      if (ind.group != groupName) {
        closeGroup = true;
        openGroup = true;
        groupName = ind.group;
      }
    } else if (groupName) {
      closeGroup = true;
      groupName = "";
    }
    if (closeGroup) {
      html += `
    </optgroup>`;
    }
    if (openGroup) {
      html += `
    <optgroup label="${groupName}">`;
    }
    html += `
    <option value="${ind.url}">${ind.name}</option>`
  }
  if (groupName) {
    html += `
    </optgroup>`;
  }
  html += '</select>';
  html += `
  &nbsp;<select name="xet-inds-highlight" class="xet-small"
       title="If a highlighting option is selected, it will use the word entered to the right as its keyword"
       id="xet-inds-highlight" onchange="exet.indsTabNav()">`;
  for (let hlt of highlighters) {
    const title = (hlt.key == 'none') ? '' : ' title="Datamuse words API ' + ((hlt.key == '') ?
                  '[param=value[&amp;p2=v2...]] directly specified in keyword' :
                  ('param ' + hlt.key + '[keyword]')) + '"';
    html += `
    <option value="${hlt.key}"${title}>${hlt.name}</option>`
  }
  html += `</select>
  <input type="text" class="xlv-answer" size="15"
    placeholder="no keyword"
    title="Enter a keyword and choose a highlighting category to the left"
    onchange="exet.indsTabNav()"
    id='xet-inds-keyword'></input>`;
  html += '</div>';

  html += `
  <a href="" target="_blank" id="xet-inds-choice-url"
      class="xet-blue xet-small"></a><br>
  <iframe id="xet-inds-iframe" class="xet-iframe xet-section" src="">
  </iframe>
  `;
  indsTab.content.innerHTML = html;
  this.indsIframe = document.getElementById('xet-inds-iframe');
  this.indsSelect = document.getElementById('xet-inds-select');
  this.indsSelect.value = this.savedIndsSelect;
  this.indsHighlight = document.getElementById('xet-inds-highlight');
  this.indsKeyword = document.getElementById('xet-inds-keyword');
  this.indsUrl = document.getElementById('xet-inds-choice-url');
}

Exet.prototype.researchNeedsClueWords = function() {
  const researchTab = this.tabs['research'];
  const rc = this.researchTabChoice;
  if (rc < 0 || rc >= researchTab.choices.length) {
    return false;
  }
  return researchTab.choices[rc].needsClueWords || false;
}

/**
 * Handles a choice in the Research tab's selector of tools
 * (exetConfig.researchTools). The tool's URL is built from the relevant words
 * (the words of the current clue, or of the current entry) and is loaded in
 * the tab, or in a new browser tab if the tool says so.
 */
Exet.prototype.researchTabNav = function() {
  const researchTab = this.tabs['research'];
  const choiceIndex = this.researchSelect.value;
  if (choiceIndex < 0 ||
      choiceIndex >= researchTab.choices.length) {
    return;
  }
  const choice = researchTab.choices[choiceIndex];
  let words = choice.needsClueWords ?
              this.currClueWordsList() : researchTab.words;
  if (choice.noPunct) {
    words = exetLexicon.lcLetterString(words);
  }
  if (choiceIndex == this.researchTabChoice &&
      researchTab.savedWords == words) {
    return;
  }
  const url = choice.url + words + (choice.suffix || '');
  if (choice.newTab) {
    this.researchSelect.value = this.researchTabChoice;
    window.open(url, '_blank');
    return;
  }
  this.researchTabChoice = choiceIndex;
  researchTab.savedWords = words;
  this.loadIframe(this.researchIframe, url, this.researchUrl);
}

/**
 * Builds the Research tab: the selector of external research tools
 * (exetConfig.researchTools) and the area where the chosen tool is shown.
 */
Exet.prototype.makeResearchTab = function() {
  const researchTab = this.tabs["research"];
  researchTab.choices = exetConfig.researchTools;
  researchTab.savedWords = null;
  let html = `
  <div>
  <select name="xet-research-select" id="xet-research-select" value="0"
    onchange="exet.researchTabNav()">`
  for (let rc = 0; rc < researchTab.choices.length; rc++) {
    const choice = researchTab.choices[rc];
    if (choice.name == "separator") {
      html = html + this.MENU_SEPARATOR
      continue;
    }
    html = html + `
    <option value="${rc}">${choice.name + (choice.newTab ? ' (opens in new tab)' : '')}</option>`
  }
  html = html + '</select></div><br>'
  html = html + `
  <a href="" target="_blank" id="xet-research-choice-url"
      class="xet-blue xet-small"></a><br>
  <iframe id="xet-research-iframe" class="xet-iframe xet-section" src="">
  </iframe>
  `;
  researchTab.content.innerHTML = html;
  this.researchIframe = document.getElementById('xet-research-iframe')
  this.researchSelect = document.getElementById('xet-research-select')
  if (this.researchTabChoice && this.researchTabChoice > 0 &&
      this.researchTabChoice < researchTab.choices.length) {
    this.researchSelect.value = this.researchTabChoice;
  }
  this.researchUrl = document.getElementById('xet-research-choice-url')
}

/**
 * Builds the panel that offers grid-fill suggestions from web sources
 * (exetConfig.webFills), along with a caveat about their quality. Does
 * nothing if no such sources are configured.
 */
Exet.prototype.makeWebFillsPanel = function() {
  const webFills = exetConfig.webFills;
  if (!webFills || webFills.length == 0) {
    return;
  }
  const names = [];
  let html = `
    <div>
      <b>Web grid-fill source:</b> <select id="xet-web-fills-menu"></select>
      <div class="xet-web-fills-caveat">
        Caveat: Some web sources are more likely to include weird
        fill choices that would generally be considered unacceptable.
      </div>
    </div>
    <br>
    <div id="xet-web-fills-content">
  `;
  for (const wf of webFills) {
    names.push(wf.name);
    html += `
      <div id="xet-web-fill-${wf.id}-frame" style="display:none">
        <a href="" target="_blank" id="xet-web-fill-${wf.id}-url"
          class="xet-blue xet-small"></a><br>
        <iframe class="xet-web-fills-iframe" id="xet-web-fill-${wf.id}-content">
        </iframe>
      </div>
    `;
  }
  html += '</div>';
  this.webFillsPanel.innerHTML = html;
  this.showWebFillsButton.title += ': ' + names.join(', ');

  this.webFillsMenu = document.getElementById('xet-web-fills-menu');
  this.webFillsChoice = 0;
  let index = 0;

  for (const wf of webFills) {
    wf.frame = document.getElementById(`xet-web-fill-${wf.id}-frame`)
    wf.content = document.getElementById(`xet-web-fill-${wf.id}-content`)
    wf.urldisp = document.getElementById(`xet-web-fill-${wf.id}-url`)
    if (typeof wf.maker == 'string') {
      wf.maker = this.getNamedMaker(wf.maker);
    }
    this.webFillsMenu.insertAdjacentHTML('beforeend', `
        <option value="${index}">${wf.name}</option>`);
    index++;
  }
  this.webFillsMenu.addEventListener(
      'change', this.webFillsMenuSelect.bind(this));
}

Exet.prototype.webFillsMenuSelect = function() {
  const webFills = exetConfig.webFills;
  const newChoice = this.webFillsMenu.value;
  if (newChoice != this.webFillsChoice) {
    const wf = webFills[this.webFillsChoice];
    wf.frame.style.display = 'none';
    this.webFillsChoice = newChoice;
  }
  const wf = webFills[this.webFillsChoice];
  wf.frame.style.display = '';
  let theClue = this.currClue();
  const words = theClue ? theClue.solution : '';
  const wordParam = wf.maker.call(this, words);
  if (!wf.param || wf.param != wordParam) {
    wf.param = wordParam;
    const url = wf.url + wordParam;
    this.loadIframe(wf.content, url, wf.urldisp);
  }
}

Exet.prototype.showWebFills = function() {
  const webFills = exetConfig.webFills;
  if (!webFills || webFills.length == 0) {
    return;
  }
  this.webFillsMenuSelect();
  exetModals.showModal(exet.webFillsPanel)
}

/**
 * Returns an array of all possible splits of the sequence of letters in
 * fodder into k parts. Each split is an array of length k, with each
 * element being a string.
 * @param {!Array<string>} fodder
 * @param {number> k
 * @return {!Array<!Array<string>>}
 */
Exet.prototype.getAllSplits = function(fodder, k) {
  let n = fodder.length;
  if (n < 1 || k < 1 || k > n ) {
    return [];
  }
  if (k == 1) {
    return [[fodder.join('')]];
  }
  if (k == n) {
    return [fodder];
  }
  const splits = []
  // For long fodders, skip some splits.
  for (let last_span = (n > 10 ? n - 9 : 1);
       last_span <= n - k + 1; last_span++) {
    const last_piece = fodder.slice(n - last_span).join('');
    const prefix = fodder.slice(0, n - last_span);
    const subsplits = this.getAllSplits(prefix, k - 1)
    for (let subsplit of subsplits) {
      subsplit.push(last_piece);
      splits.push(subsplit);
    }
  }
  return splits;
}

/**
 * Given a sequence of elements (each with a '.possible' word and a '.score',
 * and possibly a '.container' that identifies a container charade and is a
 * subsequent index into 'elements' pointing to where the contained elements
 * end), forms the charade that they make, as HTML, and adds it to
 * this.charadeCandidates with the average of the scores.
 */
Exet.prototype.pushCharadeCandidate = function(elements) {
  if (!elements || elements.length == 0) {
    return
  }
  let charade = ''
  let score = 0;
  let i = 0;
  let numScores = elements.length;
  while (i < elements.length) {
    let x = elements[i];
    if (!x.possible) {
      return;
    }
    if (charade) charade = charade + '<span class="xet-blue"> + </span>';
    charade = charade + x.possible;
    score += x.score;
    i++;
    if (x.container) {
      let contents = '';
      while (i < x.container) {
        let y = elements[i];
        if (!y.possible) {
          return;
        }
        if (contents) contents = contents + ' ';
        contents = contents + y.possible;
        score += y.score;
        i++;
      }
      charade = charade + ' <span class="xet-blue">around (</span>' +
                contents + '<span class="xet-blue">)</span>';
      i++;
      numScores = elements.length - 1;
    }
  }
  score = score / numScores
  if (charade) {
    this.charadeCandidates.push({
      charade: charade,
      score: score
    });
  }
}

Exet.prototype.useLongFodder = function(name, section) {
  if (!name || !section || !section.paramInput) {
    return;
  }
  const paramElt = section.paramInput;
  paramElt.value += '!';
  if (name == 'xet-charades') {
    this.updateCharades(section.param);
  } else if (section.id == 'xet-containments') {
    this.updateContainments(section.param);
  } else if (section.id == 'xet-anagdel') {
    this.updateAnagdel(section.param);
  } else if (name == 'xet-companag') {
    this.updateCA();
  }
}

Exet.prototype.maybeTrimLongFodder = function(fodderArr, name) {
  const paramElt = document.getElementById(name + '-param');
  const warningElt = document.getElementById(name + '-warn-long');
  if (fodderArr.length > this.MAX_FODDER_LENGTH &&
      !paramElt.value.trim().endsWith('!')) {
    fodderArr.length = this.MAX_FODDER_LENGTH;
    paramElt.classList.add('xlv-red');
    warningElt.style.display = '';
    this.showTip(this.TIP_LONG_FODDER);
  } else {
    paramElt.classList.remove('xlv-red');
    warningElt.style.display = 'none';
  }
}

Exet.prototype.updateCharades = function(fodder) {
  if (this.throttledCharadeTimer) {
    clearTimeout(this.throttledCharadeTimer);
  }
  this.throttledCharadeTimer = null;
  this.charadeCandidates = [];
  this.charadeParts = 2;  /* 1-part is already seen in Anagrams */
  this.charadeSplits = null;
  this.charadeSplitIndex = 0;
  this.charadeFodder = exetLexicon.lettersOf(fodder);
  this.maybeTrimLongFodder(this.charadeFodder, 'xet-charades');
  this.charadeMax = Math.min(this.charadeFodder.length, 4);
  this.updateCharadesPartial();
}

/**
 * Populates the "Anagrammed deletions" section (peer to Anagrams on the
 * Anagrams), showing candidates of the form A* - B*.
 */
Exet.prototype.updateAnagdel = function(fodder) {
  const fodderLetters = exetLexicon.lettersOf(fodder);
  this.maybeTrimLongFodder(fodderLetters, 'xet-anagdel');
  const wordsMinuses = exetLexicon.getSupersetAnagrams(
      fodderLetters, 1000, 6, 2);
  const candidates = [];
  for (const wm of wordsMinuses) {
    const word = exetLexicon.lexicon[wm[0]];
    const dispDiffAnags = exetLexicon.displayAnagrams(wm[1], wm[2]);
    let diffAnagsStr = dispDiffAnags.join(', ');
    if (dispDiffAnags.length > 1) {
      diffAnagsStr = '<span class="xet-blue">[</span>' + diffAnagsStr +
                     '<span class="xet-blue">]</span>';
    }
    candidates.push({
      charade: '<span class="xet-blue">*</span>(' + word +
               ' <span class="xet-blue">minus</span> ' +
               diffAnagsStr + ')',
      /* Shorter deletions are shown first. */
      score: 100 - wm[1].length,
    });
  }
  candidates.sort((a, b) => b.score - a.score);
  let html = '<table class="xet-wordplay-choices xet-gray-bordered-rows">'
  for (const candidate of candidates) {
    html = html + `
      <tr>
        <td>${candidate.charade}</td>
      </tr>`;
  }
  html = html + '</table>';
  this.anagdel.innerHTML = html;
}

/**
 * Finds charade candidates for the fodder by working through the ways of
 * splitting it into this.charadeParts parts, increasing the number of parts
 * up to this.charadeMax. It does about `work` ms of work at a time, and then
 * reschedules itself after `sleep` ms, so that the UI stays responsive.
 */
Exet.prototype.updateCharadesPartial = function(work=100, sleep=50) {
  const startTS = Date.now()
  while (this.charadeParts <= this.charadeMax) {
    if (!this.charadeSplits) {
      this.charadeSplits = this.getAllSplits(
          this.charadeFodder, this.charadeParts);
      this.charadeSplitIndex = 0;
    }
    while (this.charadeSplitIndex < this.charadeSplits.length) {
      let split = this.charadeSplits[this.charadeSplitIndex];
      let viable = [];
      for (const part of split) {
        let possible = '';
        let score = 0;
        const choices = exetLexicon.displayAnagrams(
            part, exetLexicon.getAnagrams(part, 6, false));
        if (choices.length > 0) {
          possible = choices.join(', ');
          const partLetters = exetLexicon.lettersOf(part);
          score = partLetters.length;
          if (choices.length > 1) {
            possible = '<span class="xet-blue">[</span>' + possible +
                       '<span class="xet-blue">]</span>';
          }
        }
        viable.push({possible: possible, score: score});
      }
      console.assert(viable.length == this.charadeParts,
                     viable, this.charadeParts);
      this.pushCharadeCandidate(viable);
      /**
       * The Containments tab already shows full containments.
       * Here, we show containments that begin after the beginning or
       * end before the ending.
       */
      for (let c1 = 0; c1 < this.charadeParts - 2; c1++) {
        for (let c2 = c1 + 2; c2 < this.charadeParts; c2++) {
          if (c1 == 0 && c2 == (this.charadeParts - 1)) {
            continue;
          }
          // Everything else must be viable
          let ok = true;
          for (let i = 0; i < this.charadeParts; i++) {
            if (i != c1 && i != c2 && !viable[i].possible) {
              ok = false;
              break;
            }
          }
          if (!ok) {
            continue;
          }
          const container = split[c1] + (split[c2]);
          const choices = exetLexicon.displayAnagrams(
              container, exetLexicon.getAnagrams(container, 5, true));
          if (choices.length > 0) {
            let possible = choices.join(', ');
            const containerParts = exetLexicon.lettersOf(container);
            if (choices.length > 1) {
              possible = '<span class="xet-blue">[</span>' + possible +
                         '<span class="xet-blue">]</span>';
            }
            let vcopy = viable.slice();
            vcopy[c1] = {};
            vcopy[c1].possible = possible;
            vcopy[c1].score = containerParts.length;
            vcopy[c1].container = c2;
            this.pushCharadeCandidate(vcopy);
          }
        }
      }
      this.charadeSplitIndex++;
      if (Date.now() - startTS >= work) {
        break;
      }
    }
    if (this.charadeSplitIndex == this.charadeSplits.length) {
      this.charadeSplits = null;
      this.charadeParts++;
    }
    if (Date.now() - startTS >= work) {
      break;
    }
  }
  let candidates = this.charadeCandidates.sort((a, b) => b.score - a.score);
  let html = '<table class="xet-wordplay-choices xet-gray-bordered-rows">'
  for (let candidate of candidates) {
    html = html + `
      <tr>
        <td>${candidate.charade}</td>
      </tr>`;
  }
  html = html + '</table>';
  this.charades.innerHTML = html;
  if (this.charadeParts <= this.charadeMax) {
    this.throttledCharadeTimer = setTimeout(() => {
      this.updateCharadesPartial(work, sleep);
    }, sleep);
  }
}

/**
 * Find the longest common substring between strings a and b. Use dp as the
 * preallocated buffer for the dynamic program.
 * Return [index_in_a, index_in_b, length]
 */
Exet.prototype.lcs = function(a, b, dp) {
  // dp is already an (n+1)x(m+1) array.
  // dp[i][j] = length of longest common subseq. of a[0..i-1], b[0..j-1].
  const n = a.length;
  const m = b.length;
  if (n == 0 || m == 0) return [0, 0, 0];
  let besti = 0, bestj = 0, best = 0;
  for (let i = 0; i <= n; i++) dp[i][0] = 0;
  for (let j = 0; j <= m; j++) dp[0][j] = 0;
  for (let i = 1; i <= n; i++) {
    const achar = a[i - 1];
    for (let j = 1; j <= m; j++) {
      const bchar = b[j - 1];
      if (achar != bchar) {
        dp[i][j] = 0;
        continue;
      }
      dp[i][j] = 1 + dp[i-1][j-1];
      if (dp[i][j] > best) {
        best = dp[i][j];
        besti = i;
        bestj = j;
      }
    }
  }
  return [besti - best, bestj - best, best];
}

/**
 * Add del/ins/sub candidates for wordplay for "fodder" to candidates. For
 * each potential candidate phrase, we find the LCS (longest common substring)
 * and then find the LCS between the prefix parts and the suffix parts.
 */
Exet.prototype.editsMatch = function(fodder, phrase, dp,
                                     match_thresh, delta_thresh, candidates) {
  const phrase_norm = this.makeCharadeParam(phrase);
  const match = this.lcs(fodder, phrase_norm, dp);
  if (match[2] < match_thresh) {
    return;
  }
  const prefix_f = fodder.slice(0, match[0]);
  const prefix_p = phrase_norm.slice(0, match[1]);
  const prefix_match = this.lcs(prefix_f, prefix_p, dp);
  const suffix_f = fodder.slice(match[0] + match[2]);
  const suffix_p = phrase_norm.slice(match[1] + match[2]);
  const suffix_match = this.lcs(suffix_f, suffix_p, dp);

  const n = fodder.length;
  const m = phrase_norm.length;
  const delta = n + m - 2 * (match[2] + prefix_match[2] + suffix_match[2]);
  if (delta > delta_thresh) {
    return;
  }

  const corresp = [];
  let j = -1;
  const phrase_lc = phrase.toLowerCase();
  for (let i = 0; i < m; i++) {
    j++;
    while (j < phrase_lc.length && phrase_norm[i] != phrase_lc[j]) {
      j++;
    }
    corresp.push(j);
  }
  corresp.push(j + 1);

  // fodder and phrase_norm have both been segmented into seven parts:
  // UMUMUMU (unmatched/matched).
  const p1 = phrase.substring(corresp[0], corresp[prefix_match[1]]);
  const p1_l = prefix_match[1];
  const p2 = phrase.substring(
      corresp[prefix_match[1]], corresp[prefix_match[1] + prefix_match[2]]);
  const p3 = phrase.substring(corresp[prefix_match[1] + prefix_match[2]],
                              corresp[match[1]]);
  const p3_l = match[1] - (prefix_match[1] + prefix_match[2]);
  const offset = match[1] + match[2];
  const p4 = phrase.substring(corresp[match[1]], corresp[offset])
  const p5 = phrase.substring(corresp[offset],
                              corresp[offset + suffix_match[1]]);
  const p5_l = suffix_match[1];
  const p6 = phrase.substring(
      corresp[offset + suffix_match[1]],
      corresp[offset + suffix_match[1] + suffix_match[2]]);
  const p7 = phrase.substring(
      corresp[offset + suffix_match[1] + suffix_match[2]], corresp[m]);
  const p7_l = m - (offset + suffix_match[1] + suffix_match[2]);

  const f1 = prefix_f.slice(0, prefix_match[0]);
  const f3 = prefix_f.slice(prefix_match[0] + prefix_match[2]);
  const f5 = suffix_f.slice(0, suffix_match[0]);
  const f7 = suffix_f.slice(suffix_match[0] + suffix_match[2]);

  // We sort candidates in order of increasing diff. A substitution counts
  // for a diff of the max of the length of the  plus and minus terms.
  const diff = Math.max(p1_l, f1.length) +
               Math.max(p3_l, f3.length) +
               Math.max(p5_l, f5.length) +
               Math.max(p7_l, f7.length);

  let candidate = phrase + ' &rarr; ';
  if (p1) candidate += `<span class="xet-red">${p1}</span>`;
  if (f1) candidate += `<span class="xet-blue">(+${f1})</span>`;
  if (p2) candidate += p2;
  if (p3) candidate += `<span class="xet-red">${p3}</span>`;
  if (f3) candidate += `<span class="xet-blue">(+${f3})</span>`;
  if (p4) candidate += p4;
  if (p5) candidate += `<span class="xet-red">${p5}</span>`;
  if (f5) candidate += `<span class="xet-blue">(+${f5})</span>`;
  if (p6) candidate += p6;
  if (p7) candidate += `<span class="xet-red">${p7}</span>`;
  if (f7) candidate += `<span class="xet-blue">(+${f7})</span>`;

  candidates.push([candidate, diff]);
}

Exet.prototype.updateEdits = function(fodder) {
  const n = fodder.length;
  const maxl = Math.min(n + 5, n * 2);
  const dp = new Array(n + 1);
  for (let i = 0; i <= n; i++) {
    dp[i] = new Array(maxl + 1);
  }
  const candidates = [];

  const match_thresh = Math.max(3, Math.floor(n / 2));
  for (let len = n; len <= maxl; len++) {
    const delta_thresh = Math.floor(len / 2);
    const key = '?'.repeat(len);
    if (!exetLexicon.index[key]) break;
    const indices = exetLexicon.index[key];
    for (let idx of indices) {
      const phrase = exetLexicon.getLex(idx);
      this.editsMatch(fodder, phrase, dp,
                      match_thresh, delta_thresh, candidates);
    }
  }
  candidates.sort((a, b) => a[1] - b[1]);

  let html = '<table class="xet-wordplay-choices">';
  for (let candidate of candidates) {
    html = html + `
      <tr><td>${candidate[0]}</td></tr>`
  }
  html = html + '</table>'
  this.edits.innerHTML = html;
}

Exet.prototype.updateSounds = function(fodder) {
  let html = '<table id="xet-sounds-choices">';
  const phones = exetLexicon.getPhones(fodder);
  const homophones = exetLexicon.getHomophonesInner(fodder, phones); 
  const hpSet = {};
  for (let hp of homophones) {
    hpSet[this.makeCharadeParam(hp)] = true;
    html = html + `
      <tr title="Homophone of ${hp}"><td>&#x1F56A;
        <span class="xet-blue">~</span> ${hp}</td></tr>`
  }
  const spoonerisms = exetLexicon.getSpoonerismsInner(fodder, phones);
  hpSet[this.makeCharadeParam(fodder)] = true;
  for (let sp of spoonerisms) {
    if (hpSet[this.makeCharadeParam(sp[0] + sp[1])]) {
      // Not really a Spoonerism.
      continue;
    }
    html = html + `
      <tr title="Spoonerism of ${sp[0]} + ${sp[1]}">
        <td>&#x1F50A; ${sp[0]} <span class="xet-blue">&lrhar;</span>
            ${sp[1]}</td></tr>`
  }
  html = html + '</table>'
  this.sounds.innerHTML = html;
}

Exet.prototype.updateCA = function() {
  const fodderLetters = exetLexicon.lettersOf(this.caFodder.value);
  this.maybeTrimLongFodder(fodderLetters, 'xet-companag');
  const fodderHist = exetLexicon.letterHist(fodderLetters);
  const anagramLetters = exetLexicon.lettersOf(this.caAnagram.value);
  const anagramHist = exetLexicon.letterHist(anagramLetters);

  const faHist = exetLexicon.letterHistSub(fodderHist, anagramHist, false);
  const afHist = exetLexicon.letterHistSub(anagramHist, fodderHist, false);

  const unused = exetLexicon.lettersXHist(fodderLetters, faHist);
  const unusedS = unused.join('');
  const extra = exetLexicon.lettersXHist(anagramLetters, afHist);
  const extraS = extra.join('');
  this.caUnused.innerText = unusedS;
  this.caExtra.innerText = extraS;

  let html = '<table>\n';
  let maxAnags = extra.length < 8 ? 400 : (extra.length < 10 ? 200 : 100);
  const extraAnags = exetLexicon.displayAnagrams(
      extraS, exetLexicon.getAnagrams(extraS, maxAnags));
  for (const choice of extraAnags) {
    html += `
      <tr><td>${choice}</td></tr>`;
  }
  html += '\n</table>';
  this.caExtraAnags.innerHTML = html;

  html = '<table>\n';
  maxAnags = unused.length < 8 ? 400 : (unused.length < 10 ? 200 : 100);
  const unusedAnags = exetLexicon.displayAnagrams(
      unusedS, exetLexicon.getAnagrams(unusedS, maxAnags));
  for (const choice of unusedAnags) {
    html += `
      <tr><td>${choice}</td></tr>`;
  }
  html += '\n</table>';
  this.caUnusedAnags.innerHTML = html;
}

Exet.prototype.updateContainments = function(fodder) {
  const fodderLetters = exetLexicon.lettersOf(fodder);
  this.maybeTrimLongFodder(fodderLetters, 'xet-containments');
  const splits = this.getAllSplits(fodderLetters, 3);
  /* Sort the splits to bring more even balance up top */
  splits.sort((a, b) =>
      Math.abs(a[0].length + a[2].length - a[1].length) -
      Math.abs(b[0].length + b[2].length - b[1].length));

  const results = [];
  let html = `
    <table class="xet-wordplay-choices xet-table-midline">
  `;
  let num = 0;
  for (const split of splits) {
    const outer = split[0] + split[2];
    const outerAnagrams = exetLexicon.displayAnagrams(
        outer, exetLexicon.getAnagrams(outer, 10 + outer.length, true));
    if (outerAnagrams.length == 0) continue;
    const inner = split[1];
    const innerAnagrams = exetLexicon.displayAnagrams(
        inner, exetLexicon.getAnagrams(inner, 10 + inner.length, true));
    if (innerAnagrams.length == 0) continue;

    if (num > 0) {
      html += '\n<tr><td colspan="3"><hr></td></tr>';
    }
    num++;
    html += `
      <tr><td>${outerAnagrams.join(', ')}</td>
      <td><span class="xet-blue">around</span></td>
      <td>${innerAnagrams.join(', ')}</td></tr>`;
  }
  html += '</table>';
  this.containments.innerHTML = html;
}

Exet.prototype.populateCompanag = function() {
  const ca = document.getElementById('xet-companag-box');
  ca.innerHTML = `
  <div>
    <table class="xet-table-midline">
      <tr>
        <td><div style="min-width:100px"></div></td>
        <td class="xet-td xet-cah">Draft anagram:
          <br>
          <input type="text"
            title="Enter a phrase that's only roughly an anagram of ` +
            `some of the letters in the fodder"
          class="xlv-answer xet-companag-text" id='xet-ca-anagram'></input>
        </td>
      </tr>
      <tr>
        <td class="xet-td"><u><span id="xet-ca-unused"></span></u></td>
        <td class="xet-td"><u><span id="xet-ca-extra"></span></u></td>
      </tr>
      <tr>
        <td class="xet-td">
          <div id="xet-ca-unused-anags"></div>
        </td>
        <td class="xet-td" >
          <div>
            <div id="xet-ca-extra-anags">
            </div>
            <div class="xet-anag-help">
              <details>
                <summary>Help</summary>
                <ul>
                <li>When the "Draft anagram" field is left blank, you can
                see anagrams of the fodder in the first column.
                </li>
                <li>
                If you enter something in the "Draft anagram" field, then
                anagrams of fodder <i>excluding</i> the letters in
                "Draft anagram" are shown in the first column.
                </li>
                <li>
                Anagrams of any extra letters in "Draft anagram" (that are
                not there in the fodder) are shown in this second column.
                </li>
                </ul>
              </details>
            </div>
          </div>
        </td>
      </tr>
    </table>
  </div>`;
  this.caFodder = document.getElementById('xet-companag-param');
  this.caAnagram = document.getElementById('xet-ca-anagram');
  this.caAnagram.addEventListener('input', this.updateCA.bind(this));
  this.caUnused = document.getElementById('xet-ca-unused');
  this.caUnusedAnags = document.getElementById('xet-ca-unused-anags');
  this.caExtraAnags = document.getElementById('xet-ca-extra-anags');
  this.caExtra = document.getElementById('xet-ca-extra');
}

Exet.prototype.urlSectionHtml = function(id, section, i, sectionClass) {
  const titleHover = section.hover ? `title="${section.hover} "` : '';
  return `
    <div ${titleHover}class="xet-bold">${section.title || ''}</div>
    <a href="" target="_blank" id="xet-${id}-url-${i}"
        class="xet-blue xet-small"></a><br>
    <iframe class="xet-iframe ${sectionClass}" id="xet-${id}-content-${i}">
    </iframe>`;
}

/**
 * Builds the tab buttons and the tab frames from this.tabs, and hooks up the
 * tab-button clicks.
 */
Exet.prototype.populateFrame = function() {
  let frameHTML = '';
  frameHTML = frameHTML + '<div class="xet-tab">';
  for (const id in this.tabs) {
    const tab = this.tabs[id];
    frameHTML = frameHTML +
        `<button id="xet-${id}">${tab.display}</button>`;
  }
  frameHTML += '</div>';

  for (const id in this.tabs) {
    const tab = this.tabs[id];
    frameHTML += `<div class="xet-tab-content" id="xet-${id}-frame">`;
    if (tab.sections.length > 0) {
      const layout = tab.layout || (tab.sections.length > 1 ? '2col' : '1col');
      if (layout == '1+2') {
        console.assert(tab.sections.length == 3);
        frameHTML += `<div id="xet-${id}-sections"><table class="xet-sections"><tr>`;
        frameHTML += '<td class="xet-td">';
        frameHTML += this.urlSectionHtml(id, tab.sections[0], 0, 'xet-half-section');
        frameHTML += '</td><td class="xet-td">';
        frameHTML += this.urlSectionHtml(id, tab.sections[1], 1, 'xet-quarter-section');
        frameHTML += this.urlSectionHtml(id, tab.sections[2], 2, 'xet-quarter-section');
        frameHTML += '</td>';
        frameHTML += `
        </tr>
        </table>
        </div>`;
      } else {
        console.assert(tab.sections.length <= 2);
        const sectionClass = tab.sections.length > 1 ? 'xet-half-section' : 'xet-section';
        frameHTML += `<div id="xet-${id}-sections"><table class="xet-sections"><tr>`;
        for (let i = 0; i < tab.sections.length; i++) {
          const section = tab.sections[i];
          frameHTML += '<td class="xet-td">';
          const titleHover = section.hover ? `title="${section.hover} "` : '';
          if (section.url) {
            frameHTML += this.urlSectionHtml(id, section, i, sectionClass);
          } else {
          const paramHtml = `
            <br>
            <input id="${section.id}-param" class="xlv-answer"
              size="32" type="text"
              title="Press <Esc> to reset from grid"
              placeholder="Press <Esc> to reset from grid">
            </input>
            <button id="${section.id}-warn-long" class="xlv-small-button" style="display:none"
              title="Fodder too long, trimmed: Click to (or manually) add an exclamation mark at the end to go ahead anyway (can be SLOW and may lock your browser for a while!)"><span class="xlv-red">!</span></button>
            `;
          frameHTML += `
            <div ${titleHover}class="xet-bold">${section.title || ''}</div>
            ${paramHtml}
            <div id="${section.id}">
              <div id="${section.id}-box"
                class="xet-in-tab-scrollable ${sectionClass}">
              </div>
            </div>`;
          }
          frameHTML += '</td>';
        }
        frameHTML += `
        </tr>
        </table>
        </div>`;
      }
    } else {
      frameHTML += `
        <div id="xet-${id}-content"></div>`;
    }
    frameHTML += '</div>';
  }
  this.frame.innerHTML = frameHTML;

  this.charades = document.getElementById('xet-charades-box');
  this.edits = document.getElementById('xet-edits-box');
  this.sounds = document.getElementById('xet-sounds-box');
  this.containments = document.getElementById('xet-containments-box');
  this.anagdel = document.getElementById('xet-anagdel-box');

  this.populateCompanag();

  for (const id in this.tabs) {
    const tab = this.tabs[id];
    tab.button = document.getElementById(`xet-${id}`);
    tab.button.title = tab.hover;
    const handler = this.handleTabClick.bind(this, id);
    tab.button.addEventListener('click', handler);
    tab.frame = document.getElementById(`xet-${id}-frame`);
    if (tab.sections.length > 0) {
      for (let i = 0; i < tab.sections.length; i++) {
        const section = tab.sections[i];
        if (!section.url) {
          section.paramInput = document.getElementById(`${section.id}-param`);
          if (section.paramInput) {
            section.paramInput.addEventListener('input', handler);
            section.paramInput.addEventListener('keyup', e => {
              if (e.key == "Escape") {
                exet.restoreParam(id, section);
              }
            });
          }
          section.paramWarnLong = document.getElementById(`${section.id}-warn-long`);
          if (section.paramWarnLong) {
            section.paramWarnLong.addEventListener('click', e => {
              exet.useLongFodder(section.id, section);
            });
          }
          section.content = document.getElementById(`${section.id}-box`);
          continue;
        }
        section.content = document.getElementById(`xet-${id}-content-${i}`);
        section.urldisp = document.getElementById(`xet-${id}-url-${i}`);
      }
    } else {
      tab.content = document.getElementById(`xet-${id}-content`);
    }
  }

  this.makeExetTab();
  this.makeIndsTab();
  this.makeResearchTab();
  this.makeWebFillsPanel();
}

Exet.prototype.fileTitle = function() {
  const fname = this.puz.title.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
  return fname || 'crossword';
}

Exet.prototype.updateSavePanel = function() {
  const filetitle = this.fileTitle();
  const tlist = document.getElementsByClassName('xet-filetitle');
  for (let i = 0; i < tlist.length; i++) {
    tlist[i].innerText = filetitle;
  }
  const w = document.getElementById('xet-save-warnings');
  let warnings = '';
  const info = this.getLightInfos()['All'];
  const numUnfilled = info.lights - info.ischild - info.filled;
  if (numUnfilled == 1) {
    warnings += 'There is 1 unfilled entry!<br>';
  } else if (numUnfilled > 1) {
    warnings += 'There are ' + numUnfilled +
                ' unfilled entries!<br>';
  }
  const numDraft = info.lights - info.ischild - info.set;
  if (numDraft == 1) {
    warnings += `There is 1 clue marked ${this.DRAFT}!<br>`;
  } else if (numDraft > 1) {
    warnings += `There are ${numDraft} clues ` +
                `marked ${this.DRAFT}!<br>`;
  }
  w.innerHTML = warnings;
  w.style.display = warnings ? '' : 'none';
}

/**
 * Use this to surface a relevant tip when the user takes some action for
 * which the tip may have been useful advice.
 */
Exet.prototype.showTip = function(tipIdx) {
  tipIdx = tipIdx % this.tipsList.length;
  const ts = Date.now();
  if (ts < this.lastTipShownTime + 300000 && tipIdx == this.tipIdx) {
    /* less than 5 minutes have passed since this same tip was shown */
    return;
  }
  this.lastTipShownTime = ts;
  this.tipIdx = tipIdx;
  this.tip.innerHTML = this.tipsList[this.tipIdx];
  exetModals.showModal(this.tips);
}

Exet.prototype.setRandomTip = function() {
  let idx = Math.floor(Math.random() * this.tipsList.length);
  if (idx == this.tipIdx) {
    idx = (idx + 1) % this.tipsList.length;
  }
  this.tipIdx = idx;
  this.tip.innerHTML = this.tipsList[idx];
}

Exet.prototype.navTip = function(delta) {
  this.tipIdx = (this.tipIdx + delta +
                 this.tipsList.length) % this.tipsList.length;
  this.tip.innerHTML = this.tipsList[this.tipIdx];
}            

Exet.prototype.download = function(solved=true) {
  const html = this.getHTML(solved);

  const fileName = "exet-exolve-" + this.fileTitle() +
                   (solved ? ".html" : "-sans-solutions.html");
  Exolve.prototype.fileDownload(html, "text/html", fileName);
  exetModals.hide()
}

/**
 * actionScript should be single-line JS terminated with semicolon.
 * It should use single quotes for strings. It can use the variable
 * "pxlv" to access the Exolve puzzle.
 * If closeOnAfterPrint is true, the popup is destroyed and closed on the
 * 'afterprint' event rather than immediately after actionScript.
 */
Exet.prototype.printWindower = function(actionScript, solved,
                                        closeOnAfterPrint=false) {
  const tempId = `tmp-xlv-${Math.random().toString(36).substring(2, 8)}`;
  const revealer = (solved ?
      'pxlv.showNinasOnRevealAll = true; pxlv.revealAll(false);' :
      'pxlv.clearAll(false);') +
    'pxlv.deactivator();';
  const cssLink = document.querySelector('link[href*="exolve-m.css"]');
  const jsScript = document.querySelector('script[src*="exolve-m.js"]');
  const exolveCssHref = (cssLink && cssLink.getAttribute('href')) || 'exolve-m.css';
  const exolveJsSrc = (jsScript && jsScript.getAttribute('src')) || 'exolve-m.js';
  const escapedExolve = this.getExolve(tempId, false, solved)
      .replace(/\\/g, '\\\\')
      .replace(/`/g, '\\`')
      .replace(/\$\{/g, '\\${')
      .replace(/<\/script/gi, '<\\/script');
  const closer = closeOnAfterPrint ?
      'window.addEventListener(\'afterprint\', function() { ' +
          'pxlv.destroy(true); window.close(); });' :
      'setTimeout(function() { pxlv.destroy(true); window.close(); }, 1000);';
  const bodyOnload = closeOnAfterPrint ?
      (revealer + closer + actionScript) :
      (revealer + actionScript + closer);
  const html = '' +
        '<!DOCTYPE html>\n' +
        '<html lang="en">\n' +
        '<head>\n' +
        '<meta charset="utf-8"/>\n' +
        '<meta name="viewport" content="width=device-width, initial-scale=1"/>\n' +
        '<link rel="stylesheet" type="text/css" href="' + exolveCssHref + '"/>\n' +
        '<script src="' + exolveJsSrc + '"><\/script>\n' +
        '<\/head>\n' +
        '<body onload="' + bodyOnload + '">\n' +
        '<script>\n' +
        'const pxlv = createExolve(`' + '\n' +
        escapedExolve +
        '`);\n' +
        '<\/script>\n' +
        '<\/body>\n' +
        '<\/html>\n';
  const pwin = window.open('', '', 'left=0,top=0,width=1000,height=1500');
  if (!pwin) {
    alert('Could not open a pop-up window. Please allow pop-ups for this ' +
          'site and try again.');
    return;
  }
  pwin.document.write(html);
  pwin.document.close();
  pwin.focus();
}

Exet.prototype.saveGridImg = function(solved=true, format='png') {
  const fileName = "exet-" + this.fileTitle() +
                   (solved ? "-solution-grid." : "-blank-grid.") + format;
  const actionScript = `pxlv.saveGridImgFile('${fileName}', '${format}');`;
  this.printWindower(actionScript, solved, false);
  exetModals.hide()
}

Exet.prototype.print = function(solved=true) {
  /**
   * Using 'window.print();' directly does not work because of some bug
   * in Windows (Chrome/Edge).
   */
  const actionScript = 'document.execCommand(\'print\');';
  this.printWindower(actionScript, solved, true);
  exetModals.hide()
}

/**
 * Builds a self-contained HTML snippet for embedding the crossword into a
 * web-page, puts it in the textarea whose id is inpid, and copies it to the
 * clipboard.
 */
Exet.prototype.toClipboard = function(solved=true, inpid) {
  const inp = document.getElementById(inpid);
  const id = `exolve-div-${Math.random().toString(36).substring(2, 8)}`;
  let prefix = '' +
      '<link rel="stylesheet" type="text/css" href="' + exetState.exolveUrl +
          'exolve-m.css"/>\n' +
      '<script src="' + exetState.exolveUrl + 'exolve-m.js">\n' +
      '<\/script>\n\n' +
      '<div id="' + id + '">\n' +
      '<\/div>\n\n' +
      '<script>\n' +
      'createExolve(`\n';
  let suffix = '' +
      '  `, "' + id + '");\n' +
      '<\/script>\n'
  const text = prefix + this.getExolve('', false, solved) + suffix;
  inp.value = text;

  const done = (ok) => {
    setTimeout(() => {
      inp.value = '';
      exetModals.hide();
      if (ok) {
        alert('Exolve widget code has been copied to clipboard');
      } else {
        alert('Could not copy to clipboard automatically. Please try again ' +
              'or download the Exolve HTML file instead.');
      }
    }, 1000);
  };
  const fallbackCopy = () => {
    let ok = false;
    try {
      inp.select();
      inp.setSelectionRange(0, inp.value.length);
      ok = document.execCommand("copy");
    } catch (err) {
      console.log('Clipboard fallback copy failed: ' + err);
    }
    done(ok);
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => done(true), fallbackCopy);
  } else {
    fallbackCopy();
  }
}

Exet.prototype.downloadDotPuz = function() {
  const dotPuz = exolveToPuz(this.puz);
  if (!dotPuz) {
    exetModals.hide();
    return;
  }
  const fileName = "exet-" + this.fileTitle() + ".puz";
  this.puz.fileDownload(dotPuz, "application/x-crossword", fileName);
  exetModals.hide()
}

Exet.prototype.downloadIPuz = function() {
  const ipuz = exolveToIpuz(this.puz);
  if (!ipuz) {
    exetModals.hide();
    return;
  }
  const fileName = "exet-" + this.fileTitle() + ".ipuz";
  this.puz.fileDownload(ipuz, "application/x-crossword", fileName);
  exetModals.hide()
}

/**
 * Return a SQL-usable list of words and ngrams in the curr clue.
 */
Exet.prototype.currClueWordsList = function() {
  const theClue = this.currClue();
  let clue = theClue ? theClue.clue : '';
  if (clue.startsWith(this.DRAFT)) {
    clue = clue.slice(this.DRAFT.length).trim();
  }
  if (clue.startsWith(this.CLUE_NOT_SET)) {
    clue = clue.slice(this.CLUE_NOT_SET.length).trim();
  }
  clue = clue.toLowerCase().replace(/[^a-z'-]/g, ' ').replace(
      /\s+/g, ' ').trim();
  const words = clue.split(' ');
  const wordsSet = {};
  for (let w of words) {
    if (['a', 'an', 'the'].includes(w)) continue;
    wordsSet[w] = true;
  }
  // ngrams: only bigrams for now
  for (let n of [2]) {
    for (let i = 0; i + n <= words.length; i++) {
      let ngram = '';
      for (let j = 0; j < n; j++) {
        if (ngram) ngram += ' ';
        ngram += words[i + j];
      }
      wordsSet[ngram] = true;
    }
  }
  let ret = '';
  for (let w in wordsSet) {
    if (ret) ret += ',';
    ret += '"' + w + '"';
  }
  return '[' + ret + ']';
}

Exet.prototype.makeWordParam = function(s) {
  return s.toLowerCase();
}

Exet.prototype.makeSoundsParam = function(s) {
  return s.toLowerCase().replace(/\?/g, '');
}

Exet.prototype.makeCharadeParam = function(s) {
  return exetLexicon.lcLetterString(s);
}

Exet.prototype.makeCAParam = function(s) {
  return s.toLowerCase().replace(/\?/g, '');
}

/** Nutrimatic-specific maker */
Exet.prototype.nutrAlternationParam = function(s) {
  const sL = exetLexicon.lcLettersOf(s);
  let out = 'A%3F';
  for (let c of sL) {
    out = out + c + 'A';
  }
  return out + '%3F';
}

/** Nutrimatic-specific maker */
Exet.prototype.nutrRevAlternationParam = function(s) {
  const sL = exetLexicon.lcLettersOf(s);
  sL.reverse();
  let out = 'A%3F';
  for (let c of sL) {
    out = out + c + 'A';
  }
  return out + '%3F';
}

/** Nutrimatic-specific maker */
Exet.prototype.nutrHiddenParam = function(s) {
  const sL = exetLexicon.lcLettersOf(s);
  if (sL.length < 2) return s;
  const last = sL.length - 1;
  return '"AA*' + sL[0] + '"' + sL.slice(1, last).join('') +
         '"' + sL[last] + 'AA*"';
}

/** Nutrimatic-specific maker */
Exet.prototype.nutrRevHiddenParam = function(s) {
  const sL = exetLexicon.lcLettersOf(s);
  if (sL.length < 2) return s;
  sL.reverse();
  const last = sL.length - 1;
  return '"AA*' + sL[0] + '"' + sL.slice(1, last).join('') +
         '"' + sL[last] + 'AA*"';
}

/** Nutrimatic-specific maker: first letters of successive words */
Exet.prototype.nutrAcrosticParam = function(s) {
  const sL = exetLexicon.lcLettersOf(s);
  if (sL.length < 1) return s;
  return '"' + sL.map(c => c + 'A*').join('%20') + '"';
}

/** Nutrimatic-specific maker: last letters of successive words (telestichs) */
Exet.prototype.nutrTelestichParam = function(s) {
  const sL = exetLexicon.lcLettersOf(s);
  if (sL.length < 1) return s;
  return '"' + sL.map(c => 'A*' + c).join('%20') + '"';
}

/** 
 * Nutrimatic-specific maker: first+last letters of successive words.
 * Odd-length answers end with a one-letter word for the leftover letter.
 */
Exet.prototype.nutrBothEndsParam = function(s) {
  const sL = exetLexicon.lcLettersOf(s);
  if (sL.length < 2) return s;
  const parts = [];
  let i = 0;
  while (i + 1 < sL.length) {
    parts.push(sL[i] + 'A*' + sL[i + 1]);
    i += 2;
  }
  if (i < sL.length) {
    parts.push(sL[i]);
  }
  return '"' + parts.join('%20') + '"';
}

/** Nutrimatic-specific maker for finding grid-fills */
Exet.prototype.nutrFillParam = function(s) {
  return s.toLowerCase().replace(/\?/g, 'A');
}

/** Qat-specific maker for finding grid-fills */
Exet.prototype.qatFillParam = function(s) {
  return s.toLowerCase().replace(/\?/g, '.');
}

/** Onelook-specific maker for finding grid-fills */
Exet.prototype.onelookFillParam = function(s) {
  return s.toLowerCase();
}

/**
 * Maps the name of a "maker" (used in exetConfig.extraTabs to make the
 * parameter for a research section, e.g., 'Nutrimatic-Hidden') to the Exet
 * method that makes it. With no name, returns the default maker.
 */
Exet.prototype.getNamedMaker = function(name) {
  if (!name) {
    return this.makeCAParam;
  } else if (name == 'Nutrimatic-Hidden') {
    return this.nutrHiddenParam;
  } else if (name == 'Nutrimatic-RevHidden') {
    return this.nutrRevHiddenParam;
  } else if (name == 'Nutrimatic-Alternation') {
    return this.nutrAlternationParam;
  } else if (name == 'Nutrimatic-RevAlternation') {
    return this.nutrRevAlternationParam;
  } else if (name == 'Nutrimatic-Acrostic') {
    return this.nutrAcrosticParam;
  } else if (name == 'Nutrimatic-Telestich') {
    return this.nutrTelestichParam;
  } else if (name == 'Nutrimatic-BothEnds' || name == 'Nutrimatic-Terminals') {
    return this.nutrBothEndsParam;
  } else if (name == 'Nutrimatic-Fill') {
    return this.nutrFillParam;
  } else if (name == 'Qat-Fill') {
    return this.qatFillParam;
  } else if (name == 'Onelook-Fill') {
    return this.onelookFillParam;
  } else {
    console.log('Unknown parameter function maker name: ' + name);
    return this.makeCAParam;
  }
}

Exet.prototype.currClueIndex = function() {
  return this.puz.clueOrParentIndex(this.puz.currClueIndex);
}
Exet.prototype.currClue = function() {
  const ci = this.currClueIndex();
  if (!ci) return null;
  return this.puz.clues[ci];
}
Exet.prototype.currLight = function() {
  /* Do not follow to the parent */
  const ci = this.puz.currClueIndex;
  if (!ci) return null;
  return this.puz.clues[ci];
}

/**
 * Pass puz object for use when mutating grid and working
 * with a different puz.
 */
Exet.prototype.draftClue = function(ci, puz=null) {
  if (!puz) {
    puz = this.puz;
  }
  const clue = puz.clues[ci];
  if (!clue) {
    return '';
  }
  if (clue.parentClueIndex) {
    const parent = puz.clues[clue.parentClueIndex];
    return 'See ' + puz.clueLabelDisp(parent);
  }
  let ret = this.DRAFT + ' ' + this.CLUE_NOT_SET;
  let cells = puz.getAllCells(ci);
  if (cells.length > 0 && this.requireEnums) {
    ret += ' (' + cells.length + ')';
  }
  return ret;
}

/**
 * Switches to the tab with the given id: shows its frame, hides the others,
 * and marks its button as active.
 */
Exet.prototype.handleTabClick = function(id) {
  const tab = this.tabs[id];
  if (!tab) {
    return;
  }
  this.currTab = id;
  for (const x in this.tabs) {
    const xtab = this.tabs[x];
    xtab.frame.style.display = "none";
    xtab.button.className = xtab.button.className.replace(" active", "");
  }

  tab.frame.style.display = "block";
  tab.button.className += " active";

  if (id == "exet") {
    return;
  }
  if (id == "inds") {
    this.indsTabNav();
    return;
  }

  let theClue = this.currClue();
  let words = theClue ? theClue.solution : '';
  if (id == "research") {
    tab.words = this.makeWordParam(words);
    this.researchTabNav();
    return;
  }
  for (let i = 0; i < tab.sections.length; i++) {
    let section = tab.sections[i]
    let wordParam = section.maker ? section.maker.call(this, words) :
                    this.makeWordParam(words)
    if (section.url) {
      if (!section.param || section.param != wordParam) {
        section.param = wordParam;
        const url = section.url + wordParam;
        this.loadIframe(section.content, url, section.urldisp);
      }
      continue;
    }
    let newLight = true;
    if (section.param == wordParam) {
      newLight = false;
      if (section.paramInput && section.paramInput.value != wordParam) {
        wordParam = section.paramInput.value;
      } else {
        continue;
      }
    } else {
      section.param = wordParam;
      if (section.paramInput) {
        section.paramInput.value = wordParam;
      }
    }

    if (section.id == 'xet-charades') {
      this.updateCharades(wordParam);
    } else if (section.id == 'xet-edits') {
      this.updateEdits(wordParam);
    } else if (section.id == 'xet-sounds') {
      this.updateSounds(wordParam);
    } else if (section.id == 'xet-containments') {
      this.updateContainments(wordParam);
    } else if (section.id == 'xet-anagdel') {
      this.updateAnagdel(wordParam);
    } else if (section.id == 'xet-companag') {
      if (newLight) {
        this.caAnagram.value = '';
      }
      this.updateCA();
    }
  }
}

Exet.prototype.restoreParam = function(id, section) {
  section.paramInput.value = section.param;
  section.param = section.param + '_';  // forced to be different.
  this.handleTabClick(id);
}

Exet.prototype.navDarkness = function(row, col, ev=null) {
  const darkness = this.puz.grid[row][col].darkness;
  if (!darkness) {
    return;
  }
  if (ev) ev.stopPropagation();
  this.puz.deactivator();
  this.puz.currRow = row;
  this.puz.currCol = col;

  darkness.style.fill = this.puz.colorScheme['caret'];

  let cellLeft = this.puz.cellLeftPos(col, this.puz.GRIDLINE);
  let cellTop = this.puz.cellTopPos(row, this.puz.GRIDLINE);
  this.puz.gridInputWrapper.style.left = '' + cellLeft + 'px';
  this.puz.gridInputWrapper.style.top = '' + cellTop + 'px';
  this.puz.gridInput.value = '';
  this.puz.gridInputRarr.style.display = 'none';
  this.puz.gridInputDarr.style.display = 'none';
  this.puz.gridInputLarr.style.display = 'none';
  this.puz.gridInputUarr.style.display = 'none';
  if (this.puz.layers3d > 1) {
    const li = row % this.puz.h3dLayer;
    const offset = (this.puz.h3dLayer - li) * this.puz.offset3d;
    this.puz.gridInputWrapper.style.transformOrigin = 'top left';
    const transform = `skewX(${this.puz.angle3d - 90}deg) ` +
                      `translate(${offset}px)`;
    this.puz.gridInputWrapper.style.transform = transform;
  }

  this.puz.gridInputWrapper.style.display = '';
  this.puz.gridInput.focus();
}

Exet.prototype.arrowNav = function(key) {
  let row = this.puz.currRow
  let col = this.puz.currCol
  let useSaved = false
  if (key == 39) {
    // right arrow
    col = col + 1
    if (col >= this.puz.gridWidth) {
      useSaved = true
    }
  } else if (key == 37) {
    // left arrow
    col = col - 1
    if (col < 0) {
      useSaved = true
    }
  } else if (key == 40) {
    // down arrow
    row = row + 1
    if (row >= this.puz.gridHeight) {
      useSaved = true
    }
  } else if (key == 38) {
    // up arrow
    row = row - 1
    if (row < 0) {
      useSaved = true
    }
  }
  if (useSaved || this.puz.grid[row][col].isLight) {
    return this.hkuiSaved.apply(exet.puz, arguments);
  }
  this.navDarkness(row, col)
  return true
}

Exet.prototype.scrollCluesIfNeeded = function() {
  let clue = this.puz.clues[this.currClueIndex()];
  if (!clue) return;
  let elt = clue.clueTR;
  if (!elt) return;
  const parPos = this.cluesPanel.getBoundingClientRect();
  if (parPos.bottom < 0) {
    return;
  }
  let windowH = this.puz.getViewportHeight()
  if (!windowH || windowH <= 0) {
    return;
  }
  if (parPos.top >= windowH) {
    return;
  }
  const pos = elt.getBoundingClientRect();
  let ref = this.cluesPanel.firstElementChild;
  if (pos.bottom < 0 || pos.bottom < parPos.top || pos.top >= windowH ||
      pos.top < parPos.top || pos.top >= parPos.bottom) {
    this.cluesPanel.scrollTop = pos.top - ref.getBoundingClientRect().top;
  }
}

Exet.prototype.finishClueChanges = function() {
  if (!this.throttledClueTimer) {
    return;
  }
  clearTimeout(this.throttledClueTimer);
  this.handleClueChange()
  this.throttledClueTimer = null;
}

/**
 * Replaces some of Exolve's handlers (such as those for clearing the current
 * light or all lights, and for moving to another clue) with Exet versions
 * that call the original and then do what Exet needs on top: for example,
 * clearing a light also resets its clue, and ninas are handled so that they
 * are not cleared. Called from setPuzzle() for every new puzzle.
 */
Exet.prototype.replaceHandlers = function() {
  this.puz.clearCurr = (function() {
    exet.clearCurrSaved = exet.puz.clearCurr;
    return function() {
      exet.markNinasAsPrefilled();
      exet.clearCurrSaved.apply(exet.puz, arguments);
      exet.unmarkNinasAsPrefilled();
      const theClue = exet.currClue();
      if (!theClue) return;
      theClue.clue = exet.draftClue(exet.currClueIndex());
      theClue.solution = '';
      exet.puz.setClueSolution(exet.currClueIndex());
      theClue.anno = '';
      exet.updatePuzzle(exetRevManager.REV_GRIDFILL_CHANGE);
    };
  })();
  this.puz.clearAll = (function() {
    exet.clearAllSaved = exet.puz.clearAll;
    return function() {
      exet.markNinasAsPrefilled();
      if (exet.clearAllSaved.apply(exet.puz, arguments)) {
        for (let ci in exet.puz.clues) {
          exet.puz.clues[ci].clue = exet.draftClue(ci);
          exet.puz.clues[ci].solution = '';
          exet.puz.setClueSolution(ci);
          exet.puz.clues[ci].anno = '';
        }
        exet.unmarkNinasAsPrefilled();
        exet.updatePuzzle(exetRevManager.REV_GRIDFILL_CHANGE);
      } else {
        exet.unmarkNinasAsPrefilled();
      }
    };
  })();
  this.puz.cnavToInner = (function() {
    exet.cnavToInnerSaved = exet.puz.cnavToInner;
    return function() {
      exet.finishClueChanges();
      let ret = exet.cnavToInnerSaved.apply(exet.puz, arguments);
      if (!exet.jumpConstrainedJumping) {
        const newCi = exet.puz.clueOrParentIndex(arguments[0]);
        if (newCi !== exet.jumpConstrainedLastClue) {
          exet.jumpConstrainedViaFeature = false;
        }
      }
      exet.scrollCluesIfNeeded();
      exet.makeClueEditable();
      exet.reposition();
      exet.renderClue();
      exet.updateFillChoices();
      exet.startDeadendSweep(exet.currClueIndex());
      exet.handleTabClick(exet.currTab);
      return ret;
    };
  })();
  this.puz.activateCell = (function() {
    exet.activateCellSaved = exet.puz.activateCell;
    return function() {
      let ret = exet.activateCellSaved.apply(exet.puz, arguments);
      let gridCell = exet.puz.currCell()
      if (gridCell && !gridCell.isLight && gridCell.darkness) {
        exet.navDarkness(exet.puz.currRow, exet.puz.currCol);
      }
      return ret;
    };
  })();
  this.puz.deactivateCurrCell = (function() {
    exet.dccSaved = exet.puz.deactivateCurrCell;
    return function() {
      let gridCell = exet.puz.currCell();
      if (gridCell && gridCell.darkness) {
        gridCell.darkness.style.fill = 'transparent';
      }
      exet.dccSaved.apply(exet.puz);
    };
  })();
  this.puz.deactivateCurrClue = (function() {
    exet.dcclueSaved = exet.puz.deactivateCurrClue;
    return function() {
      exet.finishClueChanges();
      exet.dcclueSaved.apply(exet.puz);
      exet.reposition();
    };
  })();
  this.puz.handleKeyUpInner = (function() {
    exet.hkuiSaved = exet.puz.handleKeyUpInner;
    return function(key, shift=false) {
      if (key >= 37 && key <= 40) {
        return exet.arrowNav(key);
      }
      return exet.hkuiSaved.apply(exet.puz, arguments);
    };
  })();
  this.puz.updateAndSaveState = (function() {
    exet.uassSaved = exet.puz.updateAndSaveState;
    return function() {
      exet.uassSaved.apply(exet.puz);
      exet.throttledGridInput(null);
    };
  })();
}

Exet.prototype.isDraftClue = function(clueText) {
  return clueText.trim().startsWith(this.DRAFT)
}
Exet.prototype.renderClue = function(theClue=null) {
  if (!theClue) {
    theClue = exet.currClue();
  }
  if (!theClue || !theClue.clueSpan || theClue.parentClueIndex) {
    return;
  }
  const c = theClue.clue;
  let modC = c;
  if (this.isDraftClue(c)) {
    modC = '<span class="xet-draft-marker">' +
      this.DRAFT + '</span> ' + c.slice(this.DRAFT.length).trim();
    theClue.clueTR.className = "xet-draft";
  } else {
    theClue.clueTR.className = "xlv-solved";
  }
  theClue.clue = modC;
  this.puz.renderClueSpan(theClue, theClue.clueSpan);
  this.puz.revealClueAnno(theClue.index);
  theClue.clue = c;
}

Exet.prototype.setDraftToggler = function() {
  const xetClue = document.getElementById("xet-clue")
  if (!xetClue) return
  const xetClueStat = document.getElementById("xet-clue-stat")
  if (this.currClueIsDraft) {
    xetClueStat.innerHTML = `<span
      class="xet-draft-marker">${this.DRAFT}</span>`
    xetClueStat.title = `Click to remove the ${this.DRAFT} marker from the clue`
  } else {
    xetClueStat.innerHTML = `<span class="xet-done-marker">${this.DRAFT}</span>`
    xetClueStat.title = `Click to add the ${this.DRAFT} marker back to the clue`
  }
}

Exet.prototype.isInTag = function(prefix, suffix, open, close) {
  let px = prefix.lastIndexOf(open)
  if (px < 0 || prefix.lastIndexOf(close) > px) return null
  let sx = suffix.indexOf(close)
  let sx2 = suffix.indexOf(open)
  if (sx < 0 || (sx2 >= 0 && sx2 < sx)) return null
  return [px, sx]
}

/**
 * Remove HTML tags (only that have matching closes) from s. Also
 * remove any matching ~{...}~ if inClue.
 */
Exet.prototype.deTag = function(s, inClue) {
  const reHTML = new RegExp('(<([^<> ]+)(>| [^>]*>))(.*)(</\\2>)')
  let match
  while ((match = s.match(reHTML)) && match.length > 5) {
    const idx = s.indexOf(match[0])
    console.assert(idx >= 0, s, match)
    // There may be a closing tag prior to the matched one
    const cStart = idx + match[1].length
    const end = s.indexOf(match[5], cStart)
    s = s.slice(0, idx) + s.substring(cStart, end) +
        s.slice(end + match[5].length);
  }
  if (!inClue) {
    return s
  }
  return this.puz.deDefMarkers(s);
}

Exet.prototype.renderDefTags = function(s) {
  s = s.replace(/~\{/g, '<span class="xlv-definition">')
  return s.replace(/\}~/g, '</span>')
}
Exet.prototype.hideDefTags = function(s) {
  s = s.replace(/~\{/g, '')
  return s.replace(/\}~/g, '')
}

Exet.prototype.adjustSavedCursor = function(deltaStart, deltaEnd) {
  this.savedCursorStart += deltaStart;
  if (this.savedCursorStart < 0) {
    this.savedCursorStart = 0;
  }
  this.savedCursorEnd += deltaEnd;
  if (this.savedCursorEnd < 0) {
    this.savedCursorEnd = 0;
  }
}

Exet.prototype.updateFormat = function(inClue, text, modText,
                                       deltaStart, deltaEnd) {
  const elt = this.savedCursorElt;
  if (!elt) return;
  elt.focus();
  elt.innerText = modText;
  this.adjustSavedCursor(deltaStart, deltaEnd);
  this.restoreCursor();
  this.handleClueChange();
}

/**
 * Resize the RHS, consisting of various iframes and the Exet panel,
 * maximizing the use of the available height.
 */
Exet.prototype.resizeRHS = function() {
  if (!this.customStyles) {
    this.customStyles = document.createElement('style');
    document.body.insertAdjacentElement('afterbegin', this.customStyles);
  }
  const windowH = this.puz.getViewportHeight();
  const extraH = Math.max(0, windowH - 720);
  const windowW = this.puz.getViewportWidth();
  const gridPanelBox = this.puz.gridPanel.getBoundingClientRect();
  const frameW =
    Math.max(580, windowW - 52 - Math.floor(gridPanelBox.width));
  const sectionW = frameW - 16;
  const halfSectionW = Math.floor(sectionW / 2) - 16;
  const sectionH = 410 + extraH;
  /* Per-section title + url link; budget into 1+2 right-column stack height. */
  const nutriSectionChrome = 40;
  const quarterSectionH =
      Math.floor((sectionH - nutriSectionChrome) / 2);
  /* Compensate zoom so Nutrimatic iframes keep the same on-page footprint. */
  const nutriZoom = 0.75;
  const nutriSectionW = Math.floor(sectionW / nutriZoom);
  const nutriHalfSectionW = Math.floor(halfSectionW / nutriZoom);
  const nutriSectionH = Math.floor(sectionH / nutriZoom);
  const nutriQuarterSectionH = Math.floor(quarterSectionH / nutriZoom);
  const cluesW = frameW - 320;
  this.fillSettings.style.width = '' + cluesW + 'px';
  let style = `
    .xet-about,
    .xet-analysis {
      height: ${440 + extraH}px;
    }
    .xet-in-tab-scrollable {
      max-height: ${435 + extraH}px;
    }
    .xet-high-tall-box {
      height: ${450 + extraH}px;
    }
    .xet-half-section,
    .xet-quarter-section,
    .xet-section {
      height: ${sectionH}px;
    }
    .xet-quarter-section {
      height: ${quarterSectionH}px;
    }
    #xet-light-choices-box,
    .xet-clues-panel,
    .xet-mid-tall-box {
      height: ${330 + extraH}px;
    }
    .xet-section {
      width: ${sectionW}px;
    }
    .xet-half-section {
      width: ${halfSectionW}px;
    }
    .xet-quarter-section {
      width: ${halfSectionW}px;
    }
    .xet-nutrimatic-iframe.xet-section {
      width: ${nutriSectionW}px;
      height: ${nutriSectionH}px;
      zoom: ${nutriZoom};
    }
    .xet-nutrimatic-iframe.xet-half-section {
      width: ${nutriHalfSectionW}px;
      height: ${nutriSectionH}px;
      zoom: ${nutriZoom};
    }
    .xet-nutrimatic-iframe.xet-quarter-section {
      width: ${nutriHalfSectionW}px;
      height: ${nutriQuarterSectionH}px;
      zoom: ${nutriZoom};
    }
    .xet-frame {
      width: ${frameW}px;
    }
    .xet-tab-content {
      height: ${500 + extraH}px;
      width: ${frameW}px;
    }
  `;
  if (frameW < 860) {
    style += `
      .xet-analysis {
        right: 0;
      }
    `;
  }
  /** Resize tab buttons */
  const numTabs = 1 +  Object.keys(this.tabs).length;
  const tabtnWidth = Math.max(40, Math.min(105, Math.floor(frameW / numTabs)));
  const tabtnWidthHvr = Math.min(105, Math.floor(tabtnWidth * 1.4));
  const tabtnFontSize = Math.max(10, Math.floor(tabtnWidth / 7.5));
  const tabtnFontSizeHvr = Math.min(14, Math.floor(tabtnFontSize * 1.2));
  const tabtnHpad = Math.max(1, Math.floor(tabtnWidth / 25));
  const root = document.documentElement;
  root.style.setProperty('--tabtn-width', '' + tabtnWidth + 'px');
  root.style.setProperty('--tabtn-width-hvr', '' + tabtnWidthHvr + 'px');
  root.style.setProperty('--tabtn-font-size', '' + tabtnFontSize + 'px');
  root.style.setProperty('--tabtn-font-size-hvr', '' + tabtnFontSizeHvr + 'px');
  root.style.setProperty('--tabtn-pad', '2px ' + tabtnHpad + 'px');

  this.customStyles.innerHTML = style;
  this.puz.equalizeClueWidths(cluesW);
}

Exet.prototype.throttledReposition = function() {
  if (this.throttledRepositionTimer) {
    clearTimeout(this.throttledRepositionTimer);
  }
  this.throttledRepositionTimer = setTimeout(() => {
    this.reposition();
    this.throttledRepositionTimer = null;
  }, this.inputLagMS);
}

/**
 * Blurs the title, setter, and preamble editors that the current-clue box
 * would overlap, so that the clue box stays readable when the page is
 * scrolled or resized.
 */
Exet.prototype.reposition = function() {
  const elts = [this.xetTitle, this.xetTitleCTA,
                this.xetSetter, this.xetSetterCTA, this.preamble];
  for (const elt of elts) {
    elt.classList.remove('xet-blur');
  }
  const clueBox = this.puz.currClue.getBoundingClientRect();
  if (this.puz.currClueIndex && clueBox.top > 0) {
    const top = clueBox.top;
    const right = clueBox.right;
    for (const elt of elts) {
      const box = elt.getBoundingClientRect();
      if (box.bottom >= top + 8 && box.left + 8 <= right) {
        /** Substantial overlap, blur this elt. */
        elt.classList.add('xet-blur');
      }
    }
  }
  if (this.xetCurrClue) {
    this.xetCurrClue.style.maxHeight = this.puz.currClue.style.maxHeight;
  }

  const clearAreaBox = this.puz.clearArea.getBoundingClientRect();

  const colourNinaWidth = Math.min(300, (clearAreaBox.width - clueBox.width) / 2);
  this.tweakColourNina.style.width = colourNinaWidth + 'px';

  const xetFormat = document.getElementById('xet-format');
  if (xetFormat) {
    const previewWidth = Math.min(480, (clearAreaBox.width - clueBox.width) / 2);
    for (let tag of Object.keys(this.formatTags)) {
      const preview = document.getElementById('xet-format-' + tag + '-preview');
      preview.style.width = previewWidth + 'px';
    }
  }
  this.resizeRHS();

  const vpd = this.puz.getViewportDim();
  if (this.puz.squareDim < this.puz.DEFAULT_CELL_DIM &&
      !this.alreadyResized && this.lastViewportDim &&
      (vpd - this.lastViewportDim > 25)) {
    /**
     * The window is substantially bigger than when we created the grid. Let's
     * just force a redraw (we don't use Exolve's resizing because that would
     * create a new puz.grid and we would have to take care of re-adding
     * viablots and forcedLetters to the reborn gridCell.cellGroup fields.
     *
     * We only do this once, mainly for the common scenario of Chrome
     * restarting with a minimized window.
     */
    this.alreadyResized = true;
    this.updatePuzzle();  /** revType = default 0 won't actually save */
    return;
  }
  this.lastViewportDim = vpd;
}

Exet.prototype.lastTagOpener = function(s) {
  let mark = s.lastIndexOf('<');
  while (mark > 0 && s.charAt(mark - 1) == '<') {
    mark = s.slice(0, mark - 1).lastIndexOf('<');
  }
  return mark;
}

/**
 * Shows the options of the Format panel that apply to the current selection
 * in the clue or annotation editor (which of this.formatTags make sense
 * there, given the selected text), and hooks up their buttons. Hides the
 * panel if nothing suitable is selected.
 */
Exet.prototype.maybeShowFormat = function() {
  const xetFormat = document.getElementById('xet-format');
  if (!xetFormat) {
    return;
  }
  xetFormat.style.display = 'none';
  this.saveCursor();
  if (!this.savedCursorElt ||
      this.savedCursorId != 'xet-clue' && this.savedCursorId != 'xet-anno') {
    return;
  }
  const inClue = (this.savedCursorId == 'xet-clue')
  let text = this.savedCursorElt.innerText;
  let start = this.savedCursorStart;
  let end = this.savedCursorEnd;
  let reversed = false;
  if (start > end) {
    let temp = start;
    start = end;
    end = temp;
    reversed = true;
  }
  const sub = text.substring(start, end);
  const prefix = text.slice(0, start);
  const lprefix = prefix.toLowerCase();
  const suffix = text.slice(end);
  const lsuffix = suffix.toLowerCase();
  if (!sub.trim()) {
    return;
  }
  if (inClue) {
    const enumStart = text.lastIndexOf('(');
    if (enumStart >= 0 && end > enumStart) {
      return;
    }
  }
  const prevMark = this.lastTagOpener(prefix);
  if (prevMark >= 0 && prevMark >= prefix.lastIndexOf('>')) {
    return;
  }

  let onlyClear = sub.indexOf('<') >= 0 || sub.indexOf('>') >= 0 ||
    (inClue &&
      (sub.indexOf('~') >= 0 ||
       sub.indexOf('{') >= 0 || sub.indexOf('}') >= 0));

  let numActive = 0;
  for (let tag of Object.keys(this.formatTags)) {
    const opt = document.getElementById('xet-format-' + tag);
    opt.style.display = 'none';
    const props = this.formatTags[tag];
    if (!props.inClue.includes(inClue)) continue;
    let modText = text;
    let modPrefix = prefix;
    let modSub = sub;
    let modSuffix = suffix;
    let heading = '';
    let deltaStart = 0;
    let deltaEnd = 0;
    if (tag == 'clear') {
      if (!onlyClear) continue;
      heading = 'Clear paired format tags within selection:';
      modSub = this.deTag(sub, inClue);
    } else if (tag == 'caps') {
      if (onlyClear) continue;
      heading = 'Toggle letter capitalization in selection:';
      modSub = '';
      for (let c of sub) {
        const uc = c.toUpperCase();
        const lc = c.toLowerCase();
        if (c == uc) modSub += lc;
        else modSub += uc;
      }
    } else if (tag == 'alt') {
      if (onlyClear) continue;
      if (this.isInTag(lprefix, lsuffix, '<b>', '</b>')) continue;
      heading = 'Make alternate letters in selection bold and in upper case:';
      modSub = '';
      let odd = true;
      for (let c of sub) {
        const lc = c.toLowerCase();
        if (lc >= 'a' && lc <= 'z') {
          if (odd) modSub += '<b>' + c.toUpperCase() + '</b>';
          else modSub += c;
          odd = !odd;
        } else {
          modSub += c;
        }
      }
    } else {
      if (onlyClear) continue;
      const inTag = this.isInTag(lprefix, lsuffix, props.open, props.close);
      if (inTag) {
        heading = 'Clear selection\'s enclosing "' + tag + '" tag:';
        opt.className = 'xet-format-option-active';
        modPrefix = prefix.slice(0, inTag[0]) +
          prefix.slice(inTag[0] + props.open.length);
        modSuffix = suffix.slice(0, inTag[1]) +
          suffix.slice(inTag[1] + props.close.length);
      } else {
        heading = 'Wrap selection in "' + tag + '" tag:';
        opt.className = 'xet-format-option';
        modPrefix = prefix + props.open;
        modSuffix = props.close + suffix;
      }
    }
    modText = modPrefix + modSub + modSuffix;
    if (modText == text) continue;
    deltaStart = modPrefix.length - prefix.length;
    deltaEnd = (modPrefix.length + modSub.length) -
               (prefix.length + sub.length);
    const preview = document.getElementById('xet-format-' + tag + '-preview');
    const ph = preview.getElementsByClassName('xet-placeholder');
    ph[0].innerText = heading;
    ph[1].innerText = prefix;
    ph[2].innerText = sub;
    ph[3].innerText = suffix;
    ph[4].innerText = modPrefix;
    ph[5].innerText = modSub;
    ph[6].innerText = modSuffix;
    const rendered = inClue ? this.hideDefTags(modText) : modText;
    ph[7].innerHTML = rendered;
    ph[8].style.display = 'none';
    if (inClue) {
      const revRendered = this.renderDefTags(modText);
      if (revRendered != rendered) {
        ph[8].style.display = '';
        ph[9].innerHTML = revRendered;
      }
    }
    const b = opt.firstElementChild;
    if (reversed) {
      const temp = deltaStart;
      deltaStart = deltaEnd;
      deltaEnd = temp;
    }
    b.onclick = () => exet.updateFormat(inClue, text, modText,
                                        deltaStart, deltaEnd);
    opt.style.display = '';
    numActive++;
  }
  if (numActive > 0) {
    xetFormat.style.display = '';
  }
}

/**
 * Only compiles all regexps, does not revise fills.
 */
Exet.prototype.processRegexps = function(errs=[], badkeys=new Set) {
  this.lightRegexpsC = {};
  const keys = Object.keys(this.lightRegexps);
  for (const k of keys) {
    const err = this.processRegexp(k, this.lightRegexps[k]);
    if (err) {
      badkeys.add(k);
      errs.push(err);
    }
  }
}

Exet.prototype.regexpIsMacro = function(k) {
  return !(/^[ADZ][1-9]\d*$/.test(k));
}

/**
 * Expand any "${macro}" parts in reStr. Return null if there is an error.
 */
Exet.prototype.expandRegexpMacros = function(reStr) {
  let x = 0;
  let numExp = 0;
  while ((x = reStr.indexOf('${', x)) >= 0) {
    x += 2;
    const end = reStr.indexOf('}', x);
    if (end < 0) {
      continue;
    }
    const macro = reStr.slice(x, end);
    if (!this.lightRegexps.hasOwnProperty(macro)) {
      console.log('No regexp macro named ' + macro);
      return null;
    }
    x -= 2;
    reStr = reStr.slice(0, x) + this.lightRegexps[macro] + reStr.slice(end + 1);
    if (++numExp > 100) {
      console.log('Too many macro expansions in regexp [' +  reStr + '], likely a bad recursion');
      return null;
    }
  }
  return reStr;
}

/**
 * Returns errmsg if there was an error.
 */
Exet.prototype.processRegexp = function(k, reStr) {
  let re = null;
  k = k.trim();
  const dispK = !this.regexpIsMacro(k) ?
    k.slice(1) + k.slice(0,1).toLowerCase() : k;
  const reStrUnexp = reStr.trim();
  if (!k || !reStrUnexp) {
    return `${dispK}:${reStrUnexp}: empty key/regexp`;
  }
  reStr = this.expandRegexpMacros(reStrUnexp);
  if (!reStr) {
    return `${dispK}:${reStrUnexp}: error expanding macros`;
  }
  let rePart = reStr;
  let flagsPart = '';
  try {
    /** The REs do not allow \w etc., but that's OK */
    const reForSlashFormat = /^\/([^/]*)\/([^/]*)/;
    const slashMatch = reForSlashFormat.exec(reStr);
    if (slashMatch) {
      rePart = slashMatch[1];
      /** g and y make RegExp.test() stateful: drop them. */
      flagsPart = slashMatch[2].replace(/[gy]/g, '');
    }
    re = rePart ? new RegExp(rePart, flagsPart) : null;
  } catch (err) {
    return `${dispK}:${reStrUnexp}: RE error: ${err.message}`;
  }
  if (!re) {
    return `${dispK}:${reStrUnexp}: RE evaluates to null`;
  }
  if (!this.regexpIsMacro(k)) {
    this.lightRegexpsC[k] = re;
  }
  return '';
}

/**
 * Builds/refreshes a table showing every clue/entry (one row per linked
 * group) alongside its regexp constraint, editable in place.
 */
Exet.prototype.showLightRegexps = function(evt) {
  const regexps = document.getElementById("xet-regexps");
  let html = `
    <div title="Edit light regexp constraints. Changes apply automatically after a short pause.">
    <div>
      &#128279; <b>Regexp constraints on lights</b>
    </div>
    <br>
    <div>
      <b>Macros</b> (lines like "VWL = [aeiou]", usable in REs as "\${VWL}"):
    </div>
    <br>
    <div>
      <textarea rows="4" cols="52" id="xet-regexp-macros">`
  for (const macro in this.lightRegexps) {
    if (!this.regexpIsMacro(macro)) {
      continue;
    }
    html += `${macro} = ${this.lightRegexps[macro]}` + '\n';
  }
  html += ` 
      </textarea>
    </div>
    <div class="xet-red xet-fills-heading xet-fill-settings-summary" id="xet-regexp-error"></div>
    <div class="xet-choices-box xet-mid-tall-box">
    <table class="xet-choices" id="xet-regexps-table">
  `;
  let rows = 0;
  let rowForCurr = 0;
  const currCI = this.currClueIndex();
  for (const ci of this.puz.allClueIndices) {
    const clue = this.puz.clues[ci];
    if (!clue || clue.parentClueIndex) {
      continue;  // Only one row per entry; skip linked children here.
    }
    let label = this.puz.clueLabelDisp(clue);
    if (clue.childrenClueIndices) {
      for (const cci of clue.childrenClueIndices) {
        const cClue = this.puz.clues[cci];
        if (cClue) {
          label += ', ' + this.puz.clueLabelDisp(cClue);
        }
      }
    }
    const reStr = this.lightRegexps[ci] ?? '';
    const escaped = reStr.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    html += `
      <tr>
        <td>${label}</td>
        <td>
          <input class="xet-regexp-input"
            id="xet-regexp-row-${rows}" data-ci="${ci}"
            size="45" type="text" spellcheck="false"
            value="${escaped}"></input>
        </td>
      </tr>`;
    if (ci == currCI) {
      rowForCurr = rows;
    }
    rows++;
  }
  if (rows == 0) {
    html += '<tr><td colspan="2"><i>No entries in the grid yet.</i></td></tr>';
  }
  html += '</table></div></div>';
  regexps.innerHTML = html;

  const handler = this.throttledRegexpChange.bind(this);
  const macros = document.getElementById('xet-regexp-macros');
  macros.addEventListener('input', handler);
  const inputs = regexps.getElementsByClassName('xet-regexp-input');
  for (let i = 0; i < inputs.length; i++) {
    inputs[i].addEventListener('input', handler);
  }
  const currRow = document.getElementById('xet-regexp-row-' + rowForCurr);
  if (currRow) {
    setTimeout(() => {
      currRow.scrollIntoView({ behavior: 'smooth' });
      currRow.focus();
    }, 50);
  }
  exetModals.showModal(regexps)
  evt.stopPropagation();
}

Exet.prototype.throttledRegexpChange = function() {
  if (this.throttledRegexpTimer) {
    clearTimeout(this.throttledRegexpTimer);
  }
  this.throttledRegexpTimer = setTimeout(() => {
    this.throttledRegexpTimer = null;
    this.handleRegexpChange();
  }, this.longInputLagMS * 2);
}

/**
 * Handles edits in the regexp-constraints panel. The macros (lines like "name
 * = value") and the per-light regexps are parsed, macros are expanded, and
 * the regexps are compiled, with errors shown in the panel. The regexps that
 * are valid are kept (in this.lightRegexps and, compiled, in
 * this.lightRegexpsC), and the fill choices are refreshed.
 */
Exet.prototype.handleRegexpChange = function() {
  const reErr = document.getElementById('xet-regexp-error');
  reErr.innerHTML = '';
  const errs = [];
  const macrosElt = document.getElementById('xet-regexp-macros');

  /**
   * We loop until there are no more new errors, to make sure that we
   * end up with a set of macros and regexp constraints that are
   * valid.
   */
  let firstLoop = true;
  let errsLen = errs.length;
  while (firstLoop || errs.length > errsLen) {
    firstLoop = false;
    errsLen = errs.length;
    const oldRegexps = {...this.lightRegexps};
    this.lightRegexps = {};
    const macroLines = macrosElt.value.split('\n');
    for (const macroLine of macroLines) {
      const l = macroLine.trim();
      if (!l) continue;
      const eq = l.indexOf('=');
      if (eq < 0) {
        errs.push('"' + l + '" is not formatted as "macro = value"');
        continue;
      }
      const k = l.slice(0, eq).trim();
      const v = l.slice(eq + 1).trim();
      if (!k || !v || !this.regexpIsMacro(k)) {
        errs.push('"' + l + '" does not have valid macro name/value');
        continue;
      }
      this.lightRegexps[k] = v;
    }
    const inputs = document.getElementsByClassName('xet-regexp-input');
    for (let i = 0; i < inputs.length; i++) {
      const inputElt = inputs[i];
      const v = inputElt.value.trim();
      if (!v) continue;
      const ci = inputElt.dataset.ci;
      this.lightRegexps[ci] = v;
    }
    const badkeys = new Set;
    this.processRegexps(errs, badkeys);
    for (const k of badkeys) {
      const oldV = oldRegexps[k] ?? '';
      if (oldV && oldV != this.lightRegexps[k]) {
        this.lightRegexps[k] = oldV;
      } else {
        delete this.lightRegexps[k];
      }
    }
    let macrosText = '';
    for (const k in this.lightRegexps) {
      if (!this.regexpIsMacro(k)) {
        continue;
      }
      macrosText += `${k} = ${this.lightRegexps[k]}` + '\n';
    }
    macrosElt.value = macrosText;

    for (let i = 0; i < inputs.length; i++) {
      const inputElt = inputs[i];
      const ci = inputElt.dataset.ci;
      inputElt.value = this.lightRegexps[ci] ?? '';
    }
  }
  reErr.innerHTML = errs.join('<br>');
  this.resetViability();
  exetRevManager.throttledSaveRev(exetRevManager.REV_FILL_OPTIONS_CHANGE);
}

Exet.prototype.makeLinkingPanel = function() {
  const oldLinking = document.getElementById('xet-linking');
  if (oldLinking) {
    oldLinking.remove();
  }
  this.linking = document.createElement('div');
  this.linking.id = 'xet-linking';
  this.linking.className = 'xet-above-clue-panel';
  this.linking.title = 'Press the "Add" button after entering the clue to link to. Press Escape or click anywhere outside to dismiss.';
  this.linking.innerHTML = `
    <button id="xet-add-linked" class="xlv-small-button">Add</button>
    <input id="xet-add-linked-num" name="xet-add-linked-num"
      title="Enter a clue number followed by a direction suffix"
          class="xlv-answer" size="8" placeholder="[N][a/d]" type="text"></input>
      as a linked clue.  &nbsp;
    <button class="xlv-small-button" id="xet-unlink" style="color:red">
    Break linked clues
    </button>
    `;
  this.linking.style.display = 'none';
  this.puz.currClue.appendChild(this.linking);
  document.getElementById("xet-add-linked").addEventListener(
      'click', this.addLinkedClue.bind(this));
  this.unlink = document.getElementById("xet-unlink");
  this.unlink.addEventListener('click', this.unlinkCurrClue.bind(this));
}

/**
 * Builds the Format panel, with an option for each of this.formatTags and the
 * keyboard shortcut that goes with it.
 */
Exet.prototype.makeFormatPanel = function() {
  const previewPanel = `
    <div class="xet-action xet-placeholder"></div>
    <div class="xet-format-preview">
      <span class="xet-placeholder"></span><span
        class="xet-format-selection xet-placeholder"></span><span
        class="xet-placeholder"></span>
    </div>
    <div class="xet-action">To:</div>
    <div class="xet-format-preview">
      <span class="xet-placeholder"></span><span
        class="xet-format-selection xet-placeholder"></span><span
        class="xet-placeholder"></span>
    </div>
    <hr>
    <div class="xet-action">Preview:</div>
    <div class="xet-format-preview xet-placeholder"></div>
    <div class="xet-placeholder" style="display:none">
      <hr>
      <div class="xet-action">Preview with "def"s revealed:</div>
      <div class="xet-format-preview xet-placeholder"></div>
    </div>`;

  const oldFormat = document.getElementById('xet-format');
  if (oldFormat) {
    oldFormat.remove();
  }
  const format = document.createElement('div');
  format.id = 'xet-format';
  format.className = 'xet-format';
  // Divs of class xet-placeholder will get populated based
  // upon the current selection.
  format.innerHTML = `
    <div class="xet-format-label">
      <span class="xet-format-option" style="display:none" id="xet-format-clear">
        <button class="xlv-small-button">
          <s style="text-decoration-color:red;text-decoration-thickness:1.5px">
            <i><b>T</b></i>
          </s>
          <div class="xet-format-panel" id="xet-format-clear-preview">
            ${previewPanel}
          </div>
        </button>
      </span>
      <span class="xet-format-option" style="display:none" id="xet-format-alt">
        <button class="xlv-small-button"><b>A</b>l<b>T</b>s
          <div class="xet-format-panel" id="xet-format-alt-preview">
            ${previewPanel}
          </div>
        </button>
      </span>
      <span class="xet-format-option" style="display:none" id="xet-format-caps">
        <button class="xlv-small-button">CAPs
          <div class="xet-format-panel" id="xet-format-caps-preview">
            ${previewPanel}
          </div>
        </button>
      </span>
      <span class="xet-format-option" style="display:none" id="xet-format-b">
        <button class="xlv-small-button"><b>B</b>
          <div class="xet-format-panel" id="xet-format-b-preview">
            ${previewPanel}
            <div class="xet-small-action">
              Keyboard shortcut: Ctrl-b
            </div>
          </div>
        </button>
      </span>
      <span class="xet-format-option" style="display:none" id="xet-format-i">
        <button class="xlv-small-button"><i>I</i>
          <div class="xet-format-panel" id="xet-format-i-preview">
            ${previewPanel}
            <div class="xet-small-action">
              Keyboard shortcut: Ctrl-i
            </div>
          </div>
        </button>
      </span>
      <span class="xet-format-option" style="display:none" id="xet-format-u">
        <button class="xlv-small-button"><u>U</u>
          <div class="xet-format-panel" id="xet-format-u-preview">
            ${previewPanel}
            <div class="xet-small-action">
              Keyboard shortcut: Ctrl-u
            </div>
          </div>
        </button>
      </span>
      <span class="xet-format-option" style="display:none" id="xet-format-s">
        <button class="xlv-small-button"><s>S</s>
          <div class="xet-format-panel" id="xet-format-s-preview">
            ${previewPanel}
            <div class="xet-small-action">
              Keyboard shortcut: Ctrl-s
            </div>
          </div>
        </button>
      </span>
      <span class="xet-format-option" style="display:none" id="xet-format-def">
        <button class="xlv-small-button"><u>Def</u>
          <div class="xet-format-panel" id="xet-format-def-preview">
            ${previewPanel}
            <div class="xet-small-action">
              Keyboard shortcut: Ctrl-d
            </div>
          </div>
        </button>
      </span>
    </div>`;
  this.puz.currClue.appendChild(format);
}

/**
 * Turns the current-clue area (below the grid) into an editor: the clue text
 * and the annotation become editable, and the solution display, the
 * previous/next-light buttons, and the linking panel are set up, with all
 * their handlers. Called whenever the current clue changes.
 */
Exet.prototype.makeClueEditable = function() {
  const theClue = this.currClue();
  if (!theClue) {
    return;
  }
  /**
   * Wrap xlv-curr-clue's children in a new div of class xet-curr-clue.
   * xet-curr-clue will copy max-height from Exolve's settings
   * of xlv-curr-clue, and it will have overflow-y=auto. But xlv-curr-clue
   * itself will have overflow=visible, so that the "linking" and "format"
   * floating elements will get shown.
   */
  this.xetCurrClue = document.createElement('div');
  this.xetCurrClue.className = 'xet-curr-clue';
  this.xetCurrClue.id = 'xet-curr-clue';
  this.xetCurrClue.style.width = this.puz.currClue.style.width;
  this.xetCurrClue.style.maxHeight = this.puz.currClue.style.maxHeight;
  const currClueInner = this.puz.currClueInner ?? this.puz.currClue;
  while (currClueInner.children.length > 0) {
    this.xetCurrClue.appendChild(currClueInner.children[0]);
  }
  currClueInner.appendChild(this.xetCurrClue);

  const nextprevSpanXlv = document.getElementById(this.puz.prefix + '-nextprev-span');
  if (nextprevSpanXlv) {
    /** Old version of Exolve */
    nextprevSpanXlv.remove();
  }
  this.xetNextPrevSpan = document.getElementById('xet-nextprev-span');
  if (!this.xetNextPrevSpan) {
    this.xetNextPrevSpan = document.createElement('span');
    this.xetNextPrevSpan.id = 'xet-nextprev-span';
  }
  this.puz.currClue.appendChild(this.xetNextPrevSpan);
  this.xetNextPrevSpan.innerHTML = `
      <button id="xet-clue-menu-button"
          style="padding: 1px 4px"
          title="Click to see more options for ${this.puz.clueLabelDisp(theClue)}."
          class="xlv-small-button xlv-nextprev">&#9776;<div
            id="xet-clue-menu" class="xet-clue-menu">
        <div class="xet-clue-menu-item" id="xet-clue-menu-linking"
          title="Click to create or break a linked group of clues. Also accessible by clicking the clue number to the left of 'Edit clue: ...'.">
        Link/Unlink
        </div>
        <div class="xet-clue-menu-item" id="xet-clue-menu-clear"
          onclick="exet.puz.clearCurr()"
          title="Click to clear the current light (will not ask for confirmation).">
        Clear (Ctrl-q)
        </div>
        <div class="xet-clue-menu-item" id="xet-clue-menu-reverse"
          onclick="exet.reverseLight()"
          title="Click to reverse the current light (will ask for confirmation). Will also break any linked groups this light is a part of.">
        Reverse
        </div>
      </div></button>
      <button id="xet-prev"
        class="xlv-small-button xet-nextprev"
        title="${this.puz.textLabels['curr-clue-prev.hover']}"
          >${this.puz.textLabels['curr-clue-prev']}</button>
      <button id="xet-next"
        class="xlv-small-button xlv-nextprev"
        title="${this.puz.textLabels['curr-clue-next.hover']}"
          >${this.puz.textLabels['curr-clue-next']}</button>
      <button id="xet-jump-constrained"
        class="xlv-small-button xet-nextprev"
        title="Jump to the most constrained unfilled light (!). Press again within ${Math.round(this.longInputLagMS/1000)}s to cycle to the next most constrained light."
          >!</button>
      `;
  this.clueMenuButton = document.getElementById('xet-clue-menu-button');
  this.clueMenu = document.getElementById('xet-clue-menu');
  this.clueMenuButton.addEventListener('click', e => {
    exetModals.showModal(this.clueMenu);
    e.stopPropagation();
  });
  this.prevButton = document.getElementById('xet-prev');
  this.prevButton.addEventListener('click', e => {
    exet.puz.cnavPrev();
  });
  this.nextButton = document.getElementById('xet-next');
  this.nextButton.addEventListener('click', e => {
    exet.puz.cnavNext();
  });
  this.jumpConstrainedButton = document.getElementById('xet-jump-constrained');
  this.jumpConstrainedButton.addEventListener('click', e => {
    this.jumpToMostConstrained();
    e.stopPropagation();
  });

  const currClueText = document.getElementById(
      `${exet.puz.prefix}-curr-clue-text`);
  currClueText.innerHTML = `<span class="xet-action">Edit clue: </span><span
    id="xet-clue-stat" class="xet-clue-stat"></span><span
    contenteditable="true" class="xet-editable" id="xet-clue"></span>`;
  this.currClueIsDraft = this.isDraftClue(theClue.clue);
  // We make the raw clue text editable here, including any tags or
  // in-clue-anno markers (~{...}~).
  const xetClue = document.getElementById("xet-clue");
  xetClue.spellcheck = exetState.spellcheck;
  xetClue.innerText = this.currClueIsDraft ?
    theClue.clue.slice(this.DRAFT.length).trim() : theClue.clue;
  const handler = this.throttledClueChange.bind(this);
  xetClue.addEventListener('input', handler);
  this.setDraftToggler();
  const xetClueStat = document.getElementById("xet-clue-stat");
  xetClueStat.addEventListener('click', e => {
    e.stopPropagation();
    exet.currClueIsDraft = !exet.currClueIsDraft;
    exet.setDraftToggler();
    exet.handleClueChange();
  });

  const spacer = document.createElement('span');
  spacer.innerHTML = `<br><span class="xet-action">Edit
      optional anno:&nbsp;</span>`;
  this.xetCurrClue.appendChild(spacer);

  const xetAnno = document.createElement('span');
  xetAnno.className = 'xet-anno xet-editable';
  xetAnno.id = 'xet-anno';
  xetAnno.contentEditable = true;
  xetAnno.spellcheck = exetState.spellcheck;
  xetAnno.innerText = theClue.anno;
  this.xetCurrClue.appendChild(xetAnno);
  xetAnno.addEventListener('input', handler);

  this.makeLinkingPanel();
  if (theClue.childrenClueIndices && theClue.childrenClueIndices.length > 0) {
    this.unlink.style.display = '';
  } else {
    this.unlink.style.display = 'none';
  }

  const ccLabel = document.getElementById(`${this.puz.prefix}-curr-clue-label`);
  ccLabel.title = 'Click to add or break up linked clues';
  const linkingShower = e => {
    exetModals.showModal(this.linking);
    e.stopPropagation();
  };
  ccLabel.addEventListener('click', linkingShower);
  const clueMenuLinking = document.getElementById('xet-clue-menu-linking');
  clueMenuLinking.addEventListener('click', linkingShower);

  this.makeFormatPanel();
  const formatShortcut = (e) => {
    if (!e.ctrlKey && !e.metaKey) return true;
    const tag = (e.key == 'd') ? 'def' : e.key.toLowerCase();
    if (tag != 'b' && tag != 'i' && tag != 'u' && tag != 's' && tag != 'def') {
      return true;
    }
    e.stopPropagation();
    e.preventDefault();
    const opt = document.getElementById('xet-format-' + tag);
    if (!opt || opt.style.display == 'none') {
      return false;
    }
    const b = opt.firstElementChild;
    if (typeof b.onclick == "function") {
      b.onclick.apply(b);
    }
    return false;
  };
  xetClue.addEventListener('keydown', formatShortcut);
  xetAnno.addEventListener('keydown', formatShortcut);

  this.puz.resizeCurrClueAndControls();
  this.reposition();
}

Exet.prototype.throttledClueChange = function() {
  if (this.throttledClueTimer) {
    clearTimeout(this.throttledClueTimer);
  }
  this.maybeShowFormat();
  this.throttledClueTimer = setTimeout(() => {
    this.handleClueChange();
    this.throttledClueTimer = null;
  }, this.longInputLagMS);
}

/**
 * Handles an edit of the current clue's text or annotation: updates the clue
 * in the puzzle (checking and adjusting its enum), keeps the cursor where it
 * was, refreshes whatever depends on the clue, and schedules saving a
 * revision.
 */
Exet.prototype.handleClueChange = function() {
  let ci = this.currClueIndex();
  if (!ci) {
    return;
  }
  let currClueText = document.getElementById('xet-clue');
  if (!currClueText) {
    return;
  }
  let theClue = this.puz.clues[ci];
  if (!theClue) {
    return;
  }
  let clueTR = theClue.clueTR;
  if (!clueTR) {
    return;
  }
  let clueSpan = theClue.clueSpan;
  if (!clueSpan) {
    return;
  }

  let currClueAnno = document.getElementById('xet-anno');
  if (!currClueAnno) {
    return;
  }
  if (!theClue.annoSpan) {
    return;
  }

  this.saveCursor();

  this.stripInputLF(currClueText);
  let clue = currClueText.innerText;
  const savedClue = clue;
  clue = clue.trim();
  const oldEnumParse = this.puz.parseEnum(theClue.clue);
  let enumParse = this.puz.parseEnum(clue);
  theClue.enumParse = enumParse;

  const expEnumLen = this.puz.getAllCells(ci).length;
  console.assert(expEnumLen > 0, ci);

  /**
   * If !requireEnums, we allow any enum-like thing in the
   * clue, even with mismatched length. Otherwise, we enforce
   * the required length, unless ignoreEnumMismatch is set.
   */
  if (this.requireEnums) {
    const clueSansEnum = clue.slice(0, enumParse.afterClue).trim();
    const plus = enumParse.countShared ? '+' : '';
    /**
     * Revert to the old enum if the new one isn't an
     * enum or if the new one says a length that is different
     * from what the light says.
     */
    if (enumParse.enumLen == 0 ||
        (enumParse.enumLen != expEnumLen && !this.puz.ignoreEnumMismatch)) {
      if (enumParse.enumLen > 0 &&
          oldEnumParse.countShared == enumParse.countShared) {
        this.showTip(this.TIP_ENUM_MISMATCH);
      }
      const fallbackEnum =
          (oldEnumParse.countShared == enumParse.countShared &&
           oldEnumParse.enumStr) ?
          oldEnumParse.enumStr : ('(' + expEnumLen + ')');
      clue = clueSansEnum + ' ' + fallbackEnum + plus;
    } else {
      clue = clueSansEnum + ' ' + enumParse.enumStr + plus;
    }
    enumParse = this.puz.parseEnum(clue);
    theClue.enumParse = enumParse;
  }
  if (clue != savedClue) {
    let delta = clue.length - savedClue.length;
    if (delta < 0) {
      this.adjustSavedCursor(delta, delta);
    }
    currClueText.innerText = clue;
  }
  if (this.currClueIsDraft) {
    clue = this.DRAFT + ' ' + clue;
  }
  this.setDraftToggler();

  theClue.clue = clue;
  this.puz.parseInClueAnnos(theClue);

  this.stripInputLF(currClueAnno);
  theClue.anno = currClueAnno.innerText;
  if (theClue.annoSpan.lastElementChild) {
    theClue.annoSpan.lastElementChild.innerHTML = theClue.anno;
  }
  this.renderClue(theClue);

  this.puz.resizeCurrClueAndControls();
  this.reposition();

  this.restoreCursor();

  if (this.currTab == "research" &&
      this.researchNeedsClueWords()) {
    this.researchTabNav();
  }
  if (!this.currClueIsDraft &&
      exetLexicon.depunct(clue).split(' ').length > 12) {
    this.showTip(this.TIP_ANALYSIS);
  }
  if (oldEnumParse.enumStr != enumParse.enumStr ||
      oldEnumParse.countShared != enumParse.countShared) {
    if (this.handleGridInput()) {
      // throttledSaveRev() got called already
      return;
    }
  }
  exetRevManager.throttledSaveRev(exetRevManager.REV_CLUE_CHANGE);
}

/**
 * Return < 0 if !noSkipping and randomness suggests picking nothing.
 */
Exet.prototype.randomIndex = function(candidates, noSkipping) {
  if (candidates.length <= 0 || (!noSkipping && (Math.random() > 0.98))) {
    return -1;
  }
  if (candidates.length == 1) {
    return 0;
  }
  return Math.floor(Math.random() * candidates.length);
}

Exet.prototype.shuffle = function(arr) {
  // Fisher-Yates shuffle of arr[]
  for (let i = arr.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}

// Can be called with e as an event or as a key directly
Exet.prototype.handleKeyDown = function(e) {
  let key = e.key || e;
  if (key == '=') {
    this.acceptAll();
    return;
  }
  if (key == '!') {
    this.jumpToMostConstrained();
    return;
  }
  let gridCell = this.puz.currCell();
  if (!gridCell) {
    return;
  }

  if (key == '$') {
    this.toggleNina(e);
    return;
  } else if (key == '^') {
    this.toggleColour(e);
    return;
  }

  let row = this.puz.currRow;
  let col = this.puz.currCol;

  let revType = exetRevManager.REV_GRID_CHANGE;

  if (key == '0' && gridCell.solution != '?') {
    revType = exetRevManager.REV_METADATA_CHANGE;
    gridCell.prefill = !gridCell.prefill;
  } else if (key == '@') {
    revType = exetRevManager.REV_METADATA_CHANGE;
    gridCell.hasCircle = !gridCell.hasCircle;
  } else if (key == '.' || key == '|' || key == '_') {
    if (!this.toggleBarOrBlock(this.puz.grid, row, col, key)) {
      return;
    }
  } else if (key == '#') {
    this.automagicGrid(true);
    return;
  } else if (key == '+') {
    this.automagicGrid(false);
    return;
  } else {
    return;
  }
  this.updatePuzzle(revType);
}

Exet.prototype.throttledGridInput = function(e) {
  if (this.throttledGridTimer) {
    clearTimeout(this.throttledGridTimer);
  }
  this.throttledGridTimer = setTimeout(() => {
    this.handleGridInput();
    this.throttledGridTimer = null;
  }, this.inputLagMS);
}

// Thie will be called after Exolve's handleGridInput has done its thing.
Exet.prototype.handleGridInput = function(revType=null) {
  let needsUpdate = false
  for (let row = 0; row < this.puz.gridHeight; row++) {
    for (let col = 0; col < this.puz.gridWidth; col++) {
      let gridCell = this.puz.grid[row][col];
      if (!gridCell.isLight) {
        continue;
      }
      let newSol = (gridCell.currLetter != '0' ?  gridCell.currLetter : '?');
      if (gridCell.solution != newSol) {
        gridCell.solution = newSol;
        needsUpdate = true;
      }
      if (gridCell.currLetter != '0' && gridCell.currLetter != '?' &&
          gridCell.viablot) {
        gridCell.viablot.style.fill = 'transparent';
      }
    }
  }
  for (let ci in this.puz.clues) {
    let theClue = this.puz.clues[ci];
    let oldPH = theClue.placeholder;
    let oldSol = theClue.solution;
    theClue.placeholder = '';
    theClue.solution = '';
    let enumPos = theClue.clue.lastIndexOf('(');
    if (enumPos >= 0) {
      theClue.enumParse = this.puz.parseEnum(theClue.clue.slice(enumPos));
      theClue.placeholder = theClue.enumParse.placeholder;
    }
    this.puz.setClueSolution(ci);
    if (theClue.placeholder != oldPH || theClue.solution != oldSol) {
      needsUpdate = true;
    }
  }
  if (needsUpdate) {
    if (!revType) revType = exetRevManager.REV_GRIDFILL_CHANGE;
    this.updatePuzzle(revType);
  }
  return needsUpdate;
}

Exet.prototype.remapDisplayLabel = function(displayLabel, dir, newLabels) {
  let s = 0;
  let mapped = '';
  while (s < displayLabel.length) {
    const parse = this.puz.parseClueLabel(displayLabel.slice(s), false);
    if (parse.notLabel || !parse.skip || !parse.label) {
      mapped += displayLabel.charAt(s);
      s++;
      continue;
    }
    const index = (parse.dir ? parse.dir : dir) + parse.label;
    let changed = newLabels[index];
    if (changed && !parse.dir) {
      // Strip away the direction from changed, if it's natural.
      const newParse = this.puz.parseClueLabel(changed);
      if (!newParse.reversed) {
        changed = newParse.label;
      }
    }
    mapped += parse.leadSpace + (changed || parse.dirStr);
    s += parse.skip;
  }
  return mapped;
}

Exet.prototype.updateColourNinaLights = function(nOrCList, fullNewLabels) {
  const old = nOrCList.slice();
  nOrCList.splice(0);  // empty it out.
  for (let nOrC of old) {
    const list = nOrC.list;
    nOrC.list = [];
    for (let cccc of list) {
      if (!cccc.isLight) {
        nOrC.list.push(cccc);
        continue;
      }
      const clue = this.puz.clueFromLabel(cccc.str);
      if (!clue) {
        console.log('Old colour/nina light ' + cccc.str + ' was invalid!');
        continue;
      }
      if (!fullNewLabels[clue.index]) {
        console.log('Old colour/nina light ' + cccc.str + ' no longer exists!');
        continue;
      }
      cccc.str = fullNewLabels[clue.index];
      nOrC.list.push(cccc);
    }
    if (nOrC.list.length > 0) {
      nOrCList.push(nOrC);
    }
  }
}

Exet.prototype.unlinkClue = function(ci) {
  let theClue = this.puz.clues[ci];
  if (!theClue || !theClue.childrenClueIndices ||
      theClue.childrenClueIndices.length == 0) {
    return;
  }
  for (let cci of theClue.childrenClueIndices) {
    const cClue = this.puz.clues[cci];
    delete cClue.parentClueIndex;
    cClue.linkedOffset = 0;
    cClue.solution = '';
    cClue.anno = '';
    cClue.clue = this.draftClue(cci);
  }
  theClue.childrenClueIndices = [];
  theClue.displayLabel = theClue.label;
  this.maybeAdjustEnum(ci);
  theClue.solution = '';
  theClue.anno = '';
}

Exet.prototype.unlinkCurrClue = function() {
  if (!this.puz) return
  let ci = this.currClueIndex()
  this.unlinkClue(ci);
  this.updatePuzzle(exetRevManager.REV_GRIDFILL_CHANGE);
}

Exet.prototype.maybeAdjustEnum = function(ci) {
  const theClue = this.puz.clues[ci]
  if (!theClue) {
    return
  }
  const expEnumLen = this.puz.getAllCells(ci).length
  const enumPos = theClue.clue.lastIndexOf('(')
  let plus = '';
  if (enumPos >= 0) {
    const oldEnum = theClue.clue.slice(enumPos).trim()
    const enumParse = this.puz.parseEnum(oldEnum)
    if (enumParse.enumLen == expEnumLen) {
      return;
    }
    if (enumParse.countShared && theClue.childrenClueIndices &&
        theClue.childrenClueIndices.length > 0) {
      plus = '+';
    }
    theClue.clue = theClue.clue.slice(0, enumPos).trim();
  }
  theClue.clue = theClue.clue +
                 ((expEnumLen > 0) ? ' (' + expEnumLen + ')' + plus : '');
}

/**
 * Links the clue that the user typed (such as "7d") to the current clue, as a
 * child of it, after checking that the two can be linked (same direction
 * type, not already linked, etc.). An error message is shown otherwise.
 */
Exet.prototype.addLinkedClue = function() {
  if (!this.puz) return;
  let ci = this.currClueIndex();
  let theClue = this.puz.clues[ci];
  if (!theClue) return;
  const num = document.getElementById("xet-add-linked-num");
  if (!num) return;
  const clueLabel = num.value.trim();
  const parsed = this.puz.parseClueLabel(clueLabel);
  if (!parsed.label || parsed.notLabel || !parsed.dir || !parsed.dirStr ||
      parsed.dirIsPrefix || parsed.skip != clueLabel.length) {
    alert('Please provide a clue number and direction suffix ' +
          '(a/d/b/u for 2-D, ac/aw/dn/ba/to/up for 3-D) and nothing else');
    return;
  }
  const cci = this.puz.getDirClueIndex(parsed.dir, parsed.label);
  if (cci == ci) {
    alert('Cannot link a clue to itself');
    return;
  }
  const cClue = this.puz.clues[cci];
  if (!cClue) {
    alert(parsed.label + parsed.dirStr + ' is not a valid clue to link to');
    return;
  }
  if (parsed.reversed != cClue.reversed) {
    alert(parsed.label + parsed.dirStr + ' does not have the current light ' +
          'orientation: reversed should be ' + cClue.reversed);
    return;
  }
  if (cClue.parentClueIndex) {
    alert(parsed.label + parsed.dirStr +
          ' is already part of another linked clue');
    return;
  }
  if (cClue.childrenClueIndices && cClue.childrenClueIndices.length > 0) {
    alert(parsed.label + parsed.dirStr + ' is itself a linked clue');
    return;
  } 
  const oldParentCells = this.puz.getAllCells(ci);
  const childCells = this.puz.getAllCells(cci);
  cClue.parentClueIndex = ci;
  cClue.clue = this.draftClue(cci);
  cClue.solution = '';
  cClue.anno = '';
  cClue.linkedOffset = 0;
  if (childCells.length > 0 && oldParentCells.length > 0) {
    const lastParentCell = oldParentCells[oldParentCells.length - 1];
    const firstChildCell = childCells[0];
    if (lastParentCell[0] == firstChildCell[0] &&
        lastParentCell[1] == firstChildCell[1]) {
      cClue.linkedOffset = 1;
    }
  }
  theClue.childrenClueIndices.push(cci);
  theClue.displayLabel = theClue.displayLabel + ', ' + parsed.label + parsed.dirStr;
  // update enum of clue
  this.maybeAdjustEnum(ci);
  theClue.solution = '';
  theClue.anno = '';
  this.updatePuzzle(exetRevManager.REV_GRIDFILL_CHANGE);
}

// TODO: deal with question hints
Exet.prototype.killQuestion = function(idx, e) {
  this.puz.questionTexts = this.puz.questionTexts.slice(0, idx).concat(
      this.puz.questionTexts.slice(idx + 1));
  this.remakeQuestionsList();
  this.puz.redisplayQuestions();
  this.puz.showNinasOnRevealAll = true;
  this.puz.revealAll(false)
  e.stopPropagation();
  exetRevManager.throttledSaveRev(exetRevManager.REV_METADATA_CHANGE);
}

Exet.prototype.updateQuestion = function(idx, e) {
  this.puz.questionTexts[idx] = 
    document.getElementById("xet-question-" + idx).value;
  this.puz.redisplayQuestions();
  for (let a of this.puz.answersList) {
    if (a.ans && a.isq) {
      a.input.value = a.ans
    }
  }
  e.stopPropagation();
  exetRevManager.throttledSaveRev(exetRevManager.REV_METADATA_CHANGE);
}

Exet.prototype.remakeQuestionsList = function() {
  const qlist = document.getElementById("xet-questions-list");
  if (!qlist) return;
  let html = '';
  for (let i = 0; i < this.puz.questionTexts.length; i++) {
    const len = Math.max(80, this.puz.questionTexts[i].length);
    html += `
      <tr><td>
      <button class="xlv-small-button" id="xet-del-question-${i}">
      &times;
      </button>
      </td>
      <td>
      <input id="xet-question-${i}" class="xlv-answer"
          size="${len}" type="text">
      </input>
      </td>
      </tr>
    `
  }
  qlist.innerHTML = html;
  for (let i = 0; i < this.puz.questionTexts.length; i++) {
    const del = document.getElementById("xet-del-question-" + i);
    del.addEventListener('click', this.killQuestion.bind(this, i));
    const q = document.getElementById("xet-question-" + i);
    q.value = this.puz.questionTexts[i];
    q.addEventListener('input', this.updateQuestion.bind(this, i));
  }
}

Exet.prototype.populateQuestions = function(questions) {
  questions.innerHTML = `
  <p class="xet-action">
  Edit/delete existing questions or add new questions.
  </p>
    <p>
  Examples:
    <ul style="font-size:x-small">
    <li> Is this a simple question?</li>
    <li> Is this a simple question with an expected enum shown? (3,2)</li>
    <li> Is this a long-answer question with the enum only used for sizing? (200)* [lowercase-ok]</li>
    <li> Is this simple question with an answer that will get shown upon "Reveal all"? (10) ABSOLUTELY</li>
    </ul>
  Please refer to
    <a href="https://github.com/viresh-ratnakar/exolve#exolve-question">the
  relevant Exolve documentation</a> for further question-formatting details.
  </p>
  <div class="xet-choices-box xet-mid-tall-box">
    <button class="xlv-small-button" style="margin:6px" id="xet-add-question">
      Add new question
    </button>
    <table id="xet-questions-list">
    </table>
  </div>`
  document.getElementById("xet-add-question").addEventListener('click', e => {
    this.puz.questionTexts.push(
        "Does this question need editing? (3) YES");
    this.remakeQuestionsList();
    this.puz.redisplayQuestions();
    for (let a of this.puz.answersList) {
      if (a.ans && a.isq) {
        a.input.value = a.ans
      }
    }
    exetRevManager.throttledSaveRev(exetRevManager.REV_METADATA_CHANGE);
  });
  this.remakeQuestionsList();
}

Exet.prototype.parentWithId = function(elt) {
  while (elt && !elt.id) {
    elt = elt.parentNode;
  }
  return elt;
}

/**
 * Remembers the selection (or cursor position) in the editable
 * clue/annotation, as offsets in its text. Setting an element's text resets
 * its cursor, so code that changes the text calls this first, and
 * restoreCursor() afterwards.
 */
Exet.prototype.saveCursor = function() {
  this.savedCursorStart = 0;
  this.savedCursorEnd = 0;
  this.savedCursorId = '';
  this.savedCursorAtEnd = false;
  this.savedCursorElt = null;
  let sel = window.getSelection();
  if (!sel || !sel.focusNode || !sel.rangeCount) {
    return;
  }
  let parent = this.parentWithId(sel.focusNode.parentNode);
  if (!parent) {
    return;
  }
  if (!parent.isContentEditable) {
    return;
  }
  /**
   * range.toString() does not count trailing newlines.
   * sel.toString(0) does, but modifying the selection (to
   * extend it to the start) seems to trigger a selectionchange
   * event, leading to a sad infinite loop. We just live
   * with this imperfection, except for the common case
   * when the cursor is at the end.
   */
  const range = sel.getRangeAt(0);
  const rangeStr = range.toString();
  const extRange = range.cloneRange();
  extRange.setStart(parent, 0);
  const extRangeStr = extRange.toString();
  if (!extRangeStr.endsWith(rangeStr)) {
    console.log('Weird selection in element ' + parent.id + ': extRange: [' +
                extRangeStr + '], range: [' + rangeStr + ']');
    return;
  }
  this.savedCursorId = parent.id;
  this.savedCursorElt = parent;
  this.savedCursorEnd = extRangeStr.length;
  this.savedCursorStart = extRangeStr.length - rangeStr.length;
  if (rangeStr.length == 0) {
    const parentText = parent.innerText;
    const parentTextTrim = parentText.replace(/[\n\r]/g, '').trim();
    const extRangeTrim = extRangeStr.replace(/[\n\r]/g, '').trim();
    if (parentTextTrim == extRangeTrim) {
      /* handle special case of being at the end */
      this.savedCursorAtEnd = true;
      this.savedCursorEnd = parentText.length;
      this.savedCursorStart = this.savedCursorEnd;
    }
  }
}

Exet.prototype.getTextNodeAtPosition = function(elt, index) {
  const NODE_TYPE = NodeFilter.SHOW_TEXT;
  const treeWalker = document.createTreeWalker(
      elt, NODE_TYPE, function next(elem) {
    if (index > elem.textContent.length){
      index -= elem.textContent.length;
      return NodeFilter.FILTER_REJECT
    }
    return NodeFilter.FILTER_ACCEPT;
  });
  const c = treeWalker.nextNode();
  return {
    node: c ? c : elt,
    position: index
  };
}

Exet.prototype.restoreCursor = function() {
  if (this.savedCursorId) {
    const elt = document.getElementById(this.savedCursorId);
    if (elt && elt.firstChild) {
      try {
        if (this.savedCursorAtEnd) {
          this.savedCursorStart = this.savedCursorEnd = elt.innerText.length;
        }
        const sel = window.getSelection();
        const posStart = this.getTextNodeAtPosition(elt, this.savedCursorStart);
        const posEnd = this.getTextNodeAtPosition(elt, this.savedCursorEnd);
        sel.removeAllRanges();
        const range = new Range();
        range.setStart(posStart.node, posStart.position);
        range.setEnd(posEnd.node, posEnd.position);
        sel.addRange(range);
      } catch (err) {
      }
    }
  }
  this.savedCursorEnd = 0;
  this.savedCursorId = '';
}

/**
 * Builds an Exolve puzzle from the specs, in the Exet frame, with setPuzzle()
 * as the customizer, so that the Exet UI is built around it. (For a puzzle
 * that was changed in the Exet UI, use updatePuzzle().)
 */
Exet.prototype.makeExolve = function(specs) {
  let xlvFrame = document.getElementById('xet-xlv-frame');
  xlvFrame.innerHTML = '';
  if (this.puz) {
    this.puz.destroy();
  }
  this.puz = null;
  try {
    const ptemp = new Exolve(specs, 'xet-xlv-frame', this.setPuzzle.bind(this),
                             false /** provideStateUrl */,
                             this.TOP_CLEARANCE /** visTop */,
                             0 /** maxDim */,
                             false /** notTemp */);
    if (!this.puz) {
      /** There was an error in setPuzzle() */
      if (ptemp) {
        ptemp.destroy();
      }
    }
  } catch (err) {
    this.puz = null;
    console.log('Could not parse Exolve specs:');
    console.log(specs);
    console.log('Error thrown was:');
    console.log(err);
  }

  if (!this.puz) {
    return;
  }
  this.checkLocalStorage();

  this.handleTabClick(this.currTab);
  exetState.lastId = this.puz.id;
  exetRevManager.saveLocal(exetRevManager.SPECIAL_KEY, JSON.stringify(exetState));
}

/**
 * Regenerates the Exolve specs from the current state (see getExolve()) and
 * rebuilds the puzzle from them, then saves a revision of type revType (see
 * ExetRevManager). A running autofill is aborted if the grid has been changed
 * by something other than the autofill itself.
 */
Exet.prototype.updatePuzzle = function(revType=0) {
  if (revType > 0 &&
      revType <= exetRevManager.REV_GRIDFILL_CHANGE &&
      revType != exetRevManager.REV_AUTOFILL_GRIDFILL_CHANGE &&
      this.autofill) {
    /**
     * Alert the user that their ongoing autofill run had to be aborted, even
     * though they might not be expecting that. Hopefully a rare scenario.
     */
    this.autofill.reset('Aborted');
  }
  const row = this.puz.currRow;
  const col = this.puz.currCol;
  const dir = this.puz.currDir;
  const scratch = this.puz.scratchPad.value;
  this.savedIndsSelect = this.indsSelect ? this.indsSelect.value : '';
  this.saveCursor();
  const editingOtherSections = (exetModals.modal &&
               exetModals.modal.id == 'xet-other-sections');
  const oldPuz = this.puz;
  let exolve = this.getExolve();
  this.makeExolve(exolve);
  if (!this.puz) {
    alert('Update failed in makeExolve()! Best to reload.');
    return;
  }
  this.puz.currDir = dir;
  this.puz.currRow = row;
  this.puz.currCol = col;
  this.puz.scratchPad.value = scratch;
  if (editingOtherSections) {
    if (this.postscript) {
      this.postscript.style.display = '';
    }
    this.otherSecText.value = this.exolveOtherSec;
    exetModals.showModal(this.otherSecPanel);
    this.otherSecText.focus();
  } else if (this.puz.currCellIsValid()) {
    this.restoreCursor();
    if (this.puz.grid[row][col].isLight) {
      this.puz.activateCell(row, col);
    } else {
      this.navDarkness(row, col);
    }
  }
  if (revType > 0) {
    exetRevManager.throttledSaveRev(revType);
  }
  if (this.gridBuildingMode) {
    this.enterGridBuildingMode();
  }
}

/**
 * Returns the grid as the lines of an "exolve-grid" section. Unless `solved`
 * is false, letters that have been filled in are included.
 */
Exet.prototype.getGrid = function(solved=true) {
  if (!this.puz) {
    return '';
  }
  const ENTRY_WIDTH = 3 + this.puz.langMaxCharCodes;
  let grid = '';
  for (let i = 0; i < this.puz.gridHeight; i++) {
    let gridRow = '    ';
    for (let j = 0; j < this.puz.gridWidth; j++) {
      let gridCell = this.puz.grid[i][j]
      let entry = '.';
      if (gridCell.isLight) {
        entry = (gridCell.currLetter != '0' ?
               ((solved || gridCell.prefill) ?
                     gridCell.currLetter : '0') : '?');
        if (gridCell.hasCircle) entry += '@';
        if (gridCell.prefill) entry += '!';
        entry += (gridCell.hasBarAfter && gridCell.hasBarUnder ?
                              '+' : (gridCell.hasBarAfter ?
                              '|' : (gridCell.hasBarUnder ? '_' : '')));
      }
      while (entry.length < ENTRY_WIDTH) entry += ' ';
      gridRow += entry;
    }
    grid = grid + '\n' + gridRow;
  }
  return grid;
}

/**
 * Returns the clues in direction dir as the lines of an Exolve clues section
 * (labels, clue text with enum, and the solution and annotation if `solved`),
 * in label order, with linked clues folded into their parents.
 */
Exet.prototype.getClues = function(dir, solved=true) {
  if (!this.puz) {
    return ''
  }
  const cluePtrs = [];
  for (let ci in this.puz.clues) {
    let clue = this.puz.clues[ci]
    if (clue.dir == dir) {
      cluePtrs.push(clue);
    }
  }
  cluePtrs.sort((c1, c2) => parseInt(c1.label) - parseInt(c2.label));
  let clues = ''
  for (let clue of cluePtrs) {
    const thisClue = this.puz.formatClue(clue.clue, true, true, solved);
    const label = clue.displayLabel || clue.label;
    clues = clues + '\n  ' + label + ' ' + thisClue;
    if (!solved || clue.parentClueIndex) {
      continue
    }
    const parsedEnum = this.puz.parseEnum(thisClue);
    if (!parsedEnum.enumStr && !parsedEnum.hasEmptyBracs &&
        (clue.solution || clue.anno)) {
      /** Allow appending solution/anno. */
      clues += ' []';
    }
    if (clue.solution) {
      clues = clues + ' [' + clue.solution + ']';
    }
    if (clue.anno) {
      clues = clues + ' ' + clue.anno;
    }
  }
  return clues;
}

Exet.prototype.cellCode = function(r, c) {
  return 'r' + (this.puz.gridHeight - r) +
         'c' + (c + 1);
}
Exet.prototype.lightCode = function(ci) {
  const clue = this.puz.clues[ci];
  if (!clue) return ''; 
  return this.puz.clueLabelDisp(clue);
}

Exet.prototype.getExolveColours = function() {
  let ret = ''
  for (let c of this.puz.colourfuls) {
    let list = '';
    for (let cccc of c.list) {
      list += ' ' + cccc.str;
    }
    list = list.trim();
    if (!list) continue;
    ret += `
  exolve-colour: ${c.colour} ${list}`
  }
  return ret;
}
Exet.prototype.getExolveNinas = function() {
  let ret = ''
  for (let nina of this.puz.ninas) {
    let list = '';
    for (let cccc of nina.list) {
      list += ' ' + cccc.str;
    }
    list = list.trim();
    if (!list) continue;
    const clr = nina.colour ? ' ' + nina.colour : '';
    ret += `
  exolve-nina:${clr} ${list}`
  }
  return ret;
}
Exet.prototype.getExolveQuestions = function(solved) {
  let ret = '';
  for (let q of this.puz.questionTexts) {
    let tq = q;
    if (!solved) {
      let enumParse = this.puz.parseEnum(q);
      tq = q.slice(0, enumParse.afterEnum);
      if (q.slice(enumParse.afterEnum).indexOf('[lowercase-ok]') >= 0) {
        tq = tq + ' [lowercase-ok]';
      }
    }
    ret = ret + `
  exolve-question: ${tq}`;
  }
  return ret;
}

/**
 * Returns the Exolve specs of the crossword: everything that is needed to
 * recreate it, which includes the Exet-specific language and lexicon
 * settings. With `solved` false, solutions and annotations are left out.
 */
Exet.prototype.getExolve = function(id='', skipClues=false, solved=true,
                                    showColoursNinas=true) {
  const maker = `
    Software: <a target="_blank" href="https://exet.app">Exet</a><br>
    Version: ${this.version}<br>
    Lexicon: ${exetLexicon.id}<br>
    Timestamp: ${(new Date()).toString()}<br>`
  let exolve = `exolve-begin
  exolve-id: ${(id ? id : this.puz.id)}
  exolve-width: ${this.puz.gridWidth}
  exolve-height: ${this.puz.gridHeight}` +
  (this.puz.layers3d > 1 ? `
  exolve-3d: ${this.puz.layers3d}` : '') +
  (this.puz.title ? `
  exolve-title: ${this.puz.title}` : '') +
  (this.puz.setter ? `
  exolve-setter: ${this.puz.setter}` : '') +
  (this.puz.copyright ? `
  exolve-copyright: ${this.puz.copyright}` : '') + `
  exolve-maker: ${maker}`

  if (this.puz.language || this.puz.languageScript ||
      this.puz.langMaxCharCodes > 1) {
    exolve += `
  exolve-language: ${exetLexicon.language} ${exetLexicon.script} ${exetLexicon.maxCharCodes}`
  }
  if (showColoursNinas) {
    exolve += this.getExolveColours();
    if (solved) {
      exolve += this.getExolveNinas();
    }
  }

  const preamble = document.getElementById(
      this.puz.prefix + '-preamble').innerHTML.trim()
  if (preamble) {
    exolve += `
  exolve-preamble:
    ${preamble}`
  }

  exolve += this.getExolveQuestions(solved);

  const explanations = !solved ? '' : document.getElementById(
      this.puz.prefix + '-explanations').innerHTML.trim()
  if (explanations) {
    exolve += `
  exolve-explanations:
    ${explanations}`
  }
  if (this.exolveOtherSec) {
    exolve += `
    ${this.exolveOtherSec}`;
  }

  let reversals = '';
  for (const k in this.puz.usedReversals) {
    if (reversals) reversals += ' ';
    reversals += this.puz.usedReversals[k];
  }
  if (reversals) {
    exolve += `
  exolve-reversals: ${reversals}`;
  }

  exolve += `
  exolve-grid: ${this.getGrid(solved)}` +
  (!skipClues ? `
  ${this.puz.layers3d > 1 ? 'exolve-3d-across' :
      'exolve-across'}: ${this.getClues('A', solved)}
  ${this.puz.layers3d > 1 ? 'exolve-3d-away' :
      'exolve-down'}: ${this.getClues('D', solved)}` : '') +
  (!skipClues && this.puz.layers3d > 1 ? `
  exolve-3d-down: ${this.getClues('Z', solved)}` : '') + `
exolve-end
`
  return exolve;
}

Exet.prototype.getHTML = function(solved=true) {
  return this.prefix + '\n' + this.getExolve('', false, solved) +
         '\n' + this.suffix;
}

/**
 * Intersects two sets of choices (letters or lexicon indices), each given as
 * an object whose keys are the members. Returns a new such object.
 */
Exet.prototype.intersectChoices = function(set1, set2) {
  const result = {};
  for (const x in set2) {
    if (set1[x]) result[x] = true;
  }
  return result;
}

Exet.prototype.atdrInner = function(p, dontReuse) {
  if (this.noStemDupes) {
    const stemGroup = exetLexicon.stemGroup(p);
    for (const sp of stemGroup) {
      dontReuse.add(sp);
    }
  } else {
    dontReuse.add(p);
  }
}

Exet.prototype.addToDontReuse = function(p, dontReuse) {
  this.atdrInner(p, dontReuse);
  const grp = this.preflexGroups.get(p);
  if (grp && grp.length > 1) {
    for (const p2 of grp) {
      this.atdrInner(p2, dontReuse);
    }
  }
}

/**
 * Looking at limit (all if 0) fill choices for each light, determine
 * additional constraints on letter choices for unfilled cells. Apply
 * these constraints to weed out choices for subseqeuent lights in the
 * loop going over all lights.
 */
Exet.prototype.refineLightChoices = function(fillState, limit=0) {
  fillState.preflexUsed = new Set;
  fillState.dontReuse = new Set;
  /**
   * Go through all the already-filled lights first.
   */
  for (const ci in fillState.clues) {
    const theClue = fillState.clues[ci];
    if (theClue.parentClueIndex) {
      continue;
    }
    if (theClue.solution.indexOf('?') >= 0) {
      continue;
    }
    const choices = exetLexicon.getLexChoices(theClue.solution, 1, fillState.dontReuse,
        this.noProperNouns,
        this.indexMinPop,
        false, this.preflexByLen, this.unpreflexSet,
        this.lightRegexpsC[ci] ?? null);
    if (choices.length > 0) {
      let p = choices[0];
      console.assert(p > 0, p);
      this.addToDontReuse(p, fillState.dontReuse);
      if (this.preflexSet[p]) {
        fillState.preflexUsed.add(p);
      }
    }
  }
  /** sort to consider the most constrained lights first */
  const cis = Object.keys(fillState.clues);
  cis.sort((ci1, ci2) =>
      fillState.clues[ci1].lChoices.length -
      fillState.clues[ci2].lChoices.length);
  let changes = 0;
  for (const ci of cis) {
    const theClue = fillState.clues[ci];
    if (theClue.parentClueIndex ||
        !theClue.solution || theClue.solution.indexOf('?') < 0) {
      continue;
    }
    /** We use fillState to getAllCells() -- could be different from this.puz */
    const cells = this.puz.getAllCells(ci, fillState.clues);
    const toConsider = (limit <= 0) ? theClue.lChoices.length :
        Math.min(limit, theClue.lChoices.length);
    const choices = theClue.lChoices.slice(0, toConsider);
    const remChoices = theClue.lChoices.slice(toConsider);
    theClue.lChoices = [];
    const cellChoiceSets = [];
    for (const cell of cells) {
      cellChoiceSets.push({});
    }
    for (const lchoice of choices) {
      if (fillState.dontReuse.has(Math.abs(lchoice))) {
        changes++;
        continue;
      }
      const key = exetLexicon.lexkey(exetLexicon.getLex(lchoice));
      if (lchoice < 0) key.reverse();
      let viable = true;
      for (let i = 0; i < key.length; i++) {
        const cell = cells[i];
        console.assert(cell && cell.length == 2, ci, i);
        const gridCell = fillState.grid[cell[0]][cell[1]];
        if (gridCell.solution == '?' && !gridCell.cChoices[key[i]]) {
          viable = false;
          break;
        }
      }
      if (viable) {
        theClue.lChoices.push(lchoice);
        for (let i = 0; i < key.length; i++) {
          cellChoiceSets[i][key[i]] = true;
        }
      } else {
        this.noteNonViableChoice(theClue, lchoice);
        changes++;
      }
    }
    let isForced = true;
    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      const gridCell = fillState.grid[cell[0]][cell[1]];
      if (gridCell.solution != '?') {
        continue;
      }
      gridCell.cChoices = this.intersectChoices(
          gridCell.cChoices, cellChoiceSets[i]);
      const choices = Object.keys(gridCell.cChoices);
      if (choices.length > 1) {
        isForced = false;
      }
    }
    if (isForced) {
      for (const x of theClue.lChoices) {
        const p = Math.abs(x);
        this.addToDontReuse(p, fillState.dontReuse);
        if (this.preflexSet[p]) fillState.preflexUsed.add(p);
      }
    }
    if (!isForced && remChoices.length > 0) {
      theClue.lChoices = theClue.lChoices.concat(remChoices);
    } else {
      this.noteNonViableChoices(theClue, remChoices);
    }
  }
  for (let i = 0; i < fillState.gridHeight; i++) {
    for (let j = 0; j < fillState.gridWidth; j++) {
      const gridCell = fillState.grid[i][j];
      if (!gridCell.isLight || gridCell.solution != '?') {
        continue;
      }
      const choices = Object.keys(gridCell.cChoices);
      if (choices.length == 0) {
        fillState.viable = false;
      }
      gridCell.viability = this.viability(choices.length);
    }
  }
  return changes;
}

Exet.prototype.findDeadendsByCell = function(fillState) {
  return this.refineLightChoices(fillState, this.sweepMaxChoices);
}

/**
 * Updates the small viability markers ("viablots") on unfilled cells from
 * this.fillState, according to how many letter choices each cell has left.
 * Cells with no choices are the dead ones.
 */
Exet.prototype.updateViablots = function() {
  const fillState = this.fillState;
  let dead = 0;
  for (let i = 0; i < fillState.gridHeight; i++) {
    for (let j = 0; j < fillState.gridWidth; j++) {
      const gridCell = this.puz.grid[i][j];
      if (!gridCell.isLight || gridCell.solution != '?') {
        continue;
      }
      const fillStateCell = fillState.grid[i][j];
      const choices = Object.keys(fillStateCell.cChoices);
      const viablot = gridCell.viablot;
      const opacity = dead > 3 ? 0.1 : (dead == 0 ? 0.6 : 0.3);
      viablot.style.fill = (fillStateCell.viability >= 5) ?
        'transparent' :
        (fillStateCell.viability == 0 ? `rgba(255,0,255,${opacity})` :
          `rgba(255,0,0,${opacity})`);
      viablot.setAttributeNS(
          null, 'r', this.puz.circleR * 0.1 * (5 - fillStateCell.viability));
      if (fillStateCell.viability == 0) {
        dead++;
      }
      if (choices.length == 1) {
        if (!gridCell.forcedLetter) {
          const cellText =
            document.createElementNS('http://www.w3.org/2000/svg', 'text');
          cellText.setAttributeNS(
            null, 'x', this.puz.cellLeftPos(j, this.puz.lightStartX));
          cellText.setAttributeNS(
            null, 'y', this.puz.cellTopPos(i, this.puz.lightStartY));
          cellText.setAttributeNS(null, 'text-anchor', 'middle');
          cellText.setAttributeNS(null, 'editable', 'simple');
          const cellClass = 'xlv-cell-text';
          cellText.style.fill = 'gray';
          cellText.style.fontSize = this.puz.letterSize + 'px';
          cellText.setAttributeNS(null, 'class', cellClass);
          cellText.addEventListener(
              'click', this.puz.cellActivator.bind(this.puz, i, j));

          const text = document.createTextNode(choices[0]);
          cellText.appendChild(text);
          gridCell.cellGroup.appendChild(cellText);
          gridCell.forcedLetter = text;
        }
        gridCell.forcedLetter.nodeValue = choices[0];
        viablot.style.fill = 'transparent';
      } else {
        if (gridCell.forcedLetter) {
          gridCell.forcedLetter.nodeValue = '';
        }
      }
    }
  }
}

/**
 * Accepts autofill (or forced-letter) suggestions: copies the letters that
 * this.fillState has for the unfilled cells into the grid, and updates the
 * puzzle. Refused while autofill is running, as a partial fill may turn
 * out to be non-viable.
 */
Exet.prototype.acceptAll = function() {
  if (this.autofill.running) {
    alert('Wait while autofill is running, as partial solutions may ' +
          'turn out to be non-viable')
    return;
  }
  let changed = false;
  for (let i = 0; i < this.fillState.gridHeight; i++) {
    for (let j = 0; j < this.fillState.gridWidth; j++) {
      let gridCell = this.fillState.grid[i][j]
      if (!gridCell.isLight || gridCell.solution != '?') {
        continue
      }
      let choices = Object.keys(gridCell.cChoices)
      if (choices.length == 1) {
        this.puz.grid[i][j].currLetter = choices[0]
        changed = true
      }
    }
  }
  // Now do it by clue, to get hyphens/word-breaks/reversals.
  const toFill = [];
  for (let ci in this.fillState.clues) {
    let theClue = this.fillState.clues[ci]
    console.assert(theClue, ci, this.fillState);
    if (!theClue.solution || theClue.solution.indexOf('?') < 0) {
      continue
    }
    if (theClue.parentClueIndex) {
      continue;
    }
    let choices = theClue.lChoices
    if (choices.length != 1) {
      continue
    }
    toFill.push([theClue, choices[0]]);
    changed = true
  }
  for (let fill of toFill) {
    const clue = fill[0];
    const choice = fill[1];
    this.fillLight(choice, clue, exetRevManager.REV_AUTOFILL_GRIDFILL_CHANGE);
  }
  if (changed) {
    this.handleGridInput(exetRevManager.REV_AUTOFILL_GRIDFILL_CHANGE);
  }
}

// Finds a clue that becomes non-viable when it previously was viable.
// Return true if such a clue can be found.
Exet.prototype.someClueTurnsNonViable = function(tempFillState) {
  let changes = 1;
  let tempClues = {};
  for (let ci in tempFillState.clues) {
    tempClues[ci] = {};
    let theClue = tempFillState.clues[ci];
    if (theClue.lChoices) {
      tempClues[ci].lChoices = theClue.lChoices.slice();
    }
  }
  let count = 0;
  while (changes > 0 && count < 3) {
    count++;
    changes = 0;
    for (let ci in tempFillState.clues) {
      let theClue = tempFillState.clues[ci];
      if (theClue.parentClueIndex ||
          !theClue.solution || theClue.solution.indexOf('?') < 0) {
        continue;
      }
      let cells = this.puz.getAllCells(ci);
      let cellChoiceSets = [];
      for (let cell of cells) {
        cellChoiceSets.push({});
      }
      let tempClue = tempClues[ci];
      let limit = Math.min(this.shownLightChoices, tempClue.lChoices.length);
      for (let i = 0; i < limit; i++) {
        let lchoice = tempClue.lChoices[i];
        let key = exetLexicon.lexkey(exetLexicon.getLex(lchoice));
        if (lchoice < 0) key.reverse();
        console.assert(key.length == cells.length, key.length, cells.length);
        for (let k = 0; k < key.length; k++) {
          cellChoiceSets[k][key[k]] = true;
        }
      }
      for (let i = 0; i < cells.length; i++) {
        let cell = cells[i];
        let gridCell = tempFillState.grid[cell[0]][cell[1]];
        if (gridCell.solution != '?') {
          continue;
        }
        gridCell.cChoices = this.intersectChoices(
            gridCell.cChoices, cellChoiceSets[i]);
      }
    }
    for (let ci in tempFillState.clues) {
      let theClue = tempFillState.clues[ci];
      if (theClue.parentClueIndex ||
          !theClue.solution || theClue.solution.indexOf('?') < 0) {
        continue;
      }
      let cells = this.puz.getAllCells(ci);
      let tempClue = tempClues[ci];
      if (tempClue.lChoices.length > this.sweepMaxChoicesSmall) {
        continue;
      }
      let choices = tempClue.lChoices.slice();
      tempClue.lChoices = [];
      for (let i = 0; i < choices.length; i++) {
        let lchoice = choices[i];
        let key = exetLexicon.lexkey(exetLexicon.getLex(lchoice))
        if (lchoice < 0) key.reverse();
        let viable = true;
        for (let j = 0; j < key.length; j++) {
          let cell = cells[j];
          let gridCell = tempFillState.grid[cell[0]][cell[1]];
          if (gridCell.solution != '?') {
            continue;
          }
          if (!gridCell.cChoices[key[j]]) {
            viable = false;
            break;
          }
        }
        if (viable) {
          tempClue.lChoices.push(lchoice);
        } else {
          changes++;
        }
      }
      if (choices.length > 0 && tempClue.lChoices.length == 0) {
        return true;
      }
    }
  }
  return false;
}

Exet.prototype.noteNonViableChoice = function(clue, lchoice) {
  if (!clue.lRejects) clue.lRejects = [];
  if (clue.lRejects.length >= 1000) return;
  clue.lRejects.push(lchoice);
}
Exet.prototype.noteNonViableChoices = function(clue, lchoices) {
  if (!clue.lRejects) clue.lRejects = [];
  const toTake = Math.min(1000 - clue.lRejects.length, lchoices.length);
  if (toTake <= 0) return;
  clue.lRejects = clue.lRejects.concat(lchoices.slice(0, toTake));
}

// Returns true if should be called again
Exet.prototype.findDeadendsByClue = function() {
  let ci = this.deadendClueCheck;
  if (!ci) {
    return false;
  }
  let theClue = this.fillState.clues[ci];
  if (!theClue) {
    return false;
  }
  if (theClue.parentClueIndex ||
      !theClue.solution || theClue.solution.indexOf('?') < 0) {
    return false;
  }
  let cells = this.puz.getAllCells(ci);
  if (this.deadendClueLightCheck >= theClue.lChoices.length ||
      cells.length == 0) {
    return false;
  }
  if (this.deadendClueLightCheck >= this.shownLightChoices) {
    return false;
  }
  const CHOICES_TO_CHECK = 3;
  let prefix = theClue.lChoices.slice(0, this.deadendClueLightCheck);
  let choices = theClue.lChoices.slice(
      this.deadendClueLightCheck, this.deadendClueLightCheck + CHOICES_TO_CHECK);
  const viableChoices = [];
  let suffix = theClue.lChoices.slice(
      this.deadendClueLightCheck + CHOICES_TO_CHECK);
  let oldLen = theClue.lChoices.length;
  for (let lchoice of choices) {
    let key = exetLexicon.lexkey(exetLexicon.getLex(lchoice));
    if (lchoice < 0) key.reverse();
    console.assert(key.length == cells.length, key.length, cells.length);
    let tempFillState = new ExetFillState(this.fillState);
    for (let i = 0; i < cells.length; i++) {
      let cell = cells[i];
      let tempGridCell = tempFillState.grid[cell[0]][cell[1]];
      tempGridCell.cChoices = {};
      tempGridCell.cChoices[key[i]] = true;
    }
    if (!this.someClueTurnsNonViable(tempFillState)) {
      viableChoices.push(lchoice);
    } else {
      this.noteNonViableChoice(theClue, lchoice);
    }
  }
  theClue.lChoices = prefix.concat(viableChoices, suffix);
  this.deadendClueCheckChanges += (oldLen - theClue.lChoices.length);
  this.deadendClueLightCheck +=  viableChoices.length;
  return this.deadendClueLightCheck < theClue.lChoices.length;
}

Exet.prototype.startDeadendSweep = function(ci='') {
  if (this.viabilityUpdateTimer) {
    clearTimeout(this.viabilityUpdateTimer);
  }
  this.viabilityUpdateTimer = null;
  if (!this.puz || this.puz.numCellsFilled >= this.puz.numCellsToFill) {
    return;
  }
  if (this.autofill && this.autofill.running) {
    return;
  }
  this.deadendsGridSweep = true;
  this.sweepIndicator.className = 'xet-sweeping-animated';
  this.viabilityUpdateTimer = setTimeout(() => {
    this.findAllDeadendFills(ci);
  }, this.sweepMS);
}

Exet.prototype.getClueToCheckDeadends = function(ci=null) {
  if (ci) {
    let theClue = this.puz.clues[ci];
    if (theClue.parentClueIndex) {
      ci = theClue.parentClueIndex;
      theClue = this.puz.clues[ci];
    }
    if (!theClue.solution || theClue.solution.indexOf('?') < 0) {
      return '';
    }
    return ci;
  }
  // Find most constrained unsolved and still-viable clue
  let res = '';
  let resChoices = exetLexicon.lexicon.length;
  for (ci in this.fillState.clues) {
    let theClue = this.fillState.clues[ci];
    if (theClue.parentClueIndex) continue;
    if (!theClue.solution || theClue.solution.indexOf('?') < 0) continue;
    if (theClue.lChoices.length > 0 && theClue.lChoices.length < resChoices) {
      resChoices = theClue.lChoices.length;
      res = ci;
    }
  }
  return res;
}

/**
 * Return unsolved lights sorted from most to least constrained.
 * Primary sort: fewest viable fill suggestions (lChoices). Ties break on
 * clue index.
 * @return {{ci: string, numChoices: number}[]}
 */
Exet.prototype.findConstrainedCluesSorted = function() {
  if (!this.puz || !this.fillState) {
    return [];
  }
  const clues = [];
  for (let ci in this.fillState.clues) {
    const theClue = this.fillState.clues[ci];
    if (theClue.parentClueIndex) {
      continue;
    }
    if (!theClue.solution || theClue.solution.indexOf('?') < 0) {
      continue;
    }
    clues.push({
      ci: ci,
      numChoices: theClue.lChoices ? theClue.lChoices.length : 0,
    });
  }
  clues.sort((a, b) => {
    if (a.numChoices !== b.numChoices) {
      return a.numChoices - b.numChoices;
    }
    return a.ci.localeCompare(b.ci);
  });
  return clues;
}

/**
 * Jump focus to the most constrained unfilled light. If pressed again within
 * longInputLagMS while still on a light reached this way, jump to the next
 * light in the sorted list (wrapping around).
 * @return {boolean}
 */
Exet.prototype.jumpToMostConstrained = function() {
  const clues = this.findConstrainedCluesSorted();
  if (!clues.length) {
    return false;
  }
  const now = Date.now();
  let index = 0;
  if (this.jumpConstrainedViaFeature &&
      (now - this.jumpConstrainedLastAt) < this.longInputLagMS) {
    const currCi = this.currClueIndex();
    const currIndex = clues.findIndex(c => c.ci === currCi);
    if (currIndex >= 0) {
      index = (currIndex + 1) % clues.length;
    }
  }
  const clue = clues[index];
  this.jumpConstrainedJumping = true;
  this.puz.cnavTo(clue.ci);
  this.jumpConstrainedJumping = false;
  this.jumpConstrainedViaFeature = true;
  this.jumpConstrainedLastAt = now;
  this.jumpConstrainedLastClue = clue.ci;
  return true;
}

Exet.prototype.updateSweepInd = function() {
  this.sweepIndicator.className =
      (this.viabilityUpdateTimer || this.autofill.running) ?
      'xet-sweeping-animated' : 'xet-sweeping';
}

/**
 * Runs a round of the dead-end sweep: finds choices whose use would leave
 * some cell with no possible letter, and removes them. If anything changed,
 * it reschedules itself (using a timer), so that the sweep keeps going until
 * there are no more changes. ci, if given, is the clue to start from.
 */
Exet.prototype.findAllDeadendFills = function(ci) {
  if (this.viabilityUpdateTimer) {
    clearTimeout(this.viabilityUpdateTimer);
  }
  this.viabilityUpdateTimer = null;
  if (this.deadendsGridSweep) {
    let changes = this.findDeadendsByCell(this.fillState);
    this.updateViablots();
    if (changes > 0) {
      this.updateFillChoices();
      this.viabilityUpdateTimer = setTimeout(() => {
        this.findAllDeadendFills(ci);
      }, this.sweepMS);
    } else {
      // Start the clue-sweep
      this.deadendsGridSweep = false;
      this.deadendClueLightCheck = 0;
      this.deadendClueCheckChanges = 0;
      this.deadendClueCheck = this.getClueToCheckDeadends(ci);
      if (!this.deadendClueCheck) {
        this.updateSweepInd();
        return;
      }
      this.viabilityUpdateTimer = setTimeout(() => {
        this.findAllDeadendFills();
      }, this.sweepMS);
    }
  } else {
    const doMore = this.findDeadendsByClue();
    if (this.deadendClueCheckChanges > 0) {
      this.updateFillChoices();
    }
    if (!doMore) {
      this.deadendsGridSweep = true;
      if (this.deadendClueCheckChanges > 0) {
        // Repeat the grid-sweep
        this.viabilityUpdateTimer = setTimeout(() => {
          this.findAllDeadendFills();
        }, this.sweepMS);
      } else {
        this.updateSweepInd();
      }
    } else {
      this.viabilityUpdateTimer = setTimeout(() => {
        this.findAllDeadendFills();
      }, this.sweepMS);
    }
  }
}

Exet.prototype.viability = function(len) {
  const log2 = 0.6931471805599453;
  return len == 0 ? 0 : (len >= 16 ? 5 : (1 + (Math.log(len) / log2)));
}

/**
 * Fills cChoices (only initializes) and lChoices in exet.fillState.
 */
Exet.prototype.resetViability = function() {
  if (this.autofill && this.autofill.running) {
    this.autofill.reset('Aborted');
  }
  this.fillState.resetViability();
  this.updateFillChoices();  /** Also updates the preferred-fills display */
  this.updateViablots();
  this.startDeadendSweep();
}

// Helper for fillLight when it needs to do a reversal of a linked
// group. This *only* reverses the order of the lights, not the
// lights themselves.
Exet.prototype.reverseLinkedOrder = function(theClue) {
  const clueAndChildren = [theClue];
  if (!theClue.childrenClueIndices || !theClue.childrenClueIndices.length) {
    return clueAndChildren;
  }
  let newParent = null;
  for (let cci of theClue.childrenClueIndices) {
    newParent = this.puz.clues[cci];
    clueAndChildren.push(newParent);
  }
  console.assert(newParent, theClue);

  newParent.clue = theClue.clue;
  newParent.anno = theClue.anno;
  newParent.parentClueIndex = null;
  const newCh = theClue.childrenClueIndices;
  newCh.pop();
  newCh.reverse();
  newCh.push(theClue.index);
  newParent.childrenClueIndices = newCh;
  newParent.enumLen = theClue.enumLen;
  newParent.fullDisplayLabel = this.puz.clueLabelDisp(newParent);
  newParent.displayLabel = !newParent.reversed ? newParent.label :
                           newParent.fullDisplayLabel;
  for (let i = clueAndChildren.length - 2; i >= 0; i--) {
    const child = clueAndChildren[i];
    child.enumLen = 0;
    child.childrenClueIndices = [];
    child.parentClueIndex = newParent.index;
    child.clue = this.draftClue(child.index);
    child.fullDisplayLabel = this.puz.clueLabelDisp(child);
    child.displayLabel = !child.reversed ? child.label :
                         child.fullDisplayLabel;
    newParent.displayLabel = newParent.displayLabel + ', ' +
        ((child.dir == newParent.dir) && !child.reversed ?
         child.label : child.fullDisplayLabel);
    newParent.fullDisplayLabel = newParent.fullDisplayLabel + ', ' +
                                 child.fullDisplayLabel;
  }
  return clueAndChildren;
}

// ci is normally a light index or empty, but can also be a clue object
// (for the case when clue number may have changed).
Exet.prototype.fillLight = function(idx, ci='', revType=null) {
  let updateIfChanged = false;
  if (!ci && this.puz) {
    ci = this.currClueIndex();
    updateIfChanged = true;
  }
  if (ci instanceof Object) {
    const dir = ci.dir;
    const cells = ci.cells;
    if (!dir || !cells || cells.length < 2) {
      return;
    }
    ci = dir + this.puz.grid[cells[0][0]][cells[0][1]].startsClueLabel;
  }
  if (!ci) {
    return;
  }
  let solution = exetLexicon.getLex(idx);
  let theClue = this.puz.clues[ci];
  let cells = this.puz.getAllCells(ci);
  if (!theClue || !solution ||
      theClue.parentClueIndex ||
      exetLexicon.lexkey(solution).length != cells.length) {
    return;
  }
  // All checks passed!
  let changed = false;
  if (idx < 0) {
    // Need to reverse
    changed = true;
    const clueAndChildren = this.reverseLinkedOrder(theClue);
    for (let c of clueAndChildren) {
      ci = this.reverseLightInner(c);
    }
    // ci is the last one, the new parent.
    theClue = this.puz.clues[ci];
    console.assert(theClue, ci);
    cells = this.puz.getAllCells(ci);
  }
  solution = solution.toUpperCase();
  if (theClue.solution != solution) {
    theClue.solution = solution;
    changed = true;
  }
  let enumStr = '';
  let enumPart = 0;
  let solIndex = 0;
  const solParts = exetLexicon.partsOf(solution);
  for (let i = 0; i < solParts.length; i++) {
    let c = solParts[i];
    if (enumPart > 0 && (c == ' ' || c == '-' || c == '\'')) {
      enumStr += ('' + enumPart + (c == ' ' ? ',' : c));
      enumPart = 0;
    }
    if (exetLexicon.letterSet[c]) {
      enumPart++;
      let cell = cells[solIndex++];
      let gridCell = this.puz.grid[cell[0]][cell[1]];
      if (gridCell.currLetter != c || gridCell.solution != c) {
        this.puz.setCellLetter(gridCell, c);
        changed = true;
      }
    }
  }
  if (enumPart > 0) {
    enumStr = enumStr + enumPart;
  }
  if (enumStr) {
    enumStr = '(' + enumStr + ')';
  }
  if (this.requireEnums) {
    const parsedEnum = this.puz.parseEnum(theClue.clue);
    if (parsedEnum.enumStr != enumStr) {
      theClue.clue = theClue.clue.slice(0, parsedEnum.afterClue).trim() +
        ' ' + enumStr + (parsedEnum.countShared ? '+' : '');
      changed = true;
    }
  }
  if (changed && updateIfChanged) {
    this.handleGridInput(revType);
  }
}

/**
 * Returns the set of lexicon indices of the preferred fills that the current
 * fill (this.fillState) uses. This must not be cached: the set is replaced
 * every time the viability is recomputed.
 */
Exet.prototype.preflexUsedSet = function() {
  return (this.fillState && this.fillState.preflexUsed) || new Set;
}

/**
 * Shows how many preferred fills the current fill uses (in the Fill options
 * menu). Also refreshes the bolding in the preferred-fills editor if it is open,
 * unless the user is typing in it or an update of it is under way.
 */
Exet.prototype.updatePreflexUsed = function() {
  const numUsed = this.preflexUsedSet().size;
  if (this.preflexUsedDisp) {
    this.preflexUsedDisp.innerHTML = (numUsed > 0) ?
      ('<b>' + numUsed + '</b>') : ('' + numUsed);
  }
  if (this.preflexEditor && this.preflexInput && !this.updatePreflexState &&
      exetModals.modal && exetModals.modal.id == this.preflexEditor.id &&
      document.activeElement != this.preflexInput) {
    this.renderPreflex();
  }
}

/**
 * Shows the preferred-fills list in its editor, with the entries that the
 * current fill uses in bold.
 */
Exet.prototype.renderPreflex = function() {
  /* populate with existing preflex */
  let preflexText = '';
  for (let p of this.preflex) {
    preflexText += '\n';
    preflexText += p;
  }
  if (preflexText) {
    preflexText += '\n';
  }

  /** update various displays */
  if (this.preflexSize) {
    this.preflexSize.innerText = this.preflex.length;
  }
  if (this.autofill && this.autofill.preflexTotalSpan) {
    this.autofill.preflexTotalSpan.innerText = this.preflex.length;
  }

  /**
   * Apply bolding for the preferred fills that the current fill uses. A line
   * can list alternatives ("word1|word2"): it is bold if any of them is used.
   */
  const used = this.preflexUsedSet();
  let preflexHtml = '';
  let preflexTextLen = 0;
  for (let ptext of this.preflex) {
    const isUsed = ptext.split('|').some(
        part => used.has(this.preflexPidOf[part.trim()]));
    if (isUsed) {
      preflexHtml += '<b>' + ptext + '</b>\n';
    } else {
      preflexHtml += ptext + '\n';
    }
    preflexTextLen += ptext.length + 1;
  }
  if (preflexHtml) {
    preflexHtml += '\n';
  }
  const currHtml = this.preflexInput.innerHTML;
  if (preflexHtml != currHtml) {
    const delta = preflexTextLen - this.preflexInput.innerText.length;
    this.saveCursor();
    if (delta < 0) {
      this.adjustSavedCursor(delta, delta);
    }
    this.preflexInput.innerHTML = preflexHtml;
    this.restoreCursor();
  }
}

/**
 * Convert preflex texts to lexicon indices in this.preflexSet[].
 * Add unknown words to the lexicon.
 */
Exet.prototype.setPreflex = function(preflex) {
  this.preflex = preflex;
  this.preflexGroups.clear();
  this.preflexHash = exetRevManager.hashPrefUnpref(preflex);
  this.preflexSet = {};
  this.preflexPidOf = {};

  if (exetLexicon.lexicon.length > exetLexicon.startLen) {
    /** trim back to original size */
    exetLexicon.lexicon.length = exetLexicon.startLen;
  }
  this.preflexByLen = {};
  for (const ptext of this.preflex) {
    const parts = ptext.split('|');
    const group = [];
    for (const rawPart of parts) {
      const part = rawPart.trim();
      if (!part) continue;
      let len = exetLexicon.lexkey(part).length;
      let inLexicon = exetLexicon.getLexChoices(part, 1, null,
          false, // no proper nouns
          0,  // no index limit
          false, this.preflexByLen, this.unpreflexSet);
      let p = 0;
      if (inLexicon.length > 0) {
        p = inLexicon[0];
      } else  {
        exetLexicon.lexicon.push(part);
        p = exetLexicon.lexicon.length - 1;
      }
      if (!this.preflexByLen[len]) this.preflexByLen[len] = [];
      this.preflexByLen[len].push(p);
      this.preflexSet[p] = part;
      this.preflexPidOf[part] = p;
      group.push(p);
    }
    if (group.length > 1) {
      for (const p of group) {
        this.preflexGroups.set(p, group);
      }
    }
  }
  if (this.autofill) {
    this.autofill.reshowSettings();
  }
}

Exet.prototype.throttledUpdatePreflex = function() {
  if (this.throttledPreflexTimer) {
    clearTimeout(this.throttledPreflexTimer);
  }
  this.throttledPreflexTimer = setTimeout(() => {
    this.startUpdatePreflex();
    this.throttledPreflexTimer = null;
  }, this.longInputLagMS);
}

/**
 * Clean preflex entries, delete any dupes, then call call
 * updatePreflexStep()
 */
Exet.prototype.startUpdatePreflex = function() {
  this.updatePreflexState = {
    preflexes: this.preflexInput.innerText.trim().split('\n'),
    preflex: [],
    seen: {},
    ctr: 0,
    step: 200,
    waitMS: 200,
    timer: null,
  };
  this.preflexWait.style.display = '';
  this.updatePreflexStep();
}

/**
 * Clean a batch of preflex entries, removing any dupes, accumulating in
 * this.updatePreflexState.state.preflex[], and schedule the next batch or
 * call finishUpdatePreflex() when done.
 */
Exet.prototype.updatePreflexStep = function() {
  if (!this.updatePreflexState) {
    return;
  }
  const state = this.updatePreflexState;
  const limit = Math.min(state.preflexes.length, state.ctr + state.step);

  while (state.ctr < limit) {
    const ptext = state.preflexes[state.ctr++].trim();
    if (!ptext || ptext.startsWith('#')) continue;
    const hash = exetLexicon.javaHash(ptext.toLowerCase());
    if (state.seen[hash]) continue;
    state.seen[hash] = true;
    state.preflex.push(ptext);
    if (state.preflex.length >= this.MAX_PREFLEX) {
      state.ctr = state.preflexes.length;
      break;
    }
  }
  if (state.ctr >= state.preflexes.length) {
    this.finishUpdatePreflex();
  } else {
    state.timer = setTimeout(() => {
      this.updatePreflexStep();
    }, state.waitMS);
  }
}

Exet.prototype.dismissPreflexWait = function() {
  this.preflexWait.style.display = 'none';
}

/**
 * Call setPreflex() and resetViability(), update preflex display,
 * save state.
 */
Exet.prototype.finishUpdatePreflex = function() {
  this.setPreflex(this.updatePreflexState.preflex);
  this.resetViability();
  this.renderPreflex();
  this.dismissPreflexWait();
  this.updatePreflexState = null;
  exetRevManager.throttledSaveRev(exetRevManager.REV_PREFLEX_CHANGE);
}

Exet.prototype.throttledUpdateUnpreflex = function() {
  if (this.throttledUnpreflexTimer) {
    clearTimeout(this.throttledUnpreflexTimer);
  }
  this.throttledUnpreflexTimer = setTimeout(() => {
    this.updateUnpreflex()
    this.throttledUnpreflexTimer = null;
  }, this.longInputLagMS);
}

Exet.prototype.renderUnpreflex = function() {
  let unpreflexText = '';
  for (let w of this.unpreflex) {
    if (unpreflexText) unpreflexText += '\n';
    unpreflexText += w;
  }
  if (this.unpreflexInput.value != unpreflexText) {
    this.saveCursor();
    this.unpreflexInput.value = unpreflexText;
    this.restoreCursor();
  }
  this.unpreflexSize.innerText = this.unpreflex.length;
}

/**
 * The input is an array of strings.
 */
Exet.prototype.setUnpreflex = function(unpreflex) {
  const cleanedUnpreflex = [];
  const unpreflexSet = {};
  for (const uw of unpreflex) {
    const w = uw.trim();
    if (!w || w.startsWith('#')) continue;
    const wClean = exetLexicon.depunct(w);
    if (!wClean) continue;

    cleanedUnpreflex.push(w);
    const inLexicon = exetLexicon.getLexChoices(wClean, 1, null,
        false,  // no proper nouns
        0,  // no index limit
        false, this.preflexByLen);
    if (inLexicon.length != 1) {
      continue;
    }
    unpreflexSet[inLexicon[0]] = true;
  }
  if (JSON.stringify(this.unpreflex) == JSON.stringify(cleanedUnpreflex)) {
    return;
  }
  this.unpreflex = cleanedUnpreflex;
  this.unpreflexSet = unpreflexSet;
  this.unpreflexHash = exetRevManager.hashPrefUnpref(this.unpreflex);
}

Exet.prototype.updateUnpreflex = function() {
  const unpreflex = this.unpreflexInput.value.trim().split('\n');
  this.setUnpreflex(unpreflex);
  this.unpreflexSize.innerText = this.unpreflex.length;
  this.resetViability();
  exetRevManager.throttledSaveRev(exetRevManager.REV_PREFLEX_CHANGE);
}

Exet.prototype.numEnumPunctMatches = function(p, e) {
  let num = 0;
  let minl = Math.min(p.length, e.length);
  for (let i = 0; i < minl; i++) {
    if (p[i] != '?' && p[i] == e[i]) num++;
    if (p[i] == '?' && !exetLexicon.letterSet[e[i].toUpperCase()]) num--;
  }
  return num;
}

Exet.prototype.enumMatchSorter = function(p, k1, k2) {
  const entry1 = exetLexicon.getLex(k1);
  const entry2 = exetLexicon.getLex(k2);
  return this.numEnumPunctMatches(p, entry2) -
         this.numEnumPunctMatches(p, entry1);
}

Exet.prototype.choiceDisplayHTML = function(choice) {
  const absC = Math.abs(choice);
  const cls = this.preflexSet[absC] ? ' class="xet-preflex-entry"' : '';
  let hover = ' title="';
  if (absC >= exetLexicon.startLen) {
    hover += 'From preferred fills, not present in word list"';
  } else {
    hover += 'Rank in word list: ' + absC + ' of ' + (exetLexicon.startLen - 1);
    if (exetLexicon.scoresSummary) {
      hover += ', score: ' + exetLexicon.scores[absC];
    }
    if (exetLexicon.stems) {
      hover += ', stem: ' + exetLexicon.stemFromIndex(absC);
    }
    hover += '"';
  }
  const rev = (choice < 0) ? '&lArr; ' : '';
  return `
    <tr><td${cls}${hover}>${rev}${exetLexicon.getLex(choice)}</td></tr>`;
}

/**
 * Shows fill choices for the current light (the lexicon entries that fit its
 * letters and crossing constraints). Also shows choices that have been rejected
 * based upon some amount of look-ahead filling (with a distinctive colour).
 * them.
 */
Exet.prototype.updateFillChoices = function() {
  this.updatePreflexUsed();
  let ci = this.currClueIndex();
  if (!ci) {
    return;
  }
  const gridClue = this.puz.clues[ci];
  const theClue = this.fillState.clues[ci];
  console.assert(theClue && theClue.lChoices, ci);

  this.lightRegexpIcon.style.display = this.lightRegexps.hasOwnProperty(ci) ?
    '' : 'none';

  let html = '';
  if (theClue.lChoices.length == 0) {
    // Maybe the light was filled from outside the lexicon
    if (gridClue.solution.indexOf('?') < 0) {
      html = `<tr><td>${gridClue.solution}</td></tr>`
    }
  }

  let lChoices = theClue.lChoices;
  let lRejects = theClue.lRejects;
  if (gridClue.placeholder && gridClue.enumLen &&
      gridClue.placeholder.length > gridClue.enumLen) {
    // Move up choices that match the specified enum
    lChoices = theClue.lChoices.slice(0, theClue.lChoices.length);
    lChoices.sort(this.enumMatchSorter.bind(this, gridClue.placeholder));
    lRejects = theClue.lRejects.slice(0, theClue.lRejects.length);
    lRejects.sort(this.enumMatchSorter.bind(this, gridClue.placeholder));
  }

  let numShown = 0;
  for (const choice of lChoices) {
    html += this.choiceDisplayHTML(choice);
    numShown++;
    if (numShown >= this.shownLightChoices) break;
  }

  let htmlRej = '';
  let numRejects = 0;
  for (const choice of lRejects) {
    htmlRej += this.choiceDisplayHTML(choice);
    numRejects++;
    if (numRejects >= this.shownLightChoices) break;
  }

  const htmlHash = exetLexicon.javaHash(html + htmlRej + ci);
  if (this.shownChoicesHash && this.shownChoicesHash == htmlHash) {
    return;
  }
  this.shownChoicesHash = htmlHash;
  this.lChoices.innerHTML = html;
  this.lRejects.innerHTML = htmlRej;
  let trs = this.lChoices.getElementsByTagName('tr');
  let lim = Math.min(lChoices.length, trs.length);
  for (let i = 0; i < lim; i++) {
    trs[i].addEventListener(
    'click', this.fillLight.bind(this, lChoices[i], '',
                                 exetRevManager.REV_GRIDFILL_CHANGE));
  }
  trs = this.lRejects.getElementsByTagName('tr');
  lim = Math.min(lRejects.length, trs.length);
  for (let i = 0; i < lim; i++) {
    trs[i].addEventListener(
    'click', this.fillLight.bind(this, lRejects[i], '',
                                 exetRevManager.REV_GRIDFILL_CHANGE));
  }
}

Exet.prototype.warnVersion = function(ver) {
  const about = document.getElementById("xet-about");
  about.style.color = "red";
  about.title = 'Please reload to update to ' + ver;
  const warnMsg = document.getElementById("xet-outdated-message");
  warnMsg.innerHTML = 'Please <a href=' +
    '"javascript:window.location.reload(true)">reload</a> to update to ' + ver;
  warnMsg.style.display = '';
  const warnIcon = document.getElementById("xet-outdated");
  warnIcon.style.display = '';
}

/**
 * Fetches exet-version.txt from the server, and, if the deployed version is
 * newer than the running one, suggests reloading.
 */
Exet.prototype.checkVersion = function() {
  var xhttp = new XMLHttpRequest();
  xhttp.onreadystatechange = function() {
    if (this.readyState == 4) {
      let now = (new Date()).toLocaleString()
      if (this.status < 200 || this.status > 299) {
        console.log(now + ": Version check request failed")
        return
      }
      let ver = this.responseText.trim()
      if (!exet.versionText) {
        exet.versionText = ver
        console.log(now + ": Initialized Exet version to " + ver)
      } else if (ver != exet.versionText) {
        exet.warnVersion(ver)
        console.log(now + ": Exet version: " + exet.versionText +
                    " needs update to: " + ver)
      } else {
        console.log(now + ": Exet version verified to be current: " + ver)
      }
    }
  };
  xhttp.open("GET", "exet-version.txt?_=" + Date.now(), true);
  xhttp.send();
}

Exet.prototype.checkBackup = function() {
  const backupTime = document.getElementById("xet-last-backup-time");
  backupTime.innerHTML = (new Date(exetState.lastBackup)).toLocaleString();
  /** 7 days check */
  const isRecent = ((Date.now() - exetState.lastBackup) <= (7 * 86400000));
  const backupElem = document.getElementById("xet-last-backup");
  backupElem.style.color = isRecent ? 'inherit' : 'red';
  return isRecent;
}

Exet.prototype.periodicChecks = function() {
  if (window.location.protocol != "file:") {
    this.checkVersion();
  }
  this.checkStorage();
}

Exet.prototype.finishSetup = function() {
  this.versionText = this.version ? this.version.split(',')[0].trim() : '';
  this.periodicChecks();
  /** Check every 10 minutes */
  setInterval(this.periodicChecks.bind(this), 10 * 60 * 1000);

  const flushHandler = () => {
    if (exetRevManager) {
      exetRevManager.flushPendingSave();
    }
  };
  window.addEventListener('pagehide', flushHandler);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushHandler();
    }
  });

  const reposHandler = this.throttledReposition.bind(this);
  window.addEventListener('scroll', reposHandler);
  window.addEventListener('resize', reposHandler);

  const formatRevealer = this.maybeShowFormat.bind(this);
  document.addEventListener('selectionchange', formatRevealer);

  /**
   * Override the browser's Save function.
   */
  document.addEventListener("keydown", function(e) {
    if ((e.metaKey || e.ctrlKey) && e.code === "KeyS") {
      e.preventDefault();
      exet.download(true);
    }
  });
}

Exet.prototype.maybeLexiconOptions = function() {
  if (!exetConfig.hasOwnProperty('lexicons') ||
      Object.keys(exetConfig.lexicons).length <= 1) {
    return '';
  }
  let html = `
    <select id="xet-lexicon-select" onchange="exet.changeLexicon()">`;
  for (const l in exetConfig.lexicons) {
    html += `
      <option value="${l}"${(l == exetState.lexicon) ? ' selected' : ''}>${l}</option>`;
  }
  html += '\n</select>';
  return html;
}

Exet.prototype.changeLexicon = function() {
  const lopts = document.getElementById("xet-lexicon-select");
  if (lopts.value == exetState.lexicon) {
    return;
  }
  if (this.viabilityUpdateTimer) {
    clearTimeout(this.viabilityUpdateTimer);
  }
  this.autofill.reset('Aborted');
  exetModals.freezeUI(
      'Changing the word list from ' +
      exetState.lexicon + ' to ' + lopts.value + ', please wait...');
  exetLoadLexicon(lopts.value);
}

/**
 * Sets the per-puzzle fill options (minimum popularity or score, proper nouns,
 * spelling region, asymmetry, reversals, and the light regexps) from the given
 * saved revision (or from a plain object with some of the same fields). Fields
 * that are missing get their defaults. Call with no argument to reset them.
 *
 * Note that the spelling region is applied via exetLexicon.preferRegion(), so
 * that exet.region (what the Region menu shows, and what gets saved) and
 * exetLexicon.region (which spelling swaps are actually in force) always agree.
 */
Exet.prototype.restoreFillSettings = function(rev) {
  rev = rev || {};
  if (exetLexicon.scoresSummary &&
      rev.hasOwnProperty('lexId') &&
      rev.hasOwnProperty('minscore') &&
      exetLexicon.id == rev.lexId) {
    this.setMinScore(rev.minscore);
  } else {
    this.setMinPop(rev.minpop || 0);
  }
  this.noProperNouns = rev.noProperNouns || false;
  this.region = exetLexicon.preferRegion(rev.region || '');
  this.asymOK = rev.asymOK || false;
  this.tryReversals = rev.tryReversals || false;
  this.lightRegexps = rev.lightRegexps || {};
  this.processRegexps();
}

/**
 * Switches to the saved revision exetRev (an ExetRev from ExetRevManager):
 * restores its fill settings, and rebuilds the puzzle from it.
 */
function exetFromHistory(exetRev) {
  exet.exitGridBuildingMode();
  exet.prefix = exetRev.prefix;
  exet.suffix = exetRev.suffix;
  exetRevManager.retrievePrefUnpref(exetRev);
  exet.restoreFillSettings(exetRev);
  exet.makeExolve(exetRev.exolve);
  if (!exet.puz) {
    alert('Could not load puzzle from history' +
          (exetRev.id ? ' (' + exetRev.id + ')' : '') +
          ', reverting to a new blank puzzle');
    exetBlank(exetConfig.defaultDimension, exetConfig.defaultDimension);
    return;
  }
  exet.requireEnums = !exetRev.hasOwnProperty('requireEnums') ?
      exet.puz.allCluesHaveEnums : exetRev.requireEnums;
  if (exetRev.navState) {
    exet.startNav(exetRev.navState[0],
                  exetRev.navState[1], exetRev.navState[2])
  } else {
    exet.startNav()
  }
  if (exetRev.scratchPad && exet.puz.scratchPad) {
    exet.puz.scratchPad.value = exetRev.scratchPad
  }
  if (exetRev.revNum < exetRev.maxRevNum) {
    exetRevManager.throttledSaveRev(exetRevManager.REV_JUMPED_TO_REV,
                                    '' + exetRev.revNum);
  }
}

/**
 * When layers3d > 1, it specifies the number of layers, and h
 * in that case should be layers3d * depth.
 */
function exetBlank(w, h, layers3d=1, id='', automagic=false,
                   chequered=true, topUnches=false, leftUnches=false,
                   requireEnums=true, barred=false) {
  exet.exitGridBuildingMode();
  w = Number(w);
  h = Number(h);
  if (!Number.isInteger(w) || !Number.isInteger(h) ||
      w <= 0 || h <= 0 || w > 100 || h > 100) {
    alert('Width and height must be specified in the range, 1-100');
    return;
  }
  if (!id) {
    id = `xet-${Math.random().toString(36).substring(2, 8)}`;
  }

  let gridRow = ['', ''];
  for (let j = 0; j < w; j++) {
    if (chequered) {
      if (!topUnches && !leftUnches) {
        gridRow[0] = gridRow[0] + '? ';
        gridRow[1] = gridRow[1] + (j % 2 == 0 ? '? ' : '. ');
      } else if (!topUnches && leftUnches) {
        gridRow[0] = gridRow[0] + '? ';
        gridRow[1] = gridRow[1] + (j % 2 == 0 ? '. ' : '? ');
      } else if (topUnches && !leftUnches) {
        gridRow[0] = gridRow[0] + (j % 2 == 0 ? '? ' : '. ');
        gridRow[1] = gridRow[1] + '? ';
      } else if (topUnches && leftUnches) {
        gridRow[0] = gridRow[0] + (j % 2 == 0 ? '. ' : '? ');
        gridRow[1] = gridRow[1] + '? ';
      }
    } else {
      gridRow[0] = gridRow[0] + '? ';
      gridRow[1] = gridRow[1] + '? ';
    }
  }

  let grid = '';
  let thirdDSpec = '';
  let acrossLine = 'exolve-across:';
  let downLine = 'exolve-down:';
  if (layers3d == 1) {
    for (let i = 0; i < h; i++) {
      grid = grid + '\n  ' + gridRow[i % 2];
    }
  } else {
    if (barred) {
      alert("Barred 3-D crosswords are not supported");
      return;
    }
    if (layers3d <= 0 || h % layers3d != 0) {
      alert("#layers in 3-D crosswords must be a positive divisor of height");
      return;
    }
    acrossLine = 'exolve-3d-across:';
    downLine = 'exolve-3d-away:';
    thirdDSpec = `\n    exolve-3d-down:\n    exolve-3d: ${layers3d}`;
    let darkRow = '';
    for (let j = 0; j < w; j++) darkRow += '. ';
    const lh = h / layers3d;
    for (let i = 0; i < h; i++) {
      const l = Math.floor(i / lh);
      const li = (lh - 1) - (i % lh);
      if (l % 2 == 0) {
        grid = grid + '\n  ' + gridRow[li % 2];
      } else {
        if (li % 2 == 0) {
          grid = grid + '\n  ' + gridRow[1];
        } else {
          grid = grid + '\n  ' + darkRow;
        }
      }
    }
  }

  let specs = `exolve-begin
    exolve-id: ${id}
    exolve-title: Crossword
    exolve-setter: Exetter
    exolve-language: ${exetLexicon.language} ${exetLexicon.script} ${exetLexicon.maxCharCodes}
    exolve-width: ${w}
    exolve-height: ${h}
    exolve-grid: ${grid}
    ${acrossLine}
    ${downLine}
    ${thirdDSpec}
  exolve-end
  `;
  exet.prefix = '';
  exet.suffix = '';
  exet.setPreflex([]);
  exet.setUnpreflex([]);
  exet.restoreFillSettings({
    minpop: exetConfig.defaultPopularity,
    tryReversals: layers3d > 1,
  });
  exet.requireEnums = requireEnums;
  exet.makeExolve(specs);
  if (!exet.puz) {
    alert('Failed to create a blank crossword, unfortunately! Perhaps the ' +
          'JavaScript console may have logged some error messages.');
    return;
  }
  exet.startNav();

  if (automagic) {
    exet.automagicGrid(!barred, false);
    return;
  }
  exetRevManager.throttledSaveRev(exetRevManager.REV_CREATED_BLANK);
}

/**
 * Click handler of the "New" menu's grid-creating items: creates a grid of the
 * size and with the ID typed into the matching section of the menu. The
 * section is '' for the main width/height/ID inputs, or 'barred-' for the
 * barred-grid inputs. The remaining arguments are those of exetBlank(), from
 * "automagic" onwards.
 */
function exetBlankFromMenu(section, automagic, chequered, topUnches,
                           leftUnches, requireEnums=true, barred=false) {
  const value = (name) => document.getElementById('xet-' + section + name).value;
  exetBlank(value('w'), value('h'), 1, value('id'),
            automagic, chequered, topUnches, leftUnches, requireEnums, barred);
}

function exetBlank3D(w3d, layers3d, d3d, id='') {
  if (w3d <= 0 || layers3d <= 0 || d3d <= 0 ||
      w3d % 2 != 1 || layers3d % 2 != 1 || d3d % 2 != 1) {
    alert("All dimensions in 3-D crosswords should be positive odd numbers");
    return
  }
  return exetBlank(w3d, layers3d * d3d, layers3d, id);
}

/**
 * Handler for the file input of the Open menu: reads an Exolve (or HTML
 * containing Exolve), .puz, or .ipuz file, and loads it as the current
 * puzzle. If Exet has seen the puzzle before (same id), its last saved fill
 * settings are restored.
 */
function exetLoadFile() {
  exet.exitGridBuildingMode();
  let fr = new FileReader();
  fr.onerror = function() {
    alert('Could not read the selected file.');
  };
  fr.onload = function(){ 
    const buffer = fr.result;
    const utf8decoder = new TextDecoder();
    const decodedBuffer = utf8decoder.decode(buffer);
    let exolve = decodedBuffer;
    let start = exolve.indexOf('exolve-begin');
    if (start < 0) {
      /* Try parsing as .puz */
      exolve = exolveFromPuz(buffer, exet.exolveFile);
      start = exolve.indexOf('exolve-begin');
    }
    if (start < 0) {
      /* Try parsing as .ipuz */
      try {
        const ipuz = JSON.parse(decodedBuffer);
        exolve = exolveFromIpuz(ipuz, exet.exolveFile);
      } catch (err) {
      }
      start = exolve.indexOf('exolve-begin');
    }
    let end = exolve.indexOf('exolve-end');
    if (start < 0 || end < 0 || start >= end) {
      alert('Invalid Exolve/.puz/.ipuz specifications');
      return;
    }
    end += 'exolve-end'.length;
    exet.prefix = exolve.substring(0, start).trim();
    exet.suffix = exolve.substring(end).trim();
    exet.exolveOtherSec = '';
    let specs = exolve.substring(start, end);
    exet.setPreflex([]);
    exet.setUnpreflex([]);
    /** Do not presume a popularity cutoff: there may be filled entries! */
    exet.restoreFillSettings();
    exet.makeExolve(specs);
    if (!exet.puz) {
      alert('Could not load Exolve puzzle from file, reverting to a new blank puzzle');
        exetBlank(exetConfig.defaultDimension, exetConfig.defaultDimension);
      return;
    }
    exet.requireEnums = exet.puz.allCluesHaveEnums;
    exet.startNav();
    let stored = null;
    try {
      stored = JSON.parse(window.localStorage.getItem(exet.puz.id));
    } catch (err) {
      console.log('Ignoring the damaged saved data of ' + exet.puz.id + ': ' + err);
    }
    if (stored && Array.isArray(stored.revs)) {
      if (stored.revs.length > 0) {
        const lastRev = stored.revs[stored.revs.length - 1];
        exetRevManager.retrievePrefUnpref(lastRev);
        exet.restoreFillSettings(lastRev);
        exet.resetViability();
        exet.renderPreflex();
      }
    } else {
      if (exet.puz.layers3d > 1) {
        exet.tryReversals = true;
      }
    }
    exetRevManager.throttledSaveRev(
        exetRevManager.REV_LOADED_FROM_FILE, exet.exolveFile);
  } 
  const f = document.getElementById('xet-file').files[0];
  if (!f) return;
  exet.exolveFile = f.name;
  fr.readAsArrayBuffer(f);
}

/**
 * The default place to load exolve-m.js and exolve-m.css from, in the
 * "Exolve URL prefix" setting of the Save panel (see exetState.exolveUrl).
 */
const EXET_DEFAULT_EXOLVE_URL = 'https://viresh-ratnakar.github.io/';

let exetRevManager;
let exetModals;
let exetState;
let exet;
let exetLexiconSaved;
let exetLexiconNewName;

function exetLoadState() {
  exetState = null;
  const stored = window.localStorage.getItem(exetRevManager.SPECIAL_KEY);
  if (stored) {
    try {
      exetState = JSON.parse(stored);
    } catch (err) {
      console.log('Ignoring the damaged saved Exet state: ' + err);
    }
  }
  if (!exetState || typeof exetState != 'object' || Array.isArray(exetState)) {
    exetState = {};
  }
  if (!exetState.hasOwnProperty('exolveUrl')) {
    exetState.exolveUrl = EXET_DEFAULT_EXOLVE_URL;
  }
  if (!exetState.hasOwnProperty('spellcheck')) {
    exetState.spellcheck = false;
  }
  if (!exetState.hasOwnProperty('lastBackup')) {
    exetState.lastBackup = Date.now();
  }
}

/**
 * Loads the data files of the named lexicon (by adding script elements), with
 * a loading message, and calls exetLoadedLexicon() when they are all loaded.
 */
function exetLoadLexicon(lexiconName=null) {
  const lexiconNames = Object.keys(exetConfig.lexicons);
  if (!lexiconNames || lexiconNames.length == 0) {
    throw "exetConfig has no lexicon names!";
  }
  if (!lexiconName) {
    lexiconName = exetState.lexicon ?? '';
    if (!exetConfig.lexicons.hasOwnProperty(lexiconName)) {
      lexiconName = lexiconNames[0];
    }
  }
  const lexiconFiles = exetConfig.lexicons[lexiconName];
  if (!lexiconFiles || lexiconFiles.length == 0) {
    throw "exetConfig[" + lexiconName + "] has no lexicon file names!";
  }
  console.log('Loading lexicon: ' + lexiconName);
  exetLexiconSaved = (typeof exetLexicon == "object" && exetLexicon) ?
    exetLexicon : null;
  exetLexicon = {};
  exetLexiconNewName = lexiconName;

  // Create a Promise for each script injection
  const loadPromises = lexiconFiles.map(fileUrl => {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = fileUrl;
      script.onload = () => {
        console.log(`Successfully loaded lexicon script component ${fileUrl}`);
        script.remove();
        resolve(fileUrl);
      };
      script.onerror = () => {
        console.log(`Error loading lexicon script component ${fileUrl}`);
        script.remove();
        reject(new Error(`Failed to load: ${fileUrl}`));
      };
      document.head.appendChild(script);
    });
  });
  // Wait for ALL scripts in the array to finish loading and executing
  Promise.all(loadPromises)
    .then(() => {
      // All lexicon parts have loaded and cleaned up their DOM nodes
      exetLoadedLexicon();
    })
    .catch(error => {
      exetFailedToLoadLexicon();
    });
}

/**
 * Called once the lexicon's data files have loaded: initializes the lexicon
 * (exetLexiconInit()), and refreshes Exet's state for it.
 */
function exetLoadedLexicon() {
  try {
    exetLexiconInit();
  } catch (err) {
    console.log(err);
    exetFailedToLoadLexicon();
    return;
  }
  exetLexiconSaved = null;
  exetState.lexicon = exetLexiconNewName;
  exetLexiconNewName = null;
  exetModals.unfreezeUI();
  if (exet) {
    exet.setMinPop(exet.minpop);  /** Map to the new lexicon */
    exet.setPreflex(exet.preflex);
    exet.setUnpreflex(exet.unpreflex);
    exet.region = exetLexicon.preferRegion(exet.region);
    exet.populateSpellingsRegionMenu();
    exet.resetViability();
    exet.renderMinLex();
    exet.lexiconId.innerHTML = exetLexicon.id;
    exetRevManager.throttledSaveRev(exetRevManager.REV_OPTIONS_CHANGE);
  } else {
    exetInit();
  }
  exetRevManager.saveLocal(exetRevManager.SPECIAL_KEY, JSON.stringify(exetState));
}

function exetFailedToLoadLexicon() {
  if (!exetLexiconNewName) {
    /** Already called */
    return;
  }
  console.log('Failed to load lexicon, reverting, if possible');
  exetLexicon = exetLexiconSaved;
  if (exet) {
    alert('Failed to switch lexicon to ' + exetLexiconNewName +
          ', reverting back to ' + exetState.lexicon);
    const lopts = document.getElementById("xet-lexicon-select");
    if (lopts) {
      lopts.value = exetState.lexicon;
    }
    /** We may have killed the backgroud viability sweep, resume it. */
    exet.resetViability();
  } else {
    /** Trigger failure message for this first attempt to load the lexicon */
    exetLexiconInit();
  }
  exetModals.unfreezeUI();
  exetLexiconSaved = null;
  exetLexiconNewName = null;
}

/**
 * Re-opens the crossword that was open when Exet was last used, from its
 * latest saved revision. Returns whether that crossword itself was re-opened.
 * If its saved data is damaged, the user is told (the data is left untouched)
 * and false is returned: at startup, the caller then makes a new grid, instead
 * of leaving Exet dead. (If exetFromHistory() could not build the crossword, it
 * tells the user and makes a blank grid, which also counts as false.)
 */
function exetRestoreLast() {
  const id = exetState.lastId;
  if (!id) {
    return false;
  }
  const saved = window.localStorage.getItem(id);
  if (!saved) {
    return false;
  }
  const hadPuz = !!exet.puz;
  try {
    const stored = JSON.parse(saved);
    if (!stored || !Array.isArray(stored.revs)) {
      throw new Error('it has no list of revisions');
    }
    if (stored.revs.length == 0) {
      return false;
    }
    exetFromHistory(stored.revs[stored.revs.length - 1]);
    return !!exet.puz && (!stored.id || exet.puz.id == stored.id);
  } catch (err) {
    if (!hadPuz) {
      exet.puz = null;  /** Discard anything half-built */
    }
    alert('Could not re-open the last crossword (' + id + '): ' + err +
          '\n\nStarting with a new grid instead. The saved data of that ' +
          'crossword has been left untouched in your browser\'s local ' +
          'storage, so earlier revisions of it may still be recoverable, ' +
          'and you can also restore from a backup file if you have one.');
    return false;
  }
}

/**
 * Returns the names of Exet's script files (other than exet.js itself) that
 * do not seem to have loaded, judging by whether a function or class defined
 * in each one exists. The browser just skips a <script> tag that fails to
 * load (say, from a network glitch when a long-idle tab gets reloaded), so
 * without this check we would only fail later, with a confusing error.
 */
function exetMissingScripts() {
  const checks = [
    ['exolve-m.js', () => typeof Exolve],
    ['exolve-from-puz.js', () => typeof exolveFromPuz],
    ['exolve-from-ipuz.js', () => typeof exolveFromIpuz],
    ['exolve-to-puz.js', () => typeof exolveToPuz],
    ['exolve-to-ipuz.js', () => typeof exolveToIpuz],
    ['exolve-exost.js', () => typeof ExolveExost],
    ['exet-analysis.js', () => typeof ExetAnalysis],
    ['exet-storage.js', () => typeof Exet.prototype.checkLocalStorage],
    ['exet-grid-edits.js', () => typeof Exet.prototype.exitGridBuildingMode],
    ['exet-autofill.js', () => typeof ExetAutofill],
    ['exet-lexicon.js', () => typeof exetLexiconInit],
  ];
  const missing = [];
  for (const [file, check] of checks) {
    let ok = false;
    try {
      ok = (check() == 'function');
    } catch (err) {
      /** E.g., ReferenceError for an undeclared class: treat as missing. */
    }
    if (!ok) {
      missing.push(file);
    }
  }
  return missing;
}

/**
 * If some of Exet's script files have not loaded, replaces the loading
 * message with a request to reload the page, and throws, so that nothing
 * else happens (in particular, the saved crossword is not touched).
 * Otherwise does nothing.
 */
function exetCheckScriptsLoaded() {
  const missing = exetMissingScripts();
  if (missing.length == 0) {
    return;
  }
  const msg = 'Some of Exet\'s files failed to load (' + missing.join(', ') +
              '), perhaps because of a network glitch. Please reload ' +
              'the page. Your saved work has not been touched.';
  const xetLoading = document.getElementById('xet-loading');
  if (xetLoading) {
    xetLoading.innerHTML = `<div class="xet-red"><h3>${msg}</h3></div>`;
  }
  throw msg;
}

/**
 * Should be called only after exetLexicon has loaded and exetLexiconInit()
 * has been called.
 */
function exetInit() {
  exetCheckScriptsLoaded();
  exet = new Exet();

  exetRestoreLast();
  if (!exet.puz) {
    const url = new URL(location.href);
    const newgrid = url.searchParams.get('newgrid');
    if (newgrid == 'blank') {
      exetBlank(exetConfig.defaultDimension, exetConfig.defaultDimension, 1, '', false, false);
    } else {
      exetBlank(exetConfig.defaultDimension, exetConfig.defaultDimension, 1, '', true, true);
    }
  }
  exet.finishSetup();
}

/**
 * Returns whether localStorage can be used. (Merely touching
 * window.localStorage throws in some browser settings, such as when all
 * cookies are blocked, and setItem() throws in some read-only/private modes.
 * If localStorage is merely full with existing data, still return true so
 * Exet can open and let the user free up space.)
 */
function exetStorageAvailable() {
  try {
    const ls = window.localStorage;
    if (!ls) {
      return false;
    }
    const probeKey = '42-exet-42-probe';
    try {
      ls.setItem(probeKey, '1');
      ls.removeItem(probeKey);
      return true;
    } catch (err) {
      const isQuota = err && (
          err.name == 'QuotaExceededError' ||
          err.name == 'NS_ERROR_DOM_QUOTA_REACHED' ||
          err.code == 22 || err.code == 1014);
      return isQuota && ls.length > 0;
    }
  } catch (err) {
    return false;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  /**
   * All the script tags have been processed by now, so check right away
   * (exetLexiconInit() would fail before exetInit() if exet-lexicon.js is
   * missing). exetInit() checks too, for any other path that reaches it.
   */
  exetCheckScriptsLoaded();
  exetRevManager = new ExetRevManager();
  exetModals = new ExetModals();
  if (!exetStorageAvailable()) {
    const msg = 'localStorage is not available! Exet needs it to save your ' +
                'work. Please allow this site to store data (for example, ' +
                'do not block all cookies), and reload.';
    const xetLoading = document.getElementById('xet-loading');
    if (xetLoading) {
      xetLoading.innerHTML = `<div class="xet-red"><h3>${msg}</h3></div>`;
    }
    throw msg;
  }
  exetLoadState();

  if (exetConfig.lexicons) {
    /** Config-specified-files way of loading exetLexicon */
    exetLoadLexicon();
    return;
  }
  /** Script-tag-based way of loading exetLexicon */
  exetLexiconInit();
  exetInit();
});
