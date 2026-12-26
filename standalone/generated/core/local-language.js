"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.polish = polish;
// Conservative, transparent English corrections. Never edit fenced code, URLs,
// inline code, quoted literals, or recognizable filenames/identifiers. Unmarked code
// and ambiguous proper names may still need user review.
const typos = { bulid: 'build', webiste: 'website', writte: 'write', profesional: 'professional', professinal: 'professional', generte: 'generate', bussiness: 'business', busines: 'business', recieve: 'receive', reciept: 'receipt', seperate: 'separate', definately: 'definitely', grammer: 'grammar', resumee: 'resume', resuem: 'resume', experiance: 'experience', develope: 'develop', developement: 'development', requirments: 'requirements', enviroment: 'environment', langauge: 'language', desgin: 'design', desing: 'design', funtion: 'function', sucess: 'success', accesible: 'accessible', responsiv: 'responsive', teh: 'the', adn: 'and', hte: 'the', analysys: 'analysis', pyhton: 'Python', javasript: 'JavaScript', webste: 'website', websit: 'website', promt: 'prompt', promtp: 'prompt', writting: 'writing', writen: 'written', exmaple: 'example', exampel: 'example', ouput: 'output', ouptut: 'output', intput: 'input', genrate: 'generate', genarate: 'generate', opitmize: 'optimize', optmize: 'optimize', comparision: 'comparison', comapre: 'compare', assitant: 'assistant', assistnat: 'assistant', achievment: 'achievement', achivements: 'achievements', skils: 'skills', educaton: 'education', qualificaton: 'qualification', certfication: 'certification', refrence: 'reference', referance: 'reference', reccomend: 'recommend', recomendation: 'recommendation', comunication: 'communication', communicaton: 'communication', neccessary: 'necessary', necesary: 'necessary', availble: 'available', availabe: 'available', specfic: 'specific', speficic: 'specific', detaied: 'detailed', detialed: 'detailed', strucutre: 'structure', struture: 'structure', constriant: 'constraint', constaints: 'constraints', consistant: 'consistent', consistancy: 'consistency', accomodate: 'accommodate', accomodation: 'accommodation', begining: 'beginning', beleive: 'believe', occured: 'occurred', occurrance: 'occurrence', adress: 'address', lenght: 'length', maintainance: 'maintenance', comptible: 'compatible', compatability: 'compatibility', perfomance: 'performance', infromation: 'information', informaiton: 'information', aplication: 'application', applicaton: 'application', resposive: 'responsive', interative: 'interactive', interacitve: 'interactive', userfrendly: 'user-friendly', eror: 'error', errror: 'error', databse: 'database', databsae: 'database', feauture: 'feature', featuers: 'features', implmentation: 'implementation', implemnt: 'implement', managment: 'management', mangement: 'management', reasearch: 'research', reserach: 'research', anlayze: 'analyze', analize: 'analyze', statitics: 'statistics', visulize: 'visualize', visulization: 'visualization', presentaion: 'presentation', presention: 'presentation', markting: 'marketing', audince: 'audience', campain: 'campaign', stratergy: 'strategy', budgett: 'budget', automaiton: 'automation' };
function polish(input, sentence = false) {
    const changes = [];
    const protect = /(```[\s\S]*?(?:```|$)|~~~[\s\S]*?(?:~~~|$)|`[^`\n]*`|https?:\/\/[^\s]+|[\w.+-]+@[\w.-]+\.[a-zA-Z]+|"[^"\n]*"|'[^'\n]+'|\b[\w-]+(?:\.[\w-]+)+\b|\b[A-Za-z]+_[\w]+\b)/g;
    const parts = input.split(protect);
    const correct = (from, to) => { if (from !== to)
        changes.push(`${from} → ${to}`); return to; };
    for (let i = 0; i < parts.length; i += 2) {
        parts[i] = parts[i].replace(/(?<![\p{L}\p{N}_])[A-Za-z]+(?![\p{L}\p{N}_])/gu, w => { if (!/^[a-z]+$|^[A-Z][a-z]+$/.test(w))
            return w; const key = w.toLowerCase(); if (!Object.hasOwn(typos, key))
            return w; const fix = typos[key]; return correct(w, /^[A-Z]/.test(w) ? fix[0].toUpperCase() + fix.slice(1) : fix); }).replace(/\bi\b(?=\s+(?:want|need|am|have|would|will|can)\b)/gi, w => correct(w, 'I')).replace(/\bpython\b/gi, w => correct(w, 'Python')).replace(/\bjavascript\b/gi, w => correct(w, 'JavaScript')).replace(/\bhtml\b/gi, w => correct(w, 'HTML')).replace(/\bcss\b/gi, w => correct(w, 'CSS')).replace(/\b(Python|JavaScript) cod\b/g, (w, lang) => correct(w, lang + ' code')).replace(/\bprofessional mail\b/gi, w => correct(w, 'professional email'));
    }
    let result = parts.join('');
    if (sentence) {
        result = result.trim();
        if (!result.includes('`') && !result.includes('\n')) {
            result = result.replace(/^(?:please\s+)?create me a resume\b/i, (w, offset, all) => correct(w, all.slice(offset + w.length).trim() ? 'Create a résumé' : 'Create a résumé for me')).replace(/^create me (an?)(?=\s)/i, (w, article) => correct(w, 'Create ' + article));
            result = result.replace(/^[a-z]+(?=\s)/, w => correct(w, w[0].toUpperCase() + w.slice(1)));
            if (/[\p{L}\p{N}]$/u.test(result) && /^(?:create|build|write|design|generate|explain|make|develop|plan|analy[sz]e|compare|review|i want|i need)\b/i.test(result))
                result += '.';
        }
    }
    return { text: result, changes: [...new Set(changes)] };
}
