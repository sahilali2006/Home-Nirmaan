import {notFound,redirect} from 'next/navigation';
import {articles} from '@/lib/content';
import {PageHero,Photo,CTA,OutlineLink} from '@/components/Sections';
export function generateStaticParams(){return articles.map(a=>({slug:a.slug}))}
export async function generateMetadata({params}){const {slug}=await params;if(["interior-design-ideas","property-visit-checklist"].includes(slug))redirect('/blog');const a=articles.find(x=>x.slug===slug);return a?{title:a.title,description:a.summary}:{}}
export default async function Article({params}){const {slug}=await params;if(["interior-design-ideas","property-visit-checklist"].includes(slug))redirect('/blog');const a=articles.find(x=>x.slug===slug);if(!a)notFound();return <><PageHero eyebrow={a.category.toUpperCase()} title={a.title} description={a.summary} image={a.image} crumbs={[{label:'Blog',href:'/blog'},{label:'Article'}]}/><article className="container article-body inner-section"><Photo className="article-image" image={a.image} alt={a.title}/>{a.body.map(([h,p])=><section key={h}><h2>{h}</h2><p>{p}</p></section>)}<OutlineLink href="/blog">Back to Blog</OutlineLink></article><CTA/></>}
