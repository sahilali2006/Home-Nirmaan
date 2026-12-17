import {database,authenticated} from '@/lib/store';
export async function GET(req,{params}){
 const {id}=await params;
 if(!/^[a-f0-9]{64}$/.test(id))return new Response(null,{status:404});
 const db=await database();
 const published=await db.collection('listings').findOne({visible:true,kind:'project',category:{$ne:'Interiors'},$or:[{image:'/api/photos/'+id},{gallery:'/api/photos/'+id}]},{projection:{_id:1}});
 if(!published&&!await authenticated(req,db))return new Response(null,{status:404});
 const photo=await db.collection('photos').findOne({_id:id});
 if(!photo)return new Response(null,{status:404});
 return new Response(photo.bytes.buffer,{headers:{'Content-Type':'image/webp','Cache-Control':'private,no-cache','X-Content-Type-Options':'nosniff'}});
}
