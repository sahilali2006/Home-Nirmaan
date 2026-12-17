// Run node --env-file=.env scripts/sync-admin-password.cjs after changing HN_ADMIN_PASSWORD.
const { MongoClient } = require('mongodb');
const { randomBytes, scryptSync } = require('node:crypto');

async function syncAdmin(env) {
  const password = env.HN_ADMIN_PASSWORD;
  if (!password || password.length < 16 || password.length > 256 || password !== password.trim())
    throw Error('Expected an admin password of 16 to 256 characters.');
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64, { N: 131072, r: 8, p: 1, maxmem: 256 * 1024 * 1024 }).toString('hex');
  const client = new MongoClient(env.MONGODB_URI, {serverSelectionTimeoutMS: 8000});
  try {
    await client.connect();
    const admins = client.db(env.HN_DATABASE || 'home_nirmaan').collection('admins');
    await admins.updateOne({_id:'site-admin'}, {$set:{salt,hash,algorithm:'scrypt-v1',updatedAt:new Date()}}, {upsert:true});
    const saved = await admins.findOne({_id:'site-admin'});
    if(saved?.hash!==hash || saved?.salt!==salt) throw Error('Admin update could not be verified.');
  } finally { await client.close(); }
}
module.exports = syncAdmin;
if (require.main === module) syncAdmin(process.env)
  .then(()=>console.log('Admin password updated.'))
  .catch(()=>{console.error('Admin update failed. Check database access and .env settings.');process.exitCode=1});
