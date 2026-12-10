import React, { useCallback, useEffect, useRef, useState } from "react";
import styles from "./IncomingCall.module.css";

declare global { interface Window { gsap?: any } }
const PHONE = "201017266382";
const MESSAGE = "Hi Mostafa, I saw your portfolio and would like to discuss a design project.";
const WA = "https://wa.me/" + PHONE + "?text=";
const phrases = ["Not so fast...", "Almost got it!", "Try catching me.", "One more time!"];
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function move(node: HTMLElement | null, vars: Record<string, any>, duration=.2, ease="power2.out") {
  if (!node) return;
  if (reduced()) { const x=vars.x??0,y=vars.y??0,r=vars.rotation??0; node.style.transform=`translate3d(${x}px,${y}px,0) rotate(${r}deg)`; return; }
  if (window.gsap) window.gsap.to(node,{...vars,duration,ease,overwrite:"auto"});
  else { node.style.transition=`transform ${duration}s ease`; node.style.transform=`translate3d(${vars.x??0}px,${vars.y??0}px,0) rotate(${vars.rotation??0}deg)`; }
}
export default function IncomingCall({avatarSrc}:{avatarSrc:string}) {
  const [open,setOpen]=useState(false), [stage,setStage]=useState(1), [note,setNote]=useState("Someone wants to talk to you."), [hops,setHops]=useState(0), [connecting,setConnecting]=useState(false);
  const launcher=useRef<HTMLAnchorElement>(null), panel=useRef<HTMLElement>(null), decline=useRef<HTMLButtonElement>(null), answer=useRef<HTMLButtonElement>(null), actions=useRef<HTMLDivElement>(null);
  const drag=useRef({active:false,moved:false,id:-1,sx:0,sy:0,x:0,y:0});
  const clickGuard=useRef(false), backdropDown=useRef(false), grace=useRef(false), timer=useRef<number|undefined>();
  const gsap=()=>window.gsap;
  const openCall=useCallback(()=>{setStage(1);setHops(0);setConnecting(false);setNote("Someone wants to talk to you.");setOpen(true);grace.current=false;},[]);
  const closeCall=useCallback(()=>setOpen(false),[]);
  useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==="Escape"&&open)closeCall();};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);},[open,closeCall]);
  useEffect(()=>{if(!open)return;const old=document.body.style.overflow;document.body.style.overflow="hidden";if(panel.current&&gsap()&&!reduced())gsap().fromTo(panel.current,{y:16,scale:.96,opacity:0},{y:0,scale:1,opacity:1,duration:.34,ease:"power2.out"});else if(panel.current){panel.current.style.opacity="1";panel.current.style.transform="none";}return()=>{document.body.style.overflow=old;if(timer.current)clearTimeout(timer.current);};},[open]);
  const resetDecline=useCallback(()=>{if(timer.current)clearTimeout(timer.current);move(decline.current,{x:0,y:0,rotation:0},.28);setNote("Calm now, try again.");grace.current=true;window.setTimeout(()=>{grace.current=false;},1250);},[]);
  const evade=(px:number,py:number)=>{const el=decline.current;if(!el)return;const r=el.getBoundingClientRect(),dx=r.left+r.width/2-px,dy=r.top+r.height/2-py,d=Math.hypot(dx,dy);if(d>205){resetDecline();return;}if(d>=135)return;const p=1-d/135,ux=dx/(d||1),uy=dy/(d||1);const x=ux*(82+p*56),y=uy*(48+p*38);move(el,{x,y,rotation:x*.075},.18);setNote("Not so fast...");if(timer.current)clearTimeout(timer.current);timer.current=window.setTimeout(resetDecline,3100);};
  const swap=()=>{const host=actions.current,a=answer.current,d=decline.current;if(!host||!a||!d)return;const ar=a.getBoundingClientRect(),dr=d.getBoundingClientRect();if(a.compareDocumentPosition(d)&Node.DOCUMENT_POSITION_FOLLOWING)host.insertBefore(d,a);else host.insertBefore(a,d);const aa=a.getBoundingClientRect(),dd=d.getBoundingClientRect();if(gsap()&&!reduced()){gsap().fromTo(a,{x:ar.left-aa.left,y:ar.top-aa.top},{x:0,y:0,duration:.13,clearProps:"transform"});gsap().fromTo(d,{x:dr.left-dd.left,y:dr.top-dd.top},{x:0,y:0,duration:.13,clearProps:"transform"});}};
  const stageTo=(n:number,msg:string)=>{setStage(n);setNote(msg);if(decline.current)move(decline.current,{x:0},.16);};
  const onDecline=(e:React.PointerEvent<HTMLButtonElement>)=>{e.preventDefault();if(stage===1){if(window.matchMedia("(pointer:coarse)").matches){const n=hops+1;setHops(n);if(n<4){const x=n%2?64:-64,y=n%2?-38:38;move(decline.current,{x,y,rotation:x*.075},.16);setNote(phrases[(n-1)%phrases.length]);}else{setHops(0);stageTo(2,"Down here!");}}else if(grace.current)stageTo(2,"Down here!");else setNote("Not so fast...");return;}if(stage===2){stageTo(3,"A little lower!");return;}if(stage===3){stageTo(4,"Back in place.");return;}if(stage===4){swap();stageTo(5,"Wrong side.");return;}if(stage===5){swap();stageTo(6,"Not that side either!");}};
  useEffect(()=>{const b=decline.current,p=panel.current;if(!b)return;if(stage===2){const y=Math.min(96,innerHeight*.13);move(b,{x:0,y,rotation:0},.22);if(p)move(p,{y:-y*.5},.22);}else if(stage===3){const y=Math.min(168,innerHeight*.23);move(b,{x:0,y,rotation:0},.22);if(p)move(p,{y:-y*.5},.22);}else if(stage===4){move(b,{x:0,y:0,rotation:0},.24);if(p)move(p,{y:0},.24);}else if(stage===6&&gsap()&&!reduced())gsap().fromTo(b,{x:-3},{x:3,duration:.06,repeat:5,yoyo:true,onComplete:()=>gsap().set(b,{x:0})});},[stage]);
  useEffect(()=>{const a=answer.current;if(stage===6&&a&&gsap()&&!reduced())gsap().to(a,{boxShadow:"0 0 28px rgba(183,27,27,.58)",duration:.7,repeat:-1,yoyo:true,ease:"sine.inOut"});return()=>{if(a&&gsap())gsap().killTweensOf(a);};},[stage]);
  const answerCall=()=>{if(connecting)return;setConnecting(true);setNote("Connecting...");window.open(WA+encodeURIComponent(MESSAGE),"_blank","noopener,noreferrer");window.setTimeout(()=>{setConnecting(false);closeCall();},450);};
  const down=(e:React.PointerEvent<HTMLAnchorElement>)=>{if(e.pointerType==="mouse"&&e.button!==0)return;const d=drag.current;d.active=true;d.moved=false;d.id=e.pointerId;d.sx=e.clientX;d.sy=e.clientY;d.x=0;d.y=0;e.currentTarget.setPointerCapture(e.pointerId);};
  const moving=(e:React.PointerEvent<HTMLAnchorElement>)=>{const d=drag.current;if(!d.active||d.id!==e.pointerId)return;const dx=e.clientX-d.sx,dy=e.clientY-d.sy,dist=Math.hypot(dx,dy);if(dist>8)d.moved=true;if(!d.moved)return;const pull=200*(1-Math.exp(-dist/280)),angle=Math.atan2(dy,dx);d.x=Math.cos(angle)*pull;d.y=Math.sin(angle)*pull; if(launcher.current)launcher.current.style.transform=`translate3d(${d.x}px,${d.y}px,0) rotate(${d.x*.075}deg)`;};
  const up=(e:React.PointerEvent<HTMLAnchorElement>)=>{const d=drag.current;if(!d.active||d.id!==e.pointerId)return;d.active=false;clickGuard.current=true;if(d.moved){if(launcher.current&&gsap()&&!reduced())gsap().to(launcher.current,{x:0,y:0,rotation:0,duration:1.25,ease:"elastic.out(0.85,0.55)",clearProps:"transform"});else if(launcher.current){launcher.current.style.transition="transform 1.25s cubic-bezier(.2,1.7,.4,1)";launcher.current.style.transform="translate3d(0,0,0) rotate(0)";}}else openCall();window.setTimeout(()=>{clickGuard.current=false;},120);};
  return <>
    <a ref={launcher} className={styles.launcher} href={WA+encodeURIComponent(MESSAGE)} target="_blank" rel="noopener noreferrer" aria-label="Incoming call from Mostafa Ghalwash — click to answer" onPointerDown={down} onPointerMove={moving} onPointerUp={up} onPointerCancel={()=>{drag.current.active=false;}} onClick={e=>{if(clickGuard.current||e.detail!==0){e.preventDefault();return;}e.preventDefault();openCall();}}>
      <span className={styles.shake}><span className={styles.callCopy}><span className={styles.liveLine}><i/>INCOMING CALL</span><span className={styles.answerHint}>Click to answer</span><span className={styles.downArrow}>↓</span></span><span className={styles.avatarWrap}><i className={styles.ringOne}/><i className={styles.ringTwo}/><img src={avatarSrc} alt=""/><b className={styles.phoneBadge} aria-hidden="true">☎</b></span></span>
    </a>
    {open&&<div className={styles.backdrop} onPointerDown={e=>{backdropDown.current=e.target===e.currentTarget;}} onClick={e=>{if(e.target===e.currentTarget&&backdropDown.current)closeCall();backdropDown.current=false;}}>
      <section ref={panel} className={styles.modal} role="dialog" aria-modal="true" aria-labelledby="incoming-title" onPointerMove={e=>{if(stage===1&&e.pointerType==="mouse"&&!grace.current)evade(e.clientX,e.clientY);}}>
        <button className={styles.close} type="button" aria-label="Close" onClick={closeCall}>×</button>
        <div className={styles.modalPill}><i/> INCOMING CALL</div><div className={styles.modalAvatar}><i className={styles.modalRingOne}/><i className={styles.modalRingTwo}/><img src={avatarSrc} alt="Mostafa Ghalwash"/></div>
        <h2 id="incoming-title">Mostafa Ghalwash</h2><p className={styles.role}>GRAPHIC DESIGNER</p><p className={styles.note} aria-live="polite">{note}</p>
        <div ref={actions} className={styles.actions}><button ref={answer} type="button" className={styles.answerButton} onPointerDown={e=>{e.preventDefault();answerCall();}}><span>↗</span>{connecting?"Connecting...":"Answer"}</button><button ref={decline} type="button" className={styles.declineButton} disabled={stage===6} onPointerDown={onDecline}><span>×</span>Decline</button></div>
        <span className={styles.stageCount}>CALL PROTOCOL / {String(stage).padStart(2,"0")} — 06</span>
      </section>
    </div>}
  </>;
}
