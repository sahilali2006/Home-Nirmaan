import 'server-only';
import { MongoClient } from 'mongodb';
import { createHash, randomBytes, timingSafeEqual, scrypt } from 'node:crypto';
import { promisify } from 'node:util';
import { cache } from 'react';
import { projects, properties } from './content';

async function connect() {
  const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 6000, maxPoolSize: 10 });
  try {
    await client.connect();
    const db = client.db(process.env.HN_DATABASE || 'home_nirmaan');
    await Promise.all([
      db.collection('sessions').createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
      db.collection('limits').createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
      db.collection('leads').createIndex({ created: -1 }),
    ]);
    return db;
  } catch (error) {
    await client.close();
    throw error;
  }
}
export function database() {
  return globalThis.hnStore ??= connect().catch(error => {
    globalThis.hnStore = null;
    throw error;
  });
}
export const digest = text => createHash('sha256').update(text).digest('hex');
export const token = () => randomBytes(32).toString('hex');
const derive = promisify(scrypt);
export async function verifyAdmin(db, value) {
  const account = await db.collection('admins').findOne({_id:'site-admin'});
  if (account?.algorithm !== 'scrypt-v1') return null;
  const derived = await derive(value, account.salt, 64, { N:131072, r:8, p:1, maxmem:256*1024*1024 });
  const expected = Buffer.from(account.hash, 'hex');
  return expected.length === derived.length && timingSafeEqual(derived, expected) ? account.salt : null;
}
export async function limited(db, key, max, minutes) {
  const period = minutes * 60000;
  const now = Date.now();
  const _id = digest(key + ':' + Math.floor(now / period));
  const row = await db.collection('limits').findOneAndUpdate({_id},
    {$inc:{count:1},$setOnInsert:{expires:new Date(now + period)}},
    {upsert:true,returnDocument:'after'});
  return row.count > max;
}
export const initial = [
  ...projects.map(p=>({kind:'project',key:p.slug,title:p.title,category:p.category,location:p.location,
    description:p.intro,image:p.image,features:p.features,visible:true})),
  ...properties.map(p=>({kind:'property',key:p.id,title:p.title,category:p.type,location:p.location,
    description:p.description,image:p.image,visible:true}))
];
export async function listings(db) {
  const edits = await db.collection('listings').find({}, {projection:{_id:0}}).sort({updated:-1}).toArray();
  return [...edits.filter(e=>!e.deleted), ...initial.filter(item=>!edits.some(e=>e.kind===item.kind && e.key===item.key))];
}
function publicCatalog(rows) {
  const visible = rows.filter(item=>item.visible);
  return {
    projects: visible.filter(i=>i.kind==='project').map(i=>({...i,slug:i.key,intro:i.description})),
    properties: visible.filter(i=>i.kind==='property').map(i=>({...i,id:i.key,type:i.category}))
  };
}
export const catalog = cache(async ()=>{
  try {
    const collection=(await database()).collection('listings');
    // Hidden defaults only need their original IDs to suppress the bundled copies.
    const [visible,overrides]=await Promise.all([
      collection.find({visible:true},{projection:{_id:0}}).sort({updated:-1}).toArray(),
      collection.distinct('_id',{_id:{$in:initial.map(i=>i.kind+':'+i.key)}})
    ]);
    return publicCatalog([...visible,...initial.filter(i=>!overrides.includes(i.kind+':'+i.key))]);
  }
  catch { console.error('Catalogue unavailable.'); return publicCatalog([]); }
});

export function field(data,key,max,required=false) {
  const value = data.get(key) ?? '';
  if(typeof value!=='string'||value.length>max||(required&&!value.trim())) throw new Invalid('Check '+key);
  return value.trim();
}
export class Invalid extends Error {}
export function json(data,status=200) {
  return Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
}
export function failure(error) {
  return error instanceof Invalid ? json({error:error.message},400) :
    json({error:'Unable to save or load data. Please try again.'},503);
}
export function sameSite(req) {
  const origin=req.headers.get('origin');
  try { return new URL(origin).host===req.headers.get('host') && req.headers.get('sec-fetch-site')!=='cross-site'; } catch { return false; }
}

const cookie='hn_admin';
export function sessionId(req){
  const value=req.cookies.get(cookie)?.value;
  return value ? digest(value) : null;
}
export async function authenticated(req,db){
  const _id=sessionId(req);
  if(!_id)return false;
  const session=await db.collection('sessions').findOne({_id,expires:{$gt:new Date()}});
  if(!session?.version)return false;
  return !!await db.collection('admins').findOne({_id:'site-admin',salt:session.version},{projection:{_id:1}});
}
