"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultOptions = exports.modes = exports.defaultSettings = exports.lessons = exports.categories = exports.tools = exports.templates = exports.models = void 0;
const models_json_1 = __importDefault(require("../data/models.json"));
const templates_json_1 = __importDefault(require("../data/templates.json"));
const tools_json_1 = __importDefault(require("../data/tools.json"));
const categories_json_1 = __importDefault(require("../data/categories.json"));
const lessons_json_1 = __importDefault(require("../data/lessons.json"));
exports.models = models_json_1.default, exports.templates = templates_json_1.default, exports.tools = tools_json_1.default, exports.categories = categories_json_1.default, exports.lessons = lessons_json_1.default;
exports.defaultSettings = { name: '', theme: 'dark', language: 'English', modelId: 'gpt-4.1-mini', history: true, forceLocal: false, favorites: [] };
exports.modes = ['Quick', 'Professional', 'Advanced', 'Token-efficient', 'Detailed', 'Custom'];
exports.defaultOptions = { idea: '', target: 'General purpose', category: 'Custom', purpose: '', audience: '', tone: 'Clear and professional', format: 'Markdown', complexity: 'Balanced', length: 'As needed', requirements: '', constraints: '', language: 'English', mode: 'Professional', alternatives: 1 };
