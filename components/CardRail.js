'use client';
import {useEffect,useRef,useState} from 'react';
import {ChevronLeft,ChevronRight} from 'lucide-react';

export default function CardRail({label,children}){
  const ref=useRef(null);
  const [position,setPosition]=useState({index:0,last:0});
  function measure(){
    const el=ref.current;
    const step=el.children[1]?.offsetLeft-el.children[0]?.offsetLeft;
    const max=el.scrollWidth-el.clientWidth;
    const last=step&&max>2?Math.ceil((max-2)/step):0;
    const index=!last?0:el.scrollLeft>=max-2?last:Math.min(last-1,Math.max(0,Math.round(el.scrollLeft/step)));
    setPosition(old=>old.index===index&&old.last===last?old:{index,last});
  }
  useEffect(()=>{
    const observer=new ResizeObserver(measure);
    observer.observe(ref.current);
    measure();
    return ()=>observer.disconnect();
  },[children.length]);
  function go(direction){
    const el=ref.current;
    const target=el.children[position.index+direction];
    if(target)el.scrollTo({left:target.offsetLeft-el.children[0].offsetLeft,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  const {index,last}=position;
  return <div className="cardRail" role="region" aria-label={label}>
    <div className="cardTrack" ref={ref} onScroll={measure} tabIndex={0}
      onKeyDown={e=>{
        if(e.target!==e.currentTarget||!['ArrowLeft','ArrowRight'].includes(e.key))return;
        e.preventDefault();go(e.key==='ArrowLeft'?-1:1);
      }}>{children}</div>
    {last>0&&<div className="railControls">
      <div aria-hidden="true"><span style={{width:100/(last+1)+'%',transform:'translateX('+index*100+'%)'}}/></div>
      <button type="button" disabled={!index} aria-label="Previous cards" onClick={()=>go(-1)}><ChevronLeft size={20}/></button>
      <button type="button" disabled={index===last} aria-label="Next cards" onClick={()=>go(1)}><ChevronRight size={20}/></button>
    </div>}
  </div>
}
