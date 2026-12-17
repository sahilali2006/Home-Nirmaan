import {PageHero,BlogGrid,CTA} from '@/components/Sections';
export const metadata={title:'Blog',description:'Ideas and practical guidance about home construction, design and property.'};
export default function Blog(){return <><PageHero eyebrow="IDEAS & INSPIRATION" title="Home Nirmaan Blog" description="Helpful ideas for planning, building and designing a better living space." image="premium-interior" crumbs={[{label:'Blog'}]}/><section className="container inner-section"><span className="eyebrow">LATEST GUIDES</span><h2>Insights for Your Dream Home</h2><BlogGrid/></section><CTA/></>}
