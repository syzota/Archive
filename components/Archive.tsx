"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { animate } from "animejs";
import { albums, type Project } from "@/lib/content";
import { CertificateBrowser, ComicCursor, HeroNameplate, IntroLoader, tiltMove, tiltLeave } from "./MotionFx";
import "./motion.css";
import "./contact.css";
import "./launch.css";
import ContactStudio from "./ContactStudio";

const DiscScene=dynamic(()=>import("./DiscScene"),{ssr:false,loading:()=> <div className="scene-wait"><span/></div>});
import { defaults, evidence, assetKind, isSafeUrl, relatedPapers, type CmsContent, type Evidence, type Experience, type Organization } from "@/lib/cms";

const categories=["All","Web","Mobile","AI & Data","GIS","Research"];
type DialogContent={kind:"project";project:Project}|{kind:"cv"}|{kind:"credential";index:number}|{kind:"catalog"}|{kind:"certificates"}|{kind:"presentation"}|{kind:"interests"}|{kind:"documentation";title:string;item:Evidence}|{kind:"experience";item:Experience}|{kind:"organization";item:Organization}|{kind:"profile"};
const artStyle=(p:Project)=>({"--art":p.color,"--ink":p.ink} as CSSProperties);

function Sleeve({p}: {p:Project}){
 return <div className={"sleeve art-"+p.art} style={artStyle(p)} aria-hidden="true">
   <div className="art-grid"/><div className="art-shape shape-a"/><div className="art-shape shape-b"/><div className="art-shape shape-c"/>
   <div className="sleeve-top"><span>SYZOTA / WORKS</span><span>{p.category.toUpperCase()}</span></div>
   <div className="art-word">{p.name}</div>
   <div className="sleeve-bottom"><span>{p.time||"PROJECT ARCHIVE"}</span><i className="barcode"/></div>
 </div>
}
function ArtCard({p,onOpen}: {p:Project;onOpen:(event:MouseEvent<HTMLButtonElement>)=>void}){
 return <button type="button" className="project-card" onClick={onOpen} onPointerMove={tiltMove} onPointerLeave={tiltLeave}>
   <div className="project-media"><div className="mini-record"/><Sleeve p={p}/><div className="project-hover-caption" aria-hidden="true"><span>{p.time||p.category}</span><b>OPEN PROJECT <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></b></div></div>
   <div className="project-info">
     <div><h3>{p.name}</h3><p>{p.category} · {p.status}</p></div><span className="plus" aria-hidden="true">+</span>
   </div>
 </button>
}
function SectionHeading({label,title,desc}:{label:string;title:string;desc?:string}){
 return <div className="section-head" data-reveal><div><p className="section-kicker"><span/> {label}</p><h2>{title}</h2></div>{desc&&<p className="section-desc">{desc}</p>}</div>
}
function DocumentationView({item}:{item:Evidence}){
 const docs=evidence(item);
 const photos=docs.filter(doc=>assetKind(doc.url,doc.kind)==="image");
 const pdfs=docs.filter(doc=>assetKind(doc.url,doc.kind)==="pdf");
 return <div className="evidence-list">
  {!docs.length&&<div className="blank-media">Documentation not added yet.</div>}
  {photos.length>0&&<DocumentationStack key={JSON.stringify(photos)} photos={photos}/>}
  {pdfs.map((doc,i)=><figure key={doc.url+i} className="evidence-item" data-file-kind="pdf"><a className="evidence-pdf" href={doc.url} target="_blank" rel="noopener noreferrer"><span className="evidence-pdf-icon" aria-hidden="true">PDF</span><span><strong>{doc.label}</strong><small>Open PDF document <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></small></span></a></figure>)}
 </div>
}
function DocumentationStack({photos}:{photos:ReturnType<typeof evidence>}){
 const [active,setActive]=useState(0);
 const touch=useRef<number|null>(null);
 const count=photos.length;
 const move=(step:number)=>setActive(n=>(n+step+count)%count);
 const current=photos[active];
 return <section className="doc-stack" aria-label="Documentation photos">
  <div className="doc-stack-stage" onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{if(touch.current===null)return;const dx=e.changedTouches[0].clientX-touch.current;touch.current=null;if(Math.abs(dx)>45)move(dx<0?1:-1)}} onTouchCancel={()=>{touch.current=null}}>
   {photos.map((doc,i)=>{
    const offset=(i-active+count)%count;
    return <button key={doc.url+i} type="button" className="doc-stack-card" data-slot={offset<3?offset:"hidden"} tabIndex={offset===0?0:-1} aria-hidden={offset!==0} aria-label={count>1?"Next documentation photo":"Open original photo"} onClick={()=>count>1?move(1):window.open(doc.url,"_blank","noopener,noreferrer")}>
     <img src={doc.url} alt={doc.label} loading={offset===0?"eager":"lazy"} draggable={false}/>
    </button>
   })}
  </div>
  <div className="doc-stack-caption" aria-live="polite"><strong>{current.label}</strong><a href={current.url} target="_blank" rel="noopener noreferrer">Open image <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></a></div>
  {count>1&&<div className="doc-stack-controls"><button type="button" onClick={()=>move(-1)} aria-label="Previous photo">←</button><span>{String(active+1).padStart(2,"0")} / {String(count).padStart(2,"0")}</span><button type="button" onClick={()=>move(1)} aria-label="Next photo">→</button></div>}
 </section>
}
function ExperienceDetail({item,organization=false}:{item:Experience|Organization;organization?:boolean}){
 const docs=evidence(item);
 return <div className="dialog-content experience-detail"><p className="section-kicker"><span/>{organization?"Organizations & leadership":"Professional experience"}</p><h2>{item.title}</h2><p className="experience-org">{item.org}</p>{item.period&&<p className="detail-time">{item.period}</p>}{item.desc&&<p>{item.desc}</p>}
  <h3>Documentation {docs.length>0&&<span>({docs.length})</span>}</h3><DocumentationView item={item}/>
 </div>;
}
export default function Archive({content=defaults}:{content?:CmsContent}){
 const {projects,experience,organizations,publications,skillGroups,credentials}=content;
 const profile=content.profile[0]||defaults.profile[0];
 const presentation=content.presentation[0];
 const interests=content.interests.map(x=>x.name);
 const cv=content.cv[0];
 const featured=projects.filter(p=>p.featured);

 const root=useRef<HTMLDivElement>(null),hero=useRef<HTMLElement>(null),heroStage=useRef<HTMLDivElement>(null);
 const origin=useRef<HTMLElement>(null),projectSection=useRef<HTMLElement>(null),track=useRef<HTMLDivElement>(null),trackViewport=useRef<HTMLDivElement>(null);
 const progress=useRef<HTMLDivElement>(null),dialog=useRef<HTMLDialogElement>(null),lenis=useRef<Lenis|null>(null),waveTrack=useRef<HTMLDivElement>(null);
 const sourceRect=useRef<DOMRect|null>(null),dialogAnimation=useRef<gsap.core.Animation|null>(null),closing=useRef(false);
 const scrollValue=useRef<number>(0),pointer=useRef<[number,number]>([0,0]);
 const [album,setAlbum]=useState(0),[manualOpen,setManualOpen]=useState<boolean|null>(null),[scrollOpened,setScrollOpened]=useState(false),[dark,setDark]=useState(false),[motion,setMotion]=useState(true);
 const [loading,setLoading]=useState(true),[introLeaving,setIntroLeaving]=useState(false),[loadProgress,setLoadProgress]=useState(0),[loadLabel,setLoadLabel]=useState("Preparing the archive");
 const [dialogContent,setDialogContent]=useState<DialogContent|null>(null),[filter,setFilter]=useState("All"),[query,setQuery]=useState("");
 const [mobileNav,setMobileNav]=useState(false);
 const [collectionView,setCollectionView]=useState<"shelf"|"wave">("wave");
 const open=manualOpen??scrollOpened;
 const lastFocus=useRef<HTMLElement|null>(null);
 const skip=()=>{setIntroLeaving(false);setLoading(false)};
 useEffect(()=>{
   const media=window.matchMedia("(prefers-reduced-motion: reduce)");
   setMotion(!media.matches);const handler=(e:MediaQueryListEvent)=>setMotion(!e.matches);media.addEventListener("change",handler);
   return()=>media.removeEventListener("change",handler);
 },[]);
 // One cohesive, skippable intro. Progress represents preparation phases, not bytes downloaded.
 useEffect(()=>{
   if(!loading)return;
   const reduced=!motion||window.matchMedia("(prefers-reduced-motion: reduce)").matches;
   const start=performance.now();const timers:ReturnType<typeof setTimeout>[]=[];let cancelled=false,finished=false;
   const later=(fn:()=>void,ms:number)=>{timers.push(setTimeout(()=>{if(!cancelled)fn()},ms))};
   setIntroLeaving(false);setLoadProgress(12);setLoadLabel("Assembling the archive");
   const finish=()=>{if(cancelled||finished)return;finished=true;setLoadProgress(100);setLoadLabel("Ready to explore");
    later(()=>{if(reduced){setLoading(false);return;}setIntroLeaving(true);later(()=>setLoading(false),620)},reduced?0:180);
   };
   if(reduced){finish();}
   else{
    later(()=>{if(!finished){setLoadProgress(40);setLoadLabel("Spinning the collection")}},730);
    later(()=>{if(!finished){setLoadProgress(76);setLoadLabel("Checking visual system")}},1500);
    later(()=>{if(!finished){setLoadProgress(92);setLoadLabel("Preparing the archive")}},2100);
    void document.fonts.ready.then(()=>{if(!cancelled)later(finish,Math.max(0,2400-(performance.now()-start)))});
    later(finish,3800);
   }
   return()=>{cancelled=true;timers.forEach(clearTimeout)};
 },[loading,motion]);
 useEffect(()=>{document.documentElement.dataset.theme=dark?"night":"day";},[dark]);
 useEffect(()=>{
   if(!loading)return;
   const old=document.body.style.overflow;document.body.style.overflow="hidden";
   return()=>{document.body.style.overflow=old};
 },[loading]);
 useEffect(()=>{
   if(loading)return;
   gsap.registerPlugin(ScrollTrigger);
   let cleanupLenis=()=>{};
   if(motion){
     const smooth=new Lenis({duration:1.04,smoothWheel:true,anchors:{offset:0}});
     lenis.current=smooth;smooth.on("scroll",ScrollTrigger.update);
     const frame=(time:number)=>smooth.raf(time*1000);
     gsap.ticker.add(frame);gsap.ticker.lagSmoothing(0);
     cleanupLenis=()=>{gsap.ticker.remove(frame);smooth.destroy();lenis.current=null;};
   }
   const ctx=gsap.context(()=>{
     ScrollTrigger.create({start:0,end:"max",onUpdate:s=>{if(progress.current)progress.current.style.transform="scaleX("+s.progress+")"}});
     if(!motion)return;
     gsap.fromTo(".hero-stage",{opacity:0,scale:.95},{opacity:1,scale:1,duration:1.15,ease:"power3.out",clearProps:"transform,opacity"});
     gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach(el=>{
       gsap.fromTo(el,{y:45,opacity:0},{y:0,opacity:1,duration:.84,ease:"power3.out",scrollTrigger:{trigger:el,start:"top 90%",once:true},clearProps:"transform,opacity"});
     });
     const mm=gsap.matchMedia();
     mm.add("(min-width: 950px)",()=>{
       if(hero.current){
         ScrollTrigger.create({trigger:hero.current,start:"top top+=72",end:"+=480",pin:true,scrub:1,anticipatePin:1,onUpdate:s=>{
           scrollValue.current=s.progress;
           setScrollOpened(s.progress>.48);
           heroStage.current?.style.setProperty("--scroll",s.progress.toFixed(3));
           if(heroStage.current)heroStage.current.dataset.scrollOpen=String(s.progress>.48);
         }});
       }
       if(projectSection.current&&track.current&&trackViewport.current){
         const distance=()=>Math.max(0,track.current!.scrollWidth-trackViewport.current!.clientWidth);
         if(distance()>0)gsap.to(track.current,{x:()=>-distance(),ease:"none",scrollTrigger:{trigger:projectSection.current,start:"top top+=72",end:()=>"+="+(distance()+260),pin:true,scrub:1,invalidateOnRefresh:true,anticipatePin:1}});
       }
       if(origin.current)gsap.to(".origin-art",{rotate:-3,yPercent:-11,ease:"none",scrollTrigger:{trigger:origin.current,start:"top bottom",end:"bottom top",scrub:true}});
       gsap.to(".research-disc",{rotate:90,xPercent:15,ease:"none",scrollTrigger:{trigger:"#research",start:"top bottom",end:"bottom top",scrub:1}});
       gsap.to(".research-book",{rotate:4,yPercent:-7,ease:"none",scrollTrigger:{trigger:"#research",start:"top bottom",end:"bottom top",scrub:1}});
       return()=>{scrollValue.current=0;setScrollOpened(false);heroStage.current?.style.setProperty("--scroll","0");if(heroStage.current)heroStage.current.dataset.scrollOpen="false";};
     });
     mm.add("(max-width: 949px)",()=>{scrollValue.current=0;});
   },root);
   const resize=()=>ScrollTrigger.refresh();
   window.addEventListener("resize",resize);
   document.fonts.ready.then(resize);
   return()=>{window.removeEventListener("resize",resize);ctx.revert();cleanupLenis();};
 },[loading,motion]);
 useEffect(()=>{
   const d=dialog.current;if(!dialogContent||!d)return;
   dialogAnimation.current?.kill();closing.current=false;delete d.dataset.closing;
   const wasOpen=d.open;
   if(!wasOpen){lastFocus.current=document.activeElement as HTMLElement;d.showModal();lenis.current?.stop();}
   d.scrollTop=0;
   const src=sourceRect.current;sourceRect.current=null;
   const body=d.querySelector<HTMLElement>(".dialog-content");
   if(!motion){gsap.set(d,{clearProps:"transform,opacity"});return;}
   const timeline=gsap.timeline({defaults:{ease:"power3.out"}});dialogAnimation.current=timeline;
   if(!wasOpen){
     const r=d.getBoundingClientRect();
     const x=src?src.x+src.width/2-r.x-r.width/2:0,y=src?src.y+src.height/2-r.y-r.height/2:22;
     const sx=src?Math.max(.18,Math.min(1,src.width/r.width)):.95,sy=src?Math.max(.18,Math.min(1,src.height/r.height)):.95;
     timeline.fromTo(d,{x,y,scaleX:sx,scaleY:sy,opacity:src ? .35 : 0},{x:0,y:0,scaleX:1,scaleY:1,opacity:1,duration:.57,ease:"expo.out",clearProps:"transform,opacity"});
     if(body)timeline.fromTo(body,{opacity:0,y:22},{opacity:1,y:0,duration:.37,clearProps:"transform,opacity"},.19);
   }else if(body){
     timeline.fromTo(body,{opacity:.1,y:16},{opacity:1,y:0,duration:.35,clearProps:"transform,opacity"});
     d.querySelector<HTMLButtonElement>(".dialog-head button")?.focus({preventScroll:true});
   }
   return()=>{timeline.kill();if(body)gsap.set(body,{clearProps:"transform,opacity"})};
 },[dialogContent,motion]);
 useEffect(()=>{if(!loading){const id=requestAnimationFrame(()=>ScrollTrigger.refresh());return()=>cancelAnimationFrame(id)}},[collectionView,loading]);
 useEffect(()=>{if(mobileNav){const key=(e:KeyboardEvent)=>{if(e.key==="Escape")setMobileNav(false)};document.addEventListener("keydown",key);return()=>document.removeEventListener("keydown",key)}},[mobileNav]);
 function closeDialog(){
   const d=dialog.current;if(!d?.open||closing.current)return;
   if(!motion){d.close();return;}
   closing.current=true;d.dataset.closing="true";dialogAnimation.current?.kill();
   dialogAnimation.current=gsap.to(d,{opacity:0,scale:.96,y:12,duration:.27,ease:"power2.in",onComplete:()=>d.close()});
 }
 function afterClose(){
   const d=dialog.current;dialogAnimation.current?.kill();closing.current=false;
   if(d){delete d.dataset.closing;gsap.set(d,{clearProps:"transform,opacity"});}
   sourceRect.current=null;setDialogContent(null);lenis.current?.start();lastFocus.current?.focus({preventScroll:true});
 }
 function openDetails(next:DialogContent,e:MouseEvent<HTMLButtonElement>){
   sourceRect.current=e.currentTarget.getBoundingClientRect();setDialogContent(next);
 }
 function openProject(p:Project,e:MouseEvent<HTMLButtonElement>){openDetails({kind:"project",project:p},e)}
 function slideWave(dir:number){const el=waveTrack.current;if(!el)return;const card=el.querySelector<HTMLElement>(".album-tile");if(card)el.scrollBy({left:dir*(card.offsetWidth+16),behavior:motion?"smooth":"auto"})}

 function selectAlbum(next:number){setAlbum((next+albums.length)%albums.length);setManualOpen(null)}
 function go(id:string,e?:MouseEvent<HTMLAnchorElement>){setMobileNav(false);const el=document.getElementById(id);if(lenis.current&&el){e?.preventDefault();lenis.current.scrollTo(el,{offset:0});history.replaceState(null,"","#"+id)}}
 function replay(){setIntroLeaving(false);setLoadProgress(0);setLoadLabel("Assembling the archive");setLoading(true);}
 function switchTheme(e:MouseEvent<HTMLButtonElement>){setDark(v=>!v);if(motion)animate(e.currentTarget,{scale:[1,1.13,1],duration:520,ease:"out(3)"});}
 const filtered=projects.filter(p=>(filter==="All"||p.category===filter)&&[p.name,p.description,p.category,...p.stack].join(" ").toLowerCase().includes(query.toLowerCase()));
 return <div className="archive-app" ref={root} data-motion={motion?"on":"off"}>
  {loading&&<IntroLoader progress={loadProgress} label={loadLabel} leaving={introLeaving} onSkip={skip}/>}
  <ComicCursor enabled={motion&&!loading}/>
  <header className="site-header">
    <a className="brand" href="#home" onClick={e=>go("home",e)} aria-label="Syzota home">SYZOTA<span>.</span></a>
    <nav className={mobileNav?"main-nav is-open":"main-nav"} aria-label="Main navigation">
     <a href="#origin" onClick={e=>go("origin",e)}>About</a><a href="#projects" onClick={e=>go("projects",e)}>Projects</a><a href="#research" onClick={e=>go("research",e)}>Research</a><a href="#skills" onClick={e=>go("skills",e)}>Skills</a><a href="#contact" onClick={e=>go("contact",e)}>Contact</a><a href="/recruiter" className="recruiter-nav">Recruiter</a>
    </nav>
    <div className="header-right"><button className="cv-button" onClick={()=>setDialogContent({kind:"cv"})}>CV</button><button className="motion-control" aria-label={motion?"Reduce motion":"Enable motion"} aria-pressed={!motion} title={motion?"Reduce motion":"Enable motion"} onClick={()=>setMotion(v=>!v)}>{motion?"Ⅱ":"→"}</button><button className="theme-toggle" aria-label={dark?"Switch to day mode":"Switch to night mode"} aria-pressed={dark} onClick={switchTheme}><span>{dark?"☾":"☼"}</span></button><button className="mobile-menu" aria-label="Toggle navigation" aria-expanded={mobileNav} onClick={()=>setMobileNav(v=>!v)}>{mobileNav?"×":"☰"}</button></div>
    <div className="page-progress" ref={progress}/>
  </header>
  <main id="home">
   <section className="hero" ref={hero}>
    <HeroNameplate name={profile.name} semester={profile.semester} ready={!loading}/>
    <div className="hero-grid hero-grid-solo">
     <div className="hero-stage" ref={heroStage} onPointerMove={e=>{const r=e.currentTarget.getBoundingClientRect();pointer.current=[(e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2];e.currentTarget.style.setProperty("--mx",String(pointer.current[0]));e.currentTarget.style.setProperty("--my",String(pointer.current[1]))}} onPointerLeave={e=>{pointer.current=[0,0];e.currentTarget.style.setProperty("--mx","0");e.currentTarget.style.setProperty("--my","0")}}>
      <div className="stage-frame"><div className="stage-top"><span className="slanted-label">COLLECTOR SERIES</span><span>{String(album+1).padStart(2,"0")} / {String(albums.length).padStart(2,"0")}</span></div>
        <div className="stage-art"><div className="stage-rays"/><div className="stage-orb"/><div className="stage-cross">+</div><div className="stage-cross second">+</div><DiscScene album={album} open={open} scroll={scrollValue} pointer={pointer} motion={motion}/></div>
        <div className="stage-bottom"><div className="stage-album"><strong>{albums[album].name}</strong><span>{albums[album].sub}</span></div><div className="album-controls"><button aria-label="Previous album" onClick={()=>selectAlbum(album-1)}>←</button><button className="case-button" aria-pressed={open} onClick={()=>setManualOpen(!open)}>{open?"Close case":"Open case"}</button><button aria-label="Next album" onClick={()=>selectAlbum(album+1)}>→</button><a href={"#"+albums[album].id} onClick={e=>go(albums[album].id,e)} aria-label={"Explore "+albums[album].name}>≡</a></div></div>
      </div><div className="stage-meta">SCROLL TO ROTATE <span>•</span> MOVE TO INSPECT</div>
     </div>
    </div>
   </section>
   <div className="marquee" aria-label="Web development, software engineering, mobile applications, React, TypeScript, Laravel, Flutter, WebGL and GLSL"><div>{[0,1,2].map(i=><span key={i} aria-hidden={i>0}>WEB DEVELOPMENT <b>✦</b> SOFTWARE ENGINEERING <b>✦</b> MOBILE APPLICATIONS <b>✦</b> REACT <b>✦</b> TYPESCRIPT <b>✦</b> LARAVEL <b>✦</b> FLUTTER <b>✦</b> WEBGL / GLSL <b>✦</b>&nbsp;</span>)}</div></div>
   <section id="collection" className="section collection">
     <SectionHeading label="The collection" title="Portfolio archive"/>
     <div className="collection-controls" role="group" aria-label="Collection layout"><button aria-pressed={collectionView==="shelf"} onClick={()=>setCollectionView("shelf")}>Shelf</button><button aria-pressed={collectionView==="wave"} onClick={()=>setCollectionView("wave")}>Wave</button>{collectionView==="wave"&&<><button className="wave-arrow" aria-label="Previous albums" onClick={()=>slideWave(-1)}>←</button><button className="wave-arrow" aria-label="Next albums" onClick={()=>slideWave(1)}>→</button></>}</div>
     <div ref={waveTrack} className={"album-grid "+(collectionView==="wave"?"album-wave":"")} aria-label="Portfolio albums">{albums.map((a,i)=><a href={"#"+a.id} onClick={e=>go(a.id,e)} className="album-tile" onPointerMove={tiltMove} onPointerLeave={tiltLeave} key={a.id} style={{"--album":a.color,"--album2":a.secondary} as CSSProperties} data-reveal>
       <div className="tile-art"><div className="tile-disc"/><div className="tile-cover"><span className="tile-index">VOL. {String(i+1).padStart(2,"0")}</span><span className="tile-symbol">{a.symbol}</span><strong>{a.name}</strong></div></div>
       <div className="tile-caption"><div><strong>{a.name}</strong><span>{a.sub}</span></div><b>+</b></div></a>)}</div>
   </section>
   <section id="origin" className="section origin" ref={origin}>
    <div className="origin-layout">
      <div className="origin-art" aria-label="Profile artwork"><div className="origin-paper"><div className="origin-art-top"><span>ABOUT ME</span><span>VOL. 01</span></div><div className="halftone"/><div className="profile-slot">{isSafeUrl(profile.image)?<img className="profile" src={profile.image} alt={profile.name} style={{width:"100%",height:"100%",objectFit:"contain"}}/>:<><div className="profile silhouette"><span>PROFILE<br/>PHOTO</span></div><span className="slot-note">Photo to be added</span></>}</div><div className="origin-art-bottom">INFORMATION SYSTEMS</div><button type="button" className="origin-profile-action" aria-label="Open profile" onClick={e=>openDetails({kind:"profile"},e)}><span>Explore profile <svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></span></button></div></div>
      <div className="origin-copy">
       <p className="section-kicker" data-reveal><span/> About me</p>
       <h2 data-reveal>{profile.name}</h2>
       <p className="lead" data-reveal>Certified Junior Web Developer and Information Systems student at {profile.university} · {profile.semester}.</p>
       <p data-reveal>I build software, explore research, and care about advocacy, equitable opportunities, and community needs. For me, technology is most meaningful when it helps someone.</p>
       <div className="origin-stat" data-reveal><div><strong>3.97<span>/4</span></strong><span>Reported GPA</span></div><div><strong>{publications.length}</strong><span>Reported publications</span></div><div><strong>2×</strong><span>Laboratory assistant</span></div></div>
       <div className="experience-list" data-reveal><h3>Professional experience</h3>{experience.map(e=><article key={e.title+e.org}><button type="button" className="experience-open" onClick={event=>openDetails({kind:"experience",item:e},event)}><div><h4>{e.title}</h4><p>{e.org}</p>{e.period&&<p className="experience-period">{e.period}</p>}</div><div className="experience-summary"><span>{e.desc}</span><small>{evidence(e).length?evidence(e).length+" file(s)":"View details"} <b aria-hidden="true"><svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></b></small></div></button></article>)}</div>
       <details data-reveal className="org-details" onToggle={()=>requestAnimationFrame(()=>ScrollTrigger.refresh())}><summary>Organizations & leadership <span>+</span></summary><ul>{organizations.map(o=><li key={o.title+o.org}><button type="button" className="organization-open" onClick={event=>openDetails({kind:"organization",item:o},event)}><span><strong>{o.title}</strong><small>{o.org}{o.period?" · "+o.period:""}</small></span><span className="org-open-label">{evidence(o).length?evidence(o).length+" file(s)":"Details"} <b aria-hidden="true"><svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></b></span></button></li>)}</ul></details>
       <button className="cta outline" onClick={()=>setDialogContent({kind:"cv"})}>View CV <span>+</span></button>
      </div>
     </div>
   </section>
   <section id="projects" className="section projects" ref={projectSection}>
     <SectionHeading label="The projects" title="Projects" desc="Selected software, data, AI and community projects. Scroll to browse the featured collection."/>
     <div className="project-shelf" ref={trackViewport}><div className="project-track" ref={track}>{featured.map(p=><ArtCard key={p.id} p={p} onOpen={e=>openProject(p,e)}/>)}</div></div>
     <div className="shelf-bottom"><span>FEATURED WORKS / {featured.length} SELECTED</span><button className="cta yellow" onClick={()=>{setFilter("All");setQuery("");setDialogContent({kind:"catalog"})}}>All {projects.length} projects <span>+</span></button></div>
   </section>
   <section id="research" className="section research">
     <SectionHeading label="Research files" title="Publications" desc="A collection of publications and research presentations."/>
     <div className="research-layout">
      <div className="research-visual" data-reveal><div className="research-disc"/><div className="research-book"><span>SYZOTA / RESEARCH FILES</span><strong>{String(publications.length).padStart(2,"0")}</strong><div>RESEARCH<br/>IN MOTION.</div><small>PUBLICATIONS & SEMINARS</small></div></div>
      <div className="research-list" data-reveal>{publications.map((p,i)=><Fragment key={p.url}><a href={p.url} target="_blank" rel="noopener noreferrer"><span className="track-number">{String(i+1).padStart(2,"0")}</span><div><strong>{p.title}</strong><span>{p.venue} · Open publication</span></div><b aria-hidden="true"><svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></b></a>{evidence(p).length>0&&<button className="underlink" onClick={()=>setDialogContent({kind:"documentation",title:p.title,item:p})}>View documentation</button>}</Fragment>)}{presentation&&<button className="speaker-note" onClick={()=>setDialogContent({kind:"presentation"})}><span>SEMNASRETRO · PRESENTER</span><strong>{presentation.title}</strong><span>{presentation.date} · View documentation</span></button>}</div>
     </div>
   </section>
   <section id="skills" className="section arsenal">
     <SectionHeading label="Skills" title="Tech stack" desc="Languages, frameworks, graphics and tools used in my projects."/>
     <div className="skill-grid">{skillGroups.map((g,i)=><article className="skill-card" key={g.name} data-reveal onPointerMove={tiltMove} onPointerLeave={tiltLeave} style={{"--skill-color":["#ed1d24","#ffd32a","#1d4e9e","#f5f3eb","#ffd32a","#1d4e9e"][i%6]} as CSSProperties}><div className="skill-card-top"><h3>{g.name}</h3><span>{["</>","{ }","▣","▤","✦","ϟ"][i%6]}</span></div><div className="skill-chips">{g.items.map((x,j)=><span key={x} style={{"--i":j} as CSSProperties}>{x}</span>)}</div></article>)}</div>
   </section>
   <section id="awards" className="section awards">
     <SectionHeading label="Credentials" title="Certifications & awards" desc="Credentials, learning milestones, and recognition. Certificate scans can be added later."/>
     <div className="credential-grid">{credentials.slice(0,4).map((c,i)=><button className="credential-card" key={c.name} onPointerMove={tiltMove} onPointerLeave={tiltLeave} onClick={()=>setDialogContent({kind:"credential",index:i})} data-reveal><div className="credential-inner"><div className="credential-front"><span>{c.type}</span><b>{i===3?"★":"✦"}</b><strong>{c.name}</strong><small>{c.issuer}</small></div><div className="credential-back"><span>DOCUMENTATION</span><strong>Certificate<br/>placeholder</strong><small>Open details</small></div></div></button>)}</div>
     <div className="certificate-actions"><button className="cta outline" onClick={()=>setDialogContent({kind:"certificates"})}>See all certificates <span>+</span></button></div>
   </section>
   <section id="off-record" className="section off-record">
     <button type="button" className="record-art record-open" onClick={()=>setDialogContent({kind:"interests"})} aria-label="Open personal interests"><div className="record"><div className="record-label">SIDE<br/>B<small>SYZOTA</small></div></div></button>
   </section>
   <footer id="contact" className="footer"><ContactStudio motion={motion} onCV={()=>setDialogContent({kind:"cv"})}/><div className="footer-foot"><a className="brand" href="#home" onClick={e=>go("home",e)}>SYZOTA<span>.</span></a><div><button onClick={()=>setMotion(v=>!v)} aria-pressed={!motion}>{motion?"Reduce motion":"Enable motion"}</button><button onClick={replay}>Replay intro</button></div><span>INTERACTIVE ARCHIVE / V0.7</span></div></footer>
  </main>
  <dialog className="detail-dialog" data-kind={dialogContent?.kind} aria-label="Archive details" data-lenis-prevent ref={dialog} onClose={afterClose} onCancel={e=>{e.preventDefault();closeDialog()}} onClick={e=>{if(e.target===dialog.current)closeDialog()}}>
   <div className="dialog-head"><span>{dialogContent?.kind==="catalog"?"PROJECT ARCHIVE":"SYZOTA / ARCHIVE"}</span><button aria-label="Close details" onClick={closeDialog}>×</button></div>
   {dialogContent?.kind==="project"&&<div className="dialog-content project-detail"><div className="detail-art-column"><div className="detail-art"><Sleeve p={dialogContent.project}/></div></div><div><p className="section-kicker"><span/>{dialogContent.project.category} · {dialogContent.project.status}</p><h2>{dialogContent.project.name}</h2><p className="detail-time">{dialogContent.project.time}</p><p>{dialogContent.project.description}</p><h3>Contribution</h3><p>{dialogContent.project.contribution}</p><h3>Technology</h3><div className="detail-tags">{dialogContent.project.stack.map(s=><span key={s}>{s}</span>)}</div>{dialogContent.project.links?.length?<div className="project-links"><h3>Project links</h3>{dialogContent.project.links.map(l=><a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer" className="project-link">{l.label}</a>)}</div>:null}{relatedPapers(dialogContent.project,publications).length>0&&<div className="project-links"><h3>Related publications</h3>{relatedPapers(dialogContent.project,publications).map(p=><a key={p.url} className="related-paper" href={p.url} target="_blank" rel="noopener noreferrer">{p.title}</a>)}</div>}{evidence(dialogContent.project).length?<DocumentationView item={dialogContent.project}/>:<div className="blank-media">Project screenshot / documentation<br/><small>Replace with reviewed assets</small></div>}{dialogContent.project.id==="reels"&&!evidence(dialogContent.project).length&&<div className="blank-media">Competition poster<br/><small>Add the poster image here</small></div>}{<button className="underlink" onClick={()=>setDialogContent({kind:"catalog"})}>Browse all projects</button>}</div></div>}
   {dialogContent?.kind==="catalog"&&<div className="dialog-content"><h2>All projects</h2><div className="catalog-controls"><label>Search projects<input type="search" placeholder="Name, technology, category..." value={query} onChange={e=>setQuery(e.target.value)}/></label><div className="filters" aria-label="Project categories">{categories.map(c=><button key={c} aria-pressed={filter===c} onClick={()=>setFilter(c)}>{c}</button>)}</div></div><p className="results-count">{filtered.length} projects</p><div className="catalog-grid">{filtered.map(p=><ArtCard key={p.id} p={p} onOpen={e=>openProject(p,e)}/>)}</div>{!filtered.length&&<p>No matching projects. Try another search.</p>}</div>}
   {dialogContent?.kind==="cv"&&<div className="dialog-content"><h2>Curriculum vitae</h2>{cv&&isSafeUrl(cv.url)?<>{assetKind(cv.url,cv.kind)==="pdf"?<iframe title="Curriculum vitae PDF" src={cv.url} style={{width:"100%",height:"min(65vh,720px)",border:"1px solid currentColor"}}/>:<img className="documentation-image" src={cv.url} alt="Curriculum vitae"/>}<p><a className="cta yellow" href={cv.url} target="_blank" rel="noopener noreferrer">Open {assetKind(cv.url,cv.kind)==="pdf"?"PDF":"image"} <span><svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></span></a></p></>:<div className="blank-media tall">CV not uploaded yet.</div>}</div>}
   {dialogContent?.kind==="credential"&&<div className="dialog-content"><p className="section-kicker"><span/>{credentials[dialogContent.index].type}</p><h2>{credentials[dialogContent.index].name}</h2><p>{credentials[dialogContent.index].issuer}</p>{evidence(credentials[dialogContent.index]).length?<DocumentationView item={credentials[dialogContent.index]}/>:<div className="blank-media tall">CERTIFICATE FILE PLACEHOLDER</div>}{isSafeUrl(credentials[dialogContent.index].url)&&<a className="cta yellow" href={credentials[dialogContent.index].url} target="_blank" rel="noopener noreferrer">Open credential link</a>}<p><button className="underlink" onClick={()=>setDialogContent({kind:"certificates"})}>Browse all certificates</button></p></div>}
   {dialogContent?.kind==="certificates"&&<div className="dialog-content"><CertificateBrowser credentials={credentials} onOpen={index=>setDialogContent({kind:"credential",index})} motion={motion}/></div>}
   {dialogContent?.kind==="presentation"&&presentation&&<div className="dialog-content"><p className="section-kicker"><span/>{presentation.event} · Presenter</p><h2>{presentation.title}</h2><p>{presentation.date}</p>{evidence(presentation).length?<DocumentationView item={presentation}/>:<div className="blank-media tall">PRESENTATION PHOTO PLACEHOLDER</div>}<a className="project-link" href="https://e-journals2.unmul.ac.id/index.php/kretisi/article/view/6459" target="_blank" rel="noopener noreferrer">Open publication</a></div>}
   {dialogContent?.kind==="documentation"&&<div className="dialog-content"><h2>{dialogContent.title}</h2><DocumentationView item={dialogContent.item}/></div>}
   {dialogContent?.kind==="experience"&&<ExperienceDetail item={dialogContent.item}/>}
   {dialogContent?.kind==="organization"&&<ExperienceDetail item={dialogContent.item} organization/>}
   {dialogContent?.kind==="profile"&&<div className="dialog-content profile-detail"><p className="section-kicker"><span/> About me</p><h2>{profile.name}</h2><div className="profile-detail-grid">{isSafeUrl(profile.image)&&<img src={profile.image} alt={profile.name} className="documentation-image"/>}<div><p>Certified Junior Web Developer &amp; Information Systems student</p><p>{profile.university} · {profile.semester}</p><p>I build software, explore research, and care about advocacy, equitable opportunities, and community needs.</p><button className="cta yellow" onClick={()=>setDialogContent({kind:"cv"})}>View CV <span>+</span></button></div></div></div>}
   {dialogContent?.kind==="interests"&&<div className="dialog-content"><h2>Interests</h2><div className="interest-list">{interests.map(item=><span key={item}>{item}</span>)}</div></div>}
  </dialog>
 </div>
}
