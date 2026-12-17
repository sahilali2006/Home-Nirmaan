import {catalog} from '@/lib/store';
import Link from 'next/link';
import {PageHero} from '@/components/Sections';
import {nav,services,articles} from '@/lib/content';
export const metadata={title:'Sitemap'};
export default async function Sitemap(){
 const {projects}=await catalog();
const groups=[['Main Pages',nav],['Services',services.map(s=>({label:s.title,href:'/services/'+s.slug}))],['Projects',projects.map(p=>({label:p.title,href:'/projects/'+p.slug}))],['Blog',articles.map(a=>({label:a.title,href:'/blog/'+a.slug}))],['Website Information',[{label:'Privacy Policy',href:'/privacy-policy'},{label:'Terms & Conditions',href:'/terms-and-conditions'}]]];return <><PageHero eyebrow="EXPLORE" title="Sitemap" description="Find all the pages on our website." crumbs={[{label:'Sitemap'}]}/><section className="container inner-section sitemap-grid">{groups.map(([title,links])=><div key={title}><h2>{title}</h2>{links.map(l=><Link key={l.href} href={l.href}>{l.label} →</Link>)}</div>)}</section></>}
