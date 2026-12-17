'use client';
import {useRef,useState} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';
import {Photo} from './Sections';
import styles from './ProjectGallery.module.css';

export default function ProjectGallery({cover,photos=[],title}){
  const track=useRef(null);
  const [active,setActive]=useState(0);
  const images=[cover,...photos];
  if(!photos.length)return <Photo className="feature-image" image={cover} alt={title}/>;

  function show(index){
    const el=track.current;
    const next=(index+images.length)%images.length;
    el.scrollTo({left:next*el.clientWidth,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }

  return <section className={styles.gallery} aria-label={title}>
    <div className={styles.frame}>
      <div className={styles.track} ref={track} tabIndex={0}
        onKeyDown={e=>{
          if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
          e.preventDefault();
          show(active+(e.key==='ArrowLeft'?-1:1));
        }}
        onScroll={e=>{
          const el=e.currentTarget;
          if(el.clientWidth)setActive(Math.max(0,Math.min(images.length-1,Math.round(el.scrollLeft/el.clientWidth))));
        }}>
        {images.map((src,i)=><Photo key={src} image={src} alt={title+' · '+(i+1)} draggable={false}/>)}
      </div>
      <button type="button" aria-label="Previous photo" onClick={()=>show(active-1)}><ChevronLeft/></button>
      <button type="button" aria-label="Next photo" onClick={()=>show(active+1)}><ChevronRight/></button>
      <span aria-live="polite">{active+1} / {images.length}</span>
    </div>
    <div className={styles.thumbs}>
      {images.map((src,i)=><button key={src} type="button" aria-label={title+' · '+(i+1)} aria-current={i===active} onClick={()=>show(i)}>
        <Photo image={src} alt="" sizes="72px"/>
      </button>)}
    </div>
  </section>
}
