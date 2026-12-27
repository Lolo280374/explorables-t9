// (c) Loners can Make Software
// licensed under MIT

(function () {
    var qBox = document.getElementById('q-box');
    var tBox = document.getElementById('t-box');
    var qKb = document.getElementById('qwerty-kb');
    var tKb = document.getElementById('t9-kb');
    var tDisplay = document.getElementById('t9-display');

    if (!qBox || !tBox || !qKb || !tKb) {
        return;
    }

    // block other entries from using the text box
    qBox.readOnly = true;
    tBox.readOnly = true;

    function typeInto(input, text) {
        input.value += text;
        input.scrollLeft = input.scrollWidth;
    }

    function backspace(input) {
        input.value = input.value.slice(0, -1);
        input.scrollLeft = input.scrollWidth;
    }

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) {
            node.className = className;
        }
        if (text !== undefined) {
            node.textContent = text;
        }
        return node;
    }

    function makeButton(className, ariaLabel, onPress) {
        var btn = el('button', 'key' + (className ? ' ' + className : ''));
        btn.type = 'button';
        btn.setAttribute('aria-label', ariaLabel);
        btn.addEventListener('click', onPress);
        return btn;
    }

    // QWERTY keyboard
    var qCaps = false;
    var qShiftBtn = null;
    var qLetterKeys = [];

    function qLetterLabel(ch) {
        return qCaps ? ch.toUpperCase() : ch;
    }

    function toggleQCaps() {
        qCaps = !qCaps;
        qLetterKeys.forEach(function (item) {
            var label = qLetterLabel(item.ch);
            item.btn.textContent = label;
            item.btn.setAttribute('aria-label', 'Letter ' + label);
        });
        if (qShiftBtn) {
            qShiftBtn.classList.toggle('is-active', qCaps);
            qShiftBtn.setAttribute('aria-pressed', String(qCaps));
        }
    }

    function buildQwerty() {
        var layout = [
            ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
            ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
            ['@shift', 'z', 'x', 'c', 'v', 'b', 'n', 'm', '@backspace'],
            ['@space', '.', ',', '?', '!']
        ];

        layout.forEach(function (rowTokens) {
            var row = el('span', 'kb-row');
            rowTokens.forEach(function (token) {
                var btn;
                if (token === '@shift') {
                    btn = makeButton('key-fn', 'Shift (capitals)', toggleQCaps);
                    btn.textContent = '\u21E7';
                    btn.setAttribute('aria-pressed', 'false');
                    qShiftBtn = btn;
                } else if (token === '@backspace') {
                    btn = makeButton('key-fn key-backspace', 'Backspace', function () {
                        backspace(qBox);
                    });
                    btn.textContent = '\u232B';
                } else if (token === '@space') {
                    btn = makeButton('key-space', 'Space', function () {
                        typeInto(qBox, ' ');
                    });
                    btn.textContent = 'space';
                } else if (/^[a-z]$/.test(token)) {
                    btn = makeButton('', 'Letter ' + token, function () {
                        typeInto(qBox, qLetterLabel(token));
                    });
                    btn.textContent = qLetterLabel(token);
                    qLetterKeys.push({ btn: btn, ch: token });
                } else {
                    btn = makeButton('', 'Symbol ' + token, function () {
                        typeInto(qBox, token);
                    });
                    btn.textContent = token;
                }
                row.appendChild(btn);
            });
            qKb.appendChild(row);
        });
    }

    // T9 keyboard example
    var t9Caps = false;
    var t9ShiftBtn = null;
    var pending = null;
    var pendingTimer = null;
    var T9_CYCLE_MS = 900;

    function updateT9Display() {
        if (!tDisplay) {
            return;
        }
        tDisplay.textContent = pending ? pending.key + ' \u00B7 ' + pending.char : '\u2014';
    }

    function clearPendingTimer() {
        if (pendingTimer) {
            clearTimeout(pendingTimer);
            pendingTimer = null;
        }
    }

    function finalizePending() {
        clearPendingTimer();
        pending = null;
        updateT9Display();
    }

    function t9Char(chars, index) {
        var ch = chars[index];
        return t9Caps ? ch.toUpperCase() : ch;
    }

    function pressT9Cycle(key, chars) {
        if (pending && pending.key === key) {
            pending.index = (pending.index + 1) % chars.length;
            pending.char = t9Char(chars, pending.index);
            tBox.value = tBox.value.slice(0, -1) + pending.char;
        } else {
            clearPendingTimer();
            pending = { key: key, index: 0, char: t9Char(chars, 0) };
            typeInto(tBox, pending.char);
        }
        pendingTimer = setTimeout(finalizePending, T9_CYCLE_MS);
        updateT9Display();
    }

    function pressT9Space() {
        finalizePending();
        typeInto(tBox, ' ');
    }

    function pressT9Backspace() {
        finalizePending();
        backspace(tBox);
    }

    function toggleT9Caps() {
        finalizePending();
        t9Caps = !t9Caps;
        if (t9ShiftBtn) {
            t9ShiftBtn.classList.toggle('is-active', t9Caps);
            t9ShiftBtn.setAttribute('aria-pressed', String(t9Caps));
        }
    }

    function buildT9() {
        var layout = [
            [
                { digit: '1', letters: '.,?!', chars: ['.', ',', '?', '!', "'"] },
                { digit: '2', letters: 'abc', chars: ['a', 'b', 'c'] },
                { digit: '3', letters: 'def', chars: ['d', 'e', 'f'] },
                { fn: 'backspace' }
            ],
            [
                { digit: '4', letters: 'ghi', chars: ['g', 'h', 'i'] },
                { digit: '5', letters: 'jkl', chars: ['j', 'k', 'l'] },
                { digit: '6', letters: 'mno', chars: ['m', 'n', 'o'] },
                { fn: 'shift' }
            ],
            [
                { digit: '7', letters: 'pqrs', chars: ['p', 'q', 'r', 's'] },
                { digit: '8', letters: 'tuv', chars: ['t', 'u', 'v'] },
                { digit: '9', letters: 'wxyz', chars: ['w', 'x', 'y', 'z'] },
                { fn: 'space' }
            ]
        ];

        layout.forEach(function (rowDefs) {
            var row = el('span', 'kb-row');
            rowDefs.forEach(function (def) {
                var btn;
                if (def.fn === 'backspace') {
                    btn = makeButton('t9-key key-fn', 'Backspace', pressT9Backspace);
                    btn.appendChild(el('span', 't9-digit', '\u232B'));
                } else if (def.fn === 'shift') {
                    btn = makeButton('t9-key key-fn', 'Shift (capitals)', toggleT9Caps);
                    btn.appendChild(el('span', 't9-digit', '\u21E7'));
                    btn.setAttribute('aria-pressed', 'false');
                    t9ShiftBtn = btn;
                } else if (def.fn === 'space') {
                    btn = makeButton('t9-key', 'Key 0 (space)', pressT9Space);
                    btn.appendChild(el('span', 't9-digit', '0'));
                    btn.appendChild(el('span', 't9-letters', 'space'));
                } else {
                    btn = makeButton('t9-key', 'Key ' + def.digit + ' (' + def.letters + ')', (function (d) {
                        return function () {
                            pressT9Cycle(d.digit, d.chars);
                        };
                    })(def));
                    btn.appendChild(el('span', 't9-digit', def.digit));
                    btn.appendChild(el('span', 't9-letters', def.letters));
                }
                row.appendChild(btn);
            });
            tKb.appendChild(row);
        });
    }

    buildQwerty();
    buildT9();
    updateT9Display();
})();

// japanese t9 keyboard feature
(function () {
    var jpBox = document.getElementById('jp-box');
    var jpKb = document.getElementById('jp-kb');

    if (!jpBox || !jpKb) {
        return;
    }

    // block other entries
    jpBox.readOnly = true;

    var JP_DIRS = ['center', 'left', 'up', 'right', 'down'];

    var KANA = {
        a: {
            hira: ['あ', 'い', 'う', 'え', 'お'],
            kata: ['ア', 'イ', 'ウ', 'エ', 'オ']
        },
        ka: {
            hira: ['か', 'き', 'く', 'け', 'こ'],
            kata: ['カ', 'キ', 'ク', 'ケ', 'コ']
        },
        sa: {
            hira: ['さ', 'し', 'す', 'せ', 'そ'],
            kata: ['サ', 'シ', 'ス', 'セ', 'ソ']
        },
        ta: {
            hira: ['た', 'ち', 'つ', 'て', 'と'],
            kata: ['タ', 'チ', 'ツ', 'テ', 'ト']
        },
        na: {
            hira: ['な', 'に', 'ぬ', 'ね', 'の'],
            kata: ['ナ', 'ニ', 'ヌ', 'ネ', 'ノ']
        },
        ha: {
            hira: ['は', 'ひ', 'ふ', 'へ', 'ほ'],
            kata: ['ハ', 'ヒ', 'フ', 'ヘ', 'ホ']
        },
        ma: {
            hira: ['ま', 'み', 'む', 'め', 'も'],
            kata: ['マ', 'ミ', 'ム', 'メ', 'モ']
        },
        ya: {
            hira: ['や', '「', 'ゆ', '」', 'よ'],
            kata: ['ヤ', '「', 'ユ', '」', 'ヨ']
        },
        ra: {
            hira: ['ら', 'り', 'る', 'れ', 'ろ'],
            kata: ['ラ', 'リ', 'ル', 'レ', 'ロ']
        },
        wa: {
            hira: ['わ', 'を', 'ん', 'ー', '〜'],
            kata: ['ワ', 'ヲ', 'ン', 'ー', '〜']
        },
        punct: {
            hira: ['、', '。', '？', '！', '…'],
            kata: ['、', '。', '？', '！', '…']
        }
    };

    var SMALL = {
        'あ': 'ぁ', 'い': 'ぃ', 'う': 'ぅ', 'え': 'ぇ', 'お': 'ぉ',
        'つ': 'っ', 'や': 'ゃ', 'ゆ': 'ゅ', 'よ': 'ょ', 'わ': 'ゎ',
        'ア': 'ァ', 'イ': 'ィ', 'ウ': 'ゥ', 'エ': 'ェ', 'オ': 'ォ',
        'ツ': 'ッ', 'ヤ': 'ャ', 'ユ': 'ュ', 'ヨ': 'ョ', 'ワ': 'ヮ',
        'カ': 'ヵ', 'ケ': 'ヶ'
    };

    var DAKUTEN = {
        'う': 'ゔ', 'か': 'が', 'き': 'ぎ', 'く': 'ぐ', 'け': 'げ', 'こ': 'ご',
        'さ': 'ざ', 'し': 'じ', 'す': 'ず', 'せ': 'ぜ', 'そ': 'ぞ',
        'た': 'だ', 'ち': 'ぢ', 'つ': 'づ', 'て': 'で', 'と': 'ど',
        'は': 'ば', 'ひ': 'び', 'ふ': 'ぶ', 'へ': 'べ', 'ほ': 'ぼ',
        'ア': 'ヴ', 'カ': 'ガ', 'キ': 'ギ', 'ク': 'グ', 'ケ': 'ゲ', 'コ': 'ゴ',
        'サ': 'ザ', 'シ': 'ジ', 'ス': 'ズ', 'セ': 'ゼ', 'ソ': 'ゾ',
        'タ': 'ダ', 'チ': 'ヂ', 'ツ': 'ヅ', 'テ': 'デ', 'ト': 'ド',
        'ハ': 'バ', 'ヒ': 'ビ', 'フ': 'ブ', 'ヘ': 'ベ', 'ホ': 'ボ'
    };

    var HANDAKUTEN = {
        'は': 'ぱ', 'ひ': 'ぴ', 'ふ': 'ぷ', 'へ': 'ぺ', 'ほ': 'ぽ',
        'ハ': 'パ', 'ヒ': 'ピ', 'フ': 'プ', 'ヘ': 'ペ', 'ホ': 'ポ'
    };

    var NEXT_FORM = {};

    function addFormGroup(base) {
        if (NEXT_FORM[base]) {
            return;
        }
        var forms = [base];
        if (SMALL[base]) {
            forms.push(SMALL[base]);
        }
        if (DAKUTEN[base]) {
            forms.push(DAKUTEN[base]);
        }
        if (HANDAKUTEN[base]) {
            forms.push(HANDAKUTEN[base]);
        }
        if (forms.length < 2) {
            return;
        }
        forms.forEach(function (form, i) {
            NEXT_FORM[form] = forms[(i + 1) % forms.length];
        });
    }

    Object.keys(KANA).forEach(function (id) {
        ['hira', 'kata'].forEach(function (script) {
            KANA[id][script].forEach(function (ch) {
                addFormGroup(ch);
            });
        });
    });

    function dakutenOf(ch) {
        if (DAKUTEN[ch]) {
            return DAKUTEN[ch];
        }
        for (var base in HANDAKUTEN) {
            if (HANDAKUTEN[base] === ch && DAKUTEN[base]) {
                return DAKUTEN[base];
            }
        }
        return ch;
    }

    function handakutenOf(ch) {
        if (HANDAKUTEN[ch]) {
            return HANDAKUTEN[ch];
        }
        for (var base in HANDAKUTEN) {
            if (DAKUTEN[base] === ch) {
                return HANDAKUTEN[base];
            }
        }
        return ch;
    }

    function smallOf(ch) {
        if (SMALL[ch]) {
            return SMALL[ch];
        }
        for (var base in SMALL) {
            if (SMALL[base] === ch) {
                return base;
            }
        }
        return ch;
    }

    function el(tag, className, text) {
        var node = document.createElement(tag);
        if (className) {
            node.className = className;
        }
        if (text !== undefined) {
            node.textContent = text;
        }
        return node;
    }

    function makeButton(extraClass, ariaLabel) {
        var btn = el('button', 'key' + (extraClass ? ' ' + extraClass : ''));
        btn.type = 'button';
        btn.setAttribute('aria-label', ariaLabel);
        return btn;
    }

    var jpCursor = 0;
    var jpScript = 'hira';
    var undoStack = [];
    var activeFlick = null;
    var kanaKeys = [];
    var modifierBtn = null;
    var modifierSpans = null;
    var kanaPage = null;
    var symPage = null;

    function prevCharStart(str, index) {
        if (index <= 0) {
            return 0;
        }
        var code = str.charCodeAt(index - 1);
        if (code >= 0xDC00 && code <= 0xDFFF && index >= 2) {
            var high = str.charCodeAt(index - 2);
            if (high >= 0xD800 && high <= 0xDBFF) {
                return index - 2;
            }
        }
        return index - 1;
    }

    function nextCharEnd(str, index) {
        if (index >= str.length) {
            return str.length;
        }
        var code = str.charCodeAt(index);
        if (code >= 0xD800 && code <= 0xDBFF && index + 1 < str.length) {
            return index + 2;
        }
        return index + 1;
    }

    function pushUndo() {
        undoStack.push({ value: jpBox.value, cursor: jpCursor });
        if (undoStack.length > 100) {
            undoStack.shift();
        }
    }

    function syncBox() {
        try {
            jpBox.focus({ preventScroll: true });
        } catch (err) {
            jpBox.focus();
        }
        if (typeof jpBox.setSelectionRange === 'function') {
            try {
                jpBox.setSelectionRange(jpCursor, jpCursor);
            } catch (err) {
                // nothing shall happen
            }
        }
    }

    function charBeforeCursor() {
        if (jpCursor <= 0) {
            return '';
        }
        var start = prevCharStart(jpBox.value, jpCursor);
        return jpBox.value.slice(start, jpCursor);
    }

    function insertText(text) {
        if (!text) {
            return;
        }
        pushUndo();
        jpBox.value = jpBox.value.slice(0, jpCursor) + text + jpBox.value.slice(jpCursor);
        jpCursor += text.length;
        syncBox();
        updateModifierKey();
    }

    function deleteBefore() {
        if (jpCursor <= 0) {
            return;
        }
        pushUndo();
        var start = prevCharStart(jpBox.value, jpCursor);
        jpBox.value = jpBox.value.slice(0, start) + jpBox.value.slice(jpCursor);
        jpCursor = start;
        syncBox();
        updateModifierKey();
    }

    function replaceBefore(newChar) {
        if (jpCursor <= 0 || !newChar) {
            return;
        }
        var start = prevCharStart(jpBox.value, jpCursor);
        if (jpBox.value.slice(start, jpCursor) === newChar) {
            return;
        }
        pushUndo();
        jpBox.value = jpBox.value.slice(0, start) + newChar + jpBox.value.slice(jpCursor);
        jpCursor = start + newChar.length;
        syncBox();
        updateModifierKey();
    }

    function undo() {
        if (!undoStack.length) {
            return;
        }
        var prev = undoStack.pop();
        jpBox.value = prev.value;
        jpCursor = Math.min(prev.cursor, jpBox.value.length);
        syncBox();
        updateModifierKey();
    }

    function moveCursor(delta) {
        if (delta < 0) {
            jpCursor = prevCharStart(jpBox.value, jpCursor);
        } else if (delta > 0) {
            jpCursor = nextCharEnd(jpBox.value, jpCursor);
        }
        syncBox();
        updateModifierKey();
    }

    function space() {
        insertText('\u3000');
    }

    function enter() {
        jpBox.blur();
    }

    function updateKanaLabels() {
        kanaKeys.forEach(function (item) {
            JP_DIRS.forEach(function (dir, i) {
                item.spans[dir].textContent = item.def[jpScript][i];
            });
            var chars = item.def[jpScript];
            item.btn.setAttribute('aria-label',
                chars[0] + ' (center ' + chars[0] +
                ', left ' + chars[1] +
                ', up ' + chars[2] +
                ', right ' + chars[3] +
                ', down ' + chars[4] + ')');
        });
    }

    function toggleScript() {
        jpScript = jpScript === 'hira' ? 'kata' : 'hira';
        updateKanaLabels();
        updateModifierKey();
    }

    function modifierActive() {
        var ch = charBeforeCursor();
        return !!(ch && NEXT_FORM[ch]);
    }

    function updateModifierKey() {
        if (!modifierBtn) {
            return;
        }
        if (modifierActive()) {
            modifierBtn.classList.add('is-modifier');
            modifierBtn.setAttribute('aria-label', 'Small kana, dakuten, handakuten');
            modifierSpans.center.textContent = '小';
            modifierSpans.left.textContent = '゛';
            modifierSpans.right.textContent = '゜';
            modifierSpans.up.textContent = '';
            modifierSpans.down.textContent = '';
        } else {
            modifierBtn.classList.remove('is-modifier');
            modifierBtn.setAttribute('aria-label', 'Switch hiragana and katakana');
            modifierSpans.center.textContent = jpScript === 'kata' ? 'アa' : 'あa';
            modifierSpans.left.textContent = '';
            modifierSpans.right.textContent = '';
            modifierSpans.up.textContent = '';
            modifierSpans.down.textContent = '';
        }
    }

    function onModifierSelect(dir) {
        var ch = charBeforeCursor();
        if (!NEXT_FORM[ch]) {
            if (dir === 'center') {
                toggleScript();
            }
            return;
        }
        if (dir === 'center' || dir === 'down') {
            replaceBefore(NEXT_FORM[ch]);
        } else if (dir === 'left') {
            replaceBefore(dakutenOf(ch));
        } else if (dir === 'right') {
            replaceBefore(handakutenOf(ch));
        } else if (dir === 'up') {
            replaceBefore(smallOf(ch));
        }
    }

    function flickDirection(dx, dy) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) {
            return 'center';
        }
        if (Math.abs(dx) >= Math.abs(dy)) {
            return dx < 0 ? 'left' : 'right';
        }
        return dy < 0 ? 'up' : 'down';
    }

    function attachFlick(btn, onSelect) {
        btn.addEventListener('pointerdown', function (e) {
            if (e.pointerType === 'mouse' && e.button !== 0) {
                return;
            }
            e.preventDefault();
            activeFlick = {
                btn: btn,
                pointerId: e.pointerId,
                startX: e.clientX,
                startY: e.clientY,
                dir: 'center',
                onSelect: onSelect
            };
            try {
                btn.setPointerCapture(e.pointerId);
            } catch (err) {
                // nothing again
            }
            btn.dataset.dir = 'center';
        });

        btn.addEventListener('pointermove', function (e) {
            var state = activeFlick;
            if (!state || state.btn !== btn || state.pointerId !== e.pointerId) {
                return;
            }
            var dir = flickDirection(e.clientX - state.startX, e.clientY - state.startY);
            if (dir !== state.dir) {
                state.dir = dir;
                btn.dataset.dir = dir;
            }
        });

        function finish(e, cancelled) {
            var state = activeFlick;
            if (!state || state.btn !== btn || state.pointerId !== e.pointerId) {
                return;
            }
            activeFlick = null;
            btn.dataset.dir = '';
            try {
                btn.releasePointerCapture(e.pointerId);
            } catch (err) {
                // nothing
            }
            if (!cancelled) {
                e.preventDefault();
                state.onSelect(state.dir);
            }
        }

        btn.addEventListener('pointerup', function (e) {
            finish(e, false);
        });
        btn.addEventListener('pointercancel', function (e) {
            finish(e, true);
        });
        btn.addEventListener('lostpointercapture', function (e) {
            if (activeFlick && activeFlick.btn === btn && activeFlick.pointerId === e.pointerId) {
                activeFlick = null;
                btn.dataset.dir = '';
            }
        });

        btn.addEventListener('click', function (e) {
            if (e.detail === 0) {
                onSelect('center');
            }
        });
    }

    function createKanaKey(id) {
        var def = KANA[id];
        var btn = makeButton('jp-key', '');
        btn.dataset.kana = id;
        var spans = {};
        JP_DIRS.forEach(function (dir, i) {
            var span = el('span', dir === 'center' ? 'jp-center' : 'jp-sub jp-' + dir, def[jpScript][i]);
            spans[dir] = span;
            btn.appendChild(span);
        });
        kanaKeys.push({ btn: btn, spans: spans, def: def });
        attachFlick(btn, function (dir) {
            insertText(def[jpScript][JP_DIRS.indexOf(dir)]);
        });
        return btn;
    }

    function createModifierKey() {
        var btn = makeButton('jp-key jp-modifier', 'Switch hiragana and katakana');
        modifierSpans = {};
        JP_DIRS.forEach(function (dir) {
            var span = el('span', dir === 'center' ? 'jp-center' : 'jp-sub jp-' + dir, '');
            modifierSpans[dir] = span;
            btn.appendChild(span);
        });
        modifierBtn = btn;
        attachFlick(btn, onModifierSelect);
        return btn;
    }

    function makeActionKey(label, ariaLabel, extraClass, onClick) {
        var btn = makeButton('key-fn' + (extraClass ? ' ' + extraClass : ''), ariaLabel);
        btn.textContent = label;
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            onClick();
        });
        return btn;
    }

    function makePlainKey(label, ariaLabel, onClick) {
        var btn = makeButton('jp-plain', ariaLabel);
        btn.textContent = label;
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            onClick();
        });
        return btn;
    }

    function makeDigitKey(digit) {
        return makePlainKey(digit, 'Number ' + digit, function () {
            insertText(digit);
        });
    }

    function showSymbols() {
        kanaPage.classList.add('is-hidden');
        symPage.classList.remove('is-hidden');
    }

    function showKana() {
        symPage.classList.add('is-hidden');
        kanaPage.classList.remove('is-hidden');
        updateModifierKey();
    }

    // make the keyboard UI
    kanaPage = el('span', 'jp-page jp-page-kana');

    kanaPage.appendChild(makeActionKey('↶', 'undo', 'jp-fn-icon', undo));
    kanaPage.appendChild(createKanaKey('a'));
    kanaPage.appendChild(createKanaKey('ka'));
    kanaPage.appendChild(createKanaKey('sa'));
    kanaPage.appendChild(makeActionKey('⌫', 'backspace', 'jp-fn-icon', deleteBefore));

    kanaPage.appendChild(makeActionKey('◀', 'move cursor left', '', function () { moveCursor(-1); }));
    kanaPage.appendChild(createKanaKey('ta'));
    kanaPage.appendChild(createKanaKey('na'));
    kanaPage.appendChild(createKanaKey('ha'));
    kanaPage.appendChild(makeActionKey('▶', 'move cursor right', '', function () { moveCursor(1); }));

    kanaPage.appendChild(makeActionKey('123', 'numbers and symbols', 'jp-fn-small', showSymbols));
    kanaPage.appendChild(createKanaKey('ma'));
    kanaPage.appendChild(createKanaKey('ya'));
    kanaPage.appendChild(createKanaKey('ra'));
    kanaPage.appendChild(makeActionKey('␣', 'space', 'jp-fn-icon jp-space', space));

    kanaPage.appendChild(createModifierKey());
    kanaPage.appendChild(makeActionKey('🌐︎', 'switch hiragana and katakana', '', toggleScript));
    kanaPage.appendChild(createKanaKey('wa'));
    kanaPage.appendChild(createKanaKey('punct'));
    kanaPage.appendChild(makeActionKey('→', 'enter', 'jp-fn-icon', enter));

    symPage = el('span', 'jp-page jp-page-sym is-hidden');

    symPage.appendChild(makeActionKey('あいう', 'back to kana', 'jp-fn-small', showKana));
    symPage.appendChild(makeDigitKey('1'));
    symPage.appendChild(makeDigitKey('2'));
    symPage.appendChild(makeDigitKey('3'));
    symPage.appendChild(makeActionKey('⌫', 'backspace', 'jp-fn-icon', deleteBefore));

    symPage.appendChild(makeActionKey('◀', 'move cursor left', '', function () { moveCursor(-1); }));
    symPage.appendChild(makeDigitKey('4'));
    symPage.appendChild(makeDigitKey('5'));
    symPage.appendChild(makeDigitKey('6'));
    symPage.appendChild(makeActionKey('▶', 'move cursor right', '', function () { moveCursor(1); }));

    symPage.appendChild(makeActionKey('☻', 'insert emoji', 'jp-emoji', function () { insertText('☻'); }));
    symPage.appendChild(makeDigitKey('7'));
    symPage.appendChild(makeDigitKey('8'));
    symPage.appendChild(makeDigitKey('9'));
    symPage.appendChild(makeActionKey('␣', 'space', 'jp-fn-icon jp-space', space));

    symPage.appendChild(makeActionKey('あa', 'switch hiragana and katakana', 'jp-fn-small', toggleScript));
    symPage.appendChild(makeActionKey('🌐︎', 'switch hiragana and katakana', '', toggleScript));
    symPage.appendChild(makeDigitKey('0'));
    symPage.appendChild(createKanaKey('punct'));
    symPage.appendChild(makeActionKey('→', 'enter', 'jp-fn-icon', enter));

    jpKb.appendChild(kanaPage);
    jpKb.appendChild(symPage);

    jpBox.addEventListener('click', function () {
        if (typeof jpBox.selectionStart === 'number') {
            jpCursor = jpBox.selectionStart;
            updateModifierKey();
        }
    });
    jpBox.addEventListener('keyup', function (e) {
        if (e.key && e.key.indexOf('Arrow') === 0 && typeof jpBox.selectionStart === 'number') {
            jpCursor = jpBox.selectionStart;
            updateModifierKey();
        }
    });

    updateKanaLabels();
    updateModifierKey();
})();