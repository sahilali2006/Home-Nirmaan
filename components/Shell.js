'use client';
import {createContext,useContext,useEffect,useRef,useState} from 'react';
import Preferences, {PreferencesProvider} from './Preferences';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {ArrowUp,ArrowRight,ChevronDown,ChevronUp,ChevronRight,Newspaper,Menu,X,Send,MessageCircle,Share2,CheckCircle2} from 'lucide-react';
import {brand,nav,services} from '@/lib/content';
import {Glyph} from './Icons';
const UIContext=createContext(null);
export function QuoteButton({children='Get a Quote',className='',service='',listing=''}){const {openQuote}=useContext(UIContext);return <button className={'button gold '+className} onClick={()=>openQuote(service,listing)}>{children}<ArrowRight size={16}/></button>}
const menuIcons={'/':'house','/about':'users','/services':'grid','/projects':'layers','/contact':'phone'};
export function Socials({small=false}){
 const {notify}=useContext(UIContext);
 const networks=[['facebook','Facebook',process.env.NEXT_PUBLIC_FACEBOOK_URL],['instagram','Instagram',process.env.NEXT_PUBLIC_INSTAGRAM_URL],['youtube','YouTube',process.env.NEXT_PUBLIC_YOUTUBE_URL],['linkedin','LinkedIn',process.env.NEXT_PUBLIC_LINKEDIN_URL]];
 return <div className={'socials '+(small?'socials-small':'')}>{networks.map(([id,title,url])=>url?<a href={url} target="_blank" rel="noreferrer" aria-label={title} key={id} data-network={id}><Glyph name={id} strokeWidth={id==="instagram"?2.2:1.6}/></a>:<button key={id} data-network={id} aria-label={title+' profile — link not yet configured'} title={title} onClick={()=>notify(title+' profile link has not been added yet.')}><Glyph name={id} strokeWidth={id==="instagram"?2.2:1.6}/></button>)}</div>
}
function Logo({gold=false}){return <Link href="/" className="brand-logo" aria-label="Home Nirmaan homepage"><img src={'/brand/logo-'+(gold?'gold':'green')+'.webp?v=2'} alt="Home Nirmaan — Sustainable homes for better living" width="980" height="366"/></Link>}
function Header({drawer,setDrawer}){const pathname=usePathname(); const [drop,setDrop]=useState(false);
 useEffect(()=>{setDrop(false)},[pathname]);
 const active=href=>href==='/'?pathname==='/':pathname.startsWith(href);
 return <>{pathname==='/'&&<div className="topbar"><div className="container topbar-inner"><div className="top-contacts"><a href={brand.phoneHref}><Glyph name="phone"/><span>{brand.phone}</span></a><span className="top-separator"/><a href={'mailto:'+brand.email}><Glyph name="mail"/><span>{brand.email}</span></a><span className="top-location"><Glyph name="pin"/>{brand.city}</span></div><div className="top-social"><span>Follow Us:</span><Socials small/></div></div></div>}
 <header className="header"><div className="container header-row"><Logo/><nav aria-label="Main navigation" className="desktop-nav">{nav.map(n=>n.href==='/services'?<div className="nav-dropdown" key={n.href} onMouseEnter={()=>setDrop(true)} onMouseLeave={()=>setDrop(false)}><div className="nav-service"><Link className={active(n.href)?'active':''} href={n.href}>{n.label}</Link><button className="drop-toggle" aria-expanded={drop} aria-label="Service links" onClick={()=>setDrop(d=>!d)}><ChevronDown size={15}/></button></div>{drop&&<div className="dropdown-panel">{services.map(s=><Link key={s.slug} href={'/services/'+s.slug}><Glyph name={s.icon}/>{s.title}</Link>)}</div>}</div>:<Link key={n.href} href={n.href} className={active(n.href)?'active':''}>{n.label}</Link>)}</nav><div className="header-actions"><Preferences/><QuoteButton className="header-quote"/></div><button className="menu-toggle" aria-label="Open navigation menu" aria-expanded={drawer} onClick={()=>setDrawer(true)}><Menu size={22}/></button></div></header></>
}
function Drawer({open,onClose}){const path=usePathname();const [sub,setSub]=useState(false);const panel=useRef(null);const prevFocus=useRef(null);
 useEffect(()=>{onClose()},[path]);
 useEffect(()=>{if(!open)return;prevFocus.current=document.activeElement;const old=document.body.style.overflow;document.body.style.overflow='hidden';panel.current?.querySelector('button')?.focus();const key=e=>{if(e.key==='Escape')onClose();if(e.key==='Tab'){const f=[...panel.current.querySelectorAll('a[href],button:not([disabled])')];if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===f.at(-1)){e.preventDefault();f[0]?.focus()}}};document.addEventListener('keydown',key);return()=>{document.body.style.overflow=old;document.removeEventListener('keydown',key);prevFocus.current?.focus()}},[open]);
 return <div className={'drawer-root '+(open?'is-open':'')} aria-hidden={!open} inert={!open?true:undefined}><div className="drawer-backdrop" onClick={onClose}/><aside className="drawer" role="dialog" aria-modal={open} aria-label="Mobile navigation" ref={panel}><div className="drawer-head"><Logo/><button className="icon-button" onClick={onClose} aria-label="Close navigation"><X size={25}/></button></div><Preferences mobile/><nav className="drawer-nav" aria-label="Mobile navigation">{nav.map(n=><div key={n.href} className="drawer-link-wrap"><Link onClick={onClose} className={(n.href==='/'?path==='/':path.startsWith(n.href))?'drawer-link current':'drawer-link'} href={n.href}>
  <span className="drawer-symbol">{n.href==='/blog'?<Newspaper size={18} aria-hidden="true"/>:<Glyph name={menuIcons[n.href]} size={18}/>}</span>
  {n.label}
  {n.href!=='/services'&&<ChevronRight size={16} aria-hidden="true"/>}
</Link>{n.href==='/services'&&<><button className="drawer-expand" aria-label="Expand service links" aria-expanded={sub} onClick={()=>setSub(!sub)}>{sub?<ChevronUp/>:<ChevronDown/>}</button>{sub&&<div className="drawer-sub">{services.map(s=><Link onClick={onClose} key={s.slug} href={'/services/'+s.slug}><Glyph name={s.icon}/>{s.title}</Link>)}</div>}</>}</div>)}</nav><div className="drawer-bottom"><QuoteButton>Free Consultation</QuoteButton><div className="drawer-contact"><a href={brand.phoneHref}><Glyph name="phone"/>{brand.phone}</a><a href={'mailto:'+brand.email}><Glyph name="mail"/>{brand.email}</a><span><Glyph name="pin"/>{brand.city}</span></div><div className="drawer-follow"><span>Follow Us:</span><Socials/></div></div></aside></div>
}
function Footer(){const [email,setEmail]=useState(''); const {notify}=useContext(UIContext);return <footer className="footer"><div className="container footer-grid"><div className="footer-brand"><Logo gold/><p>House and commercial building construction in Varanasi, Uttar Pradesh.</p><Socials/></div><div className="footer-col"><h3>Quick Links</h3>{nav.filter(x=>x.href!='/services').map(n=><Link key={n.href} href={n.href}><span>›</span>{n.label}</Link>)}</div><div className="footer-col"><h3>Our Services</h3>{services.map(s=><Link key={s.slug} href={'/services/'+s.slug}><span>›</span>{s.title}</Link>)}<Link href="/contact"><span>›</span>Consultation</Link></div><div className="footer-col footer-contact"><h3>Contact Us</h3><a href={brand.phoneHref}><Glyph name="phone"/>{brand.phone}</a><a href={'mailto:'+brand.email}><Glyph name="mail"/>{brand.email}</a><a href="https://maps.google.com/?q=Varanasi%2C+Uttar+Pradesh" target="_blank" rel="noreferrer"><Glyph name="pin"/>{brand.city}</a></div><div className="footer-news"><h3>Newsletter</h3><p>Request our latest updates, project news and offers.</p><form onSubmit={e=>{e.preventDefault();window.location.href='mailto:'+brand.email+'?subject='+encodeURIComponent('Newsletter subscription request')+'&body='+encodeURIComponent('Please subscribe '+email+' to updates.');notify('Your email app will prepare the subscription request.');setEmail('')}}><input aria-label="Your email" type="email" required placeholder="Enter your email" value={email} onChange={e=>setEmail(e.target.value)}/><button aria-label="Request newsletter" type="submit"><Send size={17}/></button></form><div className="skyline" aria-hidden="true">{[15,28,19,43,60,44,20,34,65,42].map((h,i)=><span key={i} style={{height:h}}/>)}</div></div></div><div className="footer-bottom"><div className="container"><span>© {new Date().getFullYear()} Home Nirmaan. All rights reserved.</span><Link href="/privacy-policy">Privacy Policy</Link><Link href="/terms-and-conditions">Terms & Conditions</Link><Link href="/sitemap">Sitemap</Link></div></div></footer>}
function QuoteModal({service,listing,welcome,onClose}){const formRef=useRef(null);useEffect(()=>{const old=document.body.style.overflow;document.body.style.overflow='hidden';const prev=document.activeElement;formRef.current?.querySelector(welcome?'.modal-close':'input')?.focus({preventScroll:true});const key=e=>{if(e.key==='Escape')onClose();if(e.key==='Tab'){const a=[...formRef.current.querySelectorAll('input,button,select,textarea,a[href]')];if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0]?.focus()}}};document.addEventListener('keydown',key);return()=>{document.body.style.overflow=old;document.removeEventListener('keydown',key);prev?.focus()}},[]);
 return <div className="modal-overlay" onClick={onClose}><section className={welcome?'quote-modal welcome-quote':'quote-modal'} role="dialog" aria-modal="true" aria-labelledby="quote-title" onClick={e=>e.stopPropagation()} ref={formRef}><button className="icon-button modal-close" onClick={onClose} aria-label="Close quote"><X/></button>
   {welcome?<div className="welcome-heading">
     <span className="eyebrow">HOME NIRMAAN</span>
     <h2 id="quote-title">Planning to build?</h2>
     <p>Tell us about your site for a free construction consultation.</p>
   </div>:<>
     <span className="eyebrow">LET'S BUILD TOGETHER</span>
     <h2 id="quote-title">Get a Free Consultation</h2>
     <p>Share your plans and continue the conversation on WhatsApp.</p>
   </>}
   <EnquiryForm defaultService={service} listing={listing} compact welcome={welcome}/>
   {welcome&&<button type="button" className="welcome-skip" onClick={onClose}>Explore the website <ArrowRight size={15}/></button>}
</section></div>
}
export function EnquiryForm({defaultService='',listing='',compact=false,welcome=false}){
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[link,setLink]=useState('');
 async function submit(event){
  event.preventDefault();
  if(busy)return;
  const fd=new FormData(event.currentTarget);
  if(listing)fd.set('Listing',listing);
  const lines=['Hello Home Nirmaan, I would like to enquire about a project.', ...Array.from(fd,([k,v])=>k+': '+v)];
  const url='https://wa.me/'+brand.whatsapp+'?text='+encodeURIComponent(lines.join('\n'));
  fd.set('Page',window.location.pathname);
  setBusy(true);setError('');
  try{
   const result=await fetch('/api/enquiries',{method:'POST',body:fd});
   const data=await result.json();
   if(!result.ok){setError(data.error);return}
   setLink(url);
   window.location.assign(url);
  }catch{setError('Connection failed. Please try again.')}
  finally{setBusy(false)}
 }
 if(link)return <div role="status" className="enquiry-form">
  <p className="form-confirm"><CheckCircle2 size={16}/>Enquiry saved. Send your message in WhatsApp to continue the chat.</p>
  <a href={link} className="button gold">Open WhatsApp</a>
  <button type="button" className="button outline" onClick={()=>setLink('')}>New enquiry</button>
 </div>;
 return <form className={'enquiry-form '+(compact?'compact':'')} onSubmit={submit}>{listing&&<strong>{listing}</strong>}<div className="form-row"><label>Full Name<input required name="Name" maxLength={100} autoComplete="name" placeholder="Your name"/></label><label>Phone Number<input required type="tel" name="Phone" maxLength={22} autoComplete="tel" placeholder="Your mobile number"/></label></div><label>Service Required<select name="Service" required defaultValue={defaultService||''}><option value="" disabled>Select a service</option>{services.map(s=><option key={s.slug} value={s.title}>{s.title}</option>)}<option value="Other enquiry">Other construction enquiry</option></select></label><label>Location<input name="Location" maxLength={150} placeholder="City or preferred location"/></label><label>Project Requirements<textarea name="Requirements" maxLength={2000} rows={welcome?2:compact?3:5} placeholder={welcome?'Plot size, floors or budget (optional)':'Tell us what you have in mind'}/></label>{error&&<p role="alert">{error}</p>}<button type="submit" disabled={busy} className="button gold"><MessageCircle size={18}/>{busy?'Saving…':'Save & continue to WhatsApp'}<ArrowRight size={16}/></button><small className="form-note">We save your details for follow-up before opening WhatsApp. See our <Link href="/privacy-policy" target="_blank" rel="noopener noreferrer">Privacy Policy</Link>.</small></form>}
function WhatsAppIcon(){
  return <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true">
    <path fillRule="evenodd" d="M12 1a11 11 0 1 1-5.32 20.63L.8 23.2l1.58-5.74A11 11 0 0 1 12 1Zm0 1.95a9.05 9.05 0 0 0-7.64 13.9l.22.36-.94 3.38 3.48-.91.35.2A9.05 9.05 0 1 0 12 2.95Z"/>
    <path d="M8.45 6.6c-.32 0-.63.12-.86.38-.36.4-1.18 1.18-1.18 2.7s1.12 3 1.28 3.2c.16.21 2.16 3.38 5.38 4.56 2.65.97 3.2.45 3.78.14.58-.31 1.32-1.16 1.49-1.82.13-.54.1-.99.03-1.09-.08-.13-.29-.21-.61-.37l-2.31-1.1c-.31-.11-.53-.16-.74.16l-1.07 1.32c-.18.21-.37.24-.69.08a8.28 8.28 0 0 1-3.66-3.19c-.18-.32-.02-.49.14-.65.3-.31.6-.69.78-1.06.1-.21.05-.4-.03-.56l-1-2.34c-.16-.36-.34-.36-.73-.36Z"/>
  </svg>
}

export default function Shell({children}){
 const path=usePathname();
 return path==='/admin'?children:<PublicShell>{children}</PublicShell>;
}
function PublicShell({children}){const isHome=usePathname()==="/";const [drawer,setDrawer]=useState(false),[quote,setQuote]=useState(null),[toast,setToast]=useState(''),[showTop,setShowTop]=useState(false);
 const homeVisited=useRef(false);
 useEffect(()=>{
   if(!isHome){setQuote(null);return}
   if(homeVisited.current)return;
   homeVisited.current=true;
   if(!window.location.hash)setQuote({welcome:true});
 },[isHome]);
 const timer=useRef(null);const handleQuote=(service='',listing='')=>{setDrawer(false);setQuote({service,listing})};const notify=message=>{clearTimeout(timer.current);setToast(message);timer.current=setTimeout(()=>setToast(''),3500)};useEffect(()=>{const onScroll=()=>setShowTop(window.scrollY>200);window.addEventListener('scroll',onScroll,{passive:true});onScroll();return()=>{window.removeEventListener('scroll',onScroll);clearTimeout(timer.current)}},[]);
return <PreferencesProvider><UIContext.Provider value={{openQuote:handleQuote,notify}}><Header drawer={drawer} setDrawer={setDrawer}/><main id="main-content">{children}</main><Footer/><Drawer open={drawer} onClose={()=>setDrawer(false)}/><div className="floating-actions">{showTop&&<button onClick={()=>window.scrollTo({top:0,behavior:'smooth'})} className="to-top" aria-label="Back to top"><ArrowUp size={24} strokeWidth={2.6} aria-hidden="true"/></button>}
  {isHome&&<a className="call-now" aria-label="Call Home Nirmaan" href={brand.phoneHref}>
    <Glyph name="phone" size={21}/>
  </a>}
  {isHome&&<a className="whatsapp" href={'https://wa.me/'+brand.whatsapp} target="_blank" rel="noreferrer" aria-label="Chat with us on WhatsApp">
    <WhatsAppIcon/>
  </a>}
</div>{quote&&<QuoteModal welcome={quote.welcome} listing={quote.listing} service={quote.service} onClose={()=>setQuote(null)}/>}<div className={'toast '+(toast?'show':'')} role="status">{toast}</div></UIContext.Provider></PreferencesProvider>}
