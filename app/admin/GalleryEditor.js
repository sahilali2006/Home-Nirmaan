'use client';
import {useEffect,useState} from 'react';
import {ArrowLeft,ArrowRight,X} from 'lucide-react';
import {galleryLimit} from '@/lib/adminOptions';

function Tile({entry,index,last,move,remove}){
  const [src,setSrc]=useState(entry.url);
  useEffect(()=>{
    if(!entry.file)return;
    const url=URL.createObjectURL(entry.file);
    setSrc(url);
    return ()=>URL.revokeObjectURL(url);
  },[entry]);
  return <div>
    <img src={src} alt={'Additional photo '+(index+1)}/>
    <div>
      <button type="button" disabled={!index} aria-label="Move earlier" onClick={()=>move(index-1)}><ArrowLeft/></button>
      <button type="button" disabled={last} aria-label="Move later" onClick={()=>move(index+1)}><ArrowRight/></button>
      <button type="button" aria-label="Remove photo" onClick={remove}><X/></button>
    </div>
  </div>
}
export default function GalleryEditor({entries,setEntries,busy}){
  const [error,setError]=useState('');
  function add(event){
    const files=Array.from(event.target.files);
    event.target.value='';
    if(entries.length+files.length>galleryLimit)return setError('Choose up to '+galleryLimit+' extra photos in total.');
    if(files.some(f=>f.size>5242880||!['image/jpeg','image/png','image/webp'].includes(f.type)))return setError('Choose JPG, PNG or WebP photos up to 5 MB each.');
    setError('');
    setEntries([...entries,...files.map((file,index)=>({file,id:Date.now()+"-"+index}))]);
  }
  return <fieldset disabled={busy} className="galleryEditor">
    <legend>Additional project photos ({entries.length}/{galleryLimit})</legend>
    <p>The cover stays first. Select multiple photos and use the arrows to arrange them.</p>
    <input type="file" aria-label="Additional project photos" multiple accept="image/jpeg,image/png,image/webp" onChange={add}/>
    {error&&<p role="alert">{error}</p>}
    <div className="galleryTiles">
      {entries.map((entry,i)=><Tile key={entry.id} entry={entry} index={i} last={i===entries.length-1}
        remove={()=>{setError('');setEntries(entries.filter(e=>e!==entry))}}
        move={to=>{const next=entries.slice();next.splice(i,1);next.splice(to,0,entry);setEntries(next)}}/>)}
    </div>
  </fieldset>
}
