"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveEncoder = void 0;
const cache = new Map();
const resolveEncoder = async (name) => { if (cache.has(name))
    return cache.get(name); try {
    const pkg = 'js-tiktoken';
    const m = await Promise.resolve(`${pkg}`).then(s => __importStar(require(s)));
    const enc = m.getEncoding(name);
    const e = { encode: t => enc.encode(t, [], []), decode: ids => enc.decode(ids) };
    cache.set(name, e);
    return e;
}
catch (e) {
    if (e && typeof e === 'object' && 'code' in e && ['MODULE_NOT_FOUND', 'ERR_MODULE_NOT_FOUND'].includes(String(e.code)))
        return null;
    throw e;
} };
exports.resolveEncoder = resolveEncoder;
