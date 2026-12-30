"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import type { Credential } from "@/lib/content";

// Pointer coordinates are CSS variables; no React render on mouse movement.
export function tiltMove(e:ReactPointerEvent<HTMLElement>){
 const el=e.currentTarget;
 if(e.pointerType!=="mouse"||el.closest('[data-motion="off"]')||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 const r=el.getBoundingClientRect();
 const x=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),y=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));
 el.style.setProperty("--tx",((x-.5)*2).toFixed(3));el.style.setProperty("--ty",((.5-y)*2).toFixed(3));
 el.style.setProperty("--gx",(x*100).toFixed(1)+"%");el.style.setProperty("--gy",(y*100).toFixed(1)+"%");
 el.dataset.tilting="true";
}
export function tiltLeave(e:ReactPointerEvent<HTMLElement>){
 const el=e.currentTarget;el.style.setProperty("--tx","0");el.style.setProperty("--ty","0");el.style.setProperty("--gx","50%");el.style.setProperty("--gy","50%");delete el.dataset.tilting;
}

export function IntroLoader({progress,label,leaving,onSkip}:{progress:number;label:string;leaving:boolean;onSkip:()=>void}){
 return <div className="loader motion-intro" data-leaving={leaving} aria-label="Loading portfolio">
  <div className="intro-curtain intro-left" aria-hidden="true"/><div className="intro-curtain intro-right" aria-hidden="true"/>
  <div className="intro-grain" aria-hidden="true"/>
  <div className="loader-layout motion-loader-layout">
   <div className="intro-machine" aria-hidden="true">
    <div className="intro-target"><div className="intro-ticks"/><div className="intro-crosshair intro-cross-x"/><div className="intro-crosshair intro-cross-y"/></div>
    <div className="intro-orbit orbit-one"><i/></div><div className="intro-orbit orbit-two"><i/></div>
    <div className="loader-orbit"><div className="loader-disc"><div className="loader-hole"/></div><div className="loader-axis"/><div className="loader-cross"/></div>
    <div className="intro-build">{Array.from({length:6},(_,i)=><i key={i} style={{"--i":i} as CSSProperties}/>)}</div>
    <div className="intro-scan"/>
   </div>
   <div className="intro-brand-wrap"><div className="loader-brand">SYZOTA<span>.</span></div></div>
   <div className="loader-status" role="status" aria-live="polite"><span>{label}</span><strong>{progress}%</strong></div>
   <div className="loader-progress" role="progressbar" aria-label="Archive loading" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><div style={{width:progress+"%"}}/></div>
   <button className="underlink intro-skip" onClick={onSkip}>Skip intro <span aria-hidden="true"><svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></span></button>
  </div>
 </div>
}

export function HeroNameplate({name,semester,ready}:{name:string;semester:string;ready:boolean}){
 return <div className="hero-top motion-nameplate" data-ready={ready}>
  <div className="identity-main"><span className="identity-emblem" aria-hidden="true"><i/><i/><i/><i/><b>✦</b></span>
   <h1 className="profile-name" aria-label={name}>{name.split(/\s+/).filter(Boolean).map((word,i)=><span className="name-word" key={i} style={{"--i":i} as CSSProperties}><span>{word}</span></span>)}</h1>
  </div>
  <div className="identity-pass"><span>INFORMATION SYSTEMS</span><strong>{semester.toUpperCase()}</strong></div>
 </div>
}

export function ComicCursor({enabled}:{enabled:boolean}){
 const layer=useRef<HTMLDivElement>(null),ring=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  if(!enabled||!window.matchMedia("(hover: hover) and (pointer: fine)").matches)return;
  let frame=0,x=0,y=0,active=false;const root=layer.current,marker=ring.current;
  if(!root||!marker)return;
  function draw(){frame=0;if(!marker)return;marker.style.transform="translate3d("+x+"px,"+y+"px,0) translate(-50%,-50%)";marker.dataset.visible=active?"true":"false"}
  function move(e:PointerEvent){
   if(e.pointerType!=="mouse")return;
   x=e.clientX;y=e.clientY;const target=e.target instanceof Element?e.target:null;
   active=!document.querySelector(".detail-dialog[open]")&&!target?.closest("input,textarea,select")&&!target?.closest(".loader");
   marker!.dataset.target=target?.closest("a,button,summary")?"action":"plain";
   if(!frame)frame=requestAnimationFrame(draw);
  }
  function hide(){active=false;if(!frame)frame=requestAnimationFrame(draw)}
  function burst(e:PointerEvent){
   if(e.pointerType!=="mouse"||e.button!==0||document.querySelector(".detail-dialog[open]")||(e.target instanceof Element&&e.target.closest("input,textarea,select,.loader")))return;
   const spark=document.createElement("div");spark.className="comic-cursor-burst";spark.style.left=e.clientX+"px";spark.style.top=e.clientY+"px";
   for(let i=0;i<6;i++){const ray=document.createElement("i");ray.style.setProperty("--r",i*60+"deg");spark.appendChild(ray)}
   root!.appendChild(spark);spark.addEventListener("animationend",()=>spark.remove(),{once:true});window.setTimeout(()=>spark.remove(),700);
  }
  window.addEventListener("pointermove",move,{passive:true});window.addEventListener("pointerdown",burst,{passive:true});document.addEventListener("pointerleave",hide);window.addEventListener("blur",hide);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("pointermove",move);window.removeEventListener("pointerdown",burst);document.removeEventListener("pointerleave",hide);window.removeEventListener("blur",hide);marker.dataset.visible="false";root.querySelectorAll(".comic-cursor-burst").forEach(n=>n.remove())};
 },[enabled]);
 return <div className="comic-cursor-layer" ref={layer} aria-hidden="true"><div className="comic-cursor" ref={ring}><span/></div></div>
}

export function PointerCat({motion}:{motion:boolean}){
 const cat=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=cat.current;
  if(!el||!motion||!window.matchMedia("(hover: hover) and (pointer: fine)").matches)return;
  let visible=false,frame=0,x=0,y=0;
  const observer=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??false});observer.observe(el);
  function move(e:PointerEvent){if(!visible||e.pointerType!=="mouse")return;x=e.clientX;y=e.clientY;
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;const eyes=el!.querySelectorAll<HTMLElement>(".cat-eye");eyes.forEach(eye=>{
    const r=eye.getBoundingClientRect(),dx=x-(r.x+r.width/2),dy=y-(r.y+r.height/2),distance=Math.hypot(dx,dy)||1;
    const limit=Math.min(r.width,r.height)*.20,amount=Math.min(limit,distance*.075);
    eye.style.setProperty("--px",dx/distance*amount+"px");eye.style.setProperty("--py",dy/distance*amount+"px");
   })});
  }
  window.addEventListener("pointermove",move,{passive:true});
  return()=>{observer.disconnect();window.removeEventListener("pointermove",move);cancelAnimationFrame(frame);el.querySelectorAll<HTMLElement>(".cat-eye").forEach(eye=>{eye.style.setProperty("--px","0px");eye.style.setProperty("--py","0px")})}
 },[motion]);
 return <div className="archive-cat" ref={cat} aria-hidden="true">
  <div className="cat-shadow"/><div className="cat-tail"/><div className="cat-body"><i/><i/></div>
  <div className="cat-head"><div className="cat-ear cat-ear-left"/><div className="cat-ear cat-ear-right"/>
   <div className="cat-eyes"><div className="cat-eye"><i/></div><div className="cat-eye"><i/></div></div>
   <div className="cat-nose"/><div className="cat-mouth"/><div className="cat-whiskers cat-whiskers-left"/><div className="cat-whiskers cat-whiskers-right"/>
  </div><div className="cat-disc"><i/></div><span className="cat-spark">✦</span>
 </div>
}

export function CertificateBrowser({credentials,onOpen,motion}:{credentials:Credential[];onOpen:(index:number)=>void;motion:boolean}){
 const [query,setQuery]=useState(""),[mode,setMode]=useState<"stack"|"grid">("stack");
 const list=useRef<HTMLDivElement>(null);
 const found=credentials.map((c,index)=>({c,index})).filter(({c})=>[c.name,c.issuer,c.type].join(" ").toLowerCase().includes(query.toLowerCase()));
 function slide(dir:number){const el=list.current;if(!el)return;const first=el.querySelector<HTMLElement>(".wallet-card");if(first)el.scrollBy({left:dir*Math.max(180,first.offsetWidth*.9),behavior:motion?"smooth":"auto"})}
 return <div className="certificate-browser">
  <h2>All certificates</h2>
  <div className="wallet-toolbar"><label>Search certificates<input type="search" placeholder="Certificate, issuer, type..." value={query} onChange={e=>{setQuery(e.target.value);list.current?.scrollTo({left:0,behavior:"instant"})}}/></label>
   <div className="wallet-actions" role="group" aria-label="Certificate layout"><button aria-pressed={mode==="stack"} onClick={()=>setMode("stack")}>Stack</button><button aria-pressed={mode==="grid"} onClick={()=>setMode("grid")}>Grid</button>{mode==="stack"&&<><button aria-label="Previous certificates" onClick={()=>slide(-1)}>←</button><button aria-label="Next certificates" onClick={()=>slide(1)}>→</button></>}</div>
  </div>
  <p className="results-count">{found.length} of {credentials.length} certificates</p>
  <div className={"wallet-list wallet-"+mode} ref={list}>
   {found.map(({c,index},i)=><button type="button" className="wallet-card" key={c.name+index} onPointerMove={tiltMove} onPointerLeave={tiltLeave} onClick={()=>onOpen(index)} style={{"--wallet-color":["#ffd32a","#ed1d24","#1d4e9e","#f5f3eb"][index%4],"--wallet-ink":index%4===1||index%4===2?"#f5f3eb":"#111","--i":Math.min(i,12)} as CSSProperties}>
    <div className="wallet-face"><span className="wallet-type">{c.type}</span><span className="wallet-symbol" aria-hidden="true">✦</span><strong>{c.name}</strong><small>{c.issuer}</small><span className="wallet-open">Open certificate <b><svg width="1em" height="1em" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{display:"inline-block",verticalAlign:"middle"}}><path d="M7 17L17 7M7 7H17V17"/></svg></b></span></div>
   </button>)}
  </div>
  {!found.length&&<p>No matching certificates.</p>}
 </div>
}
