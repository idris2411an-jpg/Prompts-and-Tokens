"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.OpenAI = void 0;
const errors_1 = require("../core/errors");
class OpenAI {
    key;
    model;
    transport;
    constructor(key, model, transport = fetch) {
        this.key = key;
        this.model = model;
        this.transport = transport;
    }
    async complete(instructions, input, maxOutput) { let response; try {
        response = await this.transport('https://api.openai.com/v1/responses', { method: 'POST', headers: { Authorization: `Bearer ${this.key}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: this.model, instructions, input, max_output_tokens: maxOutput, store: false }), signal: AbortSignal.timeout(45000) });
    }
    catch {
        throw new errors_1.AppError(502, 'Provider unreachable or timed out. No local response substituted. Charges may still apply.');
    } if (!response.ok)
        throw new errors_1.AppError(502, `Provider request failed (${response.status}). Check API access, model, and billing. No local response substituted.`); const r = await response.json(); if (r.status === 'incomplete' || r.status === 'failed')
        throw new errors_1.AppError(502, 'Provider response incomplete; charges may apply.'); const output = r.output_text || r.output?.flatMap((m) => m.content?.filter(c => c.type === 'output_text').map(c => c.text) || []).join('\n'); if (typeof output !== 'string' || !output.trim() || !Number.isFinite(r.usage?.input_tokens) || !Number.isFinite(r.usage?.output_tokens))
        throw new errors_1.AppError(502, 'Provider returned no usable text or usage.'); return { text: output, inputTokens: r.usage.input_tokens, outputTokens: r.usage.output_tokens }; }
}
exports.OpenAI = OpenAI;
