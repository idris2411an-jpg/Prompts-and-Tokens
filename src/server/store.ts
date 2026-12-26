import type {Doc,Kind} from '../core/types';
export interface Store {list(kind?:Kind):Promise<Doc[]>;get(id:string):Promise<Doc|null>;commit(upserts:Doc[],deletes?:string[],replace?:boolean):Promise<void>}
