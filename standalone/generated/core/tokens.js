"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.metrics = metrics;
exports.chunks = chunks;
exports.approximateCount = approximateCount;
exports.tokenize = tokenize;
exports.cost = cost;
exports.money = money;
const errors_1 = require("./errors");
function metrics(text) { const words = typeof Intl.Segmenter !== 'undefined' ? Array.from(new Intl.Segmenter(undefined, { granularity: 'word' }).segment(text)).filter(p => p.isWordLike).length : (text.match(/[\p{L}\p{N}]+/gu) || []).length; return { words, characters: Array.from(text).length, bytes: new TextEncoder().encode(text).length }; }
// Unicode-safe display heuristic. This is NOT a model tokenizer and has no IDs.
function chunks(text) {
    // Illustrative segmentation: preserve all characters and group leading spaces
    // with following pieces. This is not a vocabulary-based model tokenizer.
    const result = [];
    const graphemes = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    const kind = (g) => /^\s+$/u.test(g) ? 'space' : /^[\p{Script=Latin}][\p{Script=Latin}\p{M}]*$/u.test(g) ? 'latin' : /^[0-9]$/u.test(g) ? 'digit' : 'other';
    let run = [], type = '', pending = '';
    const emit = (piece) => { if (!piece)
        return; result.push(pending + piece); pending = ''; };
    const flush = (next) => {
        if (!run.length)
            return;
        if (type === 'space') {
            // Only attach a single trailing ASCII space when more text follows.
            if (next && run.at(-1) === ' ') {
                run.pop();
                for (let i = 0; i < run.length; i += 8)
                    emit(run.slice(i, i + 8).join(''));
                pending = ' ';
            }
            else
                for (let i = 0; i < run.length; i += 8)
                    emit(run.slice(i, i + 8).join(''));
        }
        else if (type === 'latin') {
            const size = run.length <= 7 ? run.length : 5;
            for (let i = 0; i < run.length; i += size)
                emit(run.slice(i, i + size).join(''));
        }
        else if (type === 'digit') {
            for (let i = 0; i < run.length; i += 3)
                emit(run.slice(i, i + 3).join(''));
        }
        else
            for (const g of run)
                emit(g);
        run = [];
    };
    for (const { segment } of graphemes.segment(text)) {
        const k = kind(segment);
        if (k !== type) {
            flush(k);
            type = k;
        }
        run.push(segment);
    }
    flush('');
    if (pending)
        result.push(pending);
    return result;
}
function approximateCount(text) { return chunks(text).length; }
async function tokenize(text, model, resolver) { const meta = metrics(text), encoder = model.encoding && resolver ? await resolver(model.encoding) : null; if (encoder) {
    const ids = encoder.encode(text);
    return { ...meta, count: ids.length, ratio: meta.words ? ids.length / meta.words : null, method: 'exact', encoding: model.encoding, segments: ids.slice(0, 2000).map((id, index) => ({ id, index, text: encoder.decode([id]) })), note: 'Exact plain-text encoding count, not full API billing usage. Display limited to 2,000 tokens. Tokens may split UTF-8 characters; replacement glyphs in individual chips do not change the count.' };
} const parts = chunks(text); return { ...meta, count: parts.length, ratio: meta.words ? parts.length / meta.words : null, method: 'approximate', encoding: null, segments: parts.slice(0, 2000).map((part, index) => ({ text: part, index, id: null })), note: model.encoding ? 'Approximate word-aware estimate, not model token IDs. English short words and preceding spaces are grouped; code and other languages may differ. Install the optional offline tokenizer library for exact supported encodings.' : 'Approximate word-aware estimate: no verified tokenizer mapping for this model. Chunks are illustrative and counts may differ substantially, especially for code and non-Latin text.' }; }
function cost(model, input, output, requests = 1, days = 30) { for (const n of [input, output, requests, days])
    if (!Number.isFinite(n) || n < 0 || n > 1e12)
        throw new errors_1.AppError(400, 'Counts must be finite non-negative numbers.'); const tier = !!model.threshold && input > model.threshold; const a = model.inputRate === null ? null : input / 1e6 * model.inputRate * (tier ? model.inputMultiplier || 1 : 1), b = model.outputRate === null ? null : output / 1e6 * model.outputRate * (tier ? model.outputMultiplier || 1 : 1), total = a === null || b === null ? null : a + b; return { input: a, output: b, total, daily: total === null ? null : total * requests, monthly: total === null ? null : total * requests * days, tier }; }
function money(n) { return n === null ? 'Not verified' : '$' + n.toLocaleString('en-US', { minimumFractionDigits: n >= 1 ? 2 : 4, maximumFractionDigits: 6 }); }
