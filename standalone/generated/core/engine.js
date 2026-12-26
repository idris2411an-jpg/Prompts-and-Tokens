"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.object = object;
exports.text = text;
exports.choice = choice;
exports.numeric = numeric;
exports.prompts = prompts;
exports.options = options;
exports.generate = generate;
exports.transform = transform;
exports.merge = merge;
exports.evaluate = evaluate;
exports.recommend = recommend;
const catalog_1 = require("./catalog");
const errors_1 = require("./errors");
const tokens_1 = require("./tokens");
const local_language_1 = require("./local-language");
const local_profiles_1 = require("./local-profiles");
function object(v) { if (!v || typeof v !== 'object' || Array.isArray(v))
    throw new errors_1.AppError(400, 'Expected an object.'); return v; }
function text(v, max = 24000, required = false) { if (v === undefined && !required)
    return ''; if (typeof v !== 'string' || v.length > max || (required && !v.trim()))
    throw new errors_1.AppError(400, `Expected ${required ? 'nonempty ' : ''}text up to ${max} characters.`); return v; }
function choice(v, values, fallback) { if (v === undefined)
    return fallback; if (typeof v !== 'string' || !values.includes(v))
    throw new errors_1.AppError(400, 'Invalid option.'); return v; }
function numeric(v, min, max, fallback) { if (v === undefined)
    return fallback; if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max)
    throw new errors_1.AppError(400, `Expected a number from ${min} to ${max}.`); return v; }
function prompts(v) { if (!Array.isArray(v) || v.length < 2 || v.length > 4)
    throw new errors_1.AppError(400, 'Provide two to four prompts.'); return v.map(p => text(p, 24000, true)); }
function options(v) { const b = object(v), o = { ...catalog_1.defaultOptions }; o.idea = text(b.idea, 12000, true).trim(); o.category = choice(b.category, catalog_1.categories, 'Custom'); o.mode = choice(b.mode, catalog_1.modes, 'Professional'); for (const k of ['target', 'purpose', 'audience', 'tone', 'format', 'complexity', 'length', 'requirements', 'constraints', 'language'])
    if (b[k] !== undefined)
        o[k] = text(b[k], k === 'requirements' || k === 'constraints' ? 4000 : 300); if (b.alternatives !== undefined && ![1, 3].includes(b.alternatives))
    throw new errors_1.AppError(400, 'Choose one or three alternatives.'); o.alternatives = b.alternatives === 3 ? 3 : 1; return o; }
function generate(o) {
    const clean = (0, local_language_1.polish)(o.idea, true), { profile, detected } = (0, local_profiles_1.profileFor)(clean.text, o.category);
    const compact = ['Quick', 'Token-efficient'].includes(o.mode);
    const context = [o.target !== 'General purpose' && `Target: ${o.target}`, o.purpose && `Purpose: ${o.purpose}`, o.audience && `Audience: ${o.audience}`, o.complexity !== 'Balanced' && `Complexity: ${o.complexity}`].filter(Boolean).join('\n');
    const req = [...(o.mode === 'Quick' ? profile.requirements.slice(0, 2) : profile.requirements), ...(o.requirements ? [o.requirements] : [])];
    const article = /^[aeiou]/i.test(profile.role) ? 'an' : 'a';
    const guard = [profile.guard || 'Do not invent facts or results; label assumptions.', o.constraints].filter(Boolean).join('\n');
    const output = [profile.output, `Format: ${o.format}. Tone: ${o.tone}. Language: ${o.language}.`, o.length !== 'As needed' ? `Length: ${o.length}.` : ''].filter(Boolean).join('\n');
    const list = req.map(x => '- ' + x).join('\n');
    const sections = (pairs) => pairs.filter(x => x[1]).map(([k, v]) => compact ? `${k}: ${v}` : `## ${k}\n${v}`).join(compact ? '\n' : '\n\n');
    const base = [['Role', `Act as ${article} ${profile.role}.`], ['Objective', clean.text], ['Context', context], ['Requirements', compact ? req.join(' ') : list], ['Constraints', guard], ['Expected output', output]];
    if (['Advanced', 'Detailed'].includes(o.mode))
        base.push(['Workflow', 'Identify missing essential inputs, organize the work into steps, produce the deliverable, and verify it.']);
    if (!compact)
        base.push(['Verification', 'Check the deliverable against the requirements and flag any unresolved assumptions.']);
    const explanation = `Local task profile: ${detected}. ${clean.changes.length ? 'Common corrections: ' + clean.changes.slice(0, 12).join('; ') + '. ' : 'No common spelling corrections needed. '}Rule-based, not a live AI response.`;
    const result = [{ label: 'Structured', content: sections(base), explanation }];
    if (o.alternatives === 3) {
        result.push({ label: 'Outcome-first', content: sections([['Deliverable', clean.text], ['Acceptance criteria', list], ['Context', context], ['Constraints', guard], ['Output', output], ['Review', 'Check every acceptance criterion.']]), explanation: explanation + ' Emphasizes deliverables.' }, { label: 'Collaborative', content: sections([['Role', `Collaborate as ${article} ${profile.role}.`], ['Goal', clean.text], ['Context', context], ['Approach', 'Ask focused questions only for missing essential information; otherwise label assumptions and proceed.'], ['Requirements', list], ['Constraints', guard], ['Output', output]]), explanation: explanation + ' Emphasizes clarification.' });
    }
    return result;
}
function transform(s, action) {
    let content = s;
    const correction = action === 'improve' ? (0, local_language_1.polish)(s) : { text: s, changes: [] };
    content = correction.text;
    if (['shorten', 'optimize'].includes(action)) {
        // Keep repeated lines inside code blocks, where repetition can be significant.
        const seen = new Set();
        let fence = '';
        content = content.split('\n').filter(l => { const mark = l.match(/^\s*(`{3,}|~{3,})/); if (fence) {
            if (mark && mark[1][0] === fence[0] && mark[1].length >= fence.length && !l.slice(mark[0].length).trim())
                fence = '';
            return true;
        } if (mark) {
            fence = mark[1];
            return true;
        } if (!l.trim() || /^\s{2,}/.test(l))
            return true; const key = l.trim(); if (seen.has(key))
            return false; seen.add(key); return true; }).join('\n').trim();
    }
    else {
        const heading = '## Output and verification';
        const extra = (action === 'expand' ? 'Break the task into manageable steps, include a relevant example, and explain dependencies. ' : '') + 'Use a clear format. Verify requirements, distinguish assumptions from facts, and state limitations.';
        if (!content.includes(heading))
            content = content.trim() + '\n\n' + heading + '\n' + extra;
        else if (action === 'expand' && !content.includes('Break the task into manageable steps'))
            content = content.replace(heading, heading + '\nBreak the task into manageable steps, include a relevant example, and explain dependencies.');
    }
    return { label: action, content, explanation: (correction.changes.length ? 'Common corrections: ' + correction.changes.slice(0, 12).join('; ') + '. ' : '') + 'Local text transformation. Review for lost requirements or conflicts; semantic equivalence is not guaranteed.' };
}
function merge(p) { return [...new Set(p.flatMap(x => x.trim().split(/\n\s*\n/)))].join('\n\n') + '\n\n## Conflict check\nReview conflicting requirements before proceeding.'; }
function evaluate(s, task = '') { const w = (0, tokens_1.metrics)(s).words, has = (r) => r.test(s), verb = has(/\b(create|write|build|design|explain|review|analyze|return|teach|plan|compare)\b/i), terms = [...new Set(task.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu) || [])], overlap = terms.length ? terms.filter(t => s.toLowerCase().includes(t)).length / terms.length : 0; const c = (name, weight, pairs, active = true) => ({ name, weight, score: active ? (s.trim() ? pairs.filter(x => x[1]).length * 25 : 0) : null, checks: pairs.map(([label, passed]) => ({ label, passed })), note: 'Surface markers only; usefulness depends on the task.' }); const criteria = [c('Clarity', 12, [['Action verb', verb], ['8+ words', w >= 8], ['Punctuation', has(/[.!?:\n]/)], ['Readable sentence length', s.split(/[.!?\n]/).every(l => l.split(/\s+/).length < 80)]]), c('Specificity', 12, [['Objective', has(/goal|objective|task|create|write/i)], ['Example or quantity', has(/\d|example/i)], ['15+ words', w >= 15], ['Acceptance check', has(/must|criteria|verify/i)]]), c('Context', 12, [['Audience', has(/audience|reader|user|student/i)], ['Purpose', has(/purpose|context|background/i)], ['Role', has(/act as|role|you are/i)], ['Inputs', has(/source|data|input|reference/i)]]), c('Instruction quality', 12, [['Action', verb], ['Requirement', has(/must|include|require/i)], ['Verification', has(/check|verify|test/i)], ['Uncertainty', has(/assum|missing|limitation/i)]]), c('Structure', 8, [['Heading', has(/(^|\n)#{1,4} /)], ['List', has(/(^|\n)\s*[-*\d.]+ /)], ['Multiple lines', s.split('\n').length > 2], ['Sections', has(/\n\n/)]]), c('Relevance', 10, [['Some matching terms', overlap > 0], ['25% coverage', overlap >= .25], ['50% coverage', overlap >= .5], ['75% coverage', overlap >= .75]], terms.length > 0), c('Token efficiency', 8, [['No repeated lines', new Set(s.split('\n').filter(l => l.trim())).size === s.split('\n').filter(l => l.trim()).length], ['Under 600 words', w <= 600], ['No courtesy filler', !has(/please kindly|i would like you to/i)], ['No excess whitespace', !has(/ {3,}|\n{4,}/)]]), c('Low ambiguity', 8, [['No vague filler', !has(/whatever|and stuff|etc\./i)], ['No placeholders', !has(/\[[^\]]+\]/)], ['Action', verb], ['Missing information handling', has(/assum|clarif|missing/i)]]), c('Output format', 10, [['Deliverable', has(/output|return|deliver|result/i)], ['Format', has(/markdown|json|table|list|code|report/i)], ['Scope', has(/length|words|brief|detailed|\d/i)], ['Tone/language', has(/tone|language|english|professional/i)]]), c('Constraints', 8, [['Boundary', has(/do not|avoid|only|constraint/i)], ['Evidence', has(/fact|source|evidence|invent/i)], ['Limit', has(/must|require|limit|budget/i)], ['Failure handling', has(/error|missing|limitation|clarif/i)]])]; const active = criteria.filter(x => x.score !== null), missing = active.flatMap(x => x.checks.filter(y => !y.passed).map(y => x.name + ': ' + y.label)); return { overall: Math.round(active.reduce((a, x) => a + (x.score || 0) * x.weight, 0) / active.reduce((a, x) => a + x.weight, 0)), criteria, strengths: active.filter(x => (x.score || 0) >= 75).map(x => x.name + ': most checks present'), weaknesses: active.filter(x => (x.score || 0) < 50).map(x => x.name + ': several markers missing'), missing: missing.slice(0, 12), suggestions: missing.slice(0, 5).map(x => 'Consider ' + x + ' if relevant.'), disclaimer: 'Weighted deterministic structural heuristics, not measured AI quality. English surface markers may miss meaning. Relevance is N/A without reference terms.' }; }
function recommend(r) { const terms = { coding: ['code', 'website', 'software', 'program', 'debug', 'developer'], writing: ['write', 'content', 'article', 'blog', 'draft'], images: ['image', 'photo', 'logo', 'art'], video: ['video', 'film'], automation: ['automate', 'automation', 'workflow'], learning: ['learn', 'teach', 'study'], analysis: ['data', 'analy', 'business'], research: ['research', 'sources', 'search'], voice: ['voice', 'speech', 'audio'], 'self hosted': ['local', 'offline', 'private'] }; const tags = Object.keys(terms).filter(k => terms[k].some(t => r.task.toLowerCase().includes(t))); const weights = r.quality === 'high' ? [35, 25, 20, 5, 5, 10] : r.speed === 'fast' ? [25, 20, 20, 10, 15, 10] : [30, 20, 20, 10, 10, 10]; const matches = catalog_1.tools.filter(t => (r.privacy !== 'local-only' || t.local) && ((r.plan !== 'free' && r.budget !== 0) || t.free === true)).flatMap(tool => { const hit = tags.filter(t => tool.features.includes(t)), cat = tool.categories.includes(r.category); if (!hit.length && !cat)
    return []; const ratios = [tags.length ? hit.length / tags.length : 0, r.category === 'Custom' ? .5 : Number(cat), r.features.length ? r.features.filter(f => tool.features.includes(f)).length / r.features.length : 1, r.plan === 'paid' ? .5 : 1, r.experience === 'beginner' && tool.experience !== 'beginner' ? .4 : 1, 1]; const labels = ['Task fit', 'Category', 'Features', 'Plan', 'Experience', 'Privacy']; const explanations = [hit.join(', ') || 'No task tag', cat ? 'Category listed' : 'Neutral or unmatched', 'Requested feature coverage', 'Plan availability only, not affordability', 'Editorial ease-of-use classification', 'Deployment option only; verify data flows']; const breakdown = labels.map((label, i) => ({ label, earned: Math.round(ratios[i] * weights[i] * 10) / 10, possible: weights[i], explanation: explanations[i] })); return [{ tool, score: Math.round(breakdown.reduce((a, b) => a + b.earned, 0)), breakdown, reasons: [`Matched ${hit.join(', ') || r.category}`], caveats: [...tool.limitations, 'Budget affordability, latency and quality benchmarks are not verified.'], alternatives: [] }]; }).sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name)).slice(0, 5); for (const m of matches)
    m.alternatives = matches.filter(x => x !== m).slice(0, 2).map(x => x.tool.name); return { matches, aiNote: null, disclaimer: 'Metadata fit, not measured tool performance. Prices and capabilities may change; check official sources.' }; }
