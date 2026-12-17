import ConstructionOffers from '@/components/ConstructionOffers';
import {catalog} from '@/lib/store';
import {
  Hero, TrustStrip, ServicesSection, AboutSection, ProjectSection, CTA,
  SectionHeading, OutlineLink, BlogGrid,
} from '@/components/Sections';
import ContactSection from '@/components/ContactSection';

export default async function Home(){
 const {projects}=await catalog();

  return (
    <>
      <Hero/>
      <TrustStrip/>
      <ServicesSection/>
      <AboutSection/>
      <ProjectSection projects={projects}/>

      <ConstructionOffers/>

      <CTA/>

      <section className="home-section container" id="blog">
        <SectionHeading
          eyebrow="HOME NIRMAAN BLOG"
          title="Ideas & Guides"
          right={<OutlineLink href="/blog">View Blog</OutlineLink>}
        />
        <BlogGrid/>
      </section>

      <ContactSection home/>
    </>
  );
}
