import './globals.css';
import './preferences.css';
import {headers} from 'next/headers';
import Shell from '@/components/Shell';
const previewImage = {url:'/brand/home-nirmaan-preview.jpg',width:1200,height:630,type:'image/jpeg',alt:'Home Nirmaan — Sustainable homes for better living'};

export async function generateMetadata(){
  const request = await headers();
  const host = request.get('host') || 'homenirmaan.com';
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host);
  const origin = process.env.NEXT_PUBLIC_SITE_URL || (local ? 'http://' : 'https://') + host;
  const metadataBase = new URL(origin);
  return {title:{default:'Home Nirmaan | Build • Design • Develop',template:'%s | Home Nirmaan'},description:'Explore construction, interior design, turnkey projects and property services with Home Nirmaan in Uttar Pradesh.',icons:{icon:'/brand/icon.png'},openGraph:{type:'website',siteName:'Home Nirmaan',images:[previewImage]},twitter:{card:'summary_large_image',images:[previewImage]},metadataBase};
}
export default function RootLayout({children}){return <html lang="en" data-theme="light"><body><a className="skip-link" href="#main-content">Skip to content</a><Shell>{children}</Shell></body></html>}
