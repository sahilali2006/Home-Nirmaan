'use client';
import {useRef,useState} from 'react';
import {ArrowUpRight,Building2,ChevronLeft,ChevronRight,X} from 'lucide-react';
import CardRail from './CardRail';
import {brand} from '@/lib/content';

const offers=[
  {title:'Luxury House',image:'mansion',summary:'Planning, materials and finishing on your plot.',
    rows:[
      ['Planning & design','Site layout, floor plan and 3D views'],
      ['Construction','Foundation, RCC frame, brickwork and plaster'],
      ['Building services','Electrical wiring and plumbing'],
      ['Materials','UltraTech cement, Tata Tiscon steel, Wienerberger bricks, Kajaria tiles, Asian Paints and Ashirvad pipes']
    ]},
  {title:'Complete House Construction',image:'plans',summary:'See what the construction package covers.',
    rows:[
      ['Planning & structure','House plans, 3D design, foundation, RCC columns, beams, slabs and brickwork'],
      ['Electrical & plumbing','Wiring, water supply and pipework'],
      ['Finishing','Tile or marble flooring, false ceilings, painting and exterior elevation'],
      ['Rooms','Modular kitchen and bathrooms']
    ]},
  {title:'Foundation to Finishing',image:'structure',summary:'Follow the build from site preparation to handover.',
    rows:[
      ['01 – 03','Site preparation and layout, foundation and RCC structure'],
      ['04 – 05','Brickwork and plastering'],
      ['06 – 07','Electrical work and plumbing'],
      ['08 – 10','Flooring, false ceilings and painting'],
      ['Handover','Final walkthrough and keys']
    ]},
  {title:'Elevation Showcase',image:'finish',summary:'Compare modern, contemporary and classic elevations.',
    rows:[
      ['Modern','Clean lines and open balconies'],
      ['Contemporary','Warm materials and recessed lighting'],
      ['Classic','Columns, symmetry and a grand entrance'],
      ['Custom design','Discuss your plot dimensions and Vastu preferences.']
    ]}
];
function Adishakti(){
  return <span className="offerBrand"><Building2 aria-hidden="true"/><span>ADISHAKTI<small>INFRAREALTY PVT. LTD.</small></span></span>
}
export default function ConstructionOffers(){
 const dialog=useRef(null);
 const [index,setIndex]=useState(0);
 const item=offers[index];
 function navigate(by){
   setIndex(current=>(current+by+offers.length)%offers.length);
   dialog.current.scrollTop=0;
 }
 return <section className="offerBand" id="construction-package">
  <div className="container">
   <div className="section-heading"><div><span className="eyebrow">ADISHAKTI · VARANASI</span>
     <h2>From foundation to handover</h2>
     <p>House construction in Varanasi and nearby areas</p></div>
     <div className="startingRate"><small>Starting at</small><strong>₹1,499 <span>/ sq ft</span></strong></div>
   </div>
   <CardRail label="Construction packages">
    {offers.map((offer,i)=><button type="button" className="offerTile" key={offer.image} onClick={()=>{setIndex(i);dialog.current.showModal()}}>
      <img src={'/images/build-'+offer.image+'.webp'} alt="" loading="lazy"/>
      <span className="offerCopy"><strong>{offer.title}</strong><span>{offer.summary}</span>
      <b>View details <ArrowUpRight size={16}/></b></span>
    </button>)}
   </CardRail>
   <dialog className="offerDialog" ref={dialog} aria-labelledby="offer-title" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}
     onKeyDown={e=>{if(e.key==='ArrowRight')navigate(1);if(e.key==='ArrowLeft')navigate(-1)}}>
     <div className="offerPaper">
      <div className="offerTop"><Adishakti/><button type="button" aria-label="Close details" onClick={()=>dialog.current.close()}><X/></button></div>
      <img className="offerHero" src={'/images/build-'+(index===3?'mansion':item.image)+'.webp'} alt=""/>
      <div className="offerText" aria-live="polite">
        <h2 id="offer-title">{item.title}</h2>
        <div className="offerRate"><span>Starting at</span> ₹1,499 <span>/ sq ft</span></div>
        {index===3&&<div className="elevationRow">{['house-640','villa-640','build-mansion'].map((pic,n)=><figure key={pic}><img src={'/images/'+pic+'.webp'} alt=""/><figcaption>{item.rows[n][0]}</figcaption></figure>)}</div>}
        {item.rows.map(([title,body])=><div key={title} className="offerLine"><b>{title}</b><span>{body}</span></div>)}
        <p>Varanasi and nearby areas</p>
        <small>Confirm the final rate, materials and included work for your site.</small>
        <a href={'https://wa.me/'+brand.whatsapp+'?text='+encodeURIComponent('Hello, I would like details about '+item.title+' in Varanasi at the starting rate of ₹1,499 per sq ft.')} target="_blank" rel="noreferrer">WhatsApp · {brand.phone}</a>
      </div>
      <div className="offerPaging"><button type="button" aria-label="Previous offer" onClick={()=>navigate(-1)}><ChevronLeft/></button>{index+1} / {offers.length}<button type="button" aria-label="Next offer" onClick={()=>navigate(1)}><ChevronRight/></button></div>
     </div>
   </dialog>
  </div>
 </section>
}
