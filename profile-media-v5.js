(()=>{
 'use strict';
 const cfg=window.shorashimMediaConfig;if(!cfg)return;
 const base='https://pqschgwcokzxeksycuhw.supabase.co/rest/v1/rpc/',key='sb_publishable_71mtx-KcMNWzkXYKm-2EaQ_zMl7j-br';
 const inBranch=new URLSearchParams(location.search).get('scope')==='iran';
 const main=document.getElementById('main');if(!main)return;
 const make=(tag,text,cls)=>{const x=document.createElement(tag);if(text)x.textContent=text;if(cls)x.className=cls;return x};
 const button=(text,run)=>{const b=make('button',text,'btn');b.type='button';b.onclick=run;return b};
 const actorKey='shorashim-photo-actor-iran-v1',browserKey='shorashim-photo-browser-v1';
 let actor='',browser='',serial=0,lastRoute='';
 try{const a=localStorage.getItem(actorKey);if(a&&Object.hasOwn(ppl,a))actor=a;
  browser=localStorage.getItem(browserKey)||'';
  if(!/^[A-Za-z0-9_-]{43}$/.test(browser)){browser=btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');localStorage.setItem(browserKey,browser)}
 }catch{browser=''}
 function choose(id){actor=Object.hasOwn(ppl,id)?id:'';try{localStorage.setItem(actorKey,actor)}catch{}}
 async function rpc(name,data){
  const r=await fetch(base+name,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(data),cache:'no-store',referrerPolicy:'no-referrer'});
  if(!r.ok)throw Error('request');return r.json();
 }
 function gallery(op,id,extra={}){return rpc('shorashim_gallery',{op,view_token:cfg.viewToken,person_id:id,actor_id:inBranch?actor:null,browser_token:browser||null,admin_token:cfg.branchKey?cfg.editToken:null,...extra})}
 function legacy(id){return rpc('shorashim_photo',{op:'get',view_token:cfg.viewToken,person_id:id})}
 function panel(){const b=make('section','','panel');b.style.cssText='margin:16px 0;padding:16px;display:grid;gap:12px';return b}
 function selection(box){
  box.append(make('h2','העלאת תמונות למשפחה'),make('p','בחרו את שמכם, למי שייכת התמונה, ואז הוסיפו אותה. אין צורך בהרשמה.'));
  const identity=make('div');identity.style.cssText='display:grid;gap:8px';
  identity.append(make('h3','1. מי מעלה את התמונה?'));
  if(actor){
   const row=make('div');row.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap';
   row.append(make('strong',personLabel(ppl[actor])),button('שינוי שם',()=>{choose('');show(true);document.getElementById('photo-name-search')?.focus()}));identity.append(row);
  }else{
   const label=make('label','חפשו ובחרו את שמכם');label.htmlFor='photo-name-search';
   const input=make('input');input.type='search';input.id='photo-name-search';input.placeholder='הקלידו שם או שם הורה…';input.autocomplete='off';input.style.cssText='width:100%;min-width:0;box-sizing:border-box';
   const results=make('div');results.id='photo-name-results';results.style.cssText='display:grid;gap:6px;max-height:270px;overflow-y:auto';results.setAttribute('aria-label','תוצאות חיפוש');
   const hint=make('small');hint.setAttribute('role','status');
   const clean=v=>v.normalize('NFKD').replace(/[\u0591-\u05C7]/g,'').toLocaleLowerCase('he').trim();
   const candidates=Object.values(ppl).map(p=>({p,label:personLabel(p),name:clean(p.name)}));
   const selectPerson=id=>{choose(id);show(true);document.getElementById('photo-upload-target')?.focus()};
   let matches=[];
   function search(){
    results.replaceChildren();const q=clean(input.value);if(!q){hint.textContent='התחילו להקליד – השמות המתאימים יופיעו כאן.';matches=[];return}
    const words=q.split(/\s+/);matches=candidates.filter(x=>words.every(w=>clean(x.label).includes(w))).sort((a,b)=>Number(b.name===q)-Number(a.name===q)||Number(b.name.startsWith(q))-Number(a.name.startsWith(q))||a.name.localeCompare(b.name,'he'));
    hint.textContent=matches.length?('בחרו את שמכם מתוך התוצאות'+(matches.length>20?' (המשיכו להקליד כדי לצמצם)':'')+'.'):'לא נמצאו שמות מתאימים.';
    for(const x of matches.slice(0,20)){const b=button(x.label,()=>selectPerson(x.p.id));b.style.cssText='text-align:right;white-space:normal;width:100%;min-height:44px;line-height:1.4;justify-content:flex-start';results.append(b)}
   }
   input.oninput=search;input.addEventListener('keydown',e=>{if(e.key==='Enter'&&matches.length===1){e.preventDefault();selectPerson(matches[0].p.id)}});
   identity.append(label,input,results,hint);search();
  }
  box.append(identity);directUpload(box);
 }
 function directUpload(box){
  const me=ppl[actor];
  const relatives=new Map(actor?[[actor,'אני']]:[]);
  for(const id of me?.mates||[])if(!isFormer(actor,id)&&ppl[id]&&!relatives.has(id))relatives.set(id,'בן/בת זוג');
  for(const id of me?.children||[])if(ppl[id]&&!relatives.has(id))relatives.set(id,'ילד/ה');
  for(const [id,path] of (actor?ancestors(actor):[]))if(id!==actor&&ppl[id]&&!relatives.has(id))relatives.set(id,path.length===2?'הורה':path.length===3?'סבא/סבתא':'דור קודם');
  if(actor==='ya'&&ppl.jy&&!relatives.has('jy'))relatives.set('jy','אב מאמץ');
  if(actor==='jy'&&ppl.ya&&!relatives.has('ya'))relatives.set('ya','בן מאומץ');
  const owner=actor;
  const section=make('div');section.style.cssText='display:grid;gap:10px;border-top:1px solid #d6d5c7;padding-top:14px';
  const label=make('label','2. למי שייכת התמונה?');label.htmlFor='photo-upload-target';
  const target=make('select');target.id='photo-upload-target';target.style.cssText='width:100%;max-width:100%;box-sizing:border-box';
  if(!actor){const placeholder=make('option','בחרו תחילה את שמכם בשלב 1');placeholder.value='';target.append(placeholder);target.disabled=true;}
  for(const [id,kind] of relatives){const o=make('option',kind+' – '+personLabel(ppl[id]));o.value=id;target.append(o)}
  const input=make('input');input.type='file';input.accept='image/*';input.hidden=true;
  const pick=button('3. בחירת תמונה מהטלפון או מהמחשב',()=>input.click());pick.className='btn primary';pick.disabled=!actor;
  const preview=make('div');preview.style.cssText='display:grid;gap:8px';
  const save=button('4. העלאת התמונה',async()=>{
   if(!owner||!target.value||!input.files[0]||save.disabled)return;
   const id=target.value,file=input.files[0];target.disabled=pick.disabled=save.disabled=true;status.textContent='מעלים תמונה של '+ppl[id].name+'…';
   try{const data=await compress(file);await gallery('add',id,{actor_id:owner,image_b64:data});input.value='';resetPreview();status.textContent='התמונה של '+ppl[id].name+' נשמרה בהצלחה!';const link=make('a','לצפייה בתמונה בכרטיס של '+ppl[id].name,'btn');link.href='#tree/'+id;preview.append(link);pick.textContent='בחירת תמונה נוספת'}
   catch{status.textContent='לא ניתן להעלות את התמונה. בדקו אם כבר יש 5 תמונות בכרטיס, או נסו תמונת JPG או PNG אחרת.'}
   finally{if(input.files[0])save.disabled=false;target.disabled=pick.disabled=false}
  });save.className='btn primary';save.disabled=true;
  const status=make('p');status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  let localUrl='';
  function resetPreview(){if(localUrl){URL.revokeObjectURL(localUrl);localUrl=''}preview.replaceChildren()}
  input.onchange=()=>{resetPreview();if(!input.files[0]){save.disabled=true;return}const f=input.files[0];localUrl=URL.createObjectURL(f);const im=make('img');im.src=localUrl;im.alt='תצוגה מקדימה של התמונה';im.style.cssText='width:100%;max-height:190px;object-fit:contain;border-radius:8px';preview.append(im);status.textContent='התמונה נבחרה. לחצו על העלאת התמונה כדי לשמור אותה.';save.disabled=false};
  target.onchange=()=>{input.value='';resetPreview();save.disabled=true;status.textContent='';pick.textContent='3. בחירת תמונה מהטלפון או מהמחשב'};
  section.append(label,target,input,pick,preview,save,status,make('small',actor?'העלו רק תמונות שיש לכם רשות לשתף עם המשפחה.':'לאחר בחירת השם שלכם, בחירת קרוב והעלאת תמונה ייפתחו כאן.'));
  box.append(section);
 }
 function banner(){
  if(!inBranch)return;document.getElementById('photo-invite-banner')?.remove();
  const b=panel();b.id='photo-invite-banner';selection(b);
  const h=main.querySelector('.heading');if(h)h.after(b);else main.prepend(b);
 }
 function adminShare(){
  const d=make('dialog');d.style.cssText='width:min(90vw,640px);padding:20px;box-sizing:border-box';document.body.append(d);
  const u=new URL(location.origin+location.pathname);u.search='?scope=iran';u.hash='open='+cfg.branchKey+'&view=people';
  const field=make('textarea');field.value=u.href;field.readOnly=true;field.style.cssText='width:100%;min-height:90px;direction:ltr;box-sizing:border-box';
  const msg=make('p');d.append(make('h2','שיתוף עם המשפחה'),make('p','הקישור המשפחתי מאפשר בחירת שם והוספת תמונות לקרובים ללא אישור. אפשר להסיר תמונה מתוך כרטיס האדם כמנהל.'),field,button('העתקת קישור משפחתי',async()=>{try{await navigator.clipboard.writeText(u.href);msg.textContent='הקישור הועתק.'}catch{field.select();msg.textContent='העתיקו את הקישור המסומן.'}}),msg,button('סגירה',()=>d.close()));d.addEventListener('close',()=>d.remove());d.showModal();
 }
 if(cfg.branchKey){const footer=document.querySelector('footer');if(footer)footer.prepend(button('קישור משפחתי להעלאת תמונות',adminShare));}
 async function compress(file){
  if(!file.type.startsWith('image/')||file.size>25*1024*1024)throw Error('file');
  const u=URL.createObjectURL(file);
  try{const im=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=u});
   const c=document.createElement('canvas'),scale=Math.min(1,750/Math.max(im.naturalWidth,im.naturalHeight));c.width=Math.max(1,Math.round(im.naturalWidth*scale));c.height=Math.max(1,Math.round(im.naturalHeight*scale));
   for(let pass=0;pass<8;pass++){const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);const b=c.toDataURL('image/jpeg',Math.max(.42,.85-pass*.07)).split(',')[1];if(b.length<=262144)return b;c.width=Math.max(1,Math.floor(c.width*.82));c.height=Math.max(1,Math.floor(c.height*.82))}
   throw Error('large');
  }finally{URL.revokeObjectURL(u)}
 }
 function picture(data,name){const im=make('img');im.alt='תמונה של '+name;im.src='data:image/jpeg;base64,'+data;im.style.cssText='width:100%;max-height:320px;object-fit:contain;border-radius:8px;display:block';return im}
 async function show(force=false){
  const route=window.familyRoute();if(!force&&route===lastRoute)return;
  lastRoute=route;const seq=++serial;document.getElementById('profile-media')?.remove();
  if(route==='people'){banner();return}
  const match=route.match(/^tree\/([A-Za-z0-9_]+)$/);if(!match||!Object.hasOwn(ppl,match[1]))return;
  const id=match[1],name=ppl[id].name;const box=panel();box.id='profile-media';box.append(make('h2','תמונות של '+name));const status=make('p','טוענים תמונות…');status.setAttribute('role','status');box.append(status);main.append(box);
  if(inBranch){if(!actor){box.append(button('זה הכרטיס שלי',()=>{choose(id);show(true)}),button('בחירת השם שלי',()=>location.hash='people'))}else{const row=make('div');row.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap';row.append(make('small','מעלה תמונות בשם '+ppl[actor].name),button('שינוי שם',()=>{choose('');location.hash='people'}));box.append(row)}}
  try{
   const [r,old]=await Promise.all([gallery('get',id),legacy(id).catch(()=>null)]);if(seq!==serial||!box.isConnected)return;
   const list=r.photos||[], grid=make('div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:12px';
   if(old?.photo){const item=make('div');item.append(picture(old.photo,name));grid.append(item)}
   for(const p of list){const item=make('div');item.style.cssText='display:grid;gap:6px;align-content:start';item.append(picture(p.image,name));if(ppl[p.actor])item.append(make('small','הועלתה בשם '+ppl[p.actor].name));
    if(p.can_delete)item.append(button('הסרת תמונה',async()=>{if(!confirm('להסיר את התמונה מארכיון המשפחה?'))return;try{await gallery('delete',id,{photo_id:p.id});await show(true)}catch{status.textContent='לא ניתן להסיר את התמונה.'}}));grid.append(item)}
   status.textContent=list.length||old?.photo?'':'עדיין לא הועלו תמונות.';if(grid.children.length)box.append(grid);
   if(r.can_add&&list.length<5){const inp=make('input');inp.type='file';inp.accept='image/*';inp.hidden=true;const add=button('הוספת תמונה',()=>inp.click());box.append(inp,add,make('small','העלו רק תמונות שיש לכם רשות לשתף עם המשפחה.'));
    inp.onchange=async()=>{if(!inp.files[0])return;add.disabled=true;status.textContent='מעלים תמונה…';try{const data=await compress(inp.files[0]);await gallery('add',id,{image_b64:data});await show(true)}catch{status.textContent='ההעלאה לא הצליחה. נסו תמונה אחרת או בדקו אם הגלריה מלאה.';add.disabled=false;inp.value=''}};
   }else if(inBranch&&actor){box.append(make('p',!browser?'יש להשתמש בדפדפן המאפשר שמירה מקומית.':r.can_add?'הגלריה מלאה (עד 5 תמונות לאדם).':'אפשר להעלות תמונות רק לכרטיס שלכם, של בני זוג, ילדים ואבות המשפחה הישירים.'))}
  }catch{if(seq===serial)status.textContent='לא ניתן לטעון את התמונות כעת. נסו לרענן.'}
 }
 window.addEventListener('hashchange',()=>show());show();
})();
