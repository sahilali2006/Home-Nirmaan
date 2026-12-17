import {catalog} from '@/lib/store';
import {PageHero,ProjectSection,CTA} from '@/components/Sections';
export const metadata={title:'Projects',description:'Residential and commercial construction projects in Varanasi.'};
export default async function Projects(){
 const {projects}=await catalog();
return <><PageHero eyebrow="OUR WORK" title="Featured Projects" description="Explore residential and commercial building projects in Varanasi." image="residence" crumbs={[{label:'Projects'}]}/><ProjectSection projects={projects} full/><CTA/></>}
