import "./lost-record.css";
export default function NotFound(){
 return <main className="lost-record-page">
  <header><a className="brand" href="/">SYZOTA<span>.</span></a><a href="/recruiter">Recruiter mode ↗</a></header>
  <div className="lost-record-layout">
   <div className="lost-record-art" aria-hidden="true"><div className="lost-disc"><div className="lost-disc-label"><span>404</span><i/></div></div><div className="lost-scratch">TRACK<br/>MISSING</div></div>
   <div className="lost-record-copy"><span>ERROR 404 / RECORD NOT FOUND</span><h1>Wrong<br/>track.</h1><p>This page isn't in the collection. Head back to the archive and keep exploring.</p><a href="/">← Back to archive</a></div>
  </div>
 </main>
}
