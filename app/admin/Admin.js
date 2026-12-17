'use client';
import GalleryEditor from './GalleryEditor';
import {useEffect,useState} from 'react';
import {Trash2,Eye,EyeOff,Phone,MessageCircle,ArrowUpRight,LogOut,Plus,RefreshCw,Search,Inbox,Building2,MapPin} from 'lucide-react';
import {categories,statuses} from '@/lib/adminOptions';

function Lead({lead:l,save,busy}){
 const number='+91'+l.phone;
 const greeting='Hello '+l.name+', this is Home Nirmaan following up on your enquiry about '+(l.listing||l.service)+'. Is this a good time to talk?';
 return <article className="deskCard">
   <div className="deskRow"><span className={'badge '+(l.status==='New'?'fresh':'')}>{l.status}</span>
   <time>{new Date(l.created).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'})} IST</time></div>
   <h2>{l.name}</h2><a href={'tel:'+number}>{number}</a>
   <p><b>{l.service}</b>{l.location?' · '+l.location:''}</p>
   {l.listing&&<p>{l.listing}</p>}
   {l.message&&<p className="customerMessage">{l.message}</p>}
   <small>From {l.source||'website'}</small>
   <div className="deskActions">
    <a href={'tel:'+number}><Phone/>Call</a>
    <a href={'https://wa.me/91'+l.phone+'?text='+encodeURIComponent(greeting)} target="_blank" rel="noreferrer"><MessageCircle/>WhatsApp</a>
    <a href={'sms:'+number}>SMS</a>
   </div>
   <form onSubmit={e=>save(e,'lead')}>
     <input type="hidden" name="id" value={l._id}/>
     <label>Status<select name="status" defaultValue={l.status}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label>
     <label>Private notes<textarea name="notes" rows={2} maxLength={2000} placeholder="Next call, site visit or budget" defaultValue={l.notes}/></label>
     <button disabled={busy}>Save follow-up</button>
   </form>
 </article>
}

const photoUrl=i=>i.image?.startsWith('/')?i.image:'/images/'+i.image+'-640.webp';
function Editor({item:i,save,busy,cancel}){
 const [url,setUrl]=useState('');
 const [entries,setEntries]=useState(()=>(i.gallery||[]).map(url=>({url,id:url})));
 useEffect(()=>()=>{if(url)URL.revokeObjectURL(url)},[url]);
 return <form className="deskCard editor" onSubmit={e=>save(e,'listing',entries)}>
   <div className="deskRow"><h2>{i.key?'Edit':'Add'} {i.kind}</h2><button type="button" disabled={busy} className="quiet" onClick={cancel}>Cancel</button></div>
   <input type="hidden" name="kind" value={i.kind}/><input type="hidden" name="key" value={i.key||''}/>
   <label>Title<input name="title" required maxLength={100} defaultValue={i.title}/></label>
   <div className="deskFields">
    <label>Category<select name="category" defaultValue={i.category}>{categories[i.kind].map(s=><option key={s}>{s}</option>)}</select></label>
    <label>Location<input name="location" required maxLength={120} defaultValue={i.location||'Varanasi, Uttar Pradesh'}/></label>
    {i.kind==='property'&&<><label>Price (optional)<input name="price" maxLength={60} placeholder="₹45 lakh" defaultValue={i.price}/></label>
    <label>Area (optional)<input name="area" maxLength={60} placeholder="1,200 sq ft" defaultValue={i.area}/></label></>}
   </div>
   <label>Description<textarea required name="description" rows={4} maxLength={1600} defaultValue={i.description}/></label>
   {i.kind==='project'&&<label>Highlights (one per line)<textarea name="features" rows={3} maxLength={800} defaultValue={i.features?.join('\n')}/></label>}
   <label>Cover photo · JPG, PNG or WebP up to 5 MB<input type="file" accept="image/jpeg,image/png,image/webp" name="photo" required={!i.image}
     onChange={e=>{const file=e.target.files[0];e.target.setCustomValidity(file?.size>5242880?'Choose a smaller photo.':'');setUrl(file?URL.createObjectURL(file):'')}}/></label>
   {(url||i.image)&&<img src={url||photoUrl(i)} alt="Photo preview"/>}
   {i.kind==='project'&&<GalleryEditor entries={entries} setEntries={setEntries} busy={busy}/>}
   <label className="publish"><input type="checkbox" name="visible" value="true" defaultChecked={i.visible!==false}/>Show on website</label>
   <button disabled={busy}>{busy?'Saving…':'Save '+i.kind}</button>
 </form>
}

function PasswordField(){
 const [visible,setVisible]=useState(false);
 return <div className="adminPassword">
   <label htmlFor="admin-password">Password</label>
   <div>
     <input id="admin-password" type={visible?'text':'password'} name="password" autoComplete="current-password" required/>
     <button type="button" aria-label={visible?'Hide password':'Show password'} onClick={()=>setVisible(v=>!v)}>
       {visible?<EyeOff aria-hidden="true"/>:<Eye aria-hidden="true"/>}
     </button>
   </div>
 </div>
}

export default function Admin(){
 const [auth,setAuth]=useState(null),[tab,setTab]=useState('leads'),[data,setData]=useState(null);
 const [busy,setBusy]=useState(false),[note,setNote]=useState(''),[edit,setEdit]=useState(null);
 const [page,setPage]=useState(0),[status,setStatus]=useState(''),[q,setQ]=useState(''),[version,reload]=useState(0);
 const leads=tab==='leads';
 useEffect(()=>{if(note){const timeout=setTimeout(()=>setNote(''),5000);return ()=>clearTimeout(timeout)}},[note]);
 useEffect(()=>{
   if(auth===false)return;
   const controller=new AbortController();
   const params=new URLSearchParams({tab:leads?'leads':'listings',page,q,status});
   setData(null);
   fetch('/api/admin?'+params,{signal:controller.signal,cache:'no-store'}).then(async r=>{
     if(r.status===401){setAuth(false);return}
     const out=await r.json();
     if(!r.ok)throw Error(out.error);
     if(controller.signal.aborted)return;
     setAuth(true);setData(out);
   }).catch(e=>{if(!controller.signal.aborted){setNote('Unable to load data. Please retry.');setData(null);setAuth(false)}});
   return ()=>controller.abort();
 },[auth,tab,page,status,q,version]);
 async function send(action,fd,entries){
   setBusy(true);setNote('');
   try{
    if(entries&&fd.get('kind')==='project'){
      const gallery=[];
      for(const entry of entries){
        if(entry.url){gallery.push(entry.url);continue}
        const photo=new FormData();
        photo.set('action','galleryPhoto');
        photo.set('photo',entry.file);
        const uploaded=await fetch('/api/admin',{method:'POST',body:photo});
        const result=await uploaded.json();
        if(!uploaded.ok){setNote(result.error);return}
        gallery.push(result.url);
      }
      fd.set('gallery',JSON.stringify(gallery));
    }
    fd.set('action',action);
    const r=await fetch('/api/admin',{method:'POST',body:fd});
    const out=await r.json();
    if(r.status===401){setAuth(false);setData(null);setEdit(null)}
    if(!r.ok){setNote(out.error);return}
    if(action==='logout'){setAuth(false);setData(null);setEdit(null);setTab('leads');setQ('');setStatus('');setPage(0);return}
    if(action==='login'){setAuth(true);return}
    setNote(action==='deleteProject'?'Project deleted.':action==='lead'?'Follow-up saved.':fd.get('visible')==='true'?'Published on the website.':'Saved and hidden from the website.');
    setEdit(null);reload(v=>v+1);
   }catch{setNote('Request failed. Check your connection and retry.')}
   finally{setBusy(false)}
 }
 function save(e,action,entries){e.preventDefault();send(action,new FormData(e.currentTarget),entries)}
 function deleteProject(project){
   if(!window.confirm('Delete "'+project.title+'" from the website and admin panel? This cannot be undone.'))return;
   const fd=new FormData();
   fd.set('kind','project');
   fd.set('key',project.key);
   send('deleteProject',fd);
 }
 const items=leads?data?.items:data?.items?.filter(i=>i.kind===tab);
 return <main className="desk">
   <header><a href="/"><img src="/brand/logo-gold.webp" alt="Home Nirmaan"/></a>
    <div><a href="/" target="_blank" rel="noreferrer">Website <ArrowUpRight/></a>
    {auth&&<button disabled={busy} onClick={()=>send('logout',new FormData())}><LogOut/>Log out</button>}</div>
   </header>
   <div className="deskBody">
    {note&&<div role="status" className="deskNote">{note}</div>}
    {auth===null?<p>Loading…</p>:!auth?<form className="deskCard login" onSubmit={e=>save(e,'login')}>
      <small>HOME NIRMAAN</small><h1>Admin sign in</h1>
      <PasswordField/>
      <button disabled={busy}>{busy?'Signing in…':'Sign in'}</button>
    </form>:<>
    <nav>{[['leads','Enquiries',Inbox],['project','Projects',Building2],['property','Properties',MapPin]].map(([key,title,Icon])=>
      <button key={key} disabled={busy} aria-pressed={tab===key} onClick={()=>{if(key!==tab){setData(null);setTab(key);setEdit(null);setPage(0);setNote('')}}}><Icon/>{title}</button>)}</nav>
    {edit?<Editor item={edit} busy={busy} save={save} cancel={()=>setEdit(null)}/>:<>
     <div className="deskRow"><h1>{leads?'Enquiries':tab==='project'?'Projects':'Properties'}</h1>
      {leads?<button className="quiet" onClick={()=>{setNote('');reload(v=>v+1)}}><RefreshCw/>Refresh</button>:
      <button onClick={()=>{setNote('');setEdit({kind:tab})}}><Plus/>Add {tab}</button>}</div>
     {leads&&<><form className="deskFilters" onSubmit={e=>{e.preventDefault();setPage(0);setQ(new FormData(e.currentTarget).get('query'));setNote('')}}>
       <input name="query" type="search" defaultValue={q} placeholder="Name, phone, service or notes" aria-label="Search enquiries" maxLength={80}/>
       <button aria-label="Search"><Search/></button>
       <select aria-label="Filter by status" value={status} onChange={e=>{setPage(0);setStatus(e.target.value);setNote('')}}><option value="">All statuses</option>{statuses.map(s=><option key={s}>{s}</option>)}</select>
     </form>{data&&<p>{data.total} matching · {data.fresh} new overall</p>}</>}
     {!data&&!note&&<p>Loading…</p>}
     {items?.length===0&&<div className="deskCard">No results to show.</div>}
     <div className="deskGrid">{items?.map(i=>leads?<Lead key={i._id} lead={i} save={save} busy={busy}/>:
       <article className="deskCard" key={i.key}>
        <img src={photoUrl(i)} alt=""/><div className="deskRow"><small>{i.category}</small><span className={'badge '+(i.visible?'fresh':'')}>{i.visible?'Published':'Hidden'}</span></div>
        <h2>{i.title}</h2><p>{[i.location,i.price,i.area].filter(Boolean).join(' · ')}</p>
        <div className="deskActions"><button onClick={()=>{setEdit(i);setNote('');window.scrollTo(0,0)}}>Edit</button>
         <button className="quiet" disabled={busy} onClick={()=>{const fd=new FormData();for(const k of ['kind','key'])fd.set(k,i[k]);fd.set('visible',String(!i.visible));send('visibility',fd)}}>{i.visible?'Hide':'Publish'}</button>
         {i.kind==='project'&&<button type="button" className="deleteProject" disabled={busy} onClick={()=>deleteProject(i)}><Trash2 aria-hidden="true"/>Delete</button>}
        </div>
       </article>)}</div>
     {leads&&<div className="deskActions">{page>0&&<button onClick={()=>setPage(page-1)}>Previous</button>}{data?.total>(page+1)*20&&<button onClick={()=>setPage(page+1)}>Next</button>}</div>}
    </>}
    </>}
   </div>
 </main>
}
