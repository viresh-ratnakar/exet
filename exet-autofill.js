/*
MIT License

Copyright (c) 2022 Viresh Ratnakar

See the full Exet license notice in exet.js.
*/

/**
 * ExetDher is an implementation of a double heap that stores the top k
 * candidates in terms of descending scores. A min-heap lets us retain
 * the top-k elements, while a max-heap lets us extract the max element.
 * The candidate objects stored in this (via add()) should have a "score" field.
 * Objects stored in this get a property named "dher" attached to them, for
 * storing some book-keping info.
 */
class ExetDher {
  constructor(lim) {
    this.maxelts = [];
    this.minelts = [];
    this.lim = lim;
    console.assert(lim > 0, lim);
  }
  relimit(lim) {
    console.assert(lim > 0, lim);
    const extra = this.minelts.length - lim;
    for (let i = 0; i < extra; i++) {
      this.pop(false, 0);
    }
    this.lim = lim;
  }
  size() {
    return this.maxelts.length;
  }
  limit() {
    return this.lim;
  }
  parent(idx) {
    return idx == 0 ? 0 : (idx - 1) >> 1;
  }
  heapifyUp(inMax, idx) {
    let elts = inMax ? this.maxelts : this.minelts;
    console.assert(idx >= 0 && idx < elts.length, idx, elts.length);
    while (idx > 0) {
      let parent = this.parent(idx);
      if (inMax) {
        if (elts[parent].score >= elts[idx].score) {
          return;
        }
      } else {
        if (elts[parent].score <= elts[idx].score) {
          return;
        }
      }
      const temp = elts[idx];
      elts[idx] = elts[parent];
      elts[parent] = temp;
      elts[idx].dher[inMax] = idx;
      elts[parent].dher[inMax] = parent;
      idx = parent;
    }
  }
  /**
   * Restores the heap property of the max-heap (if inMax) or the min-heap,
   * going down from position idx.
   */
  heapifyDown(inMax, idx) {
    let elts = inMax ? this.maxelts : this.minelts;
    console.assert(idx >= 0 && idx < elts.length, idx, elts.length);
    while (idx < elts.length) {
      let lchild = (idx << 1) + 1;
      if (lchild >= elts.length) return;
      let child = lchild;
      let rchild = lchild + 1;
      if (inMax) {
        if (rchild < elts.length &&
            elts[rchild].score > elts[lchild].score) {
          child = rchild;
        }
        if (elts[idx].score >= elts[child].score) return;
      } else {
        if (rchild < elts.length &&
            elts[rchild].score < elts[lchild].score) {
          child = rchild;
        }
        if (elts[idx].score <= elts[child].score) return;
      }
      let temp = elts[idx];
      elts[idx] = elts[child];
      elts[child] = temp;
      elts[idx].dher[inMax] = idx;
      elts[child].dher[inMax] = child;
      idx = child;
    }
  }
  /**
   * Returns the bumped candidate, which could be the input candidate if it's
   * not better than anything in the beam, and could be null if there's still
   * room on the beam.
   */
  add(candidate) {
    let num = this.minelts.length;
    let bumped = null;
    if (num == this.lim) {
      let worst = this.minelts[0];
      if (candidate.score < worst.score) {
        return candidate;
      }
      if (candidate.score == worst.score) {
        if (Math.random() < 0.5) {
          return candidate;
        }
      }
      bumped = this.pop(false);
      num--;
    }
    candidate.dher = {};
    candidate.dher[true] = num;
    candidate.dher[false] = num;
    this.maxelts.push(candidate);
    this.minelts.push(candidate);
    this.heapifyUp(true, num);
    this.heapifyUp(false, num);
    return bumped;
  }
  popInner(inMax, idx) {
    const elts = inMax ? this.maxelts : this.minelts;
    const len = elts.length;
    console.assert(len > 0, len);
    const last = elts.pop();
    if (len == 1 || idx >= len - 1) {
      return last;
    }
    /* len > 1 && idx < len - 1 */
    const ret = elts[idx];
    elts[idx] = last;
    last.dher[inMax] = idx;
    const parent = this.parent(idx);
    if (idx > 0 &&
        ((inMax && last.score > elts[parent].score) ||
         (!inMax && last.score < elts[parent].score))) {
      this.heapifyUp(inMax, idx);
    } else {
      this.heapifyDown(inMax, idx);
    }
    return ret;
  }
  pop(inMax, idx=0) {
    const elts = inMax ? this.maxelts : this.minelts;
    if (idx < 0 || idx >= elts.length) return null;
    const otherIdx = elts[idx].dher[!inMax];
    this.popInner(!inMax, otherIdx);
    return this.popInner(inMax, idx);
  }
  peep(inMax, idx=0) {
    const elts = inMax ? this.maxelts : this.minelts;
    if (idx < 0 || idx >= elts.length) return null;
    return elts[idx];
  }
}

/**
 * A data structure encapsulating clues and a grid, along with available fill
 * choices. Used for figuring out viability, weeding out non-viable choices,
 * and doing autofill. Note that you can initialize this from exet.puz as well
 * as from another ExetFillState.
 */
function ExetFillState(obj) {
  this.gridWidth = obj.gridWidth;
  this.gridHeight = obj.gridHeight;
  this.grid = new Array(this.gridHeight);
  this.viable = obj.viable ?? true;
  for (let i = 0; i < this.gridHeight; i++) {
    this.grid[i] = new Array(this.gridWidth);
    for (let j = 0; j < this.gridWidth; j++) {
      const gridCell = obj.grid[i][j];
      this.grid[i][j] = { ...gridCell };
      const thisCell = this.grid[i][j];
      for (const prop in thisCell) {
        if (thisCell[prop] instanceof Node) {
          delete thisCell[prop];
        }
      }
      if (!thisCell.isLight) {
        thisCell.currLetter = '.';
        continue;
      }
      if (!thisCell.cChoices) {
        thisCell.cChoices = {};
      }
    }
  }
  if (obj.hasOwnProperty('usedReversals')) {
    this.usedReversals = obj.usedReversals;
  }
  this.clues = {};
  for (let ci in obj.clues) {
    const theClue = obj.clues[ci];
    this.clues[ci] = { ...theClue };
    const thisClue = this.clues[ci];
    for (const prop in thisClue) {
      if (thisClue[prop] instanceof Node) {
        delete thisClue[prop];
      }
    }
    if (!thisClue.childrenClueIndices) {
      thisClue.childrenClueIndices = [];
    }
    if (!thisClue.lChoices) {
      thisClue.lChoices = [];
    }
    if (!thisClue.lRejects) {
      thisClue.lRejects = [];
    }
  }
  /** preflexUsed and dontReuse are updated in exet.refineLightChoices() */
  this.preflexUsed = obj.preflexUsed || new Set;
  this.dontReuse = obj.dontReuse || new Set;
}

/**
 * Used by killInvalidatedClues()
 */
ExetFillState.prototype.getGridExolve = function(id) {
  const ENTRY_WIDTH = 3;
  let grid = '';
  for (let i = 0; i < this.gridHeight; i++) {
    let gridRow = '    ';
    for (let j = 0; j < this.gridWidth; j++) {
      const gridCell = this.grid[i][j];
      let entry = '.';
      if (gridCell.isLight) {
        entry = gridCell.currLetter ?? '?';
        entry += (gridCell.hasBarAfter && gridCell.hasBarUnder ?
                              '+' : (gridCell.hasBarAfter ?
                              '|' : (gridCell.hasBarUnder ? '_' : '')));
      }
      while (entry.length < ENTRY_WIDTH) entry += ' ';
      gridRow += entry;
    }
    grid = grid + '\n' + gridRow;
  }
  let xlv = `
  exolve-begin
  exolve-id: ${id}
  exolve-width: ${this.gridWidth}
  exolve-height: ${this.gridHeight}`;
  if (exet.puz.layers3d > 1) {
    xlv += `
  exolve-3d: ${exet.puz.layers3d}`;
  }
  let reversals = '';
  if (this.hasOwnProperty('usedReversals')) {
    for (const k in this.usedReversals) {
      if (reversals) reversals += ' ';
      reversals += this.usedReversals[k];
    }
  }
  if (reversals) {
    xlv += `
  exolve-reversals: ${reversals}`;
  }
  xlv += `
  exolve-grid:
  ${grid}
  exolve-end`;
  return xlv;
}

/**
 * Removes the clues of this fill state that no longer match a light of its
 * grid (for example, after blocks or bars were changed). A temporary Exolve
 * puzzle (without clues) is built for the grid, and old clues are matched to
 * its lights by their cells.
 */
ExetFillState.prototype.killInvalidatedClues = function() {
  const tempId = exet.puz.id + '-temp';
  // New puzzle, but no clues/ninas/colours (these may contain invalid entries).
  const specs = this.getGridExolve(tempId);
  const xetTemp = document.getElementById("xet-temp");
  xetTemp.innerHTML = '';
  const newPuz = new Exolve(specs, "xet-temp", null, false, 0, 0, false);
  // First build a map of cell-lists to new-clue-index
  const cellsToIndex = {};
  for (let ci in newPuz.clues) {
    const ckey = JSON.stringify(newPuz.clues[ci].cells);
    cellsToIndex[ckey] = ci;
  }

  // Keys are clue indices from the old grid:
  const getsRelocated = {};
  const fullNewLabels = {};

  // Keys are clue indices from the new grid:
  const isRelocated = {};
  const isReversed = {};

  for (const ci in this.clues) {
    let ckey = JSON.stringify(this.clues[ci].cells);
    let reversed = false;
    if (!cellsToIndex[ckey]) {
      const rcells = this.clues[ci].cells.slice().reverse();
      ckey = JSON.stringify(rcells);
      reversed = true;
    }
    if (!cellsToIndex[ckey]) {
      continue;
    }
    const newCi = cellsToIndex[ckey];
    getsRelocated[ci] = newCi;
    fullNewLabels[ci] = newPuz.clueLabelDisp(newPuz.clues[newCi]);
    isRelocated[newCi] = Object.assign({}, this.clues[ci]);
    isReversed[newCi] = reversed;
  }
  // Preserve linked clues, if possible
  for (const ci in this.clues) {
    const oldClue = this.clues[ci];
    if (!oldClue.childrenClueIndices ||
        !oldClue.childrenClueIndices.length) {
      continue;
    }
    const oldList = exet.puz.getLinkedClues(ci, this.clues);
    console.assert(oldList.length > 1 && oldList[0] == ci, oldList);
    let allMatch = true;
    for (const cci of oldList) {
      if (!getsRelocated[cci]) {
        allMatch = false;
        break;
      }
    }
    if (!allMatch) {
      for (const cci of oldList) {
        if (!getsRelocated[cci]) {
          continue;
        }
        const newCi = getsRelocated[cci];
        delete getsRelocated[cci];
        delete fullNewLabels[cci];
        delete isRelocated[newCi];
        delete isReversed[newCi];
      }
    }
  }
  for (const ci in this.clues) {
    if (!getsRelocated[ci] && !exet.isDraftClue(this.clues[ci].clue)) {
      console.log('Non-draft clue ' + ci + ' got deleted: ' +
                  this.clues[ci].clue);
    }
  }
  this.clues = {};
  for (const newCi in isRelocated) {
    this.clues[newCi] = exet.puz.newClue(newCi);
    const theClue = this.clues[newCi];
    const oldClue = isRelocated[newCi];
    theClue.displayLabel = exet.remapDisplayLabel(
        oldClue.displayLabel, oldClue.dir, fullNewLabels);
    theClue.clue = oldClue.clue;
    theClue.enumParse = oldClue.enumParse;
    theClue.anno = oldClue.anno;
    theClue.placeholder = oldClue.placeholder;
    theClue.reversed = oldClue.reversed;
    if (isReversed[newCi]) {
      theClue.reversed = !theClue.reversed;
      theClue.solution = '';
    }
    if (oldClue.parentClueIndex) {
      console.assert(getsRelocated[oldClue.parentClueIndex], oldClue);
      theClue.parentClueIndex = getsRelocated[oldClue.parentClueIndex];
      // Update "See XX"
      theClue.clue = exet.remapDisplayLabel(
          oldClue.clue, oldClue.dir, fullNewLabels);
    }
  }
  for (const newCi in newPuz.clues) {
    newPuz.setClueSolution(newCi);
    if (!this.clues.hasOwnProperty(newCi)) {
      this.clues[newCi] = newPuz.clues[newCi];
      const newClue = this.clues[newCi];
      console.assert(!newClue.clue, newCi);
      newClue.clue = exet.draftClue(newCi, newPuz);
      console.assert(!newClue.displayLabel, newCi);
      newClue.displayLabel = newClue.label;
    } else {
      const newClue = this.clues[newCi];
      if (!newClue.solution && !newClue.parentClueIndex) {
        newClue.solution = newPuz.clues[newCi].solution;
      }
      if (!newClue.cells || newClue.cells.length == 0) {
        newClue.cells = newPuz.clues[newCi].cells;
      }
    }
  }

  xetTemp.innerHTML = '';
  newPuz.destroy();
  return [cellsToIndex, fullNewLabels, getsRelocated];
}

ExetFillState.prototype.initViability = function() {
  this.viable = true;
  for (let i = 0; i < this.gridHeight; i++) {
    for (let j = 0; j < this.gridWidth; j++) {
      const fillCell = this.grid[i][j];
      if (!fillCell.isLight) {
        continue;
      }
      if (fillCell.solution != '?') {
        fillCell.cChoices = {};
        fillCell.cChoices[fillCell.solution] = true;
        fillCell.viability = 1.0;
      } else {
        fillCell.cChoices = exetLexicon.letterSet;
        fillCell.viability = 5.0;
      }
    }
  }
}

/**
 * Fills lChoices in each clue and initializes cChoices in each cell.
 */
ExetFillState.prototype.resetViability = function() {
  this.initViability();
  this.dontReuse = new Set;
  this.preflexUsed = new Set;
  for (const ci in this.clues) {
    const theClue = this.clues[ci];
    if (!theClue.solution || theClue.solution.indexOf('?') >= 0) {
      /** !solution check skips children in linked clues */
      continue;
    }
    const choices = exetLexicon.getLexChoices(theClue.solution, 1,
        this.dontReuse,
        exet.noProperNouns,
        exet.indexMinPop,
        false, exet.preflexByLen, exet.unpreflexSet,
        exet.lightRegexpsC[ci] ?? null);
    theClue.lChoices = choices;
    theClue.lRejects = [];
    if (choices.length > 0) {
      const p = choices[0];
      console.assert(p > 0, p);
      exet.addToDontReuse(p, this.dontReuse);
      if (exet.preflexSet[p]) {
        this.preflexUsed.add(p);
      }
    }
  }
  for (const ci in this.clues) {
    const theClue = this.clues[ci];
    if (!theClue.solution || theClue.solution.indexOf('?') < 0) {
      continue;
    }
    theClue.lChoices = exetLexicon.getLexChoices(theClue.solution, 0,
        this.dontReuse,
        exet.noProperNouns,
        exet.indexMinPop,
        exet.tryReversals, exet.preflexByLen, exet.unpreflexSet,
        exet.lightRegexpsC[ci] ?? null);
    theClue.lRejects = [];
  }
}


/**
 * autofill should be an ExetAutofill object.
 */
ExetFillState.prototype.setScore = function(autofill) {
  this.scoreF = 0;  /* fullness */
  this.scoreV = 0;  /* viability */
  this.scoreP = 0;  /* popularity */
  this.score = 0;

  this.unfilled = [];
  this.lettersUsed = {};
  this.constrLetters = {};
  this.reversals = 0;
  let numEntries = 0;
  for (const ci in this.clues) {
    const theClue = this.clues[ci];
    if (theClue.lChoices.length == 1 && theClue.lChoices[0] < 0) {
      this.reversals++;
    }
    if (!theClue.parentClueIndex) {
      let scoreP = 0;
      /* we use popularity of the first choice */
      if (theClue.lChoices.length > 0) {
        let pindex = theClue.lChoices[0];
        if (pindex < 0) pindex = 0 - pindex;
        if (pindex >= exetLexicon.startLen ||
            this.preflexUsed.has(pindex)) {
          /* we really prefer preflex entries */
          scoreP = 1.0;
        } else {
          scoreP = (exetLexicon.startLen - pindex) / exetLexicon.startLen;
        }
      }
      ++numEntries;
      this.scoreP += scoreP;
    }
  }
  if (numEntries > 0) {
    this.scoreP /= numEntries;
  }
  this.score += this.scoreP;
  let numLightCells = 0;
  for (let i = 0; i < this.gridHeight; i++) {
    for (let j = 0; j < this.gridWidth; j++) {
      const fillCell = this.grid[i][j];
      if (!fillCell.isLight) {
        continue
      }
      numLightCells++;
      if (fillCell.solution != '?' || fillCell.currLetter != '?') {
        let c = fillCell.solution;
        if (c == '?') {
          c = fillCell.currLetter;
        }
        console.assert(c, i, j, fillCell);
        this.lettersUsed[c] = true;
        if (this.pangramCell(i, j, autofill)) {
          this.constrLetters[c] = true;
        }
        continue;
      }
      if (fillCell.viability <= 0) {
        this.unfilled.push([i, j, fillCell.viability]);
        this.viable = false;
        this.scoreV = - Number.MAX_VALUE;
        this.score = - Number.MAX_VALUE;
        return;
      } else {
        this.scoreV += Math.log(fillCell.viability);
        this.unfilled.push([i, j, fillCell.viability]);
      }
    }
  }
  this.numLettersUsed = Object.keys(this.lettersUsed).length;
  const constrUsed = Object.keys(this.constrLetters);
  this.numConstrLetters = constrUsed.length;
  if (numLightCells == 0) {
    return;
  }
  let boost = 0
  if (autofill.boostPangram) {
    for (const c of constrUsed) {
      boost += exetLexicon.letterRarity(c);
    }
  }
  if (autofill.boostPangram &&
      constrUsed.length < exetLexicon.letters.length) {
    // Sort this.unfilled by ascending frequency of unused letter choices,
    // then by ascending viability. But add a little random salt to the rarity,
    // to avoid favouring low-numbered cells.
    for (const x of this.unfilled) {
      if (!this.pangramCell(x[0], x[1], autofill)){
        x.push(0);
        continue;
      }
      const cell = this.grid[x[0]][x[1]];
      const choices = Object.keys(cell.cChoices);
      let maxRarity = 0;
      for (let c of choices) {
        if (this.constrLetters[c]) {
          continue;
        }
        const rarity = exetLexicon.letterRarity(c);
        if (rarity > maxRarity) maxRarity = rarity;
      }
      x.push(maxRarity > 0 ? (maxRarity + 0.1 * Math.random()) : 0);
    }
    this.unfilled.sort((a, b) => a[3] == b[3] ? a[2] - b[2] : b[3] - a[3]);
  } else {
    this.unfilled.sort((a, b) => a[2] - b[2]);
  }
  this.scoreV /= 100;
  this.score += this.scoreV;

  const f = numLightCells - this.unfilled.length;
  const progressWeight = 30;
  this.scoreF = progressWeight * (f + boost) / 100;
  this.score += this.scoreF;
}

/**
 * Computes a score for this fill state, for choosing blocks/bars to add to a
 * grid: after refining the light choices, it rewards grids whose lights have
 * many candidates, and that can use preferred fills.
 */
ExetFillState.prototype.getScoreForGridding = function() {
  this.resetViability();
  for (let s = 0; s < 2; s++) {
    exet.refineLightChoices(this, 2000);
  }
  let numLights = 0;
  let numPrefLights = 0;
  let totalChoices = 0;
  const prefsCovered = new Set;
  for (const ci in this.clues) {
    const theClue = this.clues[ci];
    if (theClue.parentClueIndex) {
      continue;
    }
    numLights++;
    totalChoices += theClue.lChoices.length;
    let hasPrefs = false;
    for (const p of theClue.lChoices) {
      const absp = Math.abs(p);
      if (exet.preflexSet[absp]) {
        hasPrefs = true;
        prefsCovered.add(absp);
      } else {
        break;
      }
    }
    if (hasPrefs) numPrefLights++;
  }
  if (numLights == 0) return 0;
  let score = (totalChoices / (numLights * 100));  /** O(10) */
  if (numPrefLights > 0) {
    score += (prefsCovered.size + numPrefLights);  /** O(10) */
  }
  return score;
}

/**
 * Is [r,c] a cell to be counted for a constrained pangram?
 * autofill should be an ExetAutofill object.
 */
ExetFillState.prototype.pangramCell = function(r, c, autofill) {
  if (r < 0 || c < 0 || !autofill ||
      r >= this.gridHeight || c >= this.gridWidth) {
    return false;
  }
  const gridCell = this.grid[r][c];
  if (!gridCell.isLight) {
    return false;
  }
  if (autofill.pangramAll) {
    return true;
  }
  if (autofill.pangramCircled && gridCell.hasCircle) {
    return true;
  }
  let numLights = 0;
  if (gridCell.acrossClueLabel) numLights++;
  if (gridCell.downClueLabel) numLights++;
  if (gridCell.z3dClueLabel) numLights++;
  if (autofill.pangramChecked && numLights > 1) {
    return true;
  }
  if (autofill.pangramUnchecked && numLights == 1) {
    return true;
  }
  if (!autofill.pangramFirsts && !autofill.pangramLasts) {
    return false;
  }

  let firsts = [];
  if (gridCell.startsAcrossClue) firsts.push('A' + gridCell.startsClueLabel);
  if (gridCell.startsDownClue) firsts.push('D' + gridCell.startsClueLabel);
  if (gridCell.startsZ3dClue) firsts.push('Z' + gridCell.startsClueLabel);
  let lasts = [];
  if (autofill.pangramLasts || exet.tryReversals) {
    if (gridCell.endsAcrossClue) lasts.push('A' + gridCell.endsAcrossClue);
    if (gridCell.endsDownClue) lasts.push('D' + gridCell.endsDownClue);
    if (gridCell.endsZ3dClue) lasts.push('Z' + gridCell.endsZ3dClue);
  }
  if (exet.tryReversals &&
      (!autofill.pangramFirsts || !autofill.pangramLasts)) {
    const realFirsts = [];
    const revFirsts = [];
    for (const ci of firsts) {
      const clue = this.clues[ci];
      if (clue && clue.lChoices.length == 1 && clue.lChoices[0] < 0) {
        revFirsts.push(ci);
      } else {
        realFirsts.push(ci);
      }
    }
    const realLasts = [];
    const revLasts = [];
    for (const ci of lasts) {
      const clue = this.clues[ci];
      if (clue && clue.lChoices.length == 1 && clue.lChoices[0] < 0) {
        revLasts.push(ci);
      } else {
        realLasts.push(ci);
      }
    }
    firsts = realFirsts.concat(revLasts);
    lasts = realLasts.concat(revFirsts);
  }
  if (autofill.pangramFirsts && firsts.length > 0) {
    return true;
  }
  if (autofill.pangramLasts && lasts.length > 0) {
    return true;
  }
  return false;
}

ExetFillState.prototype.isFull = function() {
  return this.unfilled.length == 0;
}

ExetFillState.prototype.hash = function() {
  let fills = '';
  for (let i = 0; i < this.gridHeight; i++) {
    for (let j = 0; j < this.gridWidth; j++) {
      const gridCell = this.grid[i][j];
      if (!gridCell.isLight) continue;
      fills += gridCell.currLetter || '?';
    }
  }
  this.fills = fills;
  return exetLexicon.javaHash(fills);
}

ExetFillState.prototype.getCurrEntry = function(ci) {
  const cells = exet.puz.getAllCells(ci, this.clues);
  let entry = '';
  for (const cell of cells) {
    const gridCell = this.grid[cell[0]][cell[1]];
    entry += gridCell.currLetter;
  }
  return entry;
}

/**
 * Returns whether the grid has a "pattern of death": an unfilled cell where
 * the across and down lights would have to be the same word (their entries
 * are identical apart from that cell, and they have the same solution). A
 * word cannot be used twice, so such a cell can never be filled.
 */
ExetFillState.prototype.hasPatternOfDeath = function() {
  for (let i = 0; i < this.gridHeight; i++) {
    for (let j = 0; j < this.gridWidth; j++) {
      const gridCell = this.grid[i][j];
      if (!gridCell.isLight) continue;
      if (gridCell.currLetter != '?') continue;
      if (!gridCell.acrossClueLabel || !gridCell.downClueLabel) continue;
      let aci = exet.puz.getDirClueIndex('A', gridCell.acrossClueLabel);
      let dci = exet.puz.getDirClueIndex('D', gridCell.downClueLabel);
      console.assert(aci && dci, aci, dci);
      let ac = this.clues[aci];
      if (ac.parentClueIndex) {
        aci = ac.parentClueIndex;
        ac = this.clues[aci];
      }
      let dc = this.clues[dci];
      if (dc.parentClueIndex) {
        dci = dc.parentClueIndex;
        dc = this.clues[dci];
      }
      if (ac.solution != dc.solution) {
        continue;
      }
      const acEntry = this.getCurrEntry(aci);
      const dcEntry = this.getCurrEntry(dci);
      if (acEntry != dcEntry) {
        continue;
      }
      const loc = acEntry.indexOf('?');
      console.assert(loc >= 0, acEntry);
      if (acEntry.slice(0, loc).indexOf('?') >= 0 ||
          acEntry.slice(loc + 1).indexOf('?') >= 0) {
        continue;
      }
      /* Across and down solutions are identical, and have the
       * current cell as the only unfilled cell. This is not
       * fillable!
       */
      return true;
    }
  }
  return false;
}

/**
 * Returns whether light ci is completely determined in this fill state (either
 * already filled in the base grid, narrowed to a single lexicon choice, or
 * having every unfilled cell narrowed to a single letter choice).
 */
ExetFillState.prototype.isLightFilled = function(ci) {
  const theClue = this.clues[ci];
  if (!theClue || theClue.parentClueIndex || !theClue.solution) {
    return false;
  }
  if (theClue.solution.indexOf('?') < 0 || theClue.lChoices.length == 1) {
    return true;
  }
  const cells = exet.puz.getAllCells(ci, this.clues);
  for (const cell of cells) {
    const gridCell = this.grid[cell[0]][cell[1]];
    if (gridCell.solution == '?' && Object.keys(gridCell.cChoices).length != 1) {
      return false;
    }
  }
  return true;
}

/**
 * Returns whether light ci's top lexicon choice (which is its unique choice
 * when filled) belongs to the preferred-fills list.
 */
ExetFillState.prototype.isLightPreflex = function(ci) {
  const theClue = this.clues[ci];
  return !!(theClue && theClue.lChoices && theClue.lChoices.length > 0 &&
            exet.preflexSet[Math.abs(theClue.lChoices[0])]);
}

/**
 * Returns whether light ci still has at least one viable, unused preferred-fill
 * choice remaining in lChoices.
 */
ExetFillState.prototype.canUsePreflex = function(ci) {
  const theClue = this.clues[ci];
  if (!theClue || !theClue.lChoices) {
    return false;
  }
  for (const p of theClue.lChoices) {
    const absp = Math.abs(p);
    if (!exet.preflexSet[absp]) {
      return false;
    }
    if (!this.dontReuse.has(absp)) {
      return true;
    }
  }
  return false;
}

/**
 * Returns whether this fill state has a fully filled preferred-fill placement
 * whose symmetric light has a non-preferred fill (or has no remaining viable
 * preferred-fill choices).
 */
ExetFillState.prototype.hasAsymmetricPreflex = function(autofill) {
  if (exet.preflex.length == 0) {
    return false;
  }
  for (const ci in this.clues) {
    const theClue = this.clues[ci];
    if (theClue.parentClueIndex) continue;
    if (!this.isLightFilled(ci) || !this.isLightPreflex(ci)) continue;
    const symCi = autofill.symClue[ci];
    if (!symCi) {
      return true;
    }
    if (symCi == ci) {
      continue;
    }
    if (this.isLightFilled(symCi)) {
      if (!this.isLightPreflex(symCi)) {
        return true;
      }
    } else if (!this.canUsePreflex(symCi)) {
      return true;
    }
  }
  return false;
}

/**
 * Only set cChoice and lChoice in exet.fillState, so that
 * picked suggesstions can be shown in gray.
 */
ExetFillState.prototype.updateExetFill = function() {
  if (!this.viable) {
    return;
  }
  /** Reset exet.fillState to the puz state */
  exet.fillState = new ExetFillState(exet.puz);

  // Show light-fill suggestions from full lights.
  for (const ci in this.clues) {
    const lChoices = this.clues[ci].lChoices;
    if (lChoices.length != 1) {
      continue;
    }
    const theClue = exet.fillState.clues[ci];
    console.assert(theClue, ci);
    theClue.lChoices = lChoices.slice();
    theClue.lRejects = this.clues[ci].lRejects.slice();
  }
  // Show grid-cell suggestions.
  for (let row = 0; row < this.gridHeight; row++) {
    for (let col = 0; col < this.gridWidth; col++) {
      const gCell = this.grid[row][col];
      if (!gCell.isLight) {
        continue;
      }
      const exetCell = exet.fillState.grid[row][col];
      exetCell.viability = gCell.viability;
      const choices = gCell.cChoices;
      if (Object.keys(choices).length == 1) {
        exetCell.cChoices = { ...choices };
      }
    }
  }
  exet.updateViablots();
}

/**
 * Use the global "exet" to access the Exet object from ExetAutofill.
 */
class ExetAutofill {
  constructor() {
    this.id = exet.puz.id;
    this.candidates = [];
    this.beamWidth = 64;
    this.beam = new ExetDher(this.beamWidth);
    this.step = 0;
    this.numCells = exet.puz.gridWidth * exet.puz.gridHeight * exet.puz.layers3d;
    this.running = false;
    this.throttledTimer = null;
    this.lag = 200;
    this.msUsed = 0;
    this.status = 'None';
    this.boostPangram = false;
    this.loopForPangram = false;
    this.pangramAll = true;
    this.pangramCircled = false;
    this.pangramChecked = false;
    this.pangramUnchecked = false;
    this.pangramFirsts = false;
    this.pangramLasts = false;
    this.symPreflex = false;
    this.triedHashes = {};

    /** How many light choices do we consider for each light: */
    this.constrainerLimit = 2000;
    /** How many iterations of refineLightChoices to vet: */
    this.refinementSweeps = 2;
    /** How many loops to try to use preflex */
    this.priorityLoops = 20;

    const analysis = new ExetAnalysis(
        exet.puz.grid, exet.puz.gridWidth, exet.puz.gridHeight, exet.puz.layers3d);
    this.isSymmetric = analysis.isSymmetric();
    this.symClue = this.isSymmetric ? this.computeSymClues() : {};
    this.barred = analysis.numBars() > 0;
    this.doublyChecked = analysis.doublyCheckedOK(false);
    this.parityHasLightRow = [true, true];
    this.parityHasLightCol = [true, true];
    this.maybeChequered = analysis.unchesOK(false);
    if (this.maybeChequered) {
      analysis.getChequeredParity(this.parityHasLightRow, this.parityHasLightCol);
    }

    this.accept = document.getElementById("xet-autofill-accept");
    this.clear = document.getElementById("xet-autofill-clear");
    this.startstopButton = document.getElementById("xet-autofill-startstop");

    this.activeDiv = document.getElementById('xet-autofill-active');
    this.activeDivMsg = document.getElementById('xet-autofill-active-msg');

    this.clear.disabled = true;
    this.clear.addEventListener('click', e => {
      this.accept.disabled = true;
      this.clear.disabled = true;
      this.reset('Cleared');
      exet.resetViability();
      this.refreshDisplay();
      this.activeDiv.style.display = 'none';
    })
    this.accept.disabled = true;
    this.accept.addEventListener('click', e => {
      this.accept.disabled = true;
      this.clear.disabled = true;
      exet.acceptAll();
      this.activeDiv.style.display = 'none';
    })
    if (this.running) {
      this.startstopButton.innerText = 'Pause';
      this.startstopButton.className = 'xlv-button xet-pink-button';
    }
    this.startstopButton.addEventListener(
        'click', this.startstop.bind(this));

    this.beamWidthInp = document.getElementById(
        'xet-autofill-max-beam');
    this.beamWidthInp.value = this.beamWidth;

    this.pangramInp = document.getElementById(
        'xet-autofill-boost-pangram');
    this.pangramInp.checked = this.boostPangram;
    this.pangramLoopInp = document.getElementById(
        'xet-autofill-pangram-loop');
    this.pangramLoopInp.checked = this.loopForPangram;

    this.pangramDetails = document.getElementById(
        'xet-autofill-pangram-details');
    this.pangramAllInp = document.getElementById(
        'xet-autofill-pangram-all');
    this.pangramAllInp.checked = this.pangramAll;
    this.pangramCircledInp = document.getElementById(
        'xet-autofill-pangram-circled');
    this.pangramCircledInp.checked = this.pangramCircled;
    this.pangramCheckedInp = document.getElementById(
        'xet-autofill-pangram-checked');
    this.pangramCheckedInp.checked = this.pangramChecked;
    this.pangramUncheckedInp = document.getElementById(
        'xet-autofill-pangram-unchecked');
    this.pangramUncheckedInp.checked = this.pangramUnchecked;
    this.pangramFirstsInp = document.getElementById(
        'xet-autofill-pangram-firsts');
    this.pangramFirstsInp.checked = this.pangramFirsts;
    this.pangramLastsInp = document.getElementById(
        'xet-autofill-pangram-lasts');
    this.pangramLastsInp.checked = this.pangramLasts;
    /**
     * "All cells" is implied when no specific kind of cell is chosen, and
     * when both checked and unchecked cells are chosen.
     */
    const pangramAllIsImplied = () => {
      return (!this.pangramCircledInp.checked &&
              !this.pangramCheckedInp.checked &&
              !this.pangramUncheckedInp.checked &&
              !this.pangramFirstsInp.checked &&
              !this.pangramLastsInp.checked) ||
             (this.pangramCheckedInp.checked &&
              this.pangramUncheckedInp.checked);
    };
    const pangramOptionsSanitizer = (e) => {
      this.pangramAllInp.checked = pangramAllIsImplied();
    };
    for (const elt of [this.pangramCircledInp,
                     this.pangramCheckedInp,
                     this.pangramUncheckedInp,
                     this.pangramFirstsInp,
                     this.pangramLastsInp]) {
      elt.addEventListener('change', pangramOptionsSanitizer);
    }
    this.pangramAllInp.addEventListener('change', (e) => {
      if (this.pangramAllInp.checked) {
        this.pangramCircledInp.checked = false;
        this.pangramCheckedInp.checked = false;
        this.pangramUncheckedInp.checked = false;
        this.pangramFirstsInp.checked = false;
        this.pangramLastsInp.checked = false;
      } else {
        this.pangramAllInp.checked = pangramAllIsImplied();
      }
    });

    this.stepSpan = document.getElementById('xet-autofill-step');
    this.stepSpan.innerText = this.step;

    this.statusSpan = document.getElementById('xet-autofill-status');
    this.statusSpan.innerHTML = this.status;

    this.timeSpan = document.getElementById('xet-autofill-time');
    this.speedSpan = document.getElementById('xet-autofill-speed');

    this.currBeamSpan = document.getElementById('xet-autofill-curr-beam');
    this.currBeamSpan.innerText = this.beam.limit();

    this.scoreSpan = document.getElementById('xet-autofill-score');
    this.scoreVSpan = document.getElementById('xet-autofill-score-v');
    this.scorePSpan = document.getElementById('xet-autofill-score-p');
    this.scoreFSpan = document.getElementById('xet-autofill-score-f');

    this.tryReversalsSpan = document.getElementById(
        'xet-autofill-try-reversals');
    this.reversalsSpan = document.getElementById('xet-autofill-reversals');

    this.preflexTotalSpan = document.getElementById(
        'xet-autofill-preflex-total');
    this.preflexUsedSpan = document.getElementById(
        'xet-autofill-preflex-used');
    this.symPreflexDiv = document.getElementById(
        'xet-autofill-sym-preflex-div');
    this.symPreflexInp = document.getElementById(
        'xet-autofill-sym-preflex');
    this.symPreflexInp.checked = this.symPreflex;
    this.updateSymPreflexOption();

    this.pangramSpan = document.getElementById('xet-autofill-letters');
    this.pangramConstrSpan = document.getElementById(
        'xet-autofill-pangram-cletters');
    this.pangramConstrSpan.style.display = 'none';
    this.isPangram = document.getElementById('xet-is-pangram');

    this.refreshDisplay();
  }

  /**
   * Returns the HTML of the Autofill panel (buttons, options, and the status
   * display). Its elements are looked up by the constructor.
   */
  static getUI() {
    return `
          <div title="Try to autofill the remaining grid"
            class="xet-dropdown-item" id="xet-autofill">Autofill
            <div id="xet-autofill-active">
              <span id="xet-autofill-active-msg"></span>
            </div>
            <div class="xet-dropdown-submenu xet-autofill-panel">
              <div>
                <button id="xet-autofill-startstop"
                    class="xlv-button">Start</button>
                <button id="xet-autofill-accept" style="float:right"
                  title="Accept autofill suggestions"
                  class="xlv-button">Accept</button>
                <button id="xet-autofill-clear" style="float:right"
                  title="Stop the autofill and clear all its suggestions"
                  class="xlv-button">Clear</button>
              </div>
              <hr>
              <div title="Increasing this may make the algorithm slower but may improve its success rate"
                  class="xet-pdiv">
                Beam search width:
                <input id="xet-autofill-max-beam"
                    name="xet-autofill-max-beam"
                    value="64" type="text" size="4" maxlength="4"
                    style="padding:0;margin:0">
                </input>
              </div>
              <div class="xet-pdiv">
                Try to find a pangram:
                <input id="xet-autofill-boost-pangram"
                    name="xet-autofill-boost-pangram" value="pangram"
                    type="checkbox">
                </input>
                &nbsp;
                <span title="Keep looping until the desired pangram is found (or until failure)">
                  <span class="xet-small">Loop until pangram?</span>
                  <input id="xet-autofill-pangram-loop"
                      name="xet-autofill-pangram-loop" value="pangram-loop"
                      type="checkbox">
                  </input>
                </span>
              </div>
              <div class="xet-pdiv">
                <details id="xet-autofill-pangram-details">
                  <summary>Try to constrain pangram to these cells:</summary>
                  <table>
                    <tr>
                      <td>
                        <input id="xet-autofill-pangram-all"
                            name="xet-autofill-pangram-all"
                            value="pangram-all" type="checkbox">
                        </input>
                        All
                      </td>
                      <td>&nbsp;</td>
                      <td>
                        <input id="xet-autofill-pangram-checked"
                            name="xet-autofill-pangram-checked"
                            value="pangram-checked" type="checkbox">
                        </input>
                        Checked
                      </td>
                      <td>&nbsp;</td>
                      <td>
                        <input id="xet-autofill-pangram-unchecked"
                            name="xet-autofill-pangram-unchecked"
                            value="pangram-unchecked" type="checkbox">
                        </input>
                        Unchecked
                      </td>
                    </tr>
                    <tr>
                      <td>
                        <input id="xet-autofill-pangram-circled"
                            name="xet-autofill-pangram-circled"
                            value="pangram-circled" type="checkbox">
                        </input>
                        Circled
                      </td>
                      <td>&nbsp;</td>
                      <td>
                        <input id="xet-autofill-pangram-firsts"
                            name="xet-autofill-pangram-firsts"
                            value="pangram-firsts" type="checkbox">
                        </input>
                        Starts
                      </td>
                      <td>&nbsp;</td>
                      <td>
                        <input id="xet-autofill-pangram-lasts"
                            name="xet-autofill-pangram-lasts"
                            value="pangram-lasts" type="checkbox">
                        </input>
                        Ends
                      </td>
                    </tr>
                  </table>
                </details>
              </div>
              <hr>
              <div class="xet-pdiv" title="The number of 'preferred fills' entries currently used.">
                Preferred fills used: <span
                  id="xet-autofill-preflex-used">0</span> of <span
                  id="xet-autofill-preflex-total"
                  >${exet.preflex.length}</span>
              </div>
              <div class="xet-pdiv" id="xet-autofill-sym-preflex-div"
                  title="Disallow candidates where a preferred fill has a non-preferred fill in its symmetric light">
                Place preferred fills symmetrically:
                <input id="xet-autofill-sym-preflex"
                    name="xet-autofill-sym-preflex" value="sym-preflex"
                    type="checkbox">
                </input>
              </div>
              <hr>
              <div class="xet-pdiv" title="You can edit the list of ` +
                  `preferred fills by clicking on the 'Set preferred ` +
                  `fills' button on the Exet panel. You can edit the list of undesired fills, ` +
                  `by clicking on the 'Set fill exclusions' button. You can also ` +
                  `restrict fills by a popularity cutoff, allow/` +
                  `disallow proper nouns, stem-dupes, and reversals from the Exet tab.">
                <div class="xet-pdiv"></div>
                <div>
                Trying reversals: <span
                    id="xet-autofill-try-reversals">${exet.tryReversals ?
                          "allowed" : "disallowed"}</span>
                  (<span id="xet-autofill-reversals">0</span> reversed)
                </div>
              </div>
              <div class="xet-pdiv">
                Letters used: <span id="xet-autofill-letters">0</span>
                <span id="xet-autofill-pangram-cletters">(0 in pangram cells)</span>
                of ${exetLexicon.letters.length}
              </div>
              <hr>
              <div class="xet-pdiv">
                Step: <span id="xet-autofill-step"></span>
              </div>
              <div class="xet-pdiv">
                Score: <span id="xet-autofill-score">0.00</span>
                <span style="font-size:12px">
                (<span id="xet-autofill-score-v">0.00</span> viab +
                <span id="xet-autofill-score-p">0.00</span> popu +
                <span id="xet-autofill-score-f">0.00</span> full)
                </span>
              </div>
              <div class="xet-pdiv">
                Time taken: <span id="xet-autofill-time">--</span> ms
                (<span id="xet-autofill-speed">--</span> ms/step)
              </div>
              <div class="xet-pdiv">
                Beam size: <span id="xet-autofill-curr-beam"></span>
                 &nbsp;
              </div>
              <div class="xet-pdiv">
                Last status: <span id="xet-autofill-status"></span>
              </div>
              <hr>
              <div class="xet-pdiv xet-blue" id="xet-is-pangram"
                  style="display:none">
                Pangram!
              </div>
            </div>
          </div>
    `;
  }

  reset(status, longStatus='') {
    this.beam = new ExetDher(this.beamWidth);
    this.step = 0;
    this.msUsed = 0;
    this.triedHashes = {};
    this.status = status;
    this.statusSpan.innerHTML = longStatus || status;
    if (!this.running) {
      return;
    }
    if (this.throttledTimer) {
      clearTimeout(this.throttledTimer);
      this.throttledTimer = null;
    }
    this.activeDivMsg.innerHTML = status;
    this.running = false;
    exet.updateSweepInd();
    this.startstopButton.innerText = 'Start';
    this.startstopButton.className = 'xlv-button';
  }

  /**
   * Called on a new ExetAutofill that replaces one that was running. The
   * crossword was rebuilt, which aborted that run, so say so in the status.
   */
  noteAborted() {
    this.status = 'Aborted';
    this.statusSpan.innerHTML = 'Aborted (the crossword was changed)';
  }

  /**
   * Handler of the Start/Pause button: starts autofill (from the state of the
   * grid, applying the options) or pauses it if it is running.
   */
  startstop() {
    if (!this.running) {
      if (exet.puz.numCellsToFill == exet.puz.numCellsFilled) {
        alert('The grid is already full');
        return;
      }
      const beamWidth = parseInt(this.beamWidthInp.value);
      if (isNaN(beamWidth) || beamWidth <= 0) {
        this.beamWidthInp.value = this.beamWidth;
      } else {
        this.beamWidth = beamWidth;
        this.beam.relimit(beamWidth);
      }
      this.boostPangram = this.pangramInp.checked;
      this.loopForPangram = this.pangramLoopInp.checked;
      this.pangramAll = this.pangramAllInp.checked;
      this.pangramCircled = this.pangramCircledInp.checked;
      this.pangramChecked = this.pangramCheckedInp.checked;
      this.pangramUnchecked = this.pangramUncheckedInp.checked;
      this.pangramFirsts = this.pangramFirstsInp.checked;
      this.pangramLasts = this.pangramLastsInp.checked;
      this.symPreflex =
          this.isSymmetric && exet.preflex.length > 0 &&
          this.symPreflexInp.checked;
      // If resuming a paused run with symmetric preferred fills enabled, drop
      // any queued beam candidates that violate symmetry. If none survive,
      // clear triedHashes so the fresh restart below can re-explore states.
      if (this.symPreflex && this.beam.size() > 0) {
        const filtered = new ExetDher(this.beamWidth);
        while (this.beam.size() > 0) {
          const c = this.beam.pop(true);
          if (!c.hasAsymmetricPreflex(this)) {
            filtered.add(c);
          }
        }
        this.beam = filtered;
        this.currBeamSpan.innerText = this.beam.size();
        if (this.beam.size() == 0) {
          this.triedHashes = {};
        }
      }

      if (this.beam.size() == 0) {
        const candidate = new ExetFillState(exet.fillState);
        for (let s = 0; s < this.refinementSweeps && candidate.viable; s++) {
          if (!exet.refineLightChoices(candidate, this.constrainerLimit)) break;
        }
        candidate.setScore(this);
        if (!candidate.viable) {
          alert('Autofill will not work on the current grid. Perhaps retry ' +
                'after clearing some constraining lights or modifying the grid?');
          return;
        }
        if (this.symPreflex && candidate.hasAsymmetricPreflex(this)) {
          alert('Cannot place preferred fills symmetrically on the current grid ' +
                '(an existing preferred fill lacks a symmetric preferred-fill match).');
          return;
        }
        this.priorityClues = this.getPriorityClues(candidate);
        this.priorityLoop = 0;
        this.beam.add(candidate);
        this.currBeamSpan.innerText = this.beam.size();
      }
      if (exet.viabilityUpdateTimer) {
        clearTimeout(exet.viabilityUpdateTimer);
        exet.viabilityUpdateTimer = null;
      }

      this.reshowSettings();
      this.running = true;
      this.status = 'Running';
      this.accept.disabled = true;
      this.clear.disabled = true;
      exet.sweepIndicator.className = 'xet-sweeping-animated';
      this.startstopButton.innerText = 'Pause';
      this.startstopButton.className = 'xlv-button xet-pink-button';

      if (this.throttledTimer) {
        clearTimeout(this.throttledTimer);
      }
      this.throttledTimer = setTimeout(() => {
        this.beamSearchStep();
      }, this.lag);
    } else {
      this.running = false;
      exet.updateSweepInd();
      this.startstopButton.innerText = 'Start';
      this.startstopButton.className = 'xlv-button';
      this.status = 'Paused';
      this.accept.disabled = false;
      this.clear.disabled = false;
      clearTimeout(this.throttledTimer);
      this.throttledTimer = null;
    }
    this.statusSpan.innerHTML = this.status;
    this.activeDivMsg.innerHTML = this.status;
    this.activeDiv.style.display = 'block';
  }

  /**
   * Enables or disables the "Place preferred fills symmetrically" checkbox and
   * updates its tooltip based on grid symmetry and whether preferred fills exist.
   */
  updateSymPreflexOption() {
    if (!this.isSymmetric) {
      this.symPreflexInp.disabled = true;
      this.symPreflexDiv.title = 'Disabled because the grid is not symmetric';
    } else if (exet.preflex.length == 0) {
      this.symPreflexInp.disabled = true;
      this.symPreflexDiv.title =
          'Disabled because no preferred fills have been set';
    } else {
      this.symPreflexInp.disabled = false;
      this.symPreflexDiv.title =
          'Disallow candidates where a preferred fill has a non-preferred ' +
          'fill in its symmetric light';
    }
  }

  reshowSettings() {
    this.preflexTotalSpan.innerText = exet.preflex.length;
    this.tryReversalsSpan.innerText = exet.tryReversals ?
        "allowed" : "disallowed";
    this.updateSymPreflexOption();
  }

  /**
   * Updates the Autofill panel (scores, letters used, preferred fills used,
   * reversals, and so on) for the best candidate in the beam, and shows that
   * candidate's choices in gray on the grid.
   */
  refreshDisplay() {
    this.pangramConstrSpan.style.display =
        this.pangramAll ? 'none' : '';
    this.isPangram.style.display = 'none';

    let candidate = this.beam.peep(true);
    if (!candidate) {
      candidate = new ExetFillState(exet.fillState);
      candidate.setScore(this);
    }
    this.pangramDetails.open = this.boostPangram && !this.pangramAll;
    this.preflexUsedSpan.innerText = candidate.preflexUsed.size;
    this.pangramSpan.innerText = candidate.numLettersUsed;
    this.pangramConstrSpan.innerText =
        `(${candidate.numConstrLetters} in pangram cells)`;
    if (candidate.numLettersUsed == exetLexicon.letters.length) {
      let isPangram = 'Pangram!';
      if (!this.pangramAll &&
          candidate.numConstrLetters == exetLexicon.letters.length) {
        isPangram = 'Pangram <i>with</i> constraints!';;
      }
      this.isPangram.innerHTML = isPangram;
      this.isPangram.style.display = '';
    }
    this.scoreSpan.innerText = candidate.score.toFixed(2);
    this.scoreVSpan.innerText = candidate.scoreV.toFixed(2);
    this.scorePSpan.innerText = candidate.scoreP.toFixed(2);
    this.scoreFSpan.innerText = candidate.scoreF.toFixed(2);
    this.reversalsSpan.innerText = candidate.reversals;
  }

  /**
   * Builds a map from each top-level clue index to the clue index of its
   * 180-degree rotationally symmetric counterpart (including self-symmetric
   * lights).
   */
  computeSymClues() {
    const keyOf = (cells) =>
        cells.map(([r, c]) => `${r},${c}`).sort().join(';');
    const cellsToCi = {};
    for (const ci in exet.puz.clues) {
      if (exet.puz.clues[ci].parentClueIndex) continue;
      cellsToCi[keyOf(exet.puz.getAllCells(ci))] = ci;
    }
    const symClue = {};
    for (const ci in exet.puz.clues) {
      if (exet.puz.clues[ci].parentClueIndex) continue;
      const symCells = exet.puz.getAllCells(ci).map(
          ([r, c]) => exet.getSym(r, c, '.'));
      const symCi = cellsToCi[keyOf(symCells)];
      if (symCi) {
        symClue[ci] = symCi;
      }
    }
    return symClue;
  }

  getPriorityClues(fillState) {
    const pclues = [];
    if (exet.preflex.length == 0) {
      return pclues;
    }
    for (const ci in fillState.clues) {
      const theClue = fillState.clues[ci];
      if (theClue.parentClueIndex) continue;
      if (theClue.solution.indexOf('?') < 0) continue;
      if (this.symPreflex) {
        const symCi = this.symClue[ci];
        if (!symCi) continue;
        if (symCi != ci && fillState.isLightFilled(symCi) &&
            !fillState.isLightPreflex(symCi)) {
          continue;
        }
      }
      if (exet.preflexByLen[theClue.enumLen]) {
        const toTry = {};
        for (const idx of exet.preflexByLen[theClue.enumLen]) {
          toTry[idx] = true;
        }
        pclues.push([ci, toTry]);
      }
    }
    exet.shuffle(pclues);
    return pclues;
  }

  maybeAddCandidate(candidate) {
    if (!candidate.viable) return false;
    const h = candidate.hash();
    if (this.triedHashes[h]) {
      return false;
    }
    this.triedHashes[h] = true;
    if (candidate.hasPatternOfDeath()) {
      return false;
    }
    if (this.symPreflex && candidate.hasAsymmetricPreflex(this)) {
      return false;
    }
    this.beam.add(candidate);
    return true;
  }

  /**
   * One step of the beam search: takes the best candidate out of the beam,
   * and adds its refinements to the beam. A refinement fills one unfilled
   * cell with one of its choices (preferring more constrained cells;
   * randomized). Before the main loop, it first tries to fit the preferred-
   * fills entries.
   */
  addChildren() {
    if (this.priorityClues.length > 0 &&
        this.priorityLoop < this.priorityLoops) {
      /**
       * We're still doing the first phase of trying to fit the
       * preflex entries.
       */
      this.autofillPriorityClues();
      ++this.priorityLoop;
      return;
    }
    if (this.beam.size() == 0) {
      return;
    }
    const candidate = this.beam.pop(true);
    if (!candidate || !candidate.unfilled || candidate.unfilled.length == 0) {
      return;
    }

    // Try filling up to "toAdd" cells from the top few
    let toAdd = 1;
    const cellChoices = [];
    if (this.boostPangram &&
        candidate.numConstrLetters < exetLexicon.letters.length) {
      /** prioritize the pangram, pick the top-priority cell */
      cellChoices.push(0);
      toAdd = 0;
    }
    const cellIndexLimit = Math.min(candidate.unfilled.length, 4);
    for (let i = 0; i < toAdd; i++) {
      let cellIndex = Math.floor(Math.random() * cellIndexLimit);
      if (!cellChoices.includes(cellIndex)) {
        cellChoices.push(cellIndex);
      }
    }
    let numChildren = 0;
    const maxChildren = 50;
    for (let cellIndex of cellChoices) {
      const row = candidate.unfilled[cellIndex][0];
      const col = candidate.unfilled[cellIndex][1];
      const cell = candidate.grid[row][col];
      const choices = Object.keys(cell.cChoices);
      for (let c of choices) {
        const child = new ExetFillState(candidate);
        const childCell = child.grid[row][col];
        childCell.cChoices = {};
        childCell.cChoices[c] = true;
        childCell.currLetter = c;
        for (let s = 0; s < this.refinementSweeps && child.viable; s++) {
          if (!exet.refineLightChoices(child, this.constrainerLimit)) break;
        }
        if (child.viable) {;
          child.setScore(this);
          if (this.maybeAddCandidate(child)) {
            if (++numChildren >= maxChildren) {
              break;
            }
          }
        }
      }
      if (numChildren >= maxChildren) {
        break;
      }
    }
    return;
  }

  /**
   * Places lexicon entry p into light ci of fillState and refines light
   * choices.
   */
  placeChoiceInState(fillState, ci, p) {
    const cells = exet.puz.getAllCells(ci, fillState.clues);
    const entry = exetLexicon.getLex(p);
    const key = exetLexicon.lexkey(entry);
    if (p < 0) key.reverse();
    fillState.clues[ci].lChoices = [p];
    fillState.clues[ci].lRejects = [];
    for (let j = 0; j < cells.length; j++) {
      const row = cells[j][0];
      const col = cells[j][1];
      const cell = fillState.grid[row][col];
      const c = key[j];
      cell.cChoices = {};
      cell.cChoices[c] = true;
      cell.currLetter = c;
    }
    for (let s = 0; s < this.refinementSweeps && fillState.viable; s++) {
      if (!exet.refineLightChoices(fillState, this.constrainerLimit)) break;
    }
  }

  /**
   * Returns a shuffled array of viable, unused preferred-lexicon choices for
   * light ci in fillState. If allowedSet is given, only choices whose
   * Math.abs(p) is in allowedSet are included.
   */
  getShuffledPreflexChoices(fillState, ci, usedP, allowedSet=null) {
    const choices = [];
    for (const p of fillState.clues[ci].lChoices) {
      const absp = Math.abs(p);
      // Preferred entries are sorted to the front of lChoices.
      if (!exet.preflexSet[absp]) break;
      if ((!allowedSet || allowedSet[absp]) &&
          !usedP[absp] && !fillState.dontReuse.has(absp)) {
        choices.push(p);
      }
    }
    exet.shuffle(choices);
    return choices;
  }

  /**
   * Attempts to place a preferred entry from toTry into light ci (and, when
   * symCi != ci and unfilled, a matching preferred entry into its symmetric
   * counterpart symCi) while keeping fillState viable and free of asymmetric
   * preferred fills.
   * - toTry: map of positive lexicon indices (Math.abs(p) -> true) allowed for
   *   light ci (typically the preferred entries matching ci's length).
   * - usedP: map of positive lexicon indices (Math.abs(p) -> true) already
   *   placed in this candidate; updated in place with placed entry index(es)
   *   on success.
   * Returns the updated ExetFillState on success, or null if no valid
   * placement was found within a bounded number of random trials.
   */
  tryPlaceSymmetricPreflex(fillState, ci, symCi, toTry, usedP) {
    const maxTries = 5;
    const pChoices = this.getShuffledPreflexChoices(
        fillState, ci, usedP, toTry);
    for (let ti = 0; ti < Math.min(pChoices.length, maxTries); ti++) {
      const p = pChoices[ti];
      const trial = new ExetFillState(fillState);
      this.placeChoiceInState(trial, ci, p);
      if (!trial.viable) continue;
      if (symCi == ci || trial.isLightFilled(symCi)) {
        if ((symCi == ci || trial.isLightPreflex(symCi)) &&
            !trial.hasAsymmetricPreflex(this)) {
          usedP[Math.abs(p)] = true;
          return trial;
        }
        continue;
      }
      const symChoices = this.getShuffledPreflexChoices(trial, symCi, usedP);
      for (let si = 0; si < Math.min(symChoices.length, maxTries); si++) {
        const q = symChoices[si];
        const trial2 = new ExetFillState(trial);
        this.placeChoiceInState(trial2, symCi, q);
        if (trial2.viable && !trial2.hasAsymmetricPreflex(this)) {
          usedP[Math.abs(p)] = true;
          usedP[Math.abs(q)] = true;
          return trial2;
        }
      }
    }
    return null;
  }

  /**
   * Add a candidate to the beam that starts with the base and
   * adds as many preflexes as possible, in random order.
   */
  autofillPriorityClues() {
    if (this.priorityClues.length == 0) {
      return;
    }
    const usedP = {};
    let child = new ExetFillState(exet.fillState);
    const priClueIndices = {};
    const ciToPriIdx = {};
    for (let i = 0; i < this.priorityClues.length; i++) {
      priClueIndices[i] = true;
      ciToPriIdx[this.priorityClues[i][0]] = i;
    }
    while (child.viable) {
      const rem = Object.keys(priClueIndices);
      if (rem.length == 0) {
        break;
      }
      const ki = Math.floor(Math.random() * rem.length);
      const idx = rem[ki];
      delete priClueIndices[idx];
      const ciToTry = this.priorityClues[idx];
      const ci = ciToTry[0];
      const theClue = child.clues[ci];
      if (!theClue || !theClue.lChoices || !theClue.lChoices.length) {
        continue;
      }
      const toTry = ciToTry[1];
      if (!this.symPreflex) {
        const numChoices = theClue.lChoices.length;
        for (let i = 0; i < numChoices; i++) {
          const p = theClue.lChoices[i];
          if (toTry[p] && !usedP[p]) {
            this.placeChoiceInState(child, ci, p);
            usedP[p] = true;
            break;
          }
        }
        continue;
      }
      const symCi = this.symClue[ci];
      if (!symCi) continue;
      if (symCi != ci && ciToPriIdx.hasOwnProperty(symCi)) {
        delete priClueIndices[ciToPriIdx[symCi]];
      }
      const next = this.tryPlaceSymmetricPreflex(
          child, ci, symCi, toTry, usedP);
      // If next is null (no viable symmetric placement found for this pair),
      // leave child unchanged and continue trying the remaining priority clues.
      if (next) {
        child = next;
      }
    }
    for (let s = 0; s < this.refinementSweeps && child.viable; s++) {
      if (!exet.refineLightChoices(child, this.constrainerLimit)) break;
    }
    if (child.viable) {
      child.setScore(this);
      this.maybeAddCandidate(child);
    }
  }

  /**
   * Does one step of autofill (see addChildren()), updates the display, and
   * decides whether autofill has succeeded, failed, or should continue (by
   * scheduling the next step).
   */
  beamSearchStep() {
    if (!this.running) {
      return;
    }
    if (this.throttledTimer) {
      clearTimeout(this.throttledTimer);
    }
    if (this.beam.size() == 0) {
      return;
    }
    const startTS = Date.now();
    this.throttledTimer = null;
    this.step++;
    this.stepSpan.innerText = this.step;
    this.addChildren();
    this.currBeamSpan.innerText = this.beam.size();

    this.msUsed += (Date.now()- startTS);
    this.timeSpan.innerText = this.msUsed;
    this.speedSpan.innerText = (this.msUsed / this.step).toFixed(0);
    this.refreshDisplay();

    const best = (this.step > (this.numCells * 3)) ? null : this.beam.peep(true);
    if (best) {
      best.updateExetFill();
      if (best.isFull()) {
        if (this.boostPangram &&
            best.numConstrLetters != exetLexicon.letters.length &&
            this.loopForPangram) {
          this.accept.disabled = true;
          this.clear.disabled = true;
          this.reset('Running', 'Looping for pangram');
          exet.resetViability();
          this.startstop();
        } else {
          this.accept.disabled = false;
          this.clear.disabled = false;
          this.reset('Succeeded!');
        }
      } else {
        this.throttledTimer = setTimeout(() => {
          exet.autofill.beamSearchStep();
        }, this.lag);
      }
    } else {
      this.accept.disabled = true;
      this.clear.disabled = true;
      this.reset('Failed',
                 '<span class="xet-red">Failed.</span> ' +
                 '<span class="xet-small-action">Do try again; if failure ' +
                 'persists, try lowering min popularity score or ' +
                 'increasing beam width</span>');
      exet.resetViability();
      this.refreshDisplay();
    }
  }
};
