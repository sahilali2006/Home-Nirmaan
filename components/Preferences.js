'use client';
import {createContext, useContext, useEffect, useState} from 'react';
import {Moon, Sun} from 'lucide-react';
import hindi from '@/lib/hindi.json';

const labels = ['placeholder','aria-label','title','alt'];
const key = value => value.trim().replace(/\s+/g,' ');
export function matchesLocation(value, query){
  const normalized = query.trim().toLowerCase();
  return [value,hindi[key(value)]].some(s=>s?.toLowerCase().includes(normalized));
}

// Preserve the original text nodes, form values and event handlers across route changes.
function localize(){
  const originals = new Map();
  const translate = node => {
    const text = node.nodeType===3 ? node.data : node.value;
    if(!text) return;
    const translated = hindi[key(text)];
    if(!Object.hasOwn(hindi,key(text)) || translated===text.trim()) return;
    originals.set(node,text);
    const result = text.replace(text.trim(),translated);
    if(node.nodeType===3) node.data=result;
    else node.value=result;
  };
  function scan(node){
    if(node.nodeType===3) return translate(node);
    if(node.nodeType!==1 || node.matches('script,style,textarea,[data-preferences]')) return;
    for(const name of labels){
      const attr=node.getAttributeNode(name);
      if(attr) translate(attr);
    }
    node.childNodes.forEach(scan);
  }
  scan(document.body);
  const observer=new MutationObserver(records=>{
    for(const r of records){
      if(r.type==='childList') r.addedNodes.forEach(scan);
      else if(r.type==='characterData') translate(r.target);
      else {
        const attr=r.target.getAttributeNode(r.attributeName);
        if(attr) translate(attr);
      }
    }
    for(const node of originals.keys()){
      if(!(node.ownerElement||node).isConnected) originals.delete(node);
    }
  });
  observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:labels});
  return ()=>{
    observer.disconnect();
    for(const [node,text] of originals){
      if(node.nodeType===3) node.data=text;
      else node.value=text;
    }
  };
}

const Settings = createContext(null);

export function PreferencesProvider({children}){
  const [dark,setDark]=useState(false);
  const [hi,setHi]=useState(false);
useEffect(()=>{
    document.documentElement.lang=hi?'hi':'en';
    if(hi) return localize();
  },[hi]);
  function theme(){
    const next=dark?'light':'dark';
    document.documentElement.dataset.theme=next;
    setDark(!dark);
  }
  return <Settings.Provider value={{hi,dark,theme,setHi}}>{children}</Settings.Provider>;
}

export default function Preferences({mobile=false}){
  const {hi,dark,theme,setHi}=useContext(Settings);
  return <div data-preferences="">
    <button type="button" lang={hi?'en':'hi'} aria-label={hi?'Switch to English':'हिन्दी में देखें'}
      onClick={()=>setHi(!hi)}>
      {hi?(mobile?'English':'EN'):'हिंदी'}
    </button>
    <button type="button" onClick={theme} aria-pressed={dark} aria-label={hi?'डार्क मोड':'Dark mode'}>
      {dark?<Sun size={18}/>:<Moon size={18}/>}{mobile && (hi?(dark?"लाइट":"डार्क"):(dark?"Light":"Dark"))}
    </button>
  </div>;
}
