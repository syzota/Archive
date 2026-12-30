import * as original from "./content";
import type {Documentation as OriginalDocumentation, Project, Credential} from "./content";

export type AssetKind = "image" | "pdf";
export type Documentation = OriginalDocumentation & {kind?:AssetKind};

export type Evidence = { image?:string; documentation?:Documentation[] };
export type Experience = typeof original.experience[number] & Evidence & {period?:string};
export type Organization = {title:string;org:string;desc?:string;period?:string} & Evidence;
export type Publication = typeof original.publications[number] & Evidence;
export type SkillGroup = typeof original.skillGroups[number];
export type Presentation = typeof original.presentation & Evidence;
export type Profile = typeof original.profile & Evidence;
export type CV = {url:string;kind?:AssetKind};
export type Interest = {name:string};

export type CmsContent = {
 projects:Project[]; experience:Experience[]; credentials:Credential[];
 organizations:Organization[]; publications:Publication[]; skillGroups:SkillGroup[];
 presentation:Presentation[]; profile:Profile[]; interests:Interest[]; cv:CV[];
};
export type Kind = keyof CmsContent;
export type Row = {id:string;kind:Kind;position:number;payload:Record<string,unknown>};
export const defaults: CmsContent = {
 projects:original.projects, experience:original.experience, credentials:original.credentials,
 organizations:original.organizations.map(([title,org])=>({title,org})),
 publications:original.publications, skillGroups:original.skillGroups,
 presentation:[original.presentation], profile:[original.profile], interests:original.interests.map(name=>({name})), cv:[]
};
export const kinds = Object.keys(defaults) as Kind[];
export const singletons:Kind[] = ["cv","profile","presentation"];
export const isSafeUrl = (v:unknown):v is string=>{
 if(typeof v!=="string"||!v.trim())return false;
 if(v.startsWith("/")&&!v.startsWith("//")&&!v.includes("\\"))return true;
 try{const u=new URL(v);return ["https:","http:"].includes(u.protocol)&&!u.username&&!u.password}catch{return false}
};
const obj=(v:unknown):v is Record<string,unknown> => !!v&&typeof v==="object"&&!Array.isArray(v);
export const recordKey=(kind:Kind,p:unknown):string=>{
 if(!obj(p))return "";
 if(singletons.includes(kind))return kind;
 if(kind==="projects")return String(p.id||"").toLowerCase();
 if(kind==="experience"||kind==="organizations")return String(p.title||"").toLowerCase()+"|"+String(p.org||"").toLowerCase();
 if(kind==="publications")return String(p.url||"");
 return String(p.name||"").toLowerCase();
};
// Match the pre-update Telkom organization even if its wording has since changed.
export function matches(kind:Kind,a:unknown,b:unknown){
 if(kind==="experience"&&obj(a)&&obj(b)&&a.title===b.title&&String(a.org).includes("PT Telkom Indonesia")&&String(b.org).includes("PT Telkom Indonesia"))return true;
 return recordKey(kind,a)===recordKey(kind,b);
}
export function assetKind(url: string, explicit?:unknown): AssetKind {
 if(explicit==="pdf" || explicit==="image")return explicit;
 return /\.pdf(?:[?#]|$)/i.test(url)?"pdf":"image";
}
export function evidence(p:Evidence|undefined):Documentation[]{
 if(!p)return [];
 const docs=Array.isArray(p.documentation)?p.documentation.filter(d=>obj(d)&&isSafeUrl(d.url)).map(d=>({label:typeof d.label==="string"?d.label:"Documentation",url:d.url,kind:assetKind(d.url,d.kind)})):[];
 return docs.length?docs:isSafeUrl(p.image)?[{label:"Documentation",url:p.image,kind:assetKind(p.image)}]:[];
}
function normalized(kind:Kind,raw:Record<string,unknown>):unknown|null{
 const base=defaults[kind].find(v=>matches(kind,v,raw));
 const p:Record<string,unknown>={...base,...raw};
 const text=(key:string)=>typeof p[key]==="string"&&String(p[key]).trim().length>0;
 if(kind==="projects"){
  if(!text("id")||!text("name"))return null;
  const data:Record<string,unknown>={category:"Web",status:"Project",time:"",description:"",contribution:"",stack:[],color:"#ffd32a",ink:"#111111",art:"disc",...p};
  if(!["Web","Mobile","AI & Data","GIS","Research"].includes(String(data.category)))data.category="Web";
  if(!Array.isArray(data.stack))data.stack=[];
  if(!/^#[0-9a-f]{6}$/i.test(String(data.color)))data.color="#ffd32a";
  if(!/^#[0-9a-f]{6}$/i.test(String(data.ink)))data.ink="#111111";
  if(!["disc","rivers","scan","museum","eco","heart","news","reels","phone","docs"].includes(String(data.art)))data.art="disc";
  // Preserve exact known artwork defaults if an older editor accidentally omitted these fields.
  const links=Array.isArray(p.links)?p.links.filter((l:unknown)=>obj(l)&&isSafeUrl(l.url)&&typeof l.label==="string"):[];
  return {...data,links,featured:data.featured===true};
 }
 if(kind==="credentials")return text("name")&&text("issuer")&&text("type")?p:null;
 if(kind==="experience")return text("title")&&text("org")?{desc:"",...p}:null;
 if(kind==="organizations")return text("title")&&text("org")?p:null;
 if(kind==="publications")return text("title")&&text("venue")&&isSafeUrl(p.url)?p:null;
 if(kind==="skillGroups")return text("name")&&Array.isArray(p.items)?p:null;
 if(kind==="presentation")return text("event")&&text("title")&&text("date")?p:null;
 if(kind==="profile")return text("name")&&text("semester")&&text("university")?p:null;
 if(kind==="cv")return isSafeUrl(p.url)?p:null;
 if(kind==="interests")return text("name")?p:null;
 return null;
}
export function resolveContent(rows:Row[],initialized:Kind[]):CmsContent{
 const result={...defaults};
 for(const kind of kinds){
  const found=rows.filter(r=>r.kind===kind).map(r=>normalized(kind,r.payload)).filter(Boolean);
  // Uninitialized / empty DB must never erase the original portfolio during setup.
  // Once initialized, an intentionally empty collection really stays empty.
  const selected=initialized.includes(kind)?found:singletons.includes(kind)?(found.length?found:defaults[kind]):[
    ...defaults[kind].map(v=>found.find(row=>matches(kind,row,v))??v),
    ...found.filter(row=>!defaults[kind].some(v=>matches(kind,row,v)))
  ];
  (result as unknown as Record<Kind,unknown>)[kind]=singletons.includes(kind)?selected.slice(0,1):selected;
 }
 return result;
}
export function relatedPapers(project:Project,publications:Publication[]){
 const urls=Array.isArray(project.publicationUrls)?project.publicationUrls:
  (Array.isArray(project.publicationIds)?project.publicationIds.map(i=>original.publications[i]?.url).filter(Boolean):[]);
 return publications.filter(p=>urls.includes(p.url));
}
