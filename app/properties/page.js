import {catalog} from '@/lib/store';
import {PageHero,PropertyExplorer,CTA} from '@/components/Sections';
export const metadata={title:'Properties',description:'Explore property and plot requirements in Uttar Pradesh.'};
export default async function Properties(){
 const {properties}=await catalog();
return <><PageHero eyebrow="FIND YOUR SPACE" title="Plots & Properties" description="Find a space for your next chapter. Share your location, budget and requirements with our team." image="plots" crumbs={[{label:'Properties'}]}/><section className="container inner-section"><span className="eyebrow">PROPERTY REQUIREMENTS</span><h2>Explore Your Options</h2><p className="section-description">Browse property categories and enquire for actual availability, details and site visits. Images are representative.</p><PropertyExplorer properties={properties}/></section><CTA/></>}
