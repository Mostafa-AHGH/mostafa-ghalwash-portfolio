import React, { useEffect, useMemo, useState } from "react";
import { readSiteContent, writeSiteContent, uploadSiteAsset, type SiteContent } from "../app/github";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Textarea } from "../components/Textarea";
import styles from "./site-content-editor.module.css";

const linkKeys = new Set(["homeUrl","navWorkUrl","navAboutUrl","navContactUrl","heroExploreUrl","heroTalkUrl","heroScrollUrl","contactButtonUrl","contactEmailUrl","contactWhatsappUrl","socialBehanceUrl","socialLinkedInUrl","socialFacebookUrl","socialInstagramUrl"]);
const groups: { title: string; description: string; fields: { key: string; label: string; multiline?: boolean; rtl?: boolean; url?: boolean }[] }[] = [
  { title: "Navigation & availability", description: "Header links and availability label.", fields: [
    {key:"work",label:"Work navigation"},{key:"about",label:"About navigation"},{key:"contact",label:"Contact navigation"},{key:"availability",label:"Availability status"}
  ]},
  { title: "Link destinations", description: "Edit the actual destination of each button, social profile, or contact link. Paste a full URL including https://. Email fields also accept a plain email address and are saved as mailto: links.", fields: [
    {key:"homeUrl",label:"Logo destination — header & footer",url:true},
    {key:"navWorkUrl",label:"Work navigation destination",url:true},
    {key:"navAboutUrl",label:"About navigation destination",url:true},
    {key:"navContactUrl",label:"Contact navigation destination",url:true},
    {key:"heroExploreUrl",label:"Hero — Explore the work destination",url:true},
    {key:"heroTalkUrl",label:"Hero — Let's talk destination",url:true},
    {key:"heroScrollUrl",label:"Hero — Scroll hint destination",url:true},
    {key:"contactButtonUrl",label:"Footer contact button destination",url:true},
    {key:"contactEmailUrl",label:"Email address or mailto: link",url:true},
    {key:"contactWhatsappUrl",label:"WhatsApp destination",url:true},
    {key:"whatsappNumber",label:"WhatsApp number — displayed on the website"},
    {key:"socialBehanceUrl",label:"Behance profile",url:true},
    {key:"socialLinkedInUrl",label:"LinkedIn profile",url:true},
    {key:"socialFacebookUrl",label:"Facebook profile",url:true},
    {key:"socialInstagramUrl",label:"Instagram profile — @username or profile URL",url:true}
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
    {key:"contactEyebrow",label:"Contact eyebrow"},{key:"footerTopLine",label:"Footer supporting line"},{key:"contactTitle",label:"Contact headline"},{key:"contactButton",label:"Contact button"},{key:"footer",label:"Footer tagline"},{key:"copyright",label:"Copyright line"}
  ]}
];

function normalizeLinkDestination(key:string,raw:string):string {
  const value=raw.trim();
  if(!value)return "";
  if(value.includes(" ")||value.includes("\n")||value.includes("\t")) {
    throw new Error("The link for "+key+" contains spaces. Paste a complete URL such as https://example.com.");
  }
  if(key==="contactEmailUrl"){
    const address=value.replace(/^mailto:/i,"");
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)){
      throw new Error("Enter a valid email address, such as name@example.com. You can paste it with or without mailto:.");
    }
    return "mailto:"+address;
  }
  if(key==="socialInstagramUrl"){
    const handle=value.replace(/^@/,"");
    if(/^[a-z0-9._]{1,30}$/i.test(handle))return "https://www.instagram.com/"+handle+"/";
    const candidate=/^https?:\/\//i.test(value)?value:"https://"+value.replace(/^\/+/, "");
    try{
      const parsed=new URL(candidate);
      const host=parsed.hostname.toLowerCase();
      if(!["instagram.com","www.instagram.com","m.instagram.com"].includes(host))throw new Error();
      const username=parsed.pathname.split("/").filter(Boolean)[0];
      if(!username||!/^[a-z0-9._]{1,30}$/i.test(username))throw new Error();
      return "https://www.instagram.com/"+username+"/";
    }catch{
      throw new Error("For Instagram, enter @username or an Instagram profile URL, such as https://www.instagram.com/username/.");
    }
  }
  if(value.startsWith("//"))return "https:"+value;
  if(value.startsWith("#")||value.startsWith("/"))return value;
  if(value.startsWith("https://")||value.startsWith("http://")){
    try {
      const parsed=new URL(value);
      if(parsed.protocol!=="http:"&&parsed.protocol!=="https:")throw new Error();
      return parsed.toString();
    } catch {
      throw new Error("The URL for "+key+" is invalid. Check the address and try again.");
    }
  }
  if(value.toLowerCase().startsWith("mailto:")||value.toLowerCase().startsWith("tel:"))return value;
  const domainPattern=/^(www\.)?([a-z0-9-]+\.)+[a-z]{2,}([/:?#].*)?$/i;
  if(domainPattern.test(value))return "https://"+value;
  throw new Error("The link for "+key+" must be a full https:// URL, a #section link, or a mailto: address.");
}

export default function SiteContentEditor({ token, onBack }: { token: string; onBack: () => void }) {
  const [content,setContent] = useState<SiteContent>({});
  const [original,setOriginal] = useState<SiteContent>({});
  const [sha,setSha] = useState("");
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState("");
  const [notice,setNotice] = useState("");
  const [cvUploading,setCvUploading] = useState(false);
  const [cvProgress,setCvProgress] = useState(0);
  const dirty = useMemo(()=>JSON.stringify(content)!==JSON.stringify(original),[content,original]);

  const load = async () => {
    setLoading(true);setError("");setNotice("");
    try { const result=await readSiteContent(token);setContent(result.content);setOriginal(result.content);setSha(result.sha); }
    catch(e) { setError(e instanceof Error?e.message:"Could not load website content."); }
    finally { setLoading(false); }
  };
  useEffect(()=>{ void load(); },[token]);

  const update=(key:string,value:string)=>setContent(prev=>({...prev,[key]:value}));
  const uploadCv=async(file?:File)=>{
    if(!file||cvUploading||saving)return;
    setCvUploading(true);setCvProgress(0);setError("");setNotice("");
    try{
      const assetPath=await uploadSiteAsset(token,file,setCvProgress);
      const latest=await readSiteContent(token);
      const changedKeys=Array.from(new Set([...Object.keys(original),...Object.keys(content)]))
        .filter(key=>(content[key]??"")!==(original[key]??""));
      const nextContent:SiteContent={...latest.content};
      for(const key of changedKeys){
        let value=content[key]??"";
        if(linkKeys.has(key))value=normalizeLinkDestination(key,value);
        nextContent[key]=value;
      }
      nextContent.cvUrl=assetPath;
      await writeSiteContent(token,latest.sha,nextContent);
      const verified=await readSiteContent(token);
      const failed=[...changedKeys,"cvUrl"].filter(key=>(verified.content[key]??"")!==(nextContent[key]??""));
      if(failed.length)throw new Error("The CV file uploaded, but these saved values could not be verified: "+failed.join(", ")+". Reload the editor and try again.");
      setContent(verified.content);
      setOriginal(verified.content);
      setSha(verified.sha);
      setNotice("CV uploaded and saved inside the website. The download button will use this file after the Pages build finishes.");
    }catch(e){setError(e instanceof Error?e.message:"Could not upload and save the CV.");}
    finally{setCvUploading(false);}
  };
  const save=async()=>{
    if(!dirty||saving)return;
    setSaving(true);setError("");setNotice("");
    try {
      // Always read the latest remote file before writing so an old dashboard tab
      // cannot overwrite another recent content update.
      const latest=await readSiteContent(token);
      const changedKeys=Array.from(new Set([...Object.keys(original),...Object.keys(content)]))
        .filter(key=>(content[key]??"")!==(original[key]??""));
      if(!changedKeys.length){
        setContent(latest.content);setOriginal(latest.content);setSha(latest.sha);
        setNotice("Everything is already saved. The editor has been refreshed from GitHub.");
        return;
      }
      const nextContent:SiteContent={...latest.content};
      for(const key of changedKeys){
        let value=content[key]??"";
        if(linkKeys.has(key)) value=normalizeLinkDestination(key,value);
        nextContent[key]=value;
      }
      const nextSha=await writeSiteContent(token,latest.sha,nextContent);
      setSha(nextSha);
      // Read back the exact saved values; show success only after GitHub confirms them.
      const verified=await readSiteContent(token);
      const failed=changedKeys.filter(key=>(verified.content[key]??"")!==(nextContent[key]??""));
      if(failed.length) throw new Error("GitHub accepted the save, but these fields did not verify: "+failed.join(", ")+". Reload the editor and try again.");
      setContent(verified.content);
      setOriginal(verified.content);
      setSha(verified.sha);
      const linkCount=changedKeys.filter(key=>linkKeys.has(key)).length;
      setNotice(linkCount
        ? `${linkCount} link destination(s) saved and verified on GitHub. The live site will update after the Pages build.`
        : "Website text saved and verified on GitHub. The live site will update after the Pages build.");
    }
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
        {field.multiline?<Textarea rows={3} value={content[field.key]??""} onChange={e=>update(field.key,e.target.value)} />:<Input value={content[field.key]??""} placeholder={field.key==="socialInstagramUrl"?"@username or instagram.com/username":field.url?"https://example.com · #section · mailto:email@example.com":undefined} onChange={e=>update(field.key,e.target.value)} />}
        {field.url&&<small className={styles.urlHelp}>{content[field.key]?.trim()?<>CURRENT DESTINATION: <code>{content[field.key]}</code></>:"No destination set yet."}</small>}
      </label>)}</div>
      {group.title==="Link destinations"&&<div className={styles.cvUploadRow}>
        <label className={styles.cvUploadLabel}>
          <span>UPLOAD CV PDF TO WEBSITE FILES</span>
          <input type="file" accept="application/pdf,.pdf" disabled={cvUploading||saving} onChange={e=>{void uploadCv(e.currentTarget.files?.[0]);e.currentTarget.value="";}} />
        </label>
        <div className={styles.cvUploadStatus}>{cvUploading?<>UPLOADING CV — {cvProgress}%</>:content.cvUrl?<>CURRENT CV SAVED: <code>{content.cvUrl}</code></>:"No CV file uploaded yet. Uploading a PDF saves it automatically."}</div>
      </div>}
      {group.title==="Link destinations"&&<div className={styles.linkSaveRow}>
        <span>{dirty?"LINK CHANGES NOT SAVED YET":"LINK DESTINATIONS SYNCED"}</span>
        <Button onClick={()=>void save()} disabled={!dirty||saving||cvUploading}>{saving?"SAVING & VERIFYING…":"SAVE LINK DESTINATIONS ↗"}</Button>
      </div>}
    </section>)}
    <div className={styles.saveBar}><span>{dirty?"UNSAVED CHANGES":"ALL CHANGES SAVED"}</span><Button onClick={()=>void save()} disabled={!dirty||saving||cvUploading}>{saving?"SAVING…":"SAVE SITE CONTENT ↗"}</Button></div>
  </div>;
}
