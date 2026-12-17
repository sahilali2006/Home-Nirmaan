import {catalog} from '@/lib/store';
export const dynamic='force-dynamic';
import {nav,services,articles} from '@/lib/content';
export default async function sitemap(){
 const {projects}=await catalog();
const base=(process.env.NEXT_PUBLIC_SITE_URL||'https://homenirmaan.com').replace(/\/$/,'');const paths=[...nav.map(n=>n.href),...services.map(s=>'/services/'+s.slug),...projects.map(p=>'/projects/'+p.slug),...articles.map(a=>'/blog/'+a.slug),'/privacy-policy','/terms-and-conditions','/sitemap'];return paths.map(path=>({url:base+path,changeFrequency:path==='/'?'weekly':'monthly',priority:path==='/'?1:0.7}))}
