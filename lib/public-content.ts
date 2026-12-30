import {db} from "./db";
import {defaults, resolveContent, type Kind, type Row} from "./cms";

export async function getPublicContent(){
 let content=defaults;
 try {
  const client=db();
  const {data,error}=await client.from('portfolio_content').select('id,kind,position,payload').order('position').order('id');
  if(error) throw error;
  const sections=await client.from('portfolio_sections').select('kind');
  // Older schema may lack the marker table. Original content still renders while migrating.
  if(sections.error)console.warn('[SYZOTA] CMS migration required:',sections.error.message);
  content=resolveContent((data||[]) as Row[], (sections.data||[]).map((s:{kind:Kind})=>s.kind));
 } catch(error) {
  console.error('[SYZOTA] CMS unavailable; showing original v0.3 content.', error instanceof Error?error.message: String((error as {message?:string})?.message||error));
 }
 return content;
}
