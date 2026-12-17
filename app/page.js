import {catalog} from '@/lib/store';
﻿import {
  Hero, TrustStrip, ServicesSection, AboutSection, ProjectSection, CTA,
  SectionHeading, OutlineLink, PropertyExplorer, BlogGrid,
} from '@/components/Sections';
import ContactSection from '@/components/ContactSection';

export default async function Home(){
 const {projects,properties}=await catalog();

  return (
    <>
      <Hero/>
      <TrustStrip/>
      <ServicesSection/>
      <AboutSection/>
      <ProjectSection projects={projects}/>

      <section className="home-section home-properties" id="properties">
        <div className="container">
          <SectionHeading
            eyebrow="FIND YOUR SPACE"
            title="Plots & Properties"
            description="Explore plots, villas and apartments. Contact us for current availability and site visits."
            right={<OutlineLink href="/properties">View Properties</OutlineLink>}
          />
          <PropertyExplorer properties={properties}/>
          <p className="property-note">Images are illustrative.</p>
        </div>
      </section>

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
