import React, { useEffect, useMemo, useState } from "react";
import { readSiteContent, writeSiteContent, type SiteContent } from "../app/github";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Textarea } from "../components/Textarea";
import styles from "./site-content-editor.module.css";

const groups: { title: string; description: string; fields: { key: string; label: string; multiline?: boolean; rtl?: boolean }[] }[] = [
  { title: "Navigation & availability", description: "Header links and availability label.", fields: [
    {key:"work",label:"Work navigation"},{key:"about",label:"About navigation"},{key:"contact",label:"Contact navigation"},{key:"availability",label:"Availability status"}
  ]},
  { title: "Link destinations", description: "Change where each homepage link sends visitors. Use #section for an on-page section, a full https:// URL for an external page, or mailto: for email.", fields: [
    {key:"homeUrl",label:"Logo destination — header & footer"},
    {key:"navWorkUrl",label:"Work navigation destination"},
    {key:"navAboutUrl",label:"About navigation destination"},
    {key:"navContactUrl",label:"Contact navigation destination"},
    {key:"heroExploreUrl",label:"Hero — Explore the work destination"},
    {key:"heroTalkUrl",label:"Hero — Let's talk destination"},
    {key:"heroScrollUrl",label:"Hero — Scroll hint destination"},
    {key:"contactButtonUrl",label:"Footer contact button destination"},
    {key:"adminUrl",label:"Admin link destination"}
  ]},
  { title: "Hero section", description: "The introduction and first impression.", fields: [
    {key:"metaYear",label:"Portfolio meta label"},{key:"metaRole",label:"Hero meta role"},{key:"heroRole",label:"Hero role line"},{key:"heroPhrases",label:"Animated headline phrases (one per line: first | second | accent)",multiline:true},{key:"intro",label:"Hero introduction paragraph",multiline:true},{key:"heroSpecialties",label:"Hero specialties line"},{key:"explore",label:"Hero primary button"},{key:"heroTalk",label:"Hero secondary button"},{key:"heroScroll",label:"Hero scroll hint"}
  ]},
  { title: "Work sections", description: "Text around your selected projects.", fields: [
    {key:"marqueeOne",label:"Marquee phrase one"},{key:"marqueeTwo",label:"Marquee phrase two"},{key:"socialEyebrow",label:"Social media eyebrow"},{key:"socialTitle",label:"Social media heading"},{key:"socialDescription",label:"Social media description",multiline:true},{key:"socialEmpty",label:"Social media empty state"},{key:"keyVisualEyebrow",label:"Key Visual eyebrow"},{key:"keyVisualTitle",label:"Key Visual heading — first line"},{key:"keyVisualAccent",label:"Key Visual heading — accent line"},{key:"keyVisualDescription",label:"Key Visual description",multiline:true},{key:"keyVisualEmpty",label:"Key Visual empty state"},{key:"brandingEyebrow",label:"Branding eyebrow"},{key:"brandingTitle",label:"Branding heading — first line"},{key:"brandingAccent",label:"Branding heading — accent line"},{key:"brandingDescription",label:"Branding description",multiline:true},{key:"brandingEmpty",label:"Branding empty state"}
  ]},
  { title: "About", description: "Your approach, background and profile.", fields: [
    {key:"aboutEyebrow",label:"About eyebrow"},{key:"aboutTitle",label:"About headline"},{key:"aboutText",label:"About description",multiline:true},{key:"years",label:"Experience statistic label"},{key:"projects",label:"Projects statistic label"},{key:"focus",label:"Industries statistic label"}
  ]},
  { title: "Services", description: "Your services and their descriptions.", fields: [
    {key:"servicesEyebrow",label:"Section eyebrow"},{key:"servicesTitle",label:"Section headline"},
    {key:"service1",label:"Service 01 title"},{key:"service1d",label:"Service 01 description",multiline:true},
    {key:"service2",label:"Service 02 title"},{key:"service2d",label:"Service 02 description",multiline:true},
    {key:"service3",label:"Service 03 title"},{key:"service3d",label:"Service 03 description",multiline:true},
    {key:"service4",label:"Service 04 title"},{key:"service4d",label:"Service 04 description",multiline:true}
  ]},
  { title: "Process", description: "The steps that explain how you work.", fields: [
    {key:"processEyebrow",label:"Section eyebrow"},{key:"processTitle",label:"Section headline"},
    {key:"step1",label:"Step 01 title"},{key:"step1d",label:"Step 01 description",multiline:true},
    {key:"step2",label:"Step 02 title"},{key:"step2d",label:"Step 02 description",multiline:true},
    {key:"step3",label:"Step 03 title"},{key:"step3d",label:"Step 03 description",multiline:true},
    {key:"step4",label:"Step 04 title"},{key:"step4d",label:"Step 04 description",multiline:true}
  ]},
  { title: "Contact & footer", description: "Closing message and contact call to action.", fields: [
    {key:"contactEyebrow",label:"Contact eyebrow"},{key:"footerTopLine",label:"Footer supporting line"},{key:"contactTitle",label:"Contact headline"},{key:"contactButton",label:"Contact button"},{key:"footer",label:"Footer tagline"},{key:"copyright",label:"Copyright line"},{key:"adminLink",label:"Admin link label"}
  ]}
];

export default function SiteContentEditor({ token, onBack }: { token: string; onBack: () => void }) {
  const [content,setContent] = useState<SiteContent>({});
  const [original,setOriginal] = useState<SiteContent>({});
  const [sha,setSha] = useState("");
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const dirty = useMemo(()=>JSON.stringify(content)!==JSON.stringify(original),[content,original]);

  const load = async () => {
    setLoading(true);setError("");setNotice("");
    try { const result=await readSiteContent(token);setContent(result.content);setOriginal(result.content);setSha(result.sha); }
    catch(e) { setError(e instanceof Error?e.message:"Could not load website content."); }
    finally { setLoading(false); }
  };
  useEffect(()=>{ void load(); },[token]);

  const update=(key:string,value:string)=>setContent(prev=>({...prev,[key]:value}));
  const save=async()=>{
    if(!dirty||saving)return;
    setSaving(true);setError("");setNotice("");
    try { const nextSha=await writeSiteContent(token,sha,content);setSha(nextSha);setOriginal({...content});setNotice("Website text saved to GitHub. The live site will update after the Pages build."); }
    catch(e) { setError(e instanceof Error?e.message:"Could not save website content."); }
    finally { setSaving(false); }
  };

  if(loading)return <div className={styles.loading}>LOADING SITE CONTENT…</div>;
  return <div className={styles.editor}>
    <div className={styles.heading}>
      <div><span className={styles.eyebrow}>CONTENT / WEBSITE COPY</span><h2>SITE CONTENT</h2><p>Edit homepage text and link destinations. Layout, images and animations stay untouched.</p></div>
      <div className={styles.actions}><button type="button" onClick={onBack}>← PROJECTS</button><Button onClick={()=>void load()} variant="secondary" disabled={saving}>↻ RELOAD</Button></div>
    </div>
    {notice&&<div className={styles.notice}>{notice}</div>}
    {error&&<div className={styles.error}>{error}</div>}
    {groups.map(group=><section className={styles.group} key={group.title}>
      <div className={styles.groupHead}><h3>{group.title}</h3><p>{group.description}</p></div>
      <div className={styles.fields}>{group.fields.map(field=><label className={styles.field} key={field.key}>
        <span>{field.label}</span>
        {field.multiline?<Textarea rows={3} value={content[field.key]??""} onChange={e=>update(field.key,e.target.value)} />:<Input value={content[field.key]??""} onChange={e=>update(field.key,e.target.value)} />}
      </label>)}</div>
    </section>)}
    <div className={styles.saveBar}><span>{dirty?"UNSAVED CHANGES":"ALL CHANGES SAVED"}</span><Button onClick={()=>void save()} disabled={!dirty||saving}>{saving?"SAVING…":"SAVE SITE CONTENT ↗"}</Button></div>
  </div>;
}
