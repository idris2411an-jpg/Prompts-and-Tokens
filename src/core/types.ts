export type Page='dashboard'|'tokens'|'generate'|'compare'|'agents'|'templates'|'saved'|'history'|'settings';
export type Mode='local'|'ai';
export interface Model {id:string;name:string;provider:string;inputRate:number|null;outputRate:number|null;context:number|null;maxOutput:number|null;encoding:string|null;status:string;source:string;verified:string|null;note:string;threshold?:number;inputMultiplier?:number;outputMultiplier?:number}
export interface Template {id:string;title:string;category:string;description:string;content:string;tags:string[]}
export interface Tool {id:string;name:string;kind:string;url:string;description:string;categories:string[];features:string[];free:boolean|null;local:boolean;experience:string;pricing:string;advantages:string[];limitations:string[];sources:string[];lastVerified:string;speedEvidence:string|null;qualityEvidence:string|null}
export interface Lesson {title:string;body:string;exercise:string}
export interface Settings {name:string;theme:'dark'|'light';language:string;modelId:string;history:boolean;forceLocal:boolean;favorites:string[]}
export interface Options {idea:string;target:string;category:string;purpose:string;audience:string;tone:string;format:string;complexity:string;length:string;requirements:string;constraints:string;language:string;mode:string;alternatives:1|3}
export interface TokenStats {count:number;words:number;characters:number;bytes:number;ratio:number|null;method:'exact'|'approximate';encoding:string|null;segments:{text:string;id:number|null;index:number}[];note:string}
export interface Cost {input:number|null;output:number|null;total:number|null;daily:number|null;monthly:number|null;tier:boolean}
export interface Version {content:string;label:string;explanation:string;stats?:TokenStats;id?:string}
export interface Criterion {name:string;weight:number;score:number|null;checks:{label:string;passed:boolean}[];note:string}
export interface Evaluation {overall:number;criteria:Criterion[];strengths:string[];weaknesses:string[];missing:string[];suggestions:string[];disclaimer:string}
export interface Comparison {id:string;items:{text:string;stats:TokenStats;evaluation:Evaluation;cost:Cost}[];task:string;modelId:string;recommended:number;explanation:string;aiReview:string|null;createdAt:string}
export interface Requirements {task:string;category:string;budget:number|null;plan:'any'|'free'|'paid';features:string[];experience:'beginner'|'intermediate'|'advanced';speed:'balanced'|'fast';quality:'balanced'|'high';privacy:'cloud-ok'|'local-only';ai:boolean}
export interface Match {tool:Tool;score:number;breakdown:{label:string;earned:number;possible:number;explanation:string}[];reasons:string[];caveats:string[];alternatives:string[]}
export interface Recommendations {matches:Match[];aiNote:string|null;disclaimer:string}
export type Kind='prompt'|'comparison'|'event'|'settings';
export interface Doc {id:string;kind:Kind;payload:Record<string,unknown>;createdAt:string;updatedAt:string}
export interface Prompt {id:string;title:string;content:string;category:string;origin:Mode|'manual';modelId:string;favorite:boolean;saved:boolean;tokens:number;method:string;createdAt:string;updatedAt:string}
export interface Activity {id:string;action:string;title:string;count:number;savedTokens:number;createdAt:string}
export interface Stats {generated:number;savedTokens:number;saved:number;comparisons:number;daily:{date:string;count:number}[]}
export interface Boot {mode:Mode;apiConfigured:boolean;providerModel:string;runtime:string;tokenizerAvailable:boolean;settings:Settings;stats:Stats;prompts:Prompt[];activity:Activity[];comparisons:Comparison[];templates:Template[];tools:Tool[];models:Model[];lessons:Lesson[];categories:string[]}
export interface Generation {versions:Version[];mode:Mode;model:string|null;note:string}
export interface Quote {id:string;model:string;inputTokens:number;outputTokens:number;estimatedCost:number;expiresAt:string;note:string}
export interface LiveRun {model:string;responses:{label:string;text:string;inputTokens:number;outputTokens:number;estimatedCost:number|null;elapsedMs:number;error:string|null}[];note:string}
export interface ExportData {version:1;exportedAt:string;documents:Doc[]}
