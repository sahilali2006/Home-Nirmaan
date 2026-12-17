import {spawn} from 'node:child_process';
import process from 'node:process';
const paths=['/','/about','/services','/services/house-construction','/services/villa-construction','/services/apartment-construction','/services/commercial-construction','/projects','/projects/modern-villa','/projects/luxury-residence','/projects/residential-apartment','/projects/premium-interior','/projects/commercial-concept','/properties','/blog','/blog/plan-your-dream-home','/blog/construction-estimate','/blog/construction-progress','/contact','/privacy-policy','/terms-and-conditions','/sitemap','/sitemap.xml','/robots.txt'];
const port=process.env.SMOKE_PORT||'3127';
const root='http://127.0.0.1:'+port;
const ps=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port',port],{stdio:'inherit'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
try{
 let ready=false;
 for(let i=0;i<30;i++){try{const r=await fetch(root);if(r.ok){ready=true;break}}catch{}await sleep(300)}
 if(!ready)throw Error('Server did not start.');
 const assets=new Set();
 for(const path of paths){
  const r=await fetch(root+path);if(!r.ok)throw Error(path+' -> HTTP '+r.status);
  const text=await r.text();
  if(path!='/robots.txt'&&path!='/sitemap.xml'){
   if(!text.includes('<h1')||!text.includes('Home Nirmaan'))throw Error('Missing content on '+path);
   for(const match of text.matchAll(/(?:src|srcSet)="(\/(?:images|brand)\/[^"]+)"/g))assets.add(match[1])
  }
  console.log('PASS',path);
 }
 for(const path of assets){const r=await fetch(root+path);if(!r.ok||!r.headers.get('content-type')?.startsWith('image/'))throw Error('Broken image: '+path);console.log('PASS asset',path)}
 const missing=await fetch(root+'/test-missing-page');if(missing.status!==404)throw Error('Expected custom 404');
 console.log('Passed '+paths.length+' routes, '+assets.size+' image assets and the 404 route.');
}finally{ps.kill('SIGTERM')}
