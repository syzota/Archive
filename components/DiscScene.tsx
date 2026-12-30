"use client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { Component, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { albums } from "@/lib/content";

type Props = { album: number; open: boolean; scroll: RefObject<number>; pointer: RefObject<[number,number]>; motion: boolean };
const vertex = /* glsl */`
 varying vec2 vUv;
 varying vec3 vNormal;
 varying vec3 vView;
 void main(){
   vUv=uv;
   vec4 viewPosition=modelViewMatrix*vec4(position,1.0);
   vNormal=normalize(normalMatrix*normal);
   vView=-viewPosition.xyz;
   gl_Position=projectionMatrix*viewPosition;
 }
`;
const fragment = /* glsl */`
 precision highp float;
 varying vec2 vUv;
 varying vec3 vNormal;
 varying vec3 vView;
 uniform float uTime;
 uniform vec3 uTint;
 uniform float uMotion;
 const float PI=3.14159265;
 vec3 spectrum(float t){return .5+.5*cos(6.2831853*(t+vec3(0.,.333,.667)));}
 void main(){
   vec2 p=(vUv-.5)*2.;
   float r=length(p);
   float a=atan(p.y,p.x);
   vec3 n=normalize(vNormal),v=normalize(vView);
   float fres=pow(1.-abs(dot(n,v)),2.);
   float phase=a*2.6+r*10.+v.x*4.+uTime*.16*uMotion;
   float groove=sin(r*900.)*.025+sin(r*240.)*.018;
   float sweep=.5+.5*cos(phase);
   vec3 metallic=vec3(.47,.54,.61)+.38*sweep+groove;
   vec3 iridescent=spectrum(a*.39+r*1.8+v.y*.75+uTime*.028*uMotion);
   float highlight=pow(max(0.,cos(a-1.1+v.x*.8)),13.)+pow(max(0.,cos(a+1.95)),16.)*.6;
   vec3 col=mix(metallic,iridescent,.26+.38*sweep+.16*fres)+highlight*.36;
   col=mix(col,vec3(.9,.92,.96),smoothstep(.963,.997,r)*.85);
   float inner=smoothstep(.154,.172,r)*(1.-smoothstep(.29,.3,r));
   col=mix(col,vec3(.49,.52,.56)+.2*cos(r*110.),inner);
   float band=smoothstep(.31,.32,r)*(1.-smoothstep(.40,.412,r));
   col=mix(col,uTint*.7+vec3(.16),band*.95);
   float ring=smoothstep(.415,.420,r)*(1.-smoothstep(.427,.434,r));
   col=mix(col,vec3(.08,.1,.13),ring);
   gl_FragColor=vec4(clamp(col,0.,1.),1.);
 }
`;
function makeCover(index:number) {
  const a=albums[index];
  const canvas=document.createElement("canvas");
  canvas.width=canvas.height=1024;
  const c=canvas.getContext("2d")!;
  c.fillStyle=a.color;c.fillRect(0,0,1024,1024);
  c.fillStyle=a.secondary;c.beginPath();
  c.moveTo(716,-90);c.lineTo(895,368);c.lineTo(1110,195);c.lineTo(1002,660);c.lineTo(1140,965);
  c.lineTo(655,890);c.lineTo(506,1120);c.lineTo(465,766);c.lineTo(80,1000);c.lineTo(235,648);c.lineTo(-120,530);
  c.lineTo(300,460);c.lineTo(228,130);c.lineTo(525,337);c.closePath();c.fill();
  c.fillStyle="#111111";c.globalAlpha=.15;
  for(let x=10;x<1024;x+=24)for(let y=12;y<1024;y+=24){c.beginPath();c.arc(x,y,3,0,Math.PI*2);c.fill();}
  c.globalAlpha=1;
  c.fillStyle="#111111";c.fillRect(40,44,944,62);c.fillStyle="#f5f3eb";c.font="700 30px sans-serif";c.fillText("SYZOTA RECORDS",60,86);c.textAlign="right";c.fillText("VOL. "+String(index+1).padStart(2,"0"),964,86);
  c.textAlign="left";c.save();c.translate(90,310);c.rotate(-.11);
  c.font="italic 900 128px 'Barlow Condensed', Impact, sans-serif";
  c.lineJoin="round";c.strokeStyle="#111111";c.lineWidth=13;c.fillStyle="#f5f3eb";
  const words=a.name.toUpperCase().split(" ");let y=0;
  words.forEach((w)=>{c.strokeText(w,0,y,840);c.fillText(w,0,y,840);y+=134;});c.restore();
  c.fillStyle="#111111";c.font="bold 170px sans-serif";c.textAlign="center";c.fillText(a.symbol,770,770,300);
  c.fillStyle="#111111";c.fillRect(40,896,944,84);c.fillStyle="#f5f3eb";c.font="700 30px sans-serif";c.textAlign="left";c.fillText(a.sub.toUpperCase(),62,948,720);
  c.fillStyle="#f5f3eb";for(let i=0;i<20;i++)c.fillRect(812+i*7,916,2+(i%3),42);
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;return texture;
}
function Model({album,open,scroll,pointer,motion}:Props){
 const group=useRef<THREE.Group>(null);
 const hinge=useRef<THREE.Group>(null);
 const disc=useRef<THREE.Group>(null);
 const texture=useMemo(()=>makeCover(album),[album]);
 const uniforms=useMemo(()=>({uTime:{value:0},uTint:{value:new THREE.Color(albums[album].color)},uMotion:{value:1}}),[album]);
 const {gl}=useThree();
 useEffect(()=>()=>texture.dispose(),[texture]);
 useEffect(()=>{const el=gl.domElement;const onLost=(e:Event)=>{e.preventDefault();el.dispatchEvent(new CustomEvent("archive-gpu-lost",{bubbles:true}));};el.addEventListener("webglcontextlost",onLost);return()=>el.removeEventListener("webglcontextlost",onLost)},[gl]);
 useFrame(({clock},delta)=>{
   const p=motion?scroll.current:0;
   const [mx,my]=motion?pointer.current:[0,0];
   const easing=1-Math.exp(-delta*8);
   if(group.current){
     const g=group.current;
     g.rotation.x=THREE.MathUtils.lerp(g.rotation.x,-.12+my*.12+p*.25,easing);
     g.rotation.y=THREE.MathUtils.lerp(g.rotation.y,-.18+mx*.2+p*.75,easing);
     g.rotation.z=THREE.MathUtils.lerp(g.rotation.z,-.16+p*.36,easing);
     g.position.x=THREE.MathUtils.lerp(g.position.x,-.12+p*.2,easing);
     g.position.y=THREE.MathUtils.lerp(g.position.y,0.01+(motion?Math.sin(clock.elapsedTime*.9)*.035:0),easing);
   }
   const opened=open;
   if(hinge.current)hinge.current.rotation.y=THREE.MathUtils.lerp(hinge.current.rotation.y,opened?-1.24:-.05,easing);
   if(disc.current){
     disc.current.position.x=THREE.MathUtils.lerp(disc.current.position.x,opened?1.05:.59,easing);
     disc.current.position.z=THREE.MathUtils.lerp(disc.current.position.z,opened?.92:.13,easing);
     disc.current.rotation.y=THREE.MathUtils.lerp(disc.current.rotation.y,opened?-.34:.04,easing);
     if(motion)disc.current.rotation.z+=delta*.11;
   }
   uniforms.uTime.value=clock.elapsedTime;
   uniforms.uMotion.value=motion?1:0;
 });
 return <group ref={group} scale={1.08}>
  <ambientLight intensity={2.0}/><directionalLight position={[4,5,7]} intensity={3}/><directionalLight position={[-4,-2,4]} intensity={1.2} color="#91b7ff"/>
  <group position={[-.63,0,0]}>
   <RoundedBox args={[2.66,2.55,.14]} radius={.035} smoothness={3}>
    <meshPhysicalMaterial color="#19202e" metalness={.18} roughness={.24}/>
   </RoundedBox>
   <mesh position={[0,0,.09]}><planeGeometry args={[2.5,2.39]}/><meshStandardMaterial color="#2a313f"/></mesh>
   <mesh position={[0,0,.107]}><ringGeometry args={[.32,1.13,96]}/><meshStandardMaterial color="#3c4658" metalness={.35} roughness={.38}/></mesh>
   <mesh position={[0,0,.15]}><cylinderGeometry args={[.15,.15,.04,64]}/><meshStandardMaterial color="#8c96a9" metalness={.65} roughness={.28}/></mesh>
  </group>
  <group ref={disc} position={[.59,0,.13]}>
   <mesh><ringGeometry args={[.155,1.14,128,1]}/><shaderMaterial vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} side={THREE.DoubleSide}/></mesh>
   <mesh position={[0,0,-.014]}><ringGeometry args={[1.134,1.147,128]}/><meshStandardMaterial color="#c3cad7" metalness={.8} roughness={.16} side={THREE.DoubleSide}/></mesh>
  </group>
  <group ref={hinge} position={[-1.96,0,.19]}>
   <group position={[1.33,0,0]}>
    <RoundedBox args={[2.66,2.55,.095]} radius={.037} smoothness={3}><meshPhysicalMaterial color="#a6c7e7" transparent opacity={.53} roughness={.13} metalness={.15} depthWrite={false}/></RoundedBox>
    <mesh position={[0,0,.059]}><planeGeometry args={[2.4,2.4]}/><meshStandardMaterial map={texture} roughness={.58}/></mesh>
    <mesh position={[-1.255,0,.067]}><planeGeometry args={[.12,2.4]}/><meshStandardMaterial color="#111827"/></mesh>
    <mesh position={[0,1.23,.071]}><boxGeometry args={[2.53,.025,.02]}/><meshStandardMaterial color="#cfebff" metalness={.15} roughness={.2}/></mesh>
    <mesh position={[1.26,0,.071]}><boxGeometry args={[.027,2.45,.02]}/><meshStandardMaterial color="#cfebff" metalness={.15} roughness={.22}/></mesh>
   </group>
  </group>
 </group>
}
class GpuBoundary extends Component<{children:ReactNode; onFail:()=>void},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.onFail()}
 render(){return this.state.failed?null:this.props.children}
}
export default function DiscScene(props:Props){
 const [enabled,setEnabled]=useState(false);
 const [mounted,setMounted]=useState(false);
 const stage=useRef<HTMLDivElement>(null);
 const [visible,setVisible]=useState(true);
 useEffect(()=>{
   const c=document.createElement("canvas");
   try{const gl=c.getContext("webgl2");if(gl){gl.getExtension("WEBGL_lose_context")?.loseContext();setEnabled(true)}}catch{}
   const el=stage.current;const lost=()=>{setEnabled(false);setMounted(false)};el?.addEventListener("archive-gpu-lost",lost);
   const obs=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{rootMargin:"100px"});
   if(el)obs.observe(el);
   return()=>{el?.removeEventListener("archive-gpu-lost",lost);obs.disconnect()};
 },[]);
 return <div className={"disc-render "+(mounted&&enabled?"gpu-ready":"")} ref={stage} aria-label="Interactive jewel case and compact disc">
   <div className="css-3d" aria-hidden="true">
    <div className={"css-cd "+(props.open?"is-open":"")}><div className="css-disc-ring"/></div>
    <div className={"css-case "+(props.open?"is-open":"")} style={{"--cover":albums[props.album].color,"--cover2":albums[props.album].secondary} as React.CSSProperties}>
      <div className="case-spine">S Y Z O T A / R E C O R D S</div>
      <div className="case-cover"><div className="case-top">SYZOTA RECORDS <span>VOL. {String(props.album+1).padStart(2,"0")}</span></div><div className="case-title">{albums[props.album].name.toUpperCase()}</div><div className="case-symbol">{albums[props.album].symbol}</div><div className="case-bottom">{albums[props.album].sub.toUpperCase()}</div></div>
    </div>
   </div>
   {enabled&&<GpuBoundary onFail={()=>{setEnabled(false);setMounted(false)}}><Canvas className="three-canvas" camera={{position:[0,0,7.9],fov:39}} dpr={[1,1.5]} gl={{alpha:true,antialias:true,powerPreference:"low-power"}} frameloop={visible?"always":"never"} onCreated={()=>setMounted(true)}><Model {...props}/></Canvas></GpuBoundary>}
   <span className="render-mode">{enabled&&mounted?"WEBGL / GLSL":"3D CSS / GPU FALLBACK"}</span>
 </div>
}
