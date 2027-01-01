(()=>{
 'use strict';
 const cfg=window.shorashimMediaConfig;if(!cfg)return;
 const api='https://pqschgwcokzxeksycuhw.supabase.co/rest/v1/rpc/shorashim_photo',key='sb_publishable_71mtx-KcMNWzkXYKm-2EaQ_zMl7j-br';
 async function call(op,id,img=null){
  const res=await fetch(api,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({op,view_token:cfg.viewToken,person_id:id,edit_token:cfg.editToken||null,image_b64:img}),cache:'no-store',referrerPolicy:'no-referrer'});
  if(!res.ok)throw Error('access');return res.json();
 }
 const main=document.getElementById('main');if(!main)return;
 let serial=0,lastRoute='';
 const button=(text,run)=>{let b=document.createElement('button');b.className='btn';b.textContent=text;b.onclick=run;return b};
 async function compress(file){
  if(!file.type.startsWith('image/')||file.size>25*1024*1024)throw Error('file');
  const u=URL.createObjectURL(file);
  try{
   const im=await new Promise((resolve,reject)=>{let i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=u});
   const c=document.createElement('canvas');let w=im.naturalWidth,h=im.naturalHeight,scale=Math.min(1,750/Math.max(w,h));c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));
   for(let pass=0;pass<8;pass++){
    const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);
    let b=c.toDataURL('image/jpeg',Math.max(.42,.85-pass*.07)).split(',')[1];if(b.length<=262144)return b;
    c.width=Math.max(1,Math.floor(c.width*.82));c.height=Math.max(1,Math.floor(c.height*.82));
   }throw Error('large');
  }finally{URL.revokeObjectURL(u)}
 }
 async function show(force=false){
  const route=window.familyRoute();if(!force&&route===lastRoute&&document.querySelector('#profile-media'))return;
  if(!force&&route===lastRoute&&!route.startsWith('tree/'))return;
  lastRoute=route;const seq=++serial;document.querySelector('#profile-media')?.remove();
  const m=route.match(/^tree\/([A-Za-z0-9_]+)$/);if(!m||!Object.hasOwn(ppl,m[1]))return;
  const id=m[1];const box=document.createElement('section');box.id='profile-media';box.className='panel';box.style.cssText='margin-top:24px;display:grid;gap:12px';
  const h=document.createElement('h2');h.textContent='תמונת פרופיל';box.append(h);
  const status=document.createElement('p');status.setAttribute('role','status');status.textContent='טוענים תמונה…';box.append(status);main.append(box);
  try{
   const r=await call('get',id);if(seq!==serial||!box.isConnected)return;
   status.textContent=r.photo?'תמונה שהועלתה לארכיון.':'עדיין לא הועלתה תמונה.';
   if(r.photo){const im=document.createElement('img');im.alt='תמונת פרופיל';im.src='data:image/jpeg;base64,'+r.photo;im.style.cssText='width:min(100%,260px);max-height:360px;object-fit:contain;border-radius:12px';box.append(im)}
   if(r.can_edit){
    const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.hidden=true;box.append(inp);
    box.append(button(r.photo?'החלפת תמונה':'העלאת תמונה שלי',()=>inp.click()));
    inp.onchange=async()=>{if(!inp.files[0])return;status.textContent='מעלה תמונה…';try{const data=await compress(inp.files[0]);await call('save',id,data);await show(true)}catch(e){status.textContent='ההעלאה לא הצליחה. נסו תמונה אחרת.'}};
    if(r.photo)box.append(button('הסרת תמונה',async()=>{if(!confirm('להסיר את תמונת הפרופיל?'))return;try{await call('delete',id);await show(true)}catch{status.textContent='ההסרה לא הצליחה.'}}));
   }
   if(r.admin&&r.iran&&cfg.branchKey){
    const area=document.createElement('div');area.style.cssText='display:grid;gap:8px';box.append(area);
    area.append(button('יצירת קישור אישי להעלאת תמונה',async()=>{
     if(!confirm('יצירת קישור חדש מבטלת קישור עריכה קודם לאדם זה. להמשיך?'))return;
     try{
      const out=await call('issue',id);
      const u=new URL(location.origin+location.pathname);u.search='?scope=iran';u.hash='open='+cfg.branchKey+'&edit='+out.token+'&view=tree/'+id;
      area.querySelector('textarea')?.remove();const t=document.createElement('textarea');t.readOnly=true;t.value=u.href;t.style.cssText='width:100%;min-height:90px;direction:ltr';area.append(t);t.select();
      try{await navigator.clipboard.writeText(u.href);status.textContent='קישור אישי הועתק. יש לשלוח רק לבעל הפרופיל.'}catch{status.textContent='העתיקו את הקישור ושלחו רק לבעל הפרופיל.'}
     }catch{status.textContent='לא ניתן ליצור קישור.'}
    }));
    area.append(button('ביטול הרשאת העלאה אישית',async()=>{if(!confirm('לבטל את הקישור האישי?'))return;try{await call('revoke',id);area.querySelector('textarea')?.remove();status.textContent='ההרשאה בוטלה.'}catch{status.textContent='הביטול לא הצליח.'}}));
   }
  }catch{if(seq===serial)status.textContent='לא ניתן לטעון את תמונות הפרופיל כעת.'}
 }
 window.addEventListener('hashchange',()=>show());
 show();
})();
