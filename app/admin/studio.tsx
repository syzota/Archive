"use client";

import {useEffect,useState,type FormEvent} from "react";
import {db} from "@/lib/db";
import {defaults,kinds,singletons,matches,evidence,assetKind,isSafeUrl,type Kind,type Row,type Documentation} from "@/lib/cms";

type FormData=Record<string,string|boolean>;
type Field={key:string;label:string;type?:"textarea"|"checkbox"|"color"|"select";options?:string[];required?:boolean};
type Definition={title:string;fields:Field[];docs?:boolean};
const definitions:Record<Kind,Definition>={
 credentials:{title:"Certificates & awards",docs:true,fields:[{key:"name",label:"Certificate name",required:true},{key:"issuer",label:"Issuer",required:true},{key:"type",label:"Type",required:true},{key:"url",label:"Verification / award URL"}]},
 projects:{title:"Projects",docs:true,fields:[
  {key:"name",label:"Project name",required:true},{key:"category",label:"Category",type:"select",options:["Web","Mobile","AI & Data","GIS","Research"]},
  {key:"status",label:"Status",required:true},{key:"time",label:"Period"},{key:"description",label:"Description",type:"textarea",required:true},
  {key:"contribution",label:"Contribution",type:"textarea"},{key:"stack",label:"Tech stack (comma separated)"},
  {key:"links",label:"Public project links — one per line: Label | URL",type:"textarea"},{key:"publicationUrls",label:"Related journal URLs (one per line)",type:"textarea"},
  {key:"featured",label:"Show in featured project collection",type:"checkbox"},{key:"color",label:"Sleeve color",type:"color"},{key:"ink",label:"Sleeve text color",type:"color"},
  {key:"art",label:"Original v0.3 sleeve artwork",type:"select",options:["disc","rivers","scan","museum","eco","heart","news","reels","phone","docs"]}]},
 experience:{title:"Professional experience",docs:true,fields:[{key:"title",label:"Position",required:true},{key:"org",label:"Organization",required:true},{key:"period",label:"Period"},{key:"desc",label:"Description",type:"textarea"}]},
 organizations:{title:"Organizations",docs:true,fields:[{key:"title",label:"Position",required:true},{key:"org",label:"Organization",required:true},{key:"period",label:"Period"},{key:"desc",label:"Description",type:"textarea"}]},
 publications:{title:"Publications",docs:true,fields:[{key:"title",label:"Paper title",required:true},{key:"venue",label:"Journal / venue",required:true},{key:"url",label:"Article URL",required:true}]},
 skillGroups:{title:"Tech stack",fields:[{key:"name",label:"Group name",required:true},{key:"items",label:"Technologies (comma separated)",type:"textarea",required:true}]},
 presentation:{title:"Seminar & presentation",docs:true,fields:[{key:"event",label:"Event name",required:true},{key:"title",label:"Presentation title",required:true},{key:"date",label:"Date",required:true}]},
 profile:{title:"Profile",fields:[{key:"name",label:"Name",required:true},{key:"semester",label:"Semester",required:true},{key:"university",label:"University",required:true}]},
 interests:{title:"Interests",fields:[{key:"name",label:"Interest",required:true}]},
 cv:{title:"Curriculum vitae",fields:[]}
};
const ordered:Kind[]=["credentials","projects","cv","experience","organizations","publications","presentation","skillGroups","profile","interests"];
const asObject=(v:unknown)=>(v||{}) as Record<string,unknown>;
const arr=(v:unknown):unknown[]=>Array.isArray(v)?v:[];
const text=(v:unknown)=>typeof v==="string"?v:"";
const lines=(v:unknown)=>String(v||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
const comma=(v:unknown)=>String(v||"").split(",").map(x=>x.trim()).filter(Boolean);
const errorText=(e:unknown)=>e instanceof Error?e.message:String((e as {message?:string})?.message||e);
const label=(p:Record<string,unknown>)=>String(p.name??p.title??p.url??"CV");
function formFor(kind:Kind,p:Record<string,unknown>):FormData{
 const result:FormData={};
 for(const f of definitions[kind].fields){
  const val=p[f.key];
  if(f.type==="checkbox"){result[f.key]=val===true;continue;}
  if(f.key==="links"){result[f.key]=arr(val).map(v=>asObject(v)).map(x=>text(x.label)+" | "+text(x.url)).join("\n");continue;}
  if(f.key==="publicationUrls"){result[f.key]=(Array.isArray(val)?val:arr(p.publicationIds).map(i=>defaults.publications[Number(i)]?.url).filter(Boolean)).join("\n");continue;}
  if(Array.isArray(val)){result[f.key]=val.join(", ");continue;}
  result[f.key]=text(val)||(f.type==="select"?f.options![0]:f.type==="color"?(f.key==="color"?"#ffd32a":"#111111"):"");
 }
 return result;
}
function makePayload(kind:Kind,form:FormData,old:Record<string,unknown>,docs:Documentation[],asset:string):Record<string,unknown>{
 const p:Record<string,unknown>={...old};
 if(kind==="cv"){if(!isSafeUrl(asset))throw Error("Upload a PDF or image first.");return {url:asset,kind:assetKind(asset)};}
 for(const f of definitions[kind].fields){
  const v=form[f.key];if(f.required&&!String(v||"").trim())throw Error(f.label+" is required.");
  if(f.type==="checkbox"){p[f.key]=v===true;continue;}
  if(f.key==="stack"||f.key==="items"){p[f.key]=comma(v);continue;}
  if(f.key==="links"){p.links=lines(v).map(line=>{const i=line.indexOf("|");const title=line.slice(0,i).trim(),url=line.slice(i+1).trim();if(i<1||!title||!isSafeUrl(url))throw Error("Use Label | URL with a valid link.");return {label:title,url};});continue;}
  if(f.key==="publicationUrls"){p.publicationUrls=lines(v);if((p.publicationUrls as string[]).some(x=>!isSafeUrl(x)))throw Error("Invalid journal URL.");delete p.publicationIds;continue;}
  if(f.key==="url"&&v&&!isSafeUrl(v))throw Error("Invalid URL.");
  p[f.key]=String(v||"").trim();
 }
 if(kind==="projects"&&!old.id)p.id="project-"+crypto.randomUUID();
 if(definitions[kind].docs){
  for(const d of docs)if(!d.label.trim()||!isSafeUrl(d.url))throw Error("Every documentation item needs a caption and a valid file URL.");
  p.documentation=docs.map(d=>({...d,kind:assetKind(d.url,d.kind)}));delete p.image;
 }
 if(kind==="profile"){if(asset&&!isSafeUrl(asset))throw Error("Invalid profile image URL.");p.image=asset;}
 return p;
}

export default function AdminStudio(){
 const [client]=useState(()=>{try{return db()}catch{return null}});
 const [ready,setReady]=useState(false),[allowed,setAllowed]=useState(false),[email,setEmail]=useState(""),[password,setPassword]=useState("");
 const [rows,setRows]=useState<Row[]>([]),[initialized,setInitialized]=useState<Kind[]>([]),[migration,setMigration]=useState(false);
 const [kind,setKind]=useState<Kind>("credentials"),[editing,setEditing]=useState<Row|"new"|null>(null),[base,setBase]=useState<Record<string,unknown>>({});
 const [form,setForm]=useState<FormData>({}),[position,setPosition]=useState(0),[docs,setDocs]=useState<Documentation[]>([]),[asset,setAsset]=useState(""),[purge,setPurge]=useState(false);
 const [busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[search,setSearch]=useState("");
 const def=definitions[kind],current=rows.filter(r=>r.kind===kind);
 const count=(k:Kind)=>rows.filter(r=>r.kind===k).length;
 async function refresh(){
  if(!client)return;
  const result=await client.from("portfolio_content").select("id,kind,position,payload").order("position").order("id");
  if(result.error)throw result.error;
  setRows((result.data||[]) as Row[]);
  const sections=await client.from("portfolio_sections").select("kind");
  if(sections.error){setMigration(false);setNotice("Run supabase/upgrade-v04.sql once to enable the full CMS.");return;}
  setInitialized((sections.data||[]).map(r=>r.kind as Kind));setMigration(true);
 }
 async function check(){
  if(!client){setReady(true);return;}
  const {data:{user},error}=await client.auth.getUser();
  if(!user){setAllowed(false);setReady(true);return;}
  if(error)throw error;
  const membership=await client.from("portfolio_admins").select("user_id").eq("user_id",user.id).maybeSingle();
  if(membership.error)throw membership.error;
  setAllowed(!!membership.data);setReady(true);
  if(membership.data)await refresh();
  else setNotice("Your account is not registered in portfolio_admins.");
 }
 useEffect(()=>{check().catch(e=>{setNotice(errorText(e));setReady(true)})},[]);
 async function run(fn:()=>Promise<void>){setBusy(true);setNotice("");try{await fn()}catch(e){setNotice(errorText(e))}finally{setBusy(false)}}
 async function mark(k:Kind){
  if(!client)throw Error("Supabase unavailable");
  const {error}=await client.from("portfolio_sections").upsert({kind:k},{onConflict:"kind"});if(error)throw error;
 }
 async function importDefaults(only:Kind[]){
  if(!client||!migration)throw Error("Run the upgrade SQL before importing.");
  const latest=await client.from("portfolio_content").select("id,kind,position,payload");if(latest.error)throw latest.error;
  const all=(latest.data||[]) as Row[];
  const insert=only.flatMap(k=>defaults[k].flatMap((v,i)=>all.some(r=>r.kind===k&&matches(k,r.payload,v))?[]:[{kind:k,position:i,payload:v}]));
  if(insert.length){const r=await client.from("portfolio_content").insert(insert);if(r.error)throw r.error;}
  for(const k of only)await mark(k);
  await refresh();setNotice(insert.length+" original records imported; existing records kept.");
 }
 function open(row:Row|"new", k=kind){
  const p=row==="new"?{}:row.payload;
  setEditing(row);setBase(p);setForm(formFor(k,p));setPurge(k==="cv");
  setDocs(definitions[k].docs?evidence(p):[]);
  setAsset(k==="cv"?text(p.url):text(p.image));
  setPosition(row==="new"?(rows.filter(r=>r.kind===k).at(-1)?.position??-1)+1:row.position);
  setNotice("");
 }
 async function purgeFiles(previous:Record<string,unknown>){
  if(!client)return "";
  const values=(v:unknown):string[]=>typeof v==="string"?[v]:Array.isArray(v)?v.flatMap(values):v&&typeof v==="object"?Object.values(v).flatMap(values):[];
  const result=await client.from("portfolio_content").select("payload");
  if(result.error)return " Could not verify file usage; uploads were kept.";
  const used=new Set((result.data||[]).flatMap(r=>values(r.payload)));
  const prefix=process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/,"")+"/storage/v1/object/public/portfolio/";
  const paths=values(previous).filter(v=>!used.has(v)&&v.startsWith(prefix)).map(v=>v.slice(prefix.length)).filter(x=>/^(?:[a-zA-Z]+\/)?[a-f0-9-]{36}(?:\.(?:jpg|png|webp|pdf))?$/i.test(x));
  if(!paths.length)return "";
  const removed=await client.storage.from("portfolio").remove(Array.from(new Set(paths)));
  return removed.error?" Record saved, but old storage files could not be deleted.":" Unreferenced old uploads removed from storage.";
 }
 async function save(e:FormEvent){
  e.preventDefault();if(!client||!editing||!migration)return;
  await run(async()=>{
   const payload=makePayload(kind,form,base,docs,asset);
   // Avoid silently replacing default collections with the first newly added item.
   if(!initialized.includes(kind)&&defaults[kind].length&&!singletons.includes(kind))throw Error("Import original records for this section first.");
   if(!Number.isInteger(position)||position<0)throw Error("Position must be a non-negative integer.");
   const record={kind,position:singletons.includes(kind)?0:position,payload};
   const result=editing==="new"?await client.from("portfolio_content").insert(record):await client.from("portfolio_content").update(record).eq("id",editing.id);
   if(result.error)throw result.error;await mark(kind);const cleanup=purge?await purgeFiles(base):"";await refresh();setEditing(null);setNotice("Saved. Refresh the public portfolio to see the changes."+cleanup);
  })
 }
 async function remove(row:Row){
  if(!client||!migration||!confirm("Delete this record from the public portfolio?"))return;
  const deleteFiles=confirm("Also permanently delete uploaded files that are no longer referenced by any record? Choose Cancel to keep the files in Storage.");
  await run(async()=>{await mark(row.kind);const result=await client.from("portfolio_content").delete().eq("id",row.id);if(result.error)throw result.error;const cleanup=deleteFiles?await purgeFiles(row.payload):" Uploaded files kept in Storage.";await refresh();setEditing(null);setNotice("Record removed."+cleanup);});
 }
 async function upload(files:File[],mode:"doc"|"profile"|"cv",index?:number){
  if(!files.length||!client||busy)return;
  const fileTypes=["image/png","image/jpeg","image/webp","application/pdf"];
  for(const file of files){
   if(!fileTypes.includes(file.type)||(mode==="profile"&&file.type==="application/pdf")){setNotice(mode==="profile"?"Choose JPG, PNG or WebP.":"Choose PDF, JPG, PNG or WebP.");return;}
   const limit=file.type==="application/pdf"?15:5;
   if(file.size>limit*1024*1024){setNotice(file.name+": maximum "+limit+" MB.");return;}
  }
  await run(async()=>{
   for(const file of files){
    const ext=({"image/jpeg":"jpg","image/png":"png","image/webp":"webp","application/pdf":"pdf"} as Record<string,string>)[file.type];
    const path=kind+"/"+crypto.randomUUID()+"."+ext;
    const result=await client.storage.from("portfolio").upload(path,file,{contentType:file.type,upsert:false});if(result.error)throw result.error;
    const url=client.storage.from("portfolio").getPublicUrl(path).data.publicUrl;
    if(mode==="doc"){
     const next={label:file.name.replace(/\.[^.]+$/,""),url,kind:assetKind(url)};
     setDocs(old=>index===undefined?[...old,next]:old.map((d,i)=>i===index?{...d,url,kind:next.kind}:d));
    }else setAsset(url);
   }
   setNotice(files.length+" file(s) uploaded. Click Save to publish the updated record.");
  })
 }
 if(!ready)return <main className="studio-login"><p>Loading…</p></main>;
 if(!allowed)return <main className="studio-login"><a href="/" className="studio-brand">SYZOTA<span>.</span></a><form className="studio-login-card" onSubmit={e=>{e.preventDefault();void run(async()=>{if(!client)throw Error("Check Supabase environment variables.");const result=await client.auth.signInWithPassword({email,password});if(result.error)throw result.error;await check();})}}>
  <h1>Archive access</h1><p>Content management</p><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="username"/></label>
  <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/></label>
  <button className="studio-primary" disabled={busy||!client}>Sign in</button>{!client&&<p role="alert">Supabase configuration missing or invalid.</p>}{notice&&<p role="alert">{notice}</p>}<a href="/">Return to portfolio</a>
 </form></main>;
 const singleton=singletons.includes(kind);
 const needsImport=!singleton&&!initialized.includes(kind)&&defaults[kind].length>0;
 return <main className="studio">
  <header className="studio-header"><div><a href="/" className="studio-brand">SYZOTA<span>.</span></a><span> / Content studio</span></div><div className="studio-tools"><a href="/" target="_blank" rel="noopener noreferrer">View portfolio <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></a><button disabled={busy} onClick={()=>void run(async()=>{await client!.auth.signOut();setAllowed(false);setRows([]);setEditing(null)})}>Sign out</button></div></header>
  <div className="studio-layout"><nav aria-label="Admin sections" className="studio-nav">{ordered.map(k=><button aria-pressed={k===kind} key={k} disabled={busy} onClick={()=>{setKind(k);setEditing(null);setSearch("");setNotice("")}}>{definitions[k].title}<span>{count(k)}</span></button>)}</nav>
  <section className="studio-main">
   <div className="studio-heading"><div><h1>{def.title}</h1><p>{kind==="credentials"?"First four records by position are the flip-card highlights.":kind==="cv"?"One current PDF or image. Replace whenever you update your CV.":current.length+" saved records"}</p></div>
   {!singleton&&<button className="studio-primary" disabled={busy||!migration||needsImport} onClick={()=>open("new")}>+ Add record</button>}
   {singleton&&!editing&&<button className="studio-primary" disabled={busy||!migration} onClick={()=>open(current[0]||"new")}>{current.length?"Edit":kind==="cv"?"Upload CV":"Set content"}</button>}</div>
   {notice&&<p className="studio-notice" role="status">{notice}</p>}
   {!migration&&<p className="studio-notice">Database upgrade required. Run <code>supabase/upgrade-v04.sql</code> in SQL Editor, then reload.</p>}
   {migration&&!rows.length&&<div className="studio-notice"><strong>Original v0.3 content is being displayed as a fallback.</strong><p>Import original records so you can edit them here. No design will change.</p><button disabled={busy} onClick={()=>void run(()=>importDefaults(kinds))}>Import original archive</button></div>}
   {migration&&rows.length>0&&<div className="studio-tools studio-import"><button disabled={busy} onClick={()=>{if(confirm("Restore missing original v0.3 records in all sections? Existing records will be kept."))void run(()=>importDefaults(kinds))}}>Restore missing original archive</button></div>}
   {migration&&defaults[kind].length>0&&<div className="studio-tools studio-import"><button disabled={busy} onClick={()=>{if(confirm("Import missing original entries? Existing records will be kept."))void run(()=>importDefaults([kind]))}}>Import missing v0.3 records</button>{!initialized.includes(kind)&&<span>Import the original records to edit this collection. The public page preserves the original design and merges existing data.</span>}</div>}
   {!editing?<><div className="studio-tools"><input placeholder="Search records..." value={search} onChange={e=>setSearch(e.target.value)} aria-label="Search records"/></div>
    <div className="studio-records">{current.filter(r=>label(r.payload).toLowerCase().includes(search.toLowerCase())).map((row)=><article key={row.id}><div><strong>{kind==="cv"?"Current CV":label(row.payload)}</strong><small>{kind==="cv"?"Public file":kind==="credentials"&&current.indexOf(row)<4?"Highlight · Position "+row.position:"Position "+row.position}</small></div><button disabled={busy||!migration||needsImport} onClick={()=>open(row)}>Edit</button><button className="studio-danger" disabled={busy||!migration||needsImport} onClick={()=>void remove(row)}>Delete</button></article>)}{!current.length&&<p className="studio-empty">{kind==="cv"?"No CV uploaded.":initialized.includes(kind)?"No records yet.":"Original content is still displayed. Import it to edit."}</p>}</div></>
   :<form className="studio-form" onSubmit={save}><h2>{editing==="new"?"Add":"Edit"} {def.title.toLowerCase()}</h2>
    {def.fields.map(f=><label key={f.key} className={f.type==="checkbox"?"studio-check":""}>{f.type==="checkbox"?<><input type="checkbox" checked={form[f.key]===true} onChange={e=>setForm({...form,[f.key]:e.target.checked})}/>{f.label}</>:<>{f.label}{f.type==="select"?<select value={String(form[f.key])} onChange={e=>setForm({...form,[f.key]:e.target.value})}>{f.options!.map(x=><option key={x}>{x}</option>)}</select>:f.type==="textarea"?<textarea value={String(form[f.key]??"")} required={f.required} rows={4} onChange={e=>setForm({...form,[f.key]:e.target.value})}/>:<input type={f.type==="color"?"color":"text"} value={String(form[f.key]??"")} required={f.required} onChange={e=>setForm({...form,[f.key]:e.target.value})}/>}</>}</label>)}
    {!singleton&&<label>Position (smaller numbers appear first)<input type="number" min="0" required value={position} onChange={e=>setPosition(Number(e.target.value))}/></label>}
    {def.docs&&<fieldset className="studio-docs"><legend>Documentation & files</legend><p>Attach multiple public PDFs (up to 15 MB each) and images (JPG, PNG, WebP, up to 5 MB each). You may mix both formats in the same record.</p>
     {docs.map((d,i)=><div className="studio-doc" key={i}>
      <div className="studio-preview">{isSafeUrl(d.url)&&(assetKind(d.url,d.kind)==="pdf"?<a className="studio-pdf" href={d.url} target="_blank" rel="noopener noreferrer"><b>PDF</b><span>Open document <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></span></a>:<a href={d.url} target="_blank" rel="noopener noreferrer"><img src={d.url} alt={d.label||"Documentation preview"}/></a>)}</div>
      <div><label>Caption<input required value={d.label} disabled={busy} onChange={e=>setDocs(old=>old.map((v,n)=>n===i?{...v,label:e.target.value}:v))}/></label>
       <label>File URL<input value={d.url} required disabled={busy} onChange={e=>{const url=e.target.value;setDocs(old=>old.map((v,n)=>n===i?{...v,url,kind:assetKind(url)}:v))}}/></label>
       <label>File type<select value={assetKind(d.url,d.kind)} disabled={busy} onChange={e=>{const type=e.target.value==="pdf"?"pdf":"image";setDocs(old=>old.map((v,n)=>n===i?{...v,kind:type}:v))}}><option value="image">Image</option><option value="pdf">PDF</option></select></label>
       <label>Replace file<input disabled={busy} type="file" accept="image/jpeg,image/png,image/webp,application/pdf" onChange={e=>{void upload(Array.from(e.target.files||[]),"doc",i);e.target.value=""}}/></label>
       <button type="button" disabled={busy} className="studio-danger" onClick={()=>setDocs(old=>old.filter((_,n)=>n!==i))}>Remove documentation</button>
      </div></div>)}
     <label>Upload new files (select multiple)<input type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" disabled={busy} onChange={e=>{void upload(Array.from(e.target.files||[]),"doc");e.target.value=""}}/></label>
     <button type="button" disabled={busy} onClick={()=>setDocs(old=>[...old,{label:"",url:"",kind:"image"}])}>+ Add file URL</button>
    </fieldset>}
    {(kind==="cv"||kind==="profile")&&<fieldset className="studio-docs"><legend>{kind==="cv"?"CV file (PDF or image)":"Profile photo"}</legend><p>Only upload a file you intend to share publicly.</p>{asset&&isSafeUrl(asset)&&(kind==="cv"&&assetKind(asset)==="pdf"?<a className="studio-pdf" href={asset} target="_blank" rel="noopener noreferrer"><b>PDF</b><span>Open selected document <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></span></a>:<img className="studio-image" src={asset} alt={kind==="cv"?"CV preview":"Profile preview"}/>)}
     <label>{asset?"Replace file":"Upload file"}<input type="file" disabled={busy} accept={kind==="cv"?"application/pdf,image/jpeg,image/png,image/webp":"image/jpeg,image/png,image/webp"} onChange={e=>{void upload(Array.from(e.target.files||[]),kind==="cv"?"cv":"profile");e.target.value=""}}/></label>
     {kind==="profile"&&asset&&<button type="button" disabled={busy} onClick={()=>setAsset("")}>Remove photo</button>}
    </fieldset>}
    {(def.docs||kind==="cv"||kind==="profile")&&<label className="studio-check"><input type="checkbox" checked={purge} onChange={e=>setPurge(e.target.checked)}/>Permanently delete replaced/removed uploads after saving, if no other record uses them</label>}
    <div className="studio-tools"><button className="studio-primary" disabled={busy||!migration} type="submit">{busy?"Working…":"Save record"}</button><button type="button" disabled={busy} onClick={()=>setEditing(null)}>Cancel</button></div>
   </form>}
  </section></div></main>
}
