import type {Resolver,Encoder} from '../core/tokens';
const cache=new Map<string,Encoder>();
export const resolveEncoder:Resolver=async name=>{if(cache.has(name))return cache.get(name)!;try{const pkg='js-tiktoken';const m=await import(pkg);const enc=m.getEncoding(name);const e:Encoder={encode:t=>enc.encode(t,[],[]),decode:ids=>enc.decode(ids)};cache.set(name,e);return e}catch(e){if(e&&typeof e==='object'&&'code'in e&&['MODULE_NOT_FOUND','ERR_MODULE_NOT_FOUND'].includes(String(e.code)))return null;throw e}};
