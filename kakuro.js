"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DIFFICULTIES = void 0;
exports.generateKakuro = generateKakuro;
exports.checkKakuroWin = checkKakuroWin;
exports.getKakuroConflicts = getKakuroConflicts;
exports.DIFFICULTIES = {
    easy: { size: 5 },
    medium: { size: 7 },
    hard: { size: 9 },
    extreme: { size: 11 },
};
var TEMPLATES = {
    easy: [
        [
            '00000',
            '01110',
            '01111',
            '01111',
            '00110'
        ],
        [
            '00000',
            '01100',
            '01110',
            '00111',
            '00011'
        ],
        [
            '00000',
            '01111',
            '01111',
            '01100',
            '01100'
        ]
    ],
    medium: [
        [
            '0000000',
            '0110110',
            '0111110',
            '0011100',
            '0111110',
            '0110110',
            '0000000'
        ],
        [
            '0000000',
            '0111110',
            '0111110',
            '0110110',
            '0111110',
            '0111110',
            '0000000'
        ],
        [
            '0000000',
            '0111000',
            '0111100',
            '0111110',
            '0011110',
            '0001110',
            '0000000'
        ]
    ],
    hard: [
        [
            '000000000',
            '011111110',
            '011111110',
            '011000110',
            '011000110',
            '011000110',
            '011111110',
            '011111110',
            '000000000'
        ],
        [
            '000000000',
            '011101110',
            '011111110',
            '011101110',
            '001111100',
            '011101110',
            '011111110',
            '011101110',
            '000000000'
        ],
        [
            '000000000',
            '001111100',
            '001111100',
            '011111110',
            '011111110',
            '011111110',
            '001111100',
            '001111100',
            '000000000'
        ]
    ],
    extreme: [
        [
            '00000000000',
            '01111111110',
            '01111111110',
            '01110001110',
            '01110001110',
            '01110001110',
            '01110001110',
            '01110001110',
            '01111111110',
            '01111111110',
            '00000000000'
        ],
        [
            '00000000000',
            '00111111100',
            '00111111100',
            '01111111110',
            '01111011110',
            '01111011110',
            '01111011110',
            '01111111110',
            '00111111100',
            '00111111100',
            '00000000000'
        ],
        [
            '00000000000',
            '01111011110',
            '01111011110',
            '01111011110',
            '01111111110',
            '00001110000',
            '01111111110',
            '01111011110',
            '01111011110',
            '01111011110',
            '00000000000'
        ]
    ]
};
function fillGrid(layout, size) {
    var values = Array(size).fill(0).map(function () { return Array(size).fill(0); });
    var whiteCells = [];
    for (var r = 1; r < size; r++) {
        for (var c = 1; c < size; c++) {
            if (layout[r][c])
                whiteCells.push({ r: r, c: c });
        }
    }
    function isValid(r, c, v) {
        var curC = c - 1;
        while (curC > 0 && layout[r][curC]) {
            if (values[r][curC] === v)
                return false;
            curC--;
        }
        curC = c + 1;
        while (curC < size && layout[r][curC]) {
            if (values[r][curC] === v)
                return false;
            curC++;
        }
        var curR = r - 1;
        while (curR > 0 && layout[curR][c]) {
            if (values[curR][c] === v)
                return false;
            curR--;
        }
        curR = r + 1;
        while (curR < size && layout[curR][c]) {
            if (values[curR][c] === v)
                return false;
            curR++;
        }
        return true;
    }
    var iterations = 0;
    function backtrack(idx) {
        if (idx === whiteCells.length)
            return true;
        if (iterations > 100000)
            return false;
        var _a = whiteCells[idx], r = _a.r, c = _a.c;
        var nums = [1, 2, 3, 4, 5, 6, 7, 8, 9].sort(function () { return Math.random() - 0.5; });
        for (var _i = 0, nums_1 = nums; _i < nums_1.length; _i++) {
            var n = nums_1[_i];
            if (isValid(r, c, n)) {
                values[r][c] = n;
                iterations++;
                if (backtrack(idx + 1))
                    return true;
                values[r][c] = 0;
            }
        }
        return false;
    }
    var success = backtrack(0);
    return success ? values : [];
}
function generateKakuro(difficulty) {
    var diffLower = difficulty.toLowerCase();
    var size = (exports.DIFFICULTIES[diffLower] || exports.DIFFICULTIES.medium).size;
    var templates = TEMPLATES[diffLower] || TEMPLATES.medium;
    var template = templates[Math.floor(Math.random() * templates.length)];
    var layout = Array(size).fill(0).map(function () { return Array(size).fill(false); });
    for (var r = 0; r < size; r++) {
        for (var c = 0; c < size; c++) {
            if (template[r][c] === '1') {
                layout[r][c] = true;
            }
        }
    }
    var values = [];
    while (true) {
        values = fillGrid(layout, size);
        if (values.length > 0)
            break;
    }
    var grid = Array(size).fill(null).map(function () { return Array(size).fill(null); });
    for (var r = 0; r < size; r++) {
        for (var c = 0; c < size; c++) {
            if (layout[r][c]) {
                grid[r][c] = { type: 'white', value: null };
            }
            else {
                var downSum = null;
                if (r + 1 < size && layout[r + 1][c]) {
                    downSum = 0;
                    var cur = r + 1;
                    while (cur < size && layout[cur][c]) {
                        downSum += values[cur][c];
                        cur++;
                    }
                }
                var rightSum = null;
                if (c + 1 < size && layout[r][c + 1]) {
                    rightSum = 0;
                    var cur = c + 1;
                    while (cur < size && layout[r][cur]) {
                        rightSum += values[r][cur];
                        cur++;
                    }
                }
                grid[r][c] = { type: 'black', down: downSum, right: rightSum };
            }
        }
    }
    return { grid: grid, width: size, height: size };
}
function checkKakuroWin(grid) {
    // Check if all white cells are filled and satisfy sums without duplicates
    for (var r = 0; r < grid.length; r++) {
        for (var c = 0; c < grid[r].length; c++) {
            var cell = grid[r][c];
            if (cell.type === 'white') {
                if (cell.value === null || cell.value === 0)
                    return false;
            }
            else if (cell.type === 'black') {
                if (cell.right !== null) {
                    var sum = 0;
                    var seen = new Set();
                    var cur = c + 1;
                    while (cur < grid[r].length && grid[r][cur].type === 'white') {
                        var v = grid[r][cur].value;
                        if (!v)
                            return false;
                        if (seen.has(v))
                            return false;
                        seen.add(v);
                        sum += v;
                        cur++;
                    }
                    if (sum !== cell.right)
                        return false;
                }
                if (cell.down !== null) {
                    var sum = 0;
                    var seen = new Set();
                    var cur = r + 1;
                    while (cur < grid.length && grid[cur][c].type === 'white') {
                        var v = grid[cur][c].value;
                        if (!v)
                            return false;
                        if (seen.has(v))
                            return false;
                        seen.add(v);
                        sum += v;
                        cur++;
                    }
                    if (sum !== cell.down)
                        return false;
                }
            }
        }
    }
    return true;
}
// Get conflicting cells to highlight them
function getKakuroConflicts(grid) {
    var conflicts = new Set();
    for (var r = 0; r < grid.length; r++) {
        for (var c = 0; c < grid[r].length; c++) {
            var cell = grid[r][c];
            if (cell.type === 'black') {
                if (cell.right !== null) {
                    var sum = 0;
                    var seen = new Map();
                    var cur = c + 1;
                    var allFilled = true;
                    var runCells = [];
                    while (cur < grid[r].length && grid[r][cur].type === 'white') {
                        var v = grid[r][cur].value;
                        var pos = "".concat(r, ",").concat(cur);
                        runCells.push(pos);
                        if (v) {
                            sum += v;
                            if (!seen.has(v))
                                seen.set(v, []);
                            seen.get(v).push(pos);
                        }
                        else {
                            allFilled = false;
                        }
                        cur++;
                    }
                    for (var _i = 0, _a = seen.entries(); _i < _a.length; _i++) {
                        var _b = _a[_i], v = _b[0], positions = _b[1];
                        if (positions.length > 1) {
                            positions.forEach(function (p) { return conflicts.add(p); });
                        }
                    }
                    if (allFilled && sum !== cell.right) {
                        runCells.forEach(function (p) { return conflicts.add(p); });
                    }
                    else if (sum > cell.right) {
                        runCells.forEach(function (p) { return conflicts.add(p); });
                    }
                }
                if (cell.down !== null) {
                    var sum = 0;
                    var seen = new Map();
                    var cur = r + 1;
                    var allFilled = true;
                    var runCells = [];
                    while (cur < grid.length && grid[cur][c].type === 'white') {
                        var v = grid[cur][c].value;
                        var pos = "".concat(cur, ",").concat(c);
                        runCells.push(pos);
                        if (v) {
                            sum += v;
                            if (!seen.has(v))
                                seen.set(v, []);
                            seen.get(v).push(pos);
                        }
                        else {
                            allFilled = false;
                        }
                        cur++;
                    }
                    for (var _c = 0, _d = seen.entries(); _c < _d.length; _c++) {
                        var _e = _d[_c], v = _e[0], positions = _e[1];
                        if (positions.length > 1) {
                            positions.forEach(function (p) { return conflicts.add(p); });
                        }
                    }
                    if (allFilled && sum !== cell.down) {
                        runCells.forEach(function (p) { return conflicts.add(p); });
                    }
                    else if (sum > cell.down) {
                        runCells.forEach(function (p) { return conflicts.add(p); });
                    }
                }
            }
        }
    }
    return conflicts;
}
