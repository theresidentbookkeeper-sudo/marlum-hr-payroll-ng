/* v30 UI layer: nav icons, brand mark, analytics dashboard, in-app assistant.
   Additive and defensive: every part is wrapped so a failure here can never stop payroll pages from working.
   Reads data from the global `db`; WRITES NOTHING to it. */
(function(){
'use strict';
const ESC=s=>String(s==null?'':s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));
const NGN=n=>'₦'+Math.round(Number(n)||0).toLocaleString('en-NG');
const NGN_SHORT=n=>{n=Number(n)||0;const a=Math.abs(n);return a>=1e9?'₦'+(n/1e9).toFixed(1)+'B':a>=1e6?'₦'+(n/1e6).toFixed(1)+'M':a>=1e3?'₦'+(n/1e3).toFixed(0)+'K':'₦'+Math.round(n)};
const getDB=()=>{try{return (typeof db!=='undefined'&&db)||window.__marlumDB||null}catch(e){return window.__marlumDB||null}};
const safe=(fn,label)=>function(){try{return fn.apply(this,arguments)}catch(e){console.warn('[v30] '+(label||'')+' failed',e)}};

/* ---------------- icons (Lucide-style, inline, no network) ---------------- */
const P={
 dashboard:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
 employees:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
 payroll:'<rect x="2" y="6" width="20" height="13" rx="2.5"/><path d="M2 10h20"/><circle cx="16.5" cy="14.5" r="1.4"/>',
 paycycles:'<path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/>',
 payslips:'<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h4"/>',
 attendance:'<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.5-5"/>',
 attendance2:'<rect x="3" y="4" width="18" height="17" rx="2.5"/><path d="M8 2v4M16 2v4M3 10h18"/><path d="m9 15 2 2 4-4"/>',
 timeTracker:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 weeklyTimesheet:'<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
 hr:'<rect x="2" y="7" width="20" height="14" rx="2.5"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/><path d="M2 13h20"/>',
 hrrecords:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
 lifecycle:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a4 4 0 0 1 4 4v5.5"/>',
 compensation:'<circle cx="12" cy="12" r="9"/><path d="M14.8 9.2c-.4-1-1.4-1.6-2.8-1.6-1.6 0-2.8.9-2.8 2.1 0 3 5.8 1.4 5.8 4.4 0 1.2-1.3 2.1-3 2.1-1.5 0-2.6-.7-3-1.8"/><path d="M12 6v1.6M12 16.4V18"/>',
 ess:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 admin:'<path d="M12 3 4 6v6c0 4.5 3.2 8 8 9 4.8-1 8-4.5 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
 security:'<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 reports:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
 audit:'<path d="M12 8v4l3 2"/><path d="M3.05 11A9 9 0 1 1 3 13"/><path d="M3 4v5h5"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
 sparkle:'<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
 coins:'<circle cx="9" cy="9" r="6"/><path d="M15.5 10.5A6 6 0 1 1 10.5 15.5"/>',
 trend:'<path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/>',
 alert:'<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
 mark:'<path d="M4 19V7l8 7 8-7v12"/>'
};
const ico=n=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+(P[n]||P.dashboard)+'</svg>';
const GROUP_ICON={payroll:'payroll',attendance:'attendance',hr:'hr',admin:'admin'};

const applyNavIcons=safe(function(){
  const nav=document.getElementById('mainNav');if(!nav)return;
  nav.querySelectorAll('.nav-item[data-page]').forEach(b=>{
    const span=b.querySelector('.nav-icon');if(!span||span.dataset.v30===b.dataset.page)return;
    span.innerHTML=ico(b.dataset.page);span.dataset.v30=b.dataset.page;
  });
  nav.querySelectorAll('.nav-group[data-group]').forEach(g=>{
    const span=g.querySelector('.nav-group-btn .nav-icon');const k=g.dataset.group;if(!span||span.dataset.v30===k)return;
    span.innerHTML=ico(GROUP_ICON[k]||'dashboard');span.dataset.v30=k;
  });
},'nav icons');

const brandMark=safe(function(){
  const b=document.getElementById('marlumHeaderBrand');if(!b||b.querySelector('.v30-logo'))return;
  const logo=document.createElement('span');logo.className='v30-logo';
  logo.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+P.mark+'</svg>';
  b.prepend(logo);
},'brand');

/* ---------------- data helpers ---------------- */
const isDate=s=>/^\d{4}-\d{2}-\d{2}$/.test(String(s||''));
function activeEmployees(d){return (d.employees||[]).filter(e=>e&&e.status==='Active')}
function cycleList(d){return (d.payrollCycles||[]).filter(c=>c&&c.end).slice().sort((a,b)=>String(a.end).localeCompare(String(b.end)))}
function attendanceByDay(d,days){
  const m={};(d.attendanceRecords||[]).forEach(r=>{
    if(!r||!isDate(r.date)||r.approvalStatus!=='Approved')return;
    if(r.status==='Present'||r.status==='Half Day')m[r.date]=(m[r.date]||0)+1;
  });
  return Object.keys(m).sort().slice(-days).map(k=>({date:k,n:m[k]}));
}
function bySite(d,limit){
  const m={};activeEmployees(d).forEach(e=>{const k=(e.location||'Unassigned').toString().trim()||'Unassigned';m[k]=(m[k]||0)+1});
  return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,limit);
}
function loanStats(d){
  const loans=(d.loans||[]);const open=loans.filter(l=>Number(l.outstanding)>0);
  const out=open.reduce((a,l)=>a+Number(l.outstanding||0),0);
  const collected=(d.loanRepayments||[]).reduce((a,r)=>a+Number(r.amountDeducted||0),0);
  return {count:open.length,total:loans.length,out,collected};
}
const shortDate=s=>{const [y,m,dd]=String(s).split('-');return dd+'/'+m};

/* ---------------- SVG charts ---------------- */
function barChart(items,opts){
  opts=opts||{};if(!items.length)return '<div class="v30-empty">No data yet</div>';
  const W=640,H=230,pl=48,pr=10,pt=14,pb=34;const max=Math.max.apply(null,items.map(i=>Math.max(i.a||0,i.b||0)))||1;
  const nice=(()=>{const p=Math.pow(10,Math.floor(Math.log10(max)));const f=max/p;return (f<=1?1:f<=2?2:f<=5?5:10)*p})();
  const bw=(W-pl-pr)/items.length;let g='';
  for(let i=0;i<=4;i++){const y=pt+(H-pt-pb)*(1-i/4);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="#ece8e4"/><text x="${pl-8}" y="${y+4}" text-anchor="end">${NGN_SHORT(nice*i/4)}</text>`}
  items.forEach((it,i)=>{
    const x=pl+i*bw,hh=(H-pt-pb);const bh=(it.a||0)/nice*hh,bh2=(it.b||0)/nice*hh;
    const w=Math.min(34,bw*.34);
    g+=`<rect x="${x+bw/2-w-2}" y="${pt+hh-bh2}" width="${w}" height="${bh2}" rx="5" fill="#cfe0d6"><title>${ESC(it.label)} gross ${NGN(it.b)}</title></rect>`;
    g+=`<rect x="${x+bw/2+2}" y="${pt+hh-bh}" width="${w}" height="${bh}" rx="5" fill="url(#v30g1)"><title>${ESC(it.label)} net ${NGN(it.a)}</title></rect>`;
    g+=`<text x="${x+bw/2}" y="${H-12}" text-anchor="middle">${ESC(it.label)}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${ESC(opts.label||'bar chart')}"><defs><linearGradient id="v30g1" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3f9170"/><stop offset="1" stop-color="#256349"/></linearGradient></defs>${g}</svg>`;
}
function areaChart(pts){
  if(pts.length<2)return '<div class="v30-empty">Not enough approved attendance yet</div>';
  const W=640,H=210,pl=40,pr=12,pt=14,pb=30;const max=Math.max.apply(null,pts.map(p=>p.n))||1;const top=Math.ceil(max/10)*10||10;
  const X=i=>pl+i*(W-pl-pr)/(pts.length-1),Y=v=>pt+(H-pt-pb)*(1-v/top);
  let g='';for(let i=0;i<=4;i++){const y=pt+(H-pt-pb)*(1-i/4);g+=`<line x1="${pl}" x2="${W-pr}" y1="${y}" y2="${y}" stroke="#ece8e4"/><text x="${pl-8}" y="${y+4}" text-anchor="end">${Math.round(top*i/4)}</text>`}
  const line=pts.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p.n).toFixed(1)).join(' ');
  const area=line+` L${X(pts.length-1)} ${H-pb} L${X(0)} ${H-pb} Z`;
  g+=`<path d="${area}" fill="url(#v30g2)"/><path d="${line}" fill="none" stroke="#4f8a73" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  pts.forEach((p,i)=>{g+=`<circle cx="${X(i)}" cy="${Y(p.n)}" r="3.5" fill="#fff" stroke="#4f8a73" stroke-width="2"><title>${ESC(p.date)}: ${p.n} present</title></circle>`;
    if(i%Math.ceil(pts.length/7)===0)g+=`<text x="${X(i)}" y="${H-10}" text-anchor="middle">${shortDate(p.date)}</text>`});
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Attendance trend"><defs><linearGradient id="v30g2" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4f8a73" stop-opacity=".28"/><stop offset="1" stop-color="#4f8a73" stop-opacity="0"/></linearGradient></defs>${g}</svg>`;
}
function donut(parts){
  const tot=parts.reduce((a,p)=>a+p.v,0);if(!tot)return '<div class="v30-empty">No active employees</div>';
  const R=62,C=2*Math.PI*R;let off=0,g='';
  parts.forEach(p=>{const len=p.v/tot*C;g+=`<circle r="${R}" cx="90" cy="90" fill="none" stroke="${p.c}" stroke-width="22" stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 90 90)"><title>${ESC(p.l)}: ${p.v}</title></circle>`;off+=len});
  const svg=`<svg viewBox="0 0 180 180" role="img" aria-label="Workforce mix">${g}<text x="90" y="88" text-anchor="middle" style="font:700 26px Sora,sans-serif;fill:#24302a">${tot}</text><text x="90" y="108" text-anchor="middle">active staff</text></svg>`;
  const leg='<div class="v30-legend" style="flex-direction:column;gap:9px">'+parts.map(p=>`<span><i style="background:${p.c}"></i>${ESC(p.l)} <b style="color:#24302a">${p.v}</b> (${Math.round(p.v/tot*100)}%)</span>`).join('')+'</div>';
  return `<div class="v30-donut-wrap">${svg}${leg}</div>`;
}
function hbars(rows,color){
  if(!rows.length)return '<div class="v30-empty">No data yet</div>';
  const max=Math.max.apply(null,rows.map(r=>r[1]))||1;
  return rows.map(r=>`<div style="margin:0 0 11px"><div style="display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px"><span title="${ESC(r[0])}" style="max-width:70%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${ESC(r[0])}</span><b>${r[1]}</b></div><div class="mini-bar" style="margin:0"><span style="width:${(r[1]/max*100).toFixed(1)}%;background:${color}"></span></div></div>`).join('');
}

/* ---------------- analytics dashboard ---------------- */
const renderAnalytics=safe(function(){
  const d=getDB();const host=document.getElementById('dashboard');if(!d||!host||!(d.employees||[]).length)return;
  let box=document.getElementById('v30Analytics');
  if(!box){
    box=document.createElement('div');box.id='v30Analytics';
    const anchor=host.querySelector('.metric-grid');
    if(anchor&&anchor.nextSibling)host.insertBefore(box,anchor.nextSibling);else host.appendChild(box);
  }
  const act=activeEmployees(d),cyc=cycleList(d),last=cyc[cyc.length-1],ls=loanStats(d);
  const casual=act.filter(e=>e.employmentType==='Casual').length,fixed=act.filter(e=>e.employmentType==='Fixed Salary').length;
  const ytd=cyc.filter(c=>String(c.end).slice(0,4)===String(new Date().getFullYear())).reduce((a,c)=>a+Number(c.totalNet||0),0);
  const avg=cyc.length?cyc.reduce((a,c)=>a+Number(c.totalNet||0),0)/cyc.length:0;
  const recent=cyc.slice(-8).map(c=>({label:shortDate(c.end),a:Number(c.totalNet||0),b:Number(c.totalGross||c.totalNet||0)}));
  const att=attendanceByDay(d,14);
  const pipe={};cyc.forEach(c=>{pipe[c.status||'Unknown']=(pipe[c.status||'Unknown']||0)+1});
  const sites=bySite(d,6);
  box.innerHTML=
   `<div class="v30-section-title">Analytics</div>
    <div class="v30-kpis">
      <div class="v30-kpi em"><span class="ico">${ico('coins')}</span><div class="k">Latest cycle net pay</div><div class="v">${last?NGN_SHORT(last.totalNet):'—'}</div><div class="s">${last?ESC(last.type==='weekly_casual'?'Weekly casual':String(last.type||'Cycle'))+' · '+ESC(last.end)+' · '+(last.employeeCount||0)+' staff':'No cycles yet'}</div></div>
      <div class="v30-kpi in"><span class="ico">${ico('trend')}</span><div class="k">Net paid this year</div><div class="v">${NGN_SHORT(ytd)}</div><div class="s">${cyc.length} cycle${cyc.length===1?'':'s'} on record · avg ${NGN_SHORT(avg)}</div></div>
      <div class="v30-kpi go"><span class="ico">${ico('employees')}</span><div class="k">Workforce mix</div><div class="v">${casual} / ${fixed}</div><div class="s">casual / fixed salary</div></div>
      <div class="v30-kpi ro"><span class="ico">${ico('alert')}</span><div class="k">Loans outstanding</div><div class="v">${NGN_SHORT(ls.out)}</div><div class="s">${ls.count} open loan${ls.count===1?'':'s'} · ${NGN_SHORT(ls.collected)} recovered</div></div>
    </div>
    <div class="v30-charts">
      <div class="v30-chart v30-c-8"><h4>Payroll by cycle</h4><div class="sub">Gross vs net pay for the last ${recent.length||0} cycles</div>${barChart(recent,{label:'Payroll by cycle'})}<div class="v30-legend"><span><i style="background:#cfe0d6"></i>Gross</span><span><i style="background:#2f7a5a"></i>Net</span></div></div>
      <div class="v30-chart v30-c-4"><h4>Workforce</h4><div class="sub">Active employees by type</div>${donut([{l:'Casual',v:casual,c:'#2f7a5a'},{l:'Fixed salary',v:fixed,c:'#b98b73'},{l:'Other',v:Math.max(0,act.length-casual-fixed),c:'#d0a24a'}].filter(p=>p.v>0))}</div>
      <div class="v30-chart v30-c-8"><h4>Attendance</h4><div class="sub">Approved present or half-day entries, latest ${att.length||0} days with data</div>${areaChart(att)}</div>
      <div class="v30-chart v30-c-4"><h4>Headcount by site</h4><div class="sub">Top locations among active staff</div>${hbars(sites,'linear-gradient(90deg,#4f8a73,#a6c7b6)')}</div>
      <div class="v30-chart v30-c-12"><h4>Payroll pipeline</h4><div class="sub">Where each cycle currently sits</div><div class="v30-pipe">${Object.keys(pipe).length?Object.entries(pipe).map(([k,v])=>`<span>${ESC(k)}<b>${v}</b></span>`).join(''):'<span>No cycles yet</span>'}</div></div>
    </div>`;
},'analytics');

/* ---------------- assistant ---------------- */
function answer(q){
  const d=getDB();if(!d)return 'The data has not loaded yet. Please try again in a moment.';
  const t=q.toLowerCase();const act=activeEmployees(d),cyc=cycleList(d),last=cyc[cyc.length-1];
  if(/how many.*(staff|employee|people|worker)|headcount|active (staff|employee)/.test(t)){
    const c=act.filter(e=>e.employmentType==='Casual').length,f=act.filter(e=>e.employmentType==='Fixed Salary').length;
    return `${act.length} active employees: ${c} casual and ${f} fixed salary.`;
  }
  if(/(last|latest|current|recent).*(payroll|cycle|run)|payroll.*(last|latest)/.test(t)){
    if(!last)return 'There are no payroll cycles on record yet.';
    return `Latest cycle: ${last.type==='weekly_casual'?'weekly casual':last.type||'cycle'}, ${last.start} to ${last.end}.\nStatus: ${last.status}\nStaff: ${last.employeeCount||0}\nGross ${NGN(last.totalGross)}, net ${NGN(last.totalNet)}.`;
  }
  if(/loan|outstanding|owe/.test(t)){const s=loanStats(d);return `${s.count} open loans with ${NGN(s.out)} still outstanding. ${NGN(s.collected)} has been recovered through payroll so far.`}
  if(/attend|present|absent/.test(t)){const a=attendanceByDay(d,1)[0];return a?`The latest day with approved attendance is ${a.date}: ${a.n} employees marked present or half-day.`:'No approved attendance records yet.'}
  if(/site|location|where/.test(t)){const s=bySite(d,5);return s.length?'Top sites by active headcount:\n'+s.map(r=>`• ${r[0]}: ${r[1]}`).join('\n'):'No site data yet.'}
  if(/pending|todo|to do|waiting/.test(t)){
    const p=[['HR actions',(d.hrActions||[]).filter(x=>x.status==='Pending').length],['Salary changes',(d.salaryChanges||[]).filter(x=>x.status==='Pending').length],['Payment batches in progress',(d.paymentBatches||[]).filter(x=>!['Paid','Reconciled'].includes(x.status)).length]];
    return 'Waiting for action:\n'+p.map(x=>`• ${x[0]}: ${x[1]}`).join('\n');
  }
  if(/cycle|status|pipeline/.test(t)){const m={};cyc.forEach(c=>m[c.status]=(m[c.status]||0)+1);return Object.keys(m).length?'Cycles by status:\n'+Object.entries(m).map(([k,v])=>`• ${k}: ${v}`).join('\n'):'No cycles yet.'}
  return 'I can answer questions about headcount, the latest payroll cycle, loans, attendance, sites, pending actions and cycle status. Try one of the buttons below.';
}
const COLS=/name|employee|staff/i;
function normName(s){return String(s||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean).sort().join(' ')}
function parseCSV(text){
  const rows=[];let row=[],cur='',q=false;
  for(let i=0;i<text.length;i++){const ch=text[i];
    if(q){if(ch==='"'){if(text[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}
    else if(ch==='"')q=true;else if(ch===','){row.push(cur);cur=''}
    else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&text[i+1]==='\n')i++;row.push(cur);rows.push(row);row=[];cur=''}
    else cur+=ch}
  if(cur!==''||row.length){row.push(cur);rows.push(row)}return rows;
}
function loadXLSX(){return new Promise((res,rej)=>{if(window.XLSX)return res(window.XLSX);const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';s.onload=()=>res(window.XLSX);s.onerror=()=>rej(new Error('Could not load the Excel reader (check internet). Save the sheet as CSV and upload that instead.'));document.head.appendChild(s)})}
async function fileToRows(file){
  if(/\.(xlsx|xls)$/i.test(file.name)){const X=await loadXLSX();const wb=X.read(await file.arrayBuffer(),{type:'array'});return X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:''})}
  if(/^image\//i.test(file.type)||/\.(jpe?g|png|gif|webp|heic|bmp|pdf|docx?)$/i.test(file.name))throw new Error('That looks like a photo or document, not a spreadsheet. This check reads Excel (.xlsx) or CSV files only, so a photo of a handwritten sheet cannot be read here. Type or send the sheet to Claude to be turned into a spreadsheet first.');
  const txt=await file.text();
  if((txt.match(/\uFFFD/g)||[]).length>20)throw new Error('This file is not a readable spreadsheet. Please upload an Excel (.xlsx) or CSV file.');
  return parseCSV(txt);
}
function analyseSheet(rows){
  const d=getDB();let h=rows.findIndex(r=>r.some(c=>COLS.test(String(c))&&String(c).length<30));if(h<0)h=0;
  const head=rows[h].map(c=>String(c).trim());const nameCol=Math.max(0,head.findIndex(c=>COLS.test(c)));
  const numCols=head.map((c,i)=>i).filter(i=>i!==nameCol&&rows.slice(h+1,h+25).filter(r=>r[i]!==''&&!isNaN(Number(r[i]))).length>=3&&!/rate|amount|total|salary|account|phone|no\.?$|s\/n|sn$/i.test(head[i]));
  const master=new Map();(d.employees||[]).forEach(e=>{if(e&&e.name)master.set(normName(e.name),e)});
  const seen=new Map(),res={rows:0,matched:0,unmatched:[],dupes:[],zero:[],days:0,numCols:numCols.map(i=>head[i]||('col '+(i+1))),nameHead:head[nameCol]||'col '+(nameCol+1),inactive:[]};
  rows.slice(h+1).forEach(r=>{const nm=String(r[nameCol]||'').trim();if(!nm||/^total/i.test(nm))return;res.rows++;
    const k=normName(nm);const days=numCols.reduce((a,i)=>a+(Number(r[i])||0),0);
    if(seen.has(k))res.dupes.push(nm);seen.set(k,1);
    const m=master.get(k);if(m){res.matched++;if(m.status!=='Active')res.inactive.push(nm)}else res.unmatched.push(nm);
    if(days===0)res.zero.push(nm);res.days+=days});
  return res;
}
function renderSheetResult(r,fname){
  const li=a=>a.length?'<ul>'+a.slice(0,12).map(x=>`<li>${ESC(x)}</li>`).join('')+(a.length>12?`<li>…and ${a.length-12} more</li>`:'')+'</ul>':'';
  return `<div class="v30-res"><div class="row"><span>File</span><b>${ESC(fname)}</b></div>
   <div class="row"><span>Name column used</span><b>${ESC(r.nameHead)}</b></div>
   <div class="row"><span>Day columns used</span><b>${ESC(r.numCols.join(', ')||'none found')}</b></div>
   <div class="row"><span>People on sheet</span><b>${r.rows}</b></div>
   <div class="row"><span>Matched to employee master</span><b class="ok">${r.matched}</b></div>
   <div class="row"><span>Not found in the app</span><b class="${r.unmatched.length?'bad':'ok'}">${r.unmatched.length}</b></div>${li(r.unmatched)}
   <div class="row"><span>Listed twice</span><b class="${r.dupes.length?'bad':'ok'}">${r.dupes.length}</b></div>${li(r.dupes)}
   <div class="row"><span>0 days (no pay)</span><b>${r.zero.length}</b></div>
   <div class="row"><span>Marked inactive in the app</span><b class="${r.inactive.length?'bad':'ok'}">${r.inactive.length}</b></div>${li(r.inactive)}
   <div class="row"><span>Total days on sheet</span><b>${r.days}</b></div></div>
   <div class="v30-msg bot">Checks only. Nothing has been posted or changed. Please compare the columns used above against your sheet. Posting to the weekly timesheet and running payroll comes next, once this report has matched a real timesheet.</div>`;
}
const buildAssistant=safe(function(){
  if(document.getElementById('v30Fab'))return;
  const fab=document.createElement('button');fab.id='v30Fab';fab.className='v30-fab';fab.type='button';fab.setAttribute('aria-label','Open Marlum assistant');
  fab.innerHTML=ico('sparkle')+'<span>Assistant</span>';
  const panel=document.createElement('div');panel.id='v30Panel';panel.className='v30-panel';panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Marlum assistant');
  panel.innerHTML=`<div class="v30-ph"><div class="av">${ico('sparkle')}</div><div><div class="t">Marlum Assistant</div><div class="s">Answers from your own data</div></div><button class="x" type="button" aria-label="Close">✕</button></div>
   <div class="v30-tabs"><button class="on" data-t="ask" type="button">Ask</button><button data-t="ts" type="button">Timesheet check</button></div>
   <div class="v30-body on" id="v30Ask"><div class="v30-msg bot">Hello. Ask me about headcount, the latest payroll, loans, attendance or pending actions.</div>
     <div class="v30-chips"><button type="button">How many active staff?</button><button type="button">Latest payroll cycle</button><button type="button">Loans outstanding</button><button type="button">What is pending?</button><button type="button">Headcount by site</button></div></div>
   <div class="v30-body" id="v30Ts"><label class="v30-drop" for="v30File"><b>Upload a weekly timesheet</b>Excel (.xlsx) or CSV. Works from your phone too.</label><input id="v30File" type="file" accept=".csv,.xlsx,.xls" style="display:none"><div id="v30TsOut"></div></div>
   <form class="v30-ask" id="v30Form"><input id="v30In" type="text" placeholder="Ask a question…" autocomplete="off"><button class="btn primary" type="submit">Send</button></form>
   <div class="v30-note" id="v30Note">Answers are worked out inside your browser from your own data. Nothing is sent to an outside AI service.</div>`;
  document.body.appendChild(fab);document.body.appendChild(panel);
  const ask=panel.querySelector('#v30Ask'),ts=panel.querySelector('#v30Ts'),form=panel.querySelector('#v30Form'),note=panel.querySelector('#v30Note');
  const say=(txt,me)=>{const m=document.createElement('div');m.className='v30-msg '+(me?'me':'bot');m.textContent=txt;ask.insertBefore(m,ask.querySelector('.v30-chips'));ask.scrollTop=ask.scrollHeight};
  const toggle=o=>{panel.classList.toggle('open',o);if(o)setTimeout(()=>panel.querySelector('#v30In')?.focus(),50)};
  fab.onclick=()=>toggle(!panel.classList.contains('open'));
  panel.querySelector('.x').onclick=()=>toggle(false);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
  panel.querySelectorAll('.v30-tabs button').forEach(b=>b.onclick=()=>{
    panel.querySelectorAll('.v30-tabs button').forEach(x=>x.classList.toggle('on',x===b));
    const t=b.dataset.t;ask.classList.toggle('on',t==='ask');ts.classList.toggle('on',t==='ts');form.style.display=t==='ask'?'flex':'none';note.style.display=t==='ask'?'block':'none'});
  const send=q=>{q=String(q||'').trim();if(!q)return;say(q,true);try{say(answer(q))}catch(e){say('Sorry, I could not work that out.')}};
  form.onsubmit=e=>{e.preventDefault();const i=panel.querySelector('#v30In');send(i.value);i.value=''};
  panel.querySelectorAll('.v30-chips button').forEach(b=>b.onclick=()=>send(b.textContent));
  panel.querySelector('#v30File').onchange=async e=>{
    const f=e.target.files[0];const out=panel.querySelector('#v30TsOut');if(!f)return;
    out.innerHTML='<div class="v30-msg bot">Reading '+ESC(f.name)+'…</div>';
    try{const rows=await fileToRows(f);out.innerHTML=renderSheetResult(analyseSheet(rows),f.name)}
    catch(err){out.innerHTML='<div class="v30-msg bot">'+ESC(err.message||'Could not read that file.')+'</div>'}
    e.target.value='';
  };
},'assistant');

/* ---------------- wiring ---------------- */
function boot(){
  brandMark();applyNavIcons();buildAssistant();renderAnalytics();
  const nav=document.getElementById('mainNav');
  if(nav&&!nav.dataset.v30obs){nav.dataset.v30obs='1';new MutationObserver(applyNavIcons).observe(nav,{childList:true,subtree:true})}
}
const prev=window.render;
window.render=function(){const r=typeof prev==='function'?prev.apply(this,arguments):undefined;boot();return r};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(boot,200));else setTimeout(boot,200);
setTimeout(boot,1200);setTimeout(boot,3500);
})();
