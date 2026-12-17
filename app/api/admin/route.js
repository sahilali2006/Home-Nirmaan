import {NextResponse} from 'next/server';
import {ObjectId} from 'mongodb';
import {revalidatePath} from 'next/cache';
import sharp from 'sharp';
import {authenticated,sessionId,database,field,limited,sameSite,json,failure,digest,token,verifyAdmin,initial,listings,Invalid} from '@/lib/store';
import {categories,statuses,galleryLimit} from '@/lib/adminOptions';

const cookie='hn_admin';
const denied=()=>json({error:'Sign in to continue.'},401);
async function login(req,data,db){
  const ip=req.headers.get('x-forwarded-for')?.split(',')[0]||'local';
  if(await limited(db,'login:'+ip,12,10)||await limited(db,'all-logins',100,10))
    return json({error:'Too many attempts. Try again in 10 minutes.'},429);
  const version=await verifyAdmin(db,field(data,'password',256,true));
  if(!version) return json({error:'Incorrect admin password.'},401);
  const value=token(),maxAge=8*3600;
  await db.collection('sessions').insertOne({_id:digest(value),version,expires:new Date(Date.now()+maxAge*1000)});
  const response=NextResponse.json({ok:true},{headers:{'Cache-Control':'no-store'}});
  response.cookies.set(cookie,value,{httpOnly:true,path:'/',sameSite:'strict',secure:new URL(req.headers.get('origin')).protocol==='https:',maxAge});
  return response;
}
export async function GET(req){
  if(!sessionId(req))return denied();
  try{
    const db=await database();
    if(!await authenticated(req,db))return denied();
    const params=req.nextUrl.searchParams;
    if(params.get('tab')==='listings')return json({items:await listings(db)});
    const page=Math.min(100000,Math.max(0,parseInt(params.get('page'),10)||0));
    const status=params.get('status'),query=params.get('q')?.trim().slice(0,80);
    const filter={};
    if(statuses.includes(status))filter.status=status;
    if(query){
      const pattern=query.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      filter.$or=['phone','name','service','location','listing','message','notes'].map(k=>({[k]:{$regex:pattern,$options:'i'}}));
    }
    const leads=db.collection('leads');
    const [items,total,fresh]=await Promise.all([
      leads.find(filter).sort({created:-1,_id:-1}).skip(page*20).limit(20).toArray(),
      leads.countDocuments(filter),leads.countDocuments({status:'New'})
    ]);
    return json({items,total,fresh});
  }catch(e){return failure(e)}
}

async function savePhoto(db,photo){
  if(!photo?.size||typeof photo.arrayBuffer!=='function')throw new Invalid('Choose a photo.');
  if(photo.size>5*1024*1024)throw new Invalid('Choose a photo under 5 MB.');
  const input=sharp(Buffer.from(await photo.arrayBuffer()),{limitInputPixels:40000000});
  let bytes;
  try {
    const info=await input.metadata();
    if(!['jpeg','png','webp'].includes(info.format))throw Error();
    bytes=await input.rotate().resize(1920,1440,{fit:'inside',withoutEnlargement:true}).webp({quality:86}).toBuffer();
  }catch{throw new Invalid('Choose a valid JPG, PNG or WebP photo.')}
  const id=digest(bytes);
  await db.collection('photos').updateOne({_id:id},{$setOnInsert:{bytes}},{upsert:true});
  return '/api/photos/'+id;
}

async function saveListing(db,data,action){
  const kind=field(data,'kind',10,true);
  if(!['project','property'].includes(kind))throw new Invalid('Invalid listing type.');
  let key=field(data,'key',100);
  const collection=db.collection('listings');
  const current=key && (await collection.findOne({_id:kind+':'+key})||initial.find(i=>i.kind===kind&&i.key===key));
  if(key&&(!current||current.deleted))throw new Invalid('Listing not found.');
  const visible=field(data,'visible',5)==='true';
  const updated=Date.now();
  if(action==='deleteProject'){
    if(kind!=='project'||!key||!current)throw new Invalid('Choose a project.');
    const _id='project:'+key;
    if(initial.some(i=>i.kind==='project'&&i.key===key)){
      // Keep an override so the bundled project cannot reappear.
      await collection.replaceOne({_id},{kind,key,visible:false,deleted:true,updated},{upsert:true});
    }else{
      await collection.deleteOne({_id});
    }
  }else if(action==='visibility'){
    if(!current)throw new Invalid('Choose a listing.');
    const {_id,...base}=current;
    delete base.visible;
    delete base.updated;
    await collection.updateOne({_id:kind+':'+key},{$set:{visible,updated},$setOnInsert:base},{upsert:true});
  }else{
    const title=field(data,'title',100,true),category=field(data,'category',40,true);
    if(!categories[kind].includes(category))throw new Invalid('Select a category.');
    if(!key)key=(title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60)||kind)+'-'+token().slice(0,10);
    const item={kind,key,title,category,visible,updated,location:field(data,'location',120,true),
      description:field(data,'description',1600,true),features:field(data,'features',800).split('\n').map(s=>s.trim()).filter(Boolean),
      price:field(data,'price',60),area:field(data,'area',60),image:current?.image};
    const photo=data.get('photo');
    if(photo?.size)item.image=await savePhoto(db,photo);
    if(kind==='project'){
      item.gallery=current?.gallery||[];
      if(data.has('gallery')){
        let urls;
        try{urls=JSON.parse(field(data,'gallery',2000))}catch{throw new Invalid('Invalid gallery.')}
        if(!Array.isArray(urls)||urls.length>galleryLimit||urls.some(url=>typeof url!=='string'||!/^\/api\/photos\/[a-f0-9]{64}$/.test(url)))
          throw new Invalid('Invalid gallery photos.');
        const ids=[...new Set(urls.map(url=>url.slice(12)))];
        if(ids.length && await db.collection('photos').countDocuments({_id:{$in:ids}})!==ids.length)
          throw new Invalid('Photo missing. Please select it again.');
        item.gallery=urls;
      }
      item.gallery=[...new Set(item.gallery)].filter(url=>url!==item.image);
    }
    if(!item.image)throw new Invalid('Please add a photo.');
    await collection.replaceOne({_id:kind+':'+key},item,{upsert:true});
  }
  revalidatePath('/','layout');
  return json({ok:true,key});
}

export async function POST(req){
  if(!sameSite(req))return json({error:'Invalid request.'},403);
  const length=Number(req.headers.get('content-length'));
  if(length>5500000)return json({error:'Photo must be under 5 MB.'},413);
  if(!sessionId(req)&&length>4096)return denied();
  try{
    const db=await database();
    const data=await req.formData(),action=field(data,'action',30,true);
    if(action==='login')return await login(req,data,db);
    if(!await authenticated(req,db))return denied();
    if(action==='galleryPhoto')return json({url:await savePhoto(db,data.get('photo'))});
    if(action==='logout'){
      await db.collection('sessions').deleteOne({_id:sessionId(req)});
      const res=NextResponse.json({ok:true});
      res.cookies.delete(cookie);
      return res;
    }
    if(action==='lead'){
      const id=field(data,'id',24,true),status=field(data,'status',20,true);
      if(!ObjectId.isValid(id)||!statuses.includes(status))throw new Invalid('Check enquiry status.');
      const result=await db.collection('leads').updateOne({_id:new ObjectId(id)},{$set:{status,notes:field(data,'notes',2000),updated:new Date()}});
      if(!result.matchedCount)throw new Invalid('Enquiry not found.');
      return json({ok:true});
    }
    if(['listing','visibility','deleteProject'].includes(action))return await saveListing(db,data,action);
    throw new Invalid('Invalid request.');
  }catch(e){return failure(e)}
}
