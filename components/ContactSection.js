import {ArrowUpRight} from 'lucide-react';
import {brand} from '@/lib/content';
import {Photo} from '@/components/Sections';
import {EnquiryForm,Socials} from '@/components/Shell';
import {Glyph} from '@/components/Icons';

const contacts = [
  ['phone', 'Call us', brand.phone, brand.phoneHref],
  ['mail', 'Email us', brand.email, 'mailto:' + brand.email],
  ['pin', 'View on map', brand.city, 'https://maps.google.com/?q=' + encodeURIComponent(brand.city)]
];

export default function ContactSection({home=false}){
  return (
    <section id="contact" className="container inner-section">
      <div className="contact-grid">
        <div className="contact-info">
          <Photo image="about" alt="" className="contact-photo"/>
          <span className="eyebrow">GET IN TOUCH</span>
          <h2>{home ? 'Contact Us' : 'Let’s Build Together'}</h2>
          <p>Share your site location, approximate built-up area and number of floors for a construction estimate.</p>
          <div className="contact-list">
            {contacts.map(([icon,label,value,href]) => (
              <a key={icon} href={href}>
                <span className="contact-icon"><Glyph name={icon} size={20}/></span>
                <span><small>{label}</small>{value}</span>
                <ArrowUpRight size={17} aria-hidden="true"/>
              </a>
            ))}
          </div>
          <Socials/>
        </div>
        <div className="contact-form-card">
          <h2>Send an Enquiry</h2>
          <EnquiryForm/>
        </div>
      </div>
    </section>
  );
}
