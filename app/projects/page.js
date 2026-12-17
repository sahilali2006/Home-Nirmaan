import {catalog} from '@/lib/store';
import {PageHero,ProjectSection,CTA} from '@/components/Sections';
export const metadata={title:'Projects',description:'Explore Home Nirmaan’s illustrative residential, villa, commercial and interior project concepts.'};
export default async function Projects(){
 const {projects}=await catalog();
return <><PageHero eyebrow="OUR WORK" title="Featured Projects" description="A collection of architectural and interior concepts for inspired living." image="residence" crumbs={[{label:'Projects'}]}/><ProjectSection projects={projects} full/><CTA/></>}
