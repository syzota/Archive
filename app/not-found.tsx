import "./lost-record.css";
export default function NotFound(){
 return <main className="lost-record-page">
  <header><a className="brand" href="/">SYZOTA<span>.</span></a><a href="/recruiter">Recruiter mode <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></a></header>
  <div className="lost-record-layout">
   <div className="lost-record-art" aria-hidden="true"><div className="lost-disc"><div className="lost-disc-label"><span>404</span><i/></div></div><div className="lost-scratch">TRACK<br/>MISSING</div></div>
   <div className="lost-record-copy"><span>ERROR 404 / RECORD NOT FOUND</span><h1>Wrong<br/>track.</h1><p>This page isn't in the collection. Head back to the archive and keep exploring.</p><a href="/">← Back to archive</a></div>
  </div>
 </main>
}
