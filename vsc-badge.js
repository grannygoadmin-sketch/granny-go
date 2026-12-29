// Public VSC badge: shows verified month/year only. Never document, result, DOB, or address.
(function(){
 const SB_URL='https://hlwqarknqzombffpgvpd.supabase.co';
 const SB_KEY='sb_publishable_Yi-CeouDgzcWeujXFHTOJg_oBn78vO1';
 function label(iso){const d=new Date(String(iso).slice(0,10)+'T12:00:00');return '✓ Vulnerable sector check verified · '+d.toLocaleDateString('en-CA',{month:'short',year:'numeric'})}
 function isCurrent(row){if(!row||!row.verified_month||!row.expires_at)return false;const today=new Date();today.setHours(0,0,0,0);const expires=new Date(String(row.expires_at).slice(0,10)+'T12:00:00');return !Number.isNaN(expires.getTime())&&expires>=today}
 async function render(){
  const els=[...document.querySelectorAll('[data-vsc-badge-user]')]; if(!els.length)return;
  try{
   const r=await fetch(SB_URL+'/rest/v1/neighbor_vsc_badges?select=user_id,verified_month,expires_at',{headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY}});
   if(!r.ok)return; const rows=await r.json(); const by={}; rows.forEach(x=>{if(isCurrent(x))by[x.user_id]=x});
   els.forEach(el=>{const row=by[el.dataset.vscBadgeUser]; if(row){el.textContent=label(row.verified_month);el.style.cssText='display:inline-block;background:#2E4A34;color:#F3F1E4;border-radius:999px;padding:7px 12px;font-weight:800;font-size:13px';el.hidden=false}else{el.textContent='';el.hidden=true}});
  }catch(e){}
 }
 window.GGVscBadge={label,render};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',render);else render();
})();
