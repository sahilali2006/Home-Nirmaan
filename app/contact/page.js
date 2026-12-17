import {PageHero,CTA} from '@/components/Sections';
import ContactSection from '@/components/ContactSection';
export const metadata={title:'Contact Us',description:'Contact Home Nirmaan for construction, interior design and property enquiries.'};
export default function Contact(){return <><PageHero eyebrow="LET'S CONNECT" title="Contact Us" description="Tell us what you have in mind. We are here to discuss your dream space and next steps." image="hero" crumbs={[{label:'Contact Us'}]}/><ContactSection/><CTA/></>}
