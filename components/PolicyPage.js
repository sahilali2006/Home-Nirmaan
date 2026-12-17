import {PageHero} from './Sections';
export default function PolicyPage({doc}){return <><PageHero eyebrow="HOME NIRMAAN" title={doc.title} description={doc.intro} crumbs={[{label:doc.title}]}/><article className="container article-body inner-section">{doc.sections.map(([h,p])=><section key={h}><h2>{h}</h2><p>{p}</p></section>)}</article></>}
