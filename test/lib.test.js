const t=require('node:test'),a=require('node:assert'),L=require('../lib');
const now=new Date('2026-11-29T10:00:00Z');
t('daysLeft',()=>{a.equal(L.daysLeft('2026-12-29',now),30);a.equal(L.daysLeft('2026-11-28',now),-1)});
t('status',()=>{a.equal(L.status(-1),'expired');a.equal(L.status(10),'critical');a.equal(L.status(60),'soon');a.equal(L.status(200),'ok')});
t('validate',()=>{a.deepEqual(L.validate({name:'',expiry:'x',qty:-1}).errors,['name','expiry','qty']);a.equal(L.validate({name:'Panadol',expiry:'2027-01-01',qty:5}).errors.length,0)});
t('returns grouped',()=>{const r=L.returnsBySupplier([{name:'A',expiry:'2026-11-01',qty:2,supplier:'X'},{name:'B',expiry:'2026-12-10',qty:1,supplier:'X'},{name:'C',expiry:'2028-01-01',qty:1,supplier:'X'}],now);a.equal(r.X.length,2)});
t('summary',()=>{const s=L.summary([{name:'A',expiry:'2026-11-01',qty:2,price:10},{name:'B',expiry:'2026-12-10',qty:1,price:5},{name:'C',expiry:'2027-02-01',qty:3,price:2}],now);a.equal(s.lossValue,20);a.equal(s.atRiskValue,11);a.equal(s.counts.expired,1)});
