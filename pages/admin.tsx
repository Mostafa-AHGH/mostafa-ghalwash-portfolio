import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Textarea } from "../components/Textarea";
import type { ProjectRecord } from "../app/types";
import { checkRepositoryAccess, readPortfolio, readBrandingLogos, uploadProjectImage, writePortfolio, writeBrandingLogos } from "../app/github";
import styles from "./admin.module.css";
import SiteContentEditor from "./site-content-editor";

const PROJECT_CATEGORIES = [
  "BRAND IDENTITY",
  "SOCIAL MEDIA",
  "KEY VISUAL",
  "CAMPAIGN",
  "PACKAGING",
  "PRINT DESIGN",
  "MOTION DESIGN",
  "DIGITAL DESIGN",
  "PRESENTATION",
  "OTHER",
] as const;

const empty = (): Omit<ProjectRecord,"id"|"sortOrder"> => ({slug:"",titleEn:"",titleAr:"",descriptionEn:"",descriptionAr:"",category:"BRAND IDENTITY",year:new Date().getFullYear(),services:"",gallery:[],previewImage:"",status:"draft"});
const tokenHint = "Fine-grained token · Only this repository · Contents: Read and write";

type AdminIconName = "projects" | "content" | "logos" | "grip" | "refresh";
function AdminIcon({ name }: { name: AdminIconName }) {
  return <svg className={styles.adminIcon} aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    {name === "projects" && <><rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><rect x="13.5" y="13.5" width="7" height="7" rx="1"/></>}
    {name === "content" && <><path d="m4 17.5-.8 3.3 3.3-.8L19.7 6.8a2.3 2.3 0 0 0-3.3-3.3L4 17.5Z"/><path d="m14.9 5 4.1 4.1"/></>}
    {name === "logos" && <><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.1"/><path d="M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2"/></>}
    {name === "grip" && <><circle cx="8" cy="5" r="1" fill="currentColor"/><circle cx="16" cy="5" r="1" fill="currentColor"/><circle cx="8" cy="12" r="1" fill="currentColor"/><circle cx="16" cy="12" r="1" fill="currentColor"/><circle cx="8" cy="19" r="1" fill="currentColor"/><circle cx="16" cy="19" r="1" fill="currentColor"/></>}
    {name === "refresh" && <><path d="M20 7v5h-5"/><path d="M4.8 9A7.5 7.5 0 0 1 18 6.5L20 12M4 17v-5h5"/><path d="M19.2 15A7.5 7.5 0 0 1 6 17.5L4 12"/></>}
  </svg>;
}


function BrandLogoManager({ token }: { token: string }) {
  const [logos, setLogos] = useState<string[]>([]);
  const [sha, setSha] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    readBrandingLogos(token).then(result => {
      if (!active) return;
      setLogos(result.logos);
      setSha(result.sha);
    }).catch(e => {
      if (active) setError(e instanceof Error ? e.message : "Could not load brand logos");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [token]);

  const upload = async (files: FileList | null) => {
    if (!files?.length || uploading || loading) return;
    const selected = Array.from(files);
    const invalid = selected.find(file => file.size > 8 * 1024 * 1024 || !/^image\/(jpeg|png|webp|gif)$/i.test(file.type));
    if (invalid) {
      setError(invalid.size > 8 * 1024 * 1024 ? "Each logo must be 8 MB or smaller." : "Choose JPG, PNG, WEBP or GIF logo files.");
      return;
    }
    const totalBytes = selected.reduce((sum, file) => sum + file.size, 0);
    let completedBytes = 0;
    setUploading(true);
    setProgress(0);
    setError("");
    setNotice("");
    try {
      const uploaded: string[] = [];
      for (let index = 0; index < selected.length; index++) {
        const file = selected[index];
        setProgressLabel(`${index + 1} / ${selected.length}`);
        uploaded.push(await uploadProjectImage(token, "branding-logos", file, percent => {
          setProgress(Math.min(99, Math.round((completedBytes + file.size * percent / 100) / totalBytes * 100)));
        }));
        completedBytes += file.size;
        setProgress(Math.round(completedBytes / totalBytes * 100));
      }
      const next = [...logos, ...uploaded];
      const newSha = await writeBrandingLogos(token, sha, next);
      setLogos(next);
      setSha(newSha);
      setNotice(`${uploaded.length} logo(s) uploaded and saved. The live site will update after the Pages build.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Logo upload failed");
    } finally {
      setUploading(false);
      setProgressLabel("");
    }
  };

  const remove = async (index: number) => {
    if (uploading || loading) return;
    const next = logos.filter((_, itemIndex) => itemIndex !== index);
    setUploading(true);
    setError("");
    setNotice("");
    try {
      const newSha = await writeBrandingLogos(token, sha, next);
      setLogos(next);
      setSha(newSha);
      setNotice("Logo removed from the carousel. The live site will update after the Pages build.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not remove logo");
    } finally {
      setUploading(false);
    }
  };

  return <div className={styles.logoManager}>
    <div className={styles.heading}>
      <div><span className={styles.eyebrow}>BRAND IDENTITY / LOGO LIBRARY</span><h2>BRAND LOGOS <sup>{String(logos.length).padStart(2, "0")}</sup></h2></div>
    </div>
    <p className={styles.logoIntro}>Upload multiple logo files together. They are added to the rolling white-logo carousel automatically — no project details or separate save step.</p>
    {notice && <div className={styles.notice}>{notice}</div>}
    {error && <div className={styles.error}>{error}</div>}
    <label className={styles.logoUpload}>
      <span>{uploading ? "UPLOADING LOGOS…" : "＋ UPLOAD LOGOS"}</span>
      <small>{loading ? "LOADING LOGO LIBRARY…" : "Select multiple files at once · JPG, PNG, WEBP or GIF · Max 8 MB each"}</small>
      <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple disabled={uploading || loading} onChange={e => { void upload(e.currentTarget.files); e.currentTarget.value = ""; }}/>
    </label>
    {uploading && <div className={styles.logoProgress} role="status" aria-live="polite"><div><span>{progressLabel || "SAVING CHANGES"}</span><strong>{progress}%</strong></div><i><b style={{width: `${progress}%`}}/></i></div>}
    {loading ? <p className={styles.logoEmpty}>LOADING…</p> : logos.length ? <div className={styles.logoList}>{logos.map((logo, index) => <div className={styles.logoCard} key={logo + "-" + index}><div><img src={getImagePath(logo)} alt="" loading="lazy" decoding="async"/></div><button type="button" onClick={() => void remove(index)} disabled={uploading}>REMOVE ×</button></div>)}</div> : <p className={styles.logoEmpty}>NO LOGOS YET. UPLOAD YOUR FIRST SET ABOVE.</p>}
  </div>;
}

export default function AdminPage() {
  const [token,setToken] = useState("");
  const [connected,setConnected] = useState(false);
  const [activeTab,setActiveTab] = useState<"projects"|"site"|"logos">("projects");
  const [connecting,setConnecting] = useState(false);
  const [projects,setProjects] = useState<ProjectRecord[]>([]);
  const [sha,setSha] = useState("");
  const [form,setForm] = useState(empty());
  const [editing,setEditing] = useState<string|null>(null);
  const [busy,setBusy] = useState(false);
  const [uploading,setUploading] = useState(false);
  const [uploadProgress,setUploadProgress] = useState(0);
  const [uploadFileLabel,setUploadFileLabel] = useState("");
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [filter,setFilter] = useState("all");
  const [draggedProject,setDraggedProject] = useState<string|null>(null);
  const [draggedImage,setDraggedImage] = useState<number|null>(null);
  const orderedProjects = useMemo(()=>[...projects].sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0)),[projects]);
  const visible = useMemo(()=>{
    if(filter==="all")return orderedProjects;
    if(filter==="published"||filter==="draft")return orderedProjects.filter(p=>p.status===filter);
    if(filter==="keyvisuals")return orderedProjects.filter(p=>p.status==="published"&&/KEY VISUAL|CAMPAIGN/i.test(p.category));
    if(filter==="branding")return orderedProjects.filter(p=>p.status==="published"&&/BRAND IDENTITY|BRANDING/i.test(p.category));
    if(filter==="social")return orderedProjects.filter(p=>p.status==="published"&&/SOCIAL/i.test(p.category));
    return orderedProjects;
  },[orderedProjects,filter]);
  const update = (key:keyof ReturnType<typeof empty>,value:string|number) => setForm(prev=>({...prev,[key]:value}));
  const refresh = async (activeToken=token) => { const result=await readPortfolio(activeToken); setProjects(result.projects); setSha(result.sha); };
  const connect = async (e:React.FormEvent) => { e.preventDefault(); setConnecting(true);setError("");setNotice("");try{const result=await checkRepositoryAccess(token.trim());setProjects(result.projects);setSha(result.sha);setConnected(true);setNotice("Repository connected. Changes will be committed to GitHub.");}catch(e){setError(e instanceof Error?e.message:"Could not connect to GitHub");}finally{setConnecting(false);} };
  const reset = () => {setEditing(null);setForm(empty());setDraggedImage(null);};
  const reorderGallery = (from:number,to:number) => {
    if(from===to)return;
    setForm(prev=>{
      const gallery=[...prev.gallery];
      const [moved]=gallery.splice(from,1);
      if(!moved)return prev;
      gallery.splice(to,0,moved);
      return {...prev,gallery};
    });
  };
  const reorderProjects = async (sourceId:string,targetId:string) => {
    if(sourceId===targetId||busy||!["published","keyvisuals","branding","social"].includes(filter))return;
    const original=projects;
    const ordered=[...projects].sort((a,b)=>(a.sortOrder??0)-(b.sortOrder??0));
    const inActiveOrder=(p:ProjectRecord)=>{
      if(p.status!=="published")return false;
      if(filter==="keyvisuals")return /KEY VISUAL|CAMPAIGN/i.test(p.category);
      if(filter==="branding")return /BRAND IDENTITY|BRANDING/i.test(p.category);
      if(filter==="social")return /SOCIAL/i.test(p.category);
      return true;
    };
    const activePositions=ordered.map((p,index)=>inActiveOrder(p)?index:-1).filter(index=>index>=0);
    const active=ordered.filter(inActiveOrder);
    const from=active.findIndex(p=>p.id===sourceId);
    const to=active.findIndex(p=>p.id===targetId);
    if(from<0||to<0)return;
    const [moved]=active.splice(from,1);
    active.splice(to,0,moved);
    const updated=[...ordered];
    activePositions.forEach((position,index)=>{updated[position]={...active[index],sortOrder:position};});
    setProjects(updated);
    setBusy(true);setError("");setNotice("");
    try{
      const newSha=await writePortfolio(token,sha,updated);
      setSha(newSha);
      setNotice(filter==="keyvisuals"?"Key Visual order saved. The live site will update after the Pages build.":filter==="branding"?"Branding order saved. The live site will update after the Pages build.":filter==="social"?"Social Media order saved. The live site will update after the Pages build.":"Project order saved to GitHub. The live site will update after the Pages build.");
    }catch(e){
      setProjects(original);
      setError(e instanceof Error?e.message:"Could not save project order");
    }finally{setBusy(false);setDraggedProject(null);}
  };
  const edit = (p:ProjectRecord) => {setEditing(p.id);setForm({slug:p.slug,titleEn:p.titleEn,titleAr:p.titleAr,descriptionEn:p.descriptionEn,descriptionAr:p.descriptionAr,category:p.category,year:p.year,services:p.services,gallery:[...(p.gallery??[])],previewImage:(p.previewImage&&(p.gallery??[]).includes(p.previewImage))?p.previewImage:(p.gallery?.[0]??""),status:p.status});setNotice("");setError("");};
  const uploadOne = async (file:File, onProgress:(percent:number)=>void) => { if(file.size>8*1024*1024)throw new Error("Each image must be 8 MB or smaller.");if(!/^image\/(jpeg|png|webp|gif)$/i.test(file.type))throw new Error("Choose a JPG, PNG, WEBP or GIF image.");return uploadProjectImage(token,form.slug||"new-project",file,onProgress); };
  const uploadGallery = async (files:FileList|null) => {
    if(!files?.length)return;
    const selected=Array.from(files);
    const totalBytes=selected.reduce((sum,file)=>sum+file.size,0);
    let completedBytes=0;
    setUploading(true);setUploadProgress(0);setUploadFileLabel(selected.length===1?selected[0].name:`0 / ${selected.length} images`);setError("");setNotice("");
    try{
      const urls:string[]=[];
      for(let index=0;index<selected.length;index++){
        const file=selected[index];
        setUploadFileLabel(`${index+1} / ${selected.length} · ${file.name}`);
        urls.push(await uploadOne(file,percent=>{
          const overall=Math.round((completedBytes+file.size*percent/100)/totalBytes*100);
          setUploadProgress(Math.min(99,overall));
        }));
        completedBytes+=file.size;
        setUploadProgress(Math.round(completedBytes/totalBytes*100));
      }
      setForm(prev=>({...prev,gallery:[...prev.gallery,...urls],previewImage:prev.previewImage||urls[0]||""}));
      setNotice(`${urls.length} image(s) uploaded to GitHub and added to this form. To show the project on the website, choose PUBLISHED below, then click CREATE PROJECT.`);
    }catch(e){setError(e instanceof Error?e.message:"Gallery upload failed");}
    finally{setUploading(false);setUploadFileLabel("");setTimeout(()=>setUploadProgress(0),700);}
  };
  const save = async (e:React.FormEvent) => {e.preventDefault();setBusy(true);setError("");setNotice("");try{
    const next:ProjectRecord={...form,id:editing??crypto.randomUUID(),sortOrder:editing?(projects.find(p=>p.id===editing)?.sortOrder??projects.length):projects.length,updatedAt:new Date().toISOString(),createdAt:editing?(projects.find(p=>p.id===editing)?.createdAt??new Date().toISOString()):new Date().toISOString()};
    const updated=editing?projects.map(p=>p.id===editing?next:p):[...projects,next];
    const newSha=await writePortfolio(token,sha,updated);setProjects(updated);setSha(newSha);setNotice("Saved to GitHub. The live site will update automatically after the Pages build.");reset();
  }catch(e){setError(e instanceof Error?e.message:"Could not save project");}finally{setBusy(false);}};
  const remove = async (id:string) => {if(!window.confirm("Remove this project from the portfolio? Uploaded image files will remain in GitHub."))return;setBusy(true);setError("");try{const updated=projects.filter(p=>p.id!==id);const newSha=await writePortfolio(token,sha,updated);setProjects(updated);setSha(newSha);if(editing===id)reset();setNotice("Project removed from portfolio data. Image files remain safely stored.");}catch(e){setError(e instanceof Error?e.message:"Could not remove project");}finally{setBusy(false);}};
  const lock = () => {setConnected(false);setToken("");setProjects([]);setSha("");setActiveTab("projects");reset();setNotice("");setError("");};
  if(!connected)return <main className={styles.page}><header className={styles.header}><Link to="/" className={styles.logo} aria-label="Home"><img src={import.meta.env.BASE_URL + "assets/mostafa-logo.svg"} alt="" /></Link><div className={styles.headerRight}><span>PRIVATE AREA / GITHUB</span><span>OWNER ACCESS</span></div></header><section className={styles.gate}><span className={styles.eyebrow}>REPOSITORY ACCESS</span><h1>CONTROL<br/><em>ROOM.</em></h1><p>Connect this dashboard to your portfolio repository. Your token stays in this browser tab only and is never saved to the website.</p>{error&&<div className={styles.error}>{error}</div>}<form onSubmit={connect} className={styles.gateForm}><label>GITHUB PERSONAL ACCESS TOKEN<Input type="password" required autoComplete="off" value={token} onChange={e=>setToken(e.target.value)} placeholder="github_pat_…"/></label><small className={styles.hint}>{tokenHint}</small><Button type="submit" disabled={connecting||!token.trim()}>{connecting?"CONNECTING…":"CONNECT REPOSITORY ↗"}</Button></form><a className={styles.backLink} href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noreferrer">CREATE A FINE-GRAINED TOKEN ↗</a><Link to="/" className={styles.backLink}>← BACK TO PORTFOLIO</Link></section><footer className={styles.gateFooter}>TOKEN IS HELD IN MEMORY ONLY · NO SERVER OR DATABASE REQUIRED</footer></main>;
  return <main className={styles.page}><header className={styles.header}><Link to="/" className={styles.logo} aria-label="Home"><img src={import.meta.env.BASE_URL + "assets/mostafa-logo.svg"} alt="" /></Link><div className={styles.headerRight}><span>GITHUB / CONNECTED</span><button onClick={lock}>DISCONNECT ↗</button></div></header><div className={styles.layout}><aside className={styles.sidebar}><span className={styles.eyebrow}>WORKSPACE</span><h1>CONTROL<br/><em>ROOM.</em></h1><button type="button" className={styles.sideLink} onClick={()=>setActiveTab("projects")} style={{width:"100%",textAlign:"left",background:activeTab==="projects"?"#191919":"transparent",color:"#f3f0eb",cursor:"pointer",borderLeft:activeTab==="projects"?"2px solid #ed2929":"2px solid transparent"}}><AdminIcon name="projects"/> PROJECTS <b>{projects.length.toString().padStart(2,"0")}</b></button><button type="button" className={styles.sideLink} onClick={()=>setActiveTab("site")} style={{width:"100%",textAlign:"left",background:activeTab==="site"?"#191919":"transparent",color:"#f3f0eb",cursor:"pointer",borderLeft:activeTab==="site"?"2px solid #ed2929":"2px solid transparent"}}><AdminIcon name="content"/> SITE CONTENT <b>↗</b></button><button type="button" className={styles.sideLink} onClick={()=>setActiveTab("logos")} style={{width:"100%",textAlign:"left",background:activeTab==="logos"?"#191919":"transparent",color:"#f3f0eb",cursor:"pointer",borderLeft:activeTab==="logos"?"2px solid #ed2929":"2px solid transparent"}}><AdminIcon name="logos"/> BRAND LOGOS <b>↗</b></button><div className={styles.sideNote}>CONTENT SAVED<br/>DIRECTLY TO GITHUB.</div></aside><section className={styles.content}>{activeTab==="site"?<SiteContentEditor token={token} onBack={()=>setActiveTab("projects")}/>:activeTab==="logos"?<BrandLogoManager token={token}/>:<><div className={styles.heading}><div><span className={styles.eyebrow}>CONTENT / PROJECT LIBRARY</span><h2>PROJECTS <sup>{projects.length.toString().padStart(2,"0")}</sup></h2></div><Button onClick={reset} variant="primary">+ NEW PROJECT</Button></div>{notice&&<div className={styles.notice}>{notice}</div>}{error&&<div className={styles.error}>{error}</div>}<div className={styles.columns}><div className={styles.listPanel}><div className={styles.listHead}><span>{filter==="keyvisuals"?"KEY VISUALS ORDER · DRAG TO REORDER":filter==="branding"?"BRANDING ORDER · DRAG TO REORDER":filter==="social"?"SOCIAL MEDIA ORDER · DRAG TO REORDER":filter==="published"?"ALL PUBLISHED PROJECTS · DRAG TO REORDER":"PROJECT LIBRARY"}</span><span>STATUS</span></div><div className={styles.filterBar} style={{display:"flex",gap:7,padding:"12px 15px",borderBottom:"1px solid #302c28",overflowX:"auto"}}>{[{id:"all",label:"ALL"},{id:"published",label:"ALL LIVE"},{id:"keyvisuals",label:"KEY VISUALS"},{id:"branding",label:"BRANDING"},{id:"social",label:"SOCIAL MEDIA"},{id:"draft",label:"DRAFTS"}].map(({id,label})=><button key={id} onClick={()=>setFilter(id)} style={{whiteSpace:"nowrap",background:filter===id?"#ed2929":"#191919",color:"#fff",border:"1px solid #35312d",padding:"6px 9px",fontSize:9}}>{label}</button>)}<button onClick={()=>void refresh()} disabled={busy} style={{marginLeft:"auto",background:"none",border:0,color:"#aaa",fontSize:9,whiteSpace:"nowrap"}}><AdminIcon name="refresh"/> REFRESH</button></div><p className={styles.orderHint}>{filter==="keyvisuals"?"DRAG TO SET THE ORDER OF KEY VISUAL / CAMPAIGN PROJECTS ONLY. OTHER SECTIONS WILL NOT MOVE.":filter==="branding"?"DRAG TO SET THE ORDER OF BRAND IDENTITY PROJECTS ONLY. OTHER SECTIONS WILL NOT MOVE.":filter==="social"?"DRAG TO SET THE ORDER OF PUBLISHED SOCIAL MEDIA PROJECTS ONLY. OTHER SECTIONS WILL NOT MOVE.":filter==="published"?"DRAG TO REORDER ALL PUBLISHED PROJECTS.":"CHOOSE KEY VISUALS, BRANDING OR SOCIAL MEDIA TO MANAGE EACH SECTION INDEPENDENTLY."}</p>{visible.length===0?<p className={styles.empty}>NO PROJECTS IN THIS VIEW. ADD YOUR FIRST PROJECT.</p>:visible.map(p=><div className={`${styles.projectRow} ${draggedProject===p.id?styles.projectDragging:""}`} key={p.id} draggable={["published","keyvisuals","branding","social"].includes(filter)&&!busy} onDragStart={e=>{if(!["published","keyvisuals","branding","social"].includes(filter)||busy){e.preventDefault();return;}setDraggedProject(p.id);e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",p.id);}} onDragOver={e=>{if(draggedProject&&["published","keyvisuals","branding","social"].includes(filter)){e.preventDefault();e.dataTransfer.dropEffect="move";}}} onDrop={e=>{e.preventDefault();const source=e.dataTransfer.getData("text/plain")||draggedProject;if(source)void reorderProjects(source,p.id);}} onDragEnd={()=>setDraggedProject(null)}><button type="button" className={styles.dragHandle} aria-label={`Drag to reorder ${p.titleEn}`} title="Hold and drag to reorder"><AdminIcon name="grip"/></button><div><strong>{p.titleEn}</strong><small>{p.slug} · {p.category} · {p.year}</small></div><span className={p.status==="published"?styles.published:styles.draft}>{p.status.toUpperCase()}</span><button onClick={()=>edit(p)}>EDIT ↗</button><button onClick={()=>void remove(p.id)} disabled={busy} className={styles.delete}>×</button></div>)}</div><form className={styles.form} onSubmit={save}><div className={styles.formTitle}><span>{editing?"EDIT PROJECT":"NEW PROJECT"}</span><button type="button" onClick={reset}>RESET ×</button></div><label>URL SLUG<Input required value={form.slug} onChange={e=>update("slug",e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"-"))} placeholder="project-name"/></label><label>TITLE / ENGLISH<Input required value={form.titleEn} onChange={e=>update("titleEn",e.target.value)} placeholder="Project title"/></label><label>العنوان / عربي<Input value={form.titleAr} onChange={e=>update("titleAr",e.target.value)} placeholder="عنوان المشروع" dir="rtl"/></label><label>DESCRIPTION / ENGLISH<Textarea rows={3} value={form.descriptionEn} onChange={e=>update("descriptionEn",e.target.value)} placeholder="A short project description"/></label><label>الوصف / عربي<Textarea rows={3} value={form.descriptionAr} onChange={e=>update("descriptionAr",e.target.value)} placeholder="وصف مختصر للمشروع" dir="rtl"/></label><div className={styles.two}><label>CATEGORY<select value={form.category} onChange={e=>update("category",e.target.value)}>{!PROJECT_CATEGORIES.includes(form.category as typeof PROJECT_CATEGORIES[number])&&<option value={form.category}>{form.category}</option>}{PROJECT_CATEGORIES.map(category=><option key={category} value={category}>{category}</option>)}</select></label><label>YEAR<Input type="number" value={String(form.year)} onChange={e=>update("year",Number(e.target.value))}/></label></div><label>SERVICES<Input value={form.services} onChange={e=>update("services",e.target.value)} placeholder="Branding, Art Direction…"/></label><label>PROJECT DESIGNS / GALLERY<input className={styles.fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple disabled={uploading} onChange={e=>{void uploadGallery(e.currentTarget.files);e.currentTarget.value="";}}/><small className={styles.hint}>{uploading?"UPLOADING…":"Select multiple images · Max 8 MB each"}</small>{uploading&&<div className={styles.uploadProgress} role="status" aria-live="polite"><div className={styles.uploadProgressMeta}><span>{uploadFileLabel}</span><strong>{uploadProgress}%</strong></div><div className={styles.uploadProgressTrack}><span style={{width:`${uploadProgress}%`}}/></div></div>}</label>{form.gallery.length>0&&<><p className={styles.orderHint}>HOLD AN IMAGE AND DRAG IT TO CHANGE ITS DISPLAY ORDER. THE FIRST IMAGE APPEARS FIRST IN THE PROJECT.</p><div className={styles.galleryManager}>{form.gallery.map((src,i)=><div className={`${styles.galleryItem} ${draggedImage===i?styles.imageDragging:""}`} key={`${src}-${i}`} draggable onDragStart={e=>{setDraggedImage(i);e.dataTransfer.effectAllowed="move";e.dataTransfer.setData("text/plain",String(i));}} onDragOver={e=>{if(draggedImage!==null){e.preventDefault();e.dataTransfer.dropEffect="move";}}} onDrop={e=>{e.preventDefault();const raw=e.dataTransfer.getData("text/plain");const from=raw===""?draggedImage:Number(raw);if(from!==null&&Number.isInteger(from))reorderGallery(from,i);setDraggedImage(null);}} onDragEnd={()=>setDraggedImage(null)}><button type="button" className={styles.imageDragHandle} draggable={false} aria-label={`Drag design ${i+1} to reorder`} title="Hold and drag to reorder"><AdminIcon name="grip"/> <span>{String(i+1).padStart(2,"0")}</span></button><img src={getImagePath(src)} alt={`Design ${i+1}`} loading="lazy" decoding="async"/><span>{form.previewImage===src?"SELECTED PREVIEW":`DESIGN ${String(i+1).padStart(2,"0")}`}</span><div className={styles.galleryActions}><button type="button" className={form.previewImage===src?styles.previewSelected:styles.setPreview} onClick={()=>update("previewImage",src)}>{form.previewImage===src?"PREVIEW IMAGE ✓":"SET AS PREVIEW"}</button><button type="button" onClick={()=>setForm(prev=>{const gallery=prev.gallery.filter((_,n)=>n!==i);return {...prev,gallery,previewImage:prev.previewImage===src?(gallery[0]??""):prev.previewImage};})}>REMOVE ×</button></div></div>)}</div></>}<div className={styles.publishRow}><span>VISIBILITY</span><div><button type="button" className={form.status==="draft"?styles.chosen:""} onClick={()=>update("status","draft")}>DRAFT</button><button type="button" className={form.status==="published"?styles.chosen:""} onClick={()=>update("status","published")}>PUBLISHED</button></div></div><Button type="submit" disabled={busy||uploading} className={styles.save}>{busy?"SAVING…":editing?"SAVE CHANGES ↗":"CREATE PROJECT ↗"}</Button></form></div></>}</section></div></main>;
}

function getImagePath(path:string) {
  const value = path.trim();
  if (/^https:\/\//i.test(value)) return value;
  if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(value)) return "";
  const relative = value.replace(/\\/g, "/").replace(/^\/+/, "");
  if (relative.split("/").some(part => part === "." || part === "..")) return "";
  if (import.meta.env.DEV) return `${import.meta.env.BASE_URL}${relative}`;
  return `https://raw.githubusercontent.com/Mostafa-AHGH/mostafa-ghalwash-portfolio/main/public/${relative}`;
}