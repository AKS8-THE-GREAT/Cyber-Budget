const el = id => document.getElementById(id);
const money = n => '₹' + Math.round(n).toLocaleString('en-IN');
const pct = n => (100*n).toFixed(1) + '%';
const cards = pairs => el('stats').innerHTML = pairs.map(([label,value]) =>
  '<div class="card">'+label+'<strong>'+value+'</strong></div>').join('');
const escapeText = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function bar(label,value,ratio) {
  return '<div class="line"><span>'+escapeText(label)+'</span><b>'+value+
    '</b></div><div class="track"><div style="width:'+100*ratio+'%"></div></div>';
}
function table(headers, rows, limit=rows.length) {
  const line = (items,tag) => '<tr>'+items.map(s=>'<'+tag+'>'+escapeText(s)+'</'+tag+'>').join('')+'</tr>';
  el('table').innerHTML = '<table>'+line(headers,'th')+rows.slice(0,limit).map(r=>line(r,'td')).join('')+
    '</table>'+(rows.length?'':'<p>No matching records</p>');
  el('download').onclick = () => {
    const csv = [headers,...rows].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv'}));
    const link = document.createElement('a');
    link.href=url;
    link.download=document.title+'.csv';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
}

const full = data.options.at(-1)[1];
el('budget').max=Math.ceil(full);
function render() {
  const budget = Number(el('budget').value);
  const scale = el('scale').value/100;
  el('spend').textContent=money(budget);
  el('freq').textContent=scale.toFixed(2)+'×';
  const net = p=>scale*p[2]-p[1];
  const [mask,cost,benefit] = data.options.reduce((best,p)=>
    p[1]<=budget && (net(p)>net(best) || (net(p)===net(best) && p[1]<best[1])) ? p : best);
  const base = data.rows.reduce((s,r)=>s+r.ale*scale,0);
  cards([['Initial exposure',money(base)],['Control spend',money(cost)],
    ['Residual exposure',money(base-benefit*scale)],['Net benefit',money(benefit*scale-cost)]]);
  const rows = data.rows.map((r,i)=>{
    const chosen=Boolean(mask & (1<<i));
    const initial=r.ale*scale;
    return {...r,chosen,initial,residual:initial*(chosen?1-r.reduction:1)};
  }).sort((a,b)=>b.residual-a.residual);
  const max=Math.max(1,...rows.map(r=>r.initial));
  el('chart').innerHTML=rows.map(r=>bar(r.scenario,money(r.initial)+' → '+money(r.residual),r.residual/max)).join('');
  el('note').textContent='Initial → residual annual loss. Bars show residual loss. '+money(budget-cost)+' remains unspent.';
  table(['Scenario','Control','Cost (INR)','Reduction','Decision','Residual (INR)'],
    rows.map(r=>[r.scenario,r.control,r.cost_inr,pct(r.reduction),r.chosen?'Fund':'Defer',Math.round(r.residual)]));
}
el('budget').oninput=el('scale').oninput=render;
el('reset').onclick=()=>{el('budget').value=Math.min(500000,Math.ceil(full));el('scale').value=100;render();};
el('reset').click();
