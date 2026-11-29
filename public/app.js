const $=s=>document.querySelector(s);let items=[],lastRet={};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const egp=n=>Math.round(n).toLocaleString('ar-EG');
const LBL={expired:'منتهي',critical:'حرج',soon:'قريب',ok:'سليم'},COL={expired:'#b91c1c',critical:'#ea580c',soon:'#ca8a04',ok:'#15803d'};
async function api(p,o){const r=await fetch(p,o);if(r.status===401){$('#login').hidden=false;$('#app').hidden=true;throw 0}return r.json()}
function draw(){const q=$('#q').value.trim().toLowerCase();
$('#rows').innerHTML=items.filter(i=>!q||i.name.toLowerCase().includes(q)||i.barcode.includes(q)).map(i=>`<tr><td><b>${esc(i.name)}</b></td><td>${esc(i.batch)}</td><td>${esc(i.supplier)}</td><td>${i.qty}</td><td>${egp((i.price||0)*i.qty)} ج</td><td>${i.expiry}<br><small>${i.days<0?'منتهي من '+(-i.days)+' يوم':'باقي '+i.days+' يوم'}</small></td><td><span class="tag" style="background:${COL[i.status]}">${LBL[i.status]}</span></td><td><button class="del" data-id="${i.id}">حذف</button></td></tr>`).join('')}
async function refresh(){const [it,s,r]=await Promise.all([api('/api/items'),api('/api/summary'),api('/api/returns')]);items=it;lastRet=r;draw();
for(const k in s.counts)$('#n-'+k).textContent=s.counts[k];
$('#h-loss').textContent=egp(s.lossValue);$('#h-risk').textContent=egp(s.atRiskValue);$('#d-total').textContent=s.total;
let acc=0;const parts=['expired','critical','soon','ok'].map(k=>{const a=acc/s.total*360;acc+=s.counts[k];return `${COL[k]} ${a}deg ${acc/s.total*360}deg`});
$('#donut').style.background=s.total?`conic-gradient(${parts.join(',')})`:'#ddd';
const mx=Math.max(1,...s.months);const now=new Date();
$('#bars').innerHTML=s.months.map((n,i)=>{const d=new Date(now.getFullYear(),now.getMonth()+i,1);return `<div class="bar"><b>${n}</b><i style="height:${n/mx*80}%"></i><span>${d.toLocaleDateString('ar-EG',{month:'short'})}</span></div>`}).join('');
$('#ret').innerHTML=Object.keys(r).length?Object.entries(r).map(([sp,l])=>`<div class="sup"><b>${esc(sp)}</b> · ${egp(l.reduce((a,x)=>a+x.value,0))} ج<ul>${l.map(x=>`<li>${esc(x.name)} (${x.qty}) - ${x.expiry}</li>`).join('')}</ul></div>`).join(''):'<p>مفيش مرتجعات دلوقتي</p>'}
$('#f').onsubmit=async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(e.target));b.qty=Number(b.qty);b.price=b.price===''?0:Number(b.price);await api('/api/items',{method:'POST',body:JSON.stringify(b)});e.target.reset();refresh()};
$('#rows').onclick=async e=>{const id=e.target.dataset.id;if(id){await api('/api/items/'+id,{method:'DELETE'});refresh()}};
$('#q').oninput=draw;
$('#copy').onclick=()=>{const t=Object.entries(lastRet).map(([s,l])=>s+'\n'+l.map(x=>'- '+x.name+' ('+x.qty+') '+x.expiry).join('\n')).join('\n\n');navigator.clipboard?.writeText(t);$('#copy').textContent='تم النسخ'};
$('#csv').onclick=()=>{const h='name,batch,supplier,qty,price,expiry\n';const c=h+items.map(i=>[i.name,i.batch,i.supplier,i.qty,i.price,i.expiry].map(v=>'"'+String(v??'').replace(/"/g,'""').replace(/^([=+\-@])/,"'$1")+'"').join(',')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+c],{type:'text/csv'}));a.download='expiry.csv';a.click()};
$('#go').onclick=async()=>{const r=await fetch('/api/login',{method:'POST',body:JSON.stringify({password:$('#pw').value})});if(r.ok){$('#login').hidden=true;$('#app').hidden=false;refresh()}};
refresh().catch(()=>{});
