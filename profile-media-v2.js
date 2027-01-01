(()=>{
 'use strict';
 const cfg=window.shorashimMediaConfig;if(!cfg)return;
 const api='https://pqschgwcokzxeksycuhw.supabase.co/rest/v1/rpc/shorashim_photo',key='sb_publishable_71mtx-KcMNWzkXYKm-2EaQ_zMl7j-br';
 async function call(op,id,img=null){
  const res=await fetch(api,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({op,view_token:cfg.viewToken,person_id:id,edit_token:(cfg.branchKey?cfg.editToken:localClaim(id)||cfg.editToken)||null,image_b64:img}),cache:'no-store',referrerPolicy:'no-referrer'});
  if(!res.ok)throw Error('access');return res.json();
 }
 const main=document.getElementById('main');if(!main)return;
 let serial=0,lastRoute='';
 const button=(text,run)=>{let b=document.createElement('button');b.className='btn';b.textContent=text;b.onclick=run;return b};
 const inBranch=new URLSearchParams(location.search).get('scope')==='iran';
 const inviteApi='https://pqschgwcokzxeksycuhw.supabase.co/rest/v1/rpc/shorashim_invite';
 const storeKey=id=>'shorashim-photo-claim-v1:'+id;
 const validToken=t=>typeof t==='string'&&/^[A-Za-z0-9_-]{43}$/.test(t);
 function localClaim(id){try{const t=localStorage.getItem(storeKey(id));return validToken(t)?t:''}catch{return ''}}
 function makeClaim(id){
  const t=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  localStorage.setItem(storeKey(id),t);if(localClaim(id)!==t)throw Error('storage');return t;
 }
 async function invite(op,{id=null,token=null,note=null,ids=null}={}){
  const res=await fetch(inviteApi,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify({op,view_token:cfg.viewToken,person_id:id,request_token:token,admin_token:cfg.branchKey?cfg.editToken:null,request_note:note,request_ids:ids}),cache:'no-store',referrerPolicy:'no-referrer'});
  if(!res.ok)throw Error('invitation');return res.json();
 }
 const make=(tag,text,cls)=>{const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el};
 function inviteBanner(){
  if(!inBranch||document.getElementById('photo-invite-banner'))return;
  const b=make('section','','panel');b.id='photo-invite-banner';b.style.cssText='margin:12px 0;padding:16px';
  b.append(make('h2','העלאת תמונה אישית'),make('p','חפשו ובחרו את הכרטיס שלכם. בכרטיס לחצו על בקשת הרשאה להעלאת תמונה. לאחר אישור, חזרו לאותו הכרטיס מאותו דפדפן.'));
  const heading=main.querySelector('.heading');if(heading)heading.after(b);else main.prepend(b);
 }
 async function appendRequest(box,id,status,seq){
  if(!inBranch||!box.isConnected)return;
  let t=localClaim(id),state='none';
  if(t){try{state=(await invite('status',{id,token:t})).status}catch{if(seq===serial)box.append(make('p','לא ניתן לבדוק את מצב הבקשה כרגע. נסו לרענן.'));return}}
  if(seq!==serial||!box.isConnected)return;
  const a=make('div');a.style.cssText='display:grid;gap:8px';
  if(state==='pending'){
   a.append(make('p','הבקשה ממתינה לאישור מנהל האתר. חזרו לאותו הכרטיס מאותו דפדפן לאחר האישור.', 'notice'),button('בדיקת סטטוס',()=>show(true)));
  }else if(state==='approved'){
   a.append(make('p','הבקשה אושרה. רעננו את הכרטיס כדי להעלות תמונה.'),button('רענון',()=>show(true)));
  }else{
   if(state==='rejected')a.append(make('p','הבקשה לא אושרה. אפשר לפנות למנהל האתר ולשלוח בקשה חדשה.'));
   if(state==='expired')a.append(make('p','תוקף הבקשה פג. ניתן לשלוח בקשה חדשה.'));
   if(state==='revoked')a.append(make('p','הרשאת ההעלאה בוטלה. ניתן לבקש הרשאה מחדש.'));
   const btn=button('בקשת הרשאה להעלאת תמונה',()=>{
    btn.remove();a.append(make('p','אני מבקש/ת הרשאה עבור הכרטיס של '+ppl[id].name+'. אין צורך להזין מספר זהות או מידע רגיש.'));
    const label=make('label','איך מנהל האתר יזהה אותך? (לדוגמה, השם שלך בוואטסאפ)');const input=make('input');input.type='text';input.maxLength=120;input.placeholder='שם לזיהוי';input.autocomplete='name';input.id='photo-claim-identification';label.htmlFor=input.id;
    const submit=button('שליחת בקשה',async()=>{
     const note=input.value.trim();if(!note){status.textContent='יש להזין שם לזיהוי.';input.focus();return}
     if(!confirm('אני מבקש/ת הרשאה לתמונה בכרטיס שלי: '+ppl[id].name+'. להמשיך?'))return;
     submit.disabled=true;status.textContent='שולחים בקשה…';
     try{const token=makeClaim(id);await invite('request',{id,token,note});await show(true)}catch(e){status.textContent='לא ניתן לשלוח את הבקשה. ודאו שאתם בדפדפן רגיל, ולא בגלישה פרטית, ונסו שוב.';submit.disabled=false;}
    });a.append(label,input,submit);input.focus();
   });a.append(btn);
  }
  box.append(a);
 }
 let adminDialog=null;
 async function openAdmin(){
  if(!cfg.branchKey)return;
  if(!adminDialog){adminDialog=make('dialog');adminDialog.id='photo-invite-admin';adminDialog.style.cssText='width:min(95vw,760px);max-height:90vh;overflow:auto;padding:22px;box-sizing:border-box';document.body.append(adminDialog)}
  adminDialog.innerHTML='';const close=button('סגירה',()=>adminDialog.close());
  const header=make('div');header.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:8px';header.append(make('h2','ניהול הרשאות תמונות'),close);adminDialog.append(header);
  const share=make('section','','panel');share.style.cssText='padding:14px;margin:12px 0';share.append(make('h3','קישור אחד לכל המשפחה'),make('p','שתפו רק את הקישור המשפחתי. הוא מאפשר לבני המשפחה להגיש בקשה אישית, ואינו כולל הרשאת מנהל.'));
  const u=new URL(location.origin+location.pathname);u.search='?scope=iran';u.hash='open='+cfg.branchKey+'&view=people';
  const shareField=make('textarea');shareField.readOnly=true;shareField.value=u.href;shareField.style.cssText='width:100%;min-height:75px;direction:ltr;box-sizing:border-box';share.append(shareField,button('העתקת קישור משפחתי',async()=>{try{await navigator.clipboard.writeText(u.href);copyStatus.textContent='הקישור הועתק.'}catch{shareField.select();copyStatus.textContent='העתיקו את הקישור המסומן.'}}));const copyStatus=make('p');copyStatus.setAttribute('role','status');share.append(copyStatus);adminDialog.append(share);
  const list=make('div'),msg=make('p','טוענים בקשות…');msg.setAttribute('role','status');adminDialog.append(msg,list);if(!adminDialog.open)adminDialog.showModal();
  let rows=[];
  try{rows=(await invite('list')).requests||[]}catch{msg.textContent='לא ניתן לטעון בקשות. בדקו שהתחברתם כמנהל.';return}
  if(!adminDialog.open)return;
  msg.textContent=rows.length?'ממתינות '+rows.length+' בקשות. יש לוודא שמגיש הבקשה הוא בעל הפרופיל לפני אישור.':'אין בקשות ממתינות כרגע.';
  if(!rows.length){list.append(button('רענון',openAdmin));return}
  const counts=new Map();for(const r of rows)counts.set(r.person_id,(counts.get(r.person_id)||0)+1);
  const checks=[],actions=make('div');actions.style.cssText='display:flex;gap:8px;flex-wrap:wrap;margin:12px 0';
  const selected=()=>checks.filter(c=>c.input.checked);
  const selectAll=button('סימון כל הבקשות ללא כפילות',()=>{for(const c of checks)c.input.checked=counts.get(c.r.person_id)===1&&!c.r.existing_editor;});
  const approve=button('אישור המסומנות',()=>decide('approve'));const reject=button('דחיית המסומנות',()=>decide('reject'));actions.append(selectAll,approve,reject,button('רענון',openAdmin));list.append(actions);
  const entries=make('div');entries.style.cssText='display:grid;gap:8px';
  for(const r of rows){const card=make('label','','panel');card.style.cssText='display:flex;align-items:flex-start;gap:10px;padding:12px;cursor:pointer';const inp=make('input');inp.type='checkbox';inp.style.cssText='width:20px;min-width:20px;height:20px;accent-color:#183f35';const content=make('div');content.style.cssText='flex:1;min-width:0;overflow-wrap:anywhere';
   const p=ppl[r.person_id];content.append(make('strong',p?personLabel(p):'פרופיל לא מזוהה'),make('p','זיהוי מבקש/ת: '+r.note),make('small',new Date(r.created_at).toLocaleString('he-IL')));
   if(r.existing_editor)content.append(make('p','קיימת הרשאת עריכה. אישור יחליף אותה.','notice'));
   if(counts.get(r.person_id)>1)content.append(make('p','יותר מבקשה אחת לאדם זה; יש לבדוק ולבחור אחת בלבד.','notice'));
   inp.onchange=()=>{if(inp.checked)for(const c of checks)if(c.r.person_id===r.person_id&&c.input!==inp)c.input.checked=false};checks.push({r,input:inp});card.append(inp,content);entries.append(card);
  }list.append(entries);
  async function decide(op){const chosen=selected();if(!chosen.length){msg.textContent='לא סומנה בקשה.';return}
   const what=op==='approve'?'לאשר':'לדחות';if(!confirm('האם '+what+' '+chosen.length+' בקשות? '+(op==='approve'?'יש לאמת שכל מבקש הוא בעל הפרופיל. אישור בקשה מחליף הרשאה קודמת.':'')))return;
   approve.disabled=reject.disabled=true;msg.textContent='מעדכנים הרשאות…';
   try{await invite(op,{ids:chosen.map(c=>c.r.id)});await openAdmin()}catch{msg.textContent='העדכון לא הצליח. רעננו ובדקו את הבקשות.';approve.disabled=reject.disabled=false}
  }
 }
 if(cfg.branchKey){
  const adminButton=button('ניהול הרשאות תמונות',openAdmin);adminButton.style.cssText='margin:8px';const footer=document.querySelector('footer');if(footer)footer.insertBefore(adminButton,footer.firstChild);
  const header=document.querySelector('.bar');if(header){const b=button('ניהול תמונות',openAdmin);b.style.cssText='font-size:13px;white-space:nowrap';header.append(b)}
 }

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
  if(route==='people'){inviteBanner();return;}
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
   if(!r.can_edit&&!r.admin&&r.iran&&inBranch)await appendRequest(box,id,status,seq);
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
