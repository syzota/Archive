import type {Metadata} from "next";
import {getPublicContent} from "@/lib/public-content";
import {defaults,isSafeUrl,assetKind,relatedPapers} from "@/lib/cms";
import "./recruiter.css";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Recruiter Mode | SYZOTA",description:"A quick professional overview of Putri Syafana Afrillia's work, skills, research and experience."};

export default async function RecruiterPage(){
 const content=await getPublicContent();
 const profile=content.profile[0]||defaults.profile[0];
 const cv=content.cv[0];
 const featured=content.projects.filter(p=>p.featured);
 const selected=featured.length?featured:content.projects.slice(0,6);
 const rest=content.projects.filter(p=>!selected.includes(p));
 const ProjectCard=({p}:{p:typeof content.projects[number]})=><article className="r-project"><div className="r-project-head"><span>{p.category} · {p.status}</span>{p.time&&<span>{p.time}</span>}</div><h3>{p.name}</h3><p>{p.description}</p>{p.contribution&&<p className="r-contribution"><strong>Contribution:</strong> {p.contribution}</p>}<div className="r-tags">{p.stack.map((tech,i)=><span key={tech+i}>{tech}</span>)}</div><div className="r-link-row">{p.links?.filter(l=>isSafeUrl(l.url)).map((l,i)=><a key={l.url+i} href={l.url} target="_blank" rel="noopener noreferrer">{l.label} ↗</a>)}{relatedPapers(p,content.publications).map((paper,i)=><a key={paper.url+i} href={paper.url} target="_blank" rel="noopener noreferrer">{paper.venue} publication ↗</a>)}</div></article>;
 return <div className="recruiter-page">
  <header className="r-header"><a className="brand" href="/">SYZOTA<span>.</span></a><nav aria-label="Recruiter navigation"><a href="/">← Interactive archive</a><a href="/#contact" className="r-header-cta">Contact ↗</a></nav></header>
  <main className="r-main">
   <section className="r-intro">
   <div><span className="r-kicker">Recruiter mode</span><h1>{profile.name}</h1><p className="r-role">Certified Junior Web Developer · Information Systems Student</p><p>{profile.university} · {profile.semester}</p>
    <p className="r-bio">Working across web and mobile development, data analysis, research, and technology for community needs.</p>
    <div className="r-actions">{cv&&isSafeUrl(cv.url)?<a className="r-action primary" href={cv.url} target="_blank" rel="noopener noreferrer">View CV ({assetKind(cv.url,cv.kind)==="pdf"?"PDF":"image"}) ↗</a>:null}<a className="r-action" href="/#contact">Get in touch ↗</a><a className="r-action" href="/#projects">Explore interactive projects ↗</a></div>
   </div>
   {isSafeUrl(profile.image)&&<img className="r-portrait" src={profile.image} alt={profile.name}/>}
   </section>
   <div className="r-metrics"><div><strong>{content.projects.length}</strong><span>Projects</span></div><div><strong>{content.publications.length}</strong><span>Publications</span></div><div><strong>{content.credentials.length}</strong><span>Credentials & awards</span></div></div>
   <nav aria-label="Jump to information" className="r-jumps"><a href="#r-experience">Experience</a><a href="#r-projects">Projects</a><a href="#r-skills">Skills</a><a href="#r-research">Publications</a><a href="#r-credentials">Credentials</a><a href="#r-organizations">Organizations</a></nav>
   <section id="r-experience" className="r-section"><h2>Experience</h2><div className="r-list">{content.experience.map((e,i)=><article key={e.title+e.org+i}><div><h3>{e.title}</h3><p>{e.org}</p>{e.desc&&<p>{e.desc}</p>}</div>{e.period&&<span>{e.period}</span>}</article>)}</div></section>
   <section id="r-projects" className="r-section"><h2>Selected projects</h2><div className="r-projects">{selected.map((p,i)=><ProjectCard key={p.id+i} p={p}/>)}</div>{rest.length>0&&<details className="r-more"><summary>View {rest.length} more projects</summary><div className="r-projects">{rest.map((p,i)=><ProjectCard key={p.id+i} p={p}/>)}</div></details>}</section>
   <section id="r-skills" className="r-section"><h2>Tech stack</h2><div className="r-skills">{content.skillGroups.map((g,i)=><div key={g.name+i}><h3>{g.name}</h3><div className="r-tags">{g.items.map((t,j)=><span key={t+j}>{t}</span>)}</div></div>)}</div></section>
   <section id="r-research" className="r-section"><h2>Publications</h2><div className="r-list">{content.publications.map((p,i)=><article key={p.url+i}><div><h3>{p.title}</h3><p>{p.venue}</p></div>{isSafeUrl(p.url)&&<a href={p.url} target="_blank" rel="noopener noreferrer">Read ↗</a>}</article>)}</div>{content.presentation.map((p,i)=><article className="r-speaking" key={p.title+i}><span>{p.event} · {p.date}</span><h3>{p.title}</h3><a href="/#research">Conference details ↗</a></article>)}</section>
   <section id="r-credentials" className="r-section"><h2>Credentials & awards</h2><div className="r-list">{content.credentials.map((c,i)=><article key={c.name+i}><div><h3>{c.name}</h3><p>{c.issuer} · {c.type}</p></div>{isSafeUrl(c.url)&&<a href={c.url} target="_blank" rel="noopener noreferrer">Verify ↗</a>}</article>)}</div></section>
   <section id="r-organizations" className="r-section"><h2>Organizations & leadership</h2><div className="r-list">{content.organizations.map((o,i)=><article key={o.title+o.org+i}><div><h3>{o.title}</h3><p>{o.org}</p>{o.desc&&<p>{o.desc}</p>}</div>{o.period&&<span>{o.period}</span>}</article>)}</div></section>
  </main><footer className="r-footer"><a className="brand" href="/">SYZOTA<span>.</span></a><a href="/">Return to the full archive ↗</a><a href="/#contact">Get in touch ↗</a></footer>
 </div>;
}
