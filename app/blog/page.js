import {PageHero,BlogGrid,CTA} from '@/components/Sections';
export const metadata={title:'Blog',description:'Construction budgets, site visits and building plans.'};
export default function Blog(){return <><PageHero eyebrow="IDEAS & INSPIRATION" title="Home Nirmaan Blog" description="Practical guides to construction budgets, site visits and building plans." image="construction-site" crumbs={[{label:'Blog'}]}/><section className="container inner-section"><span className="eyebrow">LATEST GUIDES</span><h2>Insights for Your Dream Home</h2><BlogGrid/></section><CTA/></>}
