function rules(sh,ev){
  const by={};ev.filter(e=>e.type==='failure').forEach(e=>by[e.machine]=(by[e.machine]||0)+1);
  const top=Object.entries(by).sort((a,b)=>b[1]-a[1])[0],t=[];
  t.push(sh.availability>=.85?'Availability sudah di atas target, pertahankan ritme inspeksi.':'Availability di bawah target 85%: periksa mesin lebih awal sebelum getarannya naik.');
  if(top)t.push(`${top[0]} paling sering rusak (${top[1]}x): jadwalkan inspeksi dan perbaikan preventif lebih awal.`);
  if(sh.response>10)t.push('Respons masih lambat: ambil suku cadang lebih dulu agar siap saat mesin rusak.');
  else if(sh.cost>4500)t.push('Biaya downtime tinggi: prioritaskan mesin dengan RUL terendah.');
  return t.join(' ');
}
exports.recommend=async(sh,events,player)=>{
  const key=process.env.ANTHROPIC_API_KEY;
  if(key)try{
    const sum={availability:sh.availability,cost:sh.cost,response:sh.response,mtbf:sh.mtbf,mttr:sh.mttr,failures:sh.failures,repaired:sh.repaired,events};
    const res=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',signal:AbortSignal.timeout(8000),
      headers:{'x-api-key':key,'anthropic-version':'2023-06-01','content-type':'application/json'},
      body:JSON.stringify({model:process.env.AI_MODEL||'claude-sonnet-5-5',max_tokens:250,
        messages:[{role:'user',content:'Kamu pelatih perawatan pabrik. Dari ringkasan shift ini, beri rekomendasi strategi perawatan (maks 3 kalimat, Bahasa Indonesia, tanpa format): '+JSON.stringify(sum)}]})});
    if(!res.ok)throw new Error('HTTP '+res.status);
    return (await res.json()).content[0].text.trim();
  }catch(e){console.warn('API AI gagal, pakai aturan:',e.message)}
  return rules(sh,events);
};
