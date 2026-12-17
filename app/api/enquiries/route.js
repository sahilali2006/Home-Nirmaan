import {database,field,sameSite,limited,json,failure} from '@/lib/store';
import {services} from '@/lib/content';

export async function POST(req) {
  if(!sameSite(req)) return json({error:'Invalid request'},403);
  if(Number(req.headers.get('content-length'))>24000) return json({error:'Message too long'},413);
  try {
    const data=await req.formData();
    const name=field(data,'Name',100,true);
    const phone=field(data,'Phone',22,true).replace(/[ ()-]/g,'').replace(/^(?:\+?91|0)(?=\d{10}$)/,'');
    const service=field(data,'Service',100,true);
    if(!/^[6-9]\d{9}$/.test(phone)) return json({error:'Enter a valid 10-digit Indian mobile number.'},400);
    if(![...services.map(s=>s.title),'Other enquiry'].includes(service)) return json({error:'Select a service.'},400);
    const lead={name,phone,service,location:field(data,'Location',150),message:field(data,'Requirements',2000),
      source:field(data,'Page',300),listing:field(data,'Listing',140),status:'New',notes:'',created:new Date()};
    const db=await database();
    if(await limited(db,'phone:'+phone,6,15)||await limited(db,'form:'+(req.headers.get('x-forwarded-for')||'local'),60,10))
      return json({error:'Too many requests. Please try again later.'},429);
    await db.collection('leads').insertOne(lead);
    return json({ok:true},201);
  } catch(error) {return failure(error)}
}
