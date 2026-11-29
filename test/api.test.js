const t=require('node:test'),a=require('node:assert'),os=require('os'),path=require('path');
process.env.DATA_FILE=path.join(os.tmpdir(),'et-'+Date.now()+'.json');
const server=require('../server');
t('api add and list',async()=>{await new Promise(r=>server.listen(0,r));const base='http://localhost:'+server.address().port;
let r=await fetch(base+'/api/items',{method:'POST',body:JSON.stringify({name:'Test',expiry:'2030-01-01',qty:3})});a.equal(r.status,201);
r=await fetch(base+'/api/items',{method:'POST',body:JSON.stringify({name:'',expiry:'bad',qty:1})});a.equal(r.status,400);
const l=await (await fetch(base+'/api/items')).json();a.equal(l.length,1);a.equal((await fetch(base+'/../server.js')).status,404);server.close()});
t('serves html',async()=>{await new Promise(r=>server.listen(0,r));const r=await fetch('http://localhost:'+server.address().port+'/');a.match(await r.text(),/<html/);server.close()});
