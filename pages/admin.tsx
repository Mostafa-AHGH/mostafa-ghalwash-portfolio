import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Textarea } from "../components/Textarea";
import { getAdminProjects } from "../endpoints/admin/projects_GET.schema";
import { getAdminAccess } from "../endpoints/admin/access_GET.schema";
import { postAdminAccess } from "../endpoints/admin/access_POST.schema";
import type { ProjectRecord } from "../endpoints/projects_GET.schema";
import { postAdminProjects } from "../endpoints/admin/projects_POST.schema";
import { uploadAdminImage } from "../endpoints/admin/imageUpload_POST.schema";
import styles from "./admin.module.css";

const empty = { slug:"", titleEn:"", titleAr:"", descriptionEn:"", descriptionAr:"", category:"BRAND IDENTITY", year:String(new Date().getFullYear()), services:"", coverUrl:"", gallery:[] as string[], status:"draft" as "draft"|"published" };

export default function AdminPage() {
  const [authenticated,setAuthenticated] = useState(false);
  const [checkingAccess,setCheckingAccess] = useState(true);
  const [password,setPassword] = useState("");
  const [unlocking,setUnlocking] = useState(false);
  const [projects,setProjects] = useState<ProjectRecord[]>([]);
  const [form,setForm] = useState(empty);
  const [editing,setEditing] = useState<string|null>(null);
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [uploadingImage,setUploadingImage] = useState(false);
  const [uploadingGallery,setUploadingGallery] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const load = async () => { setLoading(true); try { const data=await getAdminProjects(); setProjects(data.projects); setError(""); } catch(e) { setError(e instanceof Error?e.message:"Could not load projects"); } finally { setLoading(false); } };
  useEffect(()=>{ let active=true; void getAdminAccess().then(data=>{ if(active&&data.authenticated){setAuthenticated(true); void load();} }).catch(()=>{}).finally(()=>{if(active)setCheckingAccess(false);}); return ()=>{active=false;}; },[]);
  const set = (key:keyof typeof empty,value:string) => setForm(prev=>({...prev,[key]:value}));
  const edit = (p:ProjectRecord) => { setEditing(String(p.id)); setForm({slug:p.slug,titleEn:p.titleEn,titleAr:p.titleAr,descriptionEn:p.descriptionEn,descriptionAr:p.descriptionAr,category:p.category,year:String(p.year),services:p.services,coverUrl:p.coverUrl,gallery:p.gallery??[],status:p.status}); setNotice(""); };
  const reset = () => { setEditing(null); setForm(empty); };
  const save = async (e:React.FormEvent) => { e.preventDefault(); setSaving(true); setError(""); setNotice(""); try { await postAdminProjects({action:editing?"update":"create",...(editing?{id:editing}:{}),...form,year:Number(form.year)}); setNotice(editing?"Project updated":"Project created"); reset(); await load(); } catch(e) { setError(e instanceof Error?e.message:"Could not save project"); } finally { setSaving(false); } };
  const remove = async (id:string) => { if(!window.confirm("Delete this project permanently?")) return; try { await postAdminProjects({action:"delete",id}); await load(); setNotice("Project deleted"); } catch(e) { setError(e instanceof Error?e.message:"Could not delete project"); } };
  const uploadCover = async (file?:File) => { if(!file) return; if(file.size>10*1024*1024){setError("Image must be 10 MB or smaller");return;} setUploadingImage(true);setError("");setNotice("");try{const url=await uploadAdminImage(file);set("coverUrl",url);setNotice("Image uploaded successfully");}catch(e){setError(e instanceof Error?e.message:"Image upload failed");}finally{setUploadingImage(false);}};
  const uploadGallery = async (files:FileList|null) => { if(!files?.length)return; const selected=Array.from(files); const tooLarge=selected.find(f=>f.size>10*1024*1024); if(tooLarge){setError(`${tooLarge.name} is larger than 10 MB`);return;} setUploadingGallery(true);setError("");setNotice("");try{const urls:string[]=[];for(const file of selected)urls.push(await uploadAdminImage(file));setForm(prev=>({...prev,gallery:[...prev.gallery,...urls]}));setNotice(`${urls.length} design image${urls.length===1?"":"s"} uploaded`);}catch(e){setError(e instanceof Error?e.message:"Gallery upload failed");}finally{setUploadingGallery(false);}};
  const unlock = async (e:React.FormEvent) => { e.preventDefault(); setUnlocking(true); setError(""); try { await postAdminAccess({action:"login",password}); setAuthenticated(true); setPassword(""); await load(); } catch(e) { setError(e instanceof Error?e.message:"Incorrect password"); } finally { setUnlocking(false); } };
  const lock = async () => { await postAdminAccess({action:"logout"}); setAuthenticated(false); setProjects([]); reset(); };
  if(checkingAccess) return <main className={styles.page}><div className={styles.loadingGate}>CHECKING PRIVATE ACCESS<span>—</span></div></main>;
  if(!authenticated) return <main className={styles.page}>
    <header className={styles.header}><Link to="/" className={styles.logo}>MG<span>®</span></Link><div className={styles.headerRight}><span>PRIVATE AREA / 01</span><span>OWNER ACCESS</span></div></header>
    <section className={styles.gate}><span className={styles.eyebrow}>RESTRICTED ACCESS</span><h1>CONTROL<br/><em>ROOM.</em></h1><p>Enter your private password to manage the portfolio.</p>
      {error&&<div className={styles.error}>{error}</div>}
      <form onSubmit={unlock} className={styles.gateForm}><label>ADMIN PASSWORD<Input type="password" required autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password"/></label><Button type="submit" disabled={unlocking||!password}>{unlocking?"VERIFYING…":"UNLOCK DASHBOARD ↗"}</Button></form>
      <Link to="/" className={styles.backLink}>← BACK TO PORTFOLIO</Link>
    </section>
    <footer className={styles.gateFooter}>MOSTAFA GHLWASH · PRIVATE CONTENT MANAGEMENT</footer>
  </main>;
  return <main className={styles.page}>
    <header className={styles.header}><Link to="/" className={styles.logo}>MG<span>®</span></Link><div className={styles.headerRight}><span>PRIVATE WORKSPACE / ADMIN</span><button onClick={()=>void lock()}>LOCK DASHBOARD ↗</button></div></header>
    <div className={styles.layout}>
      <aside className={styles.sidebar}><span className={styles.eyebrow}>WORKSPACE</span><h1>CONTROL<br/><em>ROOM.</em></h1><div className={styles.sideLink}>▣ &nbsp; PROJECTS <b>{projects.length.toString().padStart(2,"0")}</b></div><div className={styles.sideNote}>YOUR PORTFOLIO.<br/>YOUR RULES.</div></aside>
      <section className={styles.content}>
        <div className={styles.heading}><div><span className={styles.eyebrow}>CONTENT / PROJECT LIBRARY</span><h2>PROJECTS <sup>{projects.length.toString().padStart(2,"0")}</sup></h2></div><Button onClick={reset} variant="primary">+ NEW PROJECT</Button></div>
        {notice&&<div className={styles.notice}>{notice}</div>}{error&&<div className={styles.error}>{error}</div>}
        <div className={styles.columns}><div className={styles.listPanel}><div className={styles.listHead}><span>PROJECT / SLUG</span><span>STATUS</span></div>{loading?<p className={styles.empty}>LOADING PROJECTS…</p>:projects.length===0?<p className={styles.empty}>NO PROJECTS YET. ADD YOUR FIRST PROJECT.</p>:projects.map(p=><div className={styles.projectRow} key={String(p.id)}><div><strong>{p.titleEn}</strong><small>{p.slug} · {p.category} · {p.year}</small></div><span className={p.status==="published"?styles.published:styles.draft}>{p.status.toUpperCase()}</span><button onClick={()=>edit(p)}>EDIT ↗</button><button onClick={()=>void remove(String(p.id))} className={styles.delete}>×</button></div>)}</div>
          <form className={styles.form} onSubmit={save}><div className={styles.formTitle}><span>{editing?"EDIT PROJECT":"NEW PROJECT"}</span><button type="button" onClick={reset}>RESET ×</button></div>
            <label>URL SLUG<Input required value={form.slug} onChange={e=>set("slug",e.target.value.toLowerCase().replace(/[^a-z0-9-]/g,"-"))} placeholder="project-name"/></label>
            <label>TITLE / ENGLISH<Input required value={form.titleEn} onChange={e=>set("titleEn",e.target.value)} placeholder="Project title"/></label>
            <label>العنوان / عربي<Input value={form.titleAr} onChange={e=>set("titleAr",e.target.value)} placeholder="عنوان المشروع" dir="rtl"/></label>
            <label>DESCRIPTION / ENGLISH<Textarea rows={3} value={form.descriptionEn} onChange={e=>set("descriptionEn",e.target.value)} placeholder="A short project description"/></label>
            <label>الوصف / عربي<Textarea rows={3} value={form.descriptionAr} onChange={e=>set("descriptionAr",e.target.value)} placeholder="وصف مختصر للمشروع" dir="rtl"/></label>
            <div className={styles.two}><label>CATEGORY<Input value={form.category} onChange={e=>set("category",e.target.value)} placeholder="BRAND IDENTITY"/></label><label>YEAR<Input type="number" value={form.year} onChange={e=>set("year",e.target.value)}/></label></div>
            <label>SERVICES<Input value={form.services} onChange={e=>set("services",e.target.value)} placeholder="Branding, Art Direction…"/></label>
            <label>COVER IMAGE / PROJECT COVER<input className={styles.fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml" disabled={uploadingImage} onChange={e=>{void uploadCover(e.currentTarget.files?.[0]);e.currentTarget.value="";}}/><small className={styles.hint}>{uploadingImage?"UPLOADING IMAGE…":"Choose an image to upload · JPG, PNG, WEBP, GIF or SVG · Max 10 MB"}</small></label>
            {form.coverUrl&&<div className={styles.imagePreview}><img src={form.coverUrl} alt="Project cover preview"/><button type="button" onClick={()=>set("coverUrl","")}>REMOVE COVER ×</button></div>}
            <label>PROJECT DESIGNS / GALLERY<input className={styles.fileInput} type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml" multiple disabled={uploadingGallery} onChange={e=>{void uploadGallery(e.currentTarget.files);e.currentTarget.value="";}}/><small className={styles.hint}>{uploadingGallery?"UPLOADING DESIGN IMAGES…":"Select multiple images · JPG, PNG, WEBP, GIF or SVG · Max 10 MB each · Up to 60 images"}</small></label>
            {form.gallery.length>0&&<div className={styles.galleryManager}>{form.gallery.map((src,i)=><div className={styles.galleryItem} key={`${src}-${i}`}><img src={src} alt={`Design ${i+1}`}/><span>DESIGN {String(i+1).padStart(2,"0")}</span><button type="button" onClick={()=>setForm(prev=>({...prev,gallery:prev.gallery.filter((_,index)=>index!==i)}))}>REMOVE ×</button></div>)}</div>}
            <div className={styles.publishRow}><span>VISIBILITY</span><div><button type="button" className={form.status==="draft"?styles.chosen:""} onClick={()=>set("status","draft")}>DRAFT</button><button type="button" className={form.status==="published"?styles.chosen:""} onClick={()=>set("status","published")}>PUBLISHED</button></div></div>
            <Button type="submit" disabled={saving||uploadingImage||uploadingGallery} className={styles.save}>{saving?"SAVING…":editing?"SAVE CHANGES ↗":"CREATE PROJECT ↗"}</Button>
          </form>
        </div>
      </section>
    </div>
  </main>;
}