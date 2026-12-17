import Link from 'next/link';
export default function NotFound(){return <section className="container inner-section not-found"><span className="eyebrow">404</span><h1>Page Not Found</h1><p>This page may have moved or no longer exist.</p><Link className="button green" href="/">Return to Home</Link></section>}
