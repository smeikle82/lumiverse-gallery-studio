const PAGE = 100;
const LIMIT = 100000;
const textId = v => typeof v === 'string' && v.trim() ? v : null;
const errType = e => e && e.name ? String(e.name) : 'Error';
const errorDetail = e => ({type:errType(e),message:String(e?.message ?? e ?? 'Unknown error').slice(0,1000)});
function responseShape(p) {
  return {kind:p===null?'null':Array.isArray(p)?'array':typeof p,keys:p&&typeof p==='object'&&!Array.isArray(p)?Object.keys(p).slice(0,30):[],dataType:Array.isArray(p?.data)?'array':typeof p?.data,totalType:typeof p?.total};
}
async function pages(list, progress) {
  const records = new Map();
  let offset = 0, expected = null, latest = null, reason = null, duplicates = 0;
  while (offset < LIMIT) {
    const page = await list({limit: PAGE, offset});
    if (!page || !Array.isArray(page.data) || !Number.isFinite(page.total)) throw new Error('Unexpected list response: '+JSON.stringify(responseShape(page)));
    if (expected === null) expected = page.total;
    latest = page.total;
    for (const row of page.data) {
      if (!textId(row.id)) throw new Error('Missing row id');
      if (records.has(row.id)) duplicates++;
      records.set(row.id, row);
    }
    offset += page.data.length;
    progress(records.size, latest);
    if (offset >= latest) break;
    if (!page.data.length) { reason = 'empty page before total'; break; }
  }
  if (offset >= LIMIT && offset < latest) reason = 'audit safety limit';
  if (expected !== latest || records.size !== latest || duplicates) reason = reason || 'list changed or pagination inconsistent';
  return {rows: [...records.values()], audit: {initialTotal: expected, finalTotal: latest, uniqueRows: records.size, duplicates, complete: !reason, reason}};
}
function attachmentMatches(value, ids, urls, found) {
  if (typeof value === 'string') {
    if (ids.has(value)) found.add(value);
    else if (urls.has(value)) found.add(urls.get(value));
    else {
      const m = value.match(/^\/api\/v1\/images\/([^/?#]+)(?:[/?#]|$)/);
      if (m && ids.has(m[1])) found.add(m[1]);
    }
  } else if (Array.isArray(value)) {
    for (const child of value) attachmentMatches(child, ids, urls, found);
  } else if (value && typeof value === 'object') {
    for (const child of Object.values(value)) attachmentMatches(child, ids, urls, found);
  }
}
const FILE='library-v1.json';
const SECTION_KEYS=['Library','Chats','Archived chats','Characters','Collections'];
function sectionPrefs(s){return Object.fromEntries(SECTION_KEYS.filter(k=>s?.collapsedSections?.[k]===true).map(k=>[k,true]));}
const blank=()=>({version:1,favorites:[],collections:[],manual:[],manualCharacters:[],history:[],chats:[]});
const userQueue=new Map();
const cache=new Map();
const deletePlans=new Map();
const planKey=(u,f)=>JSON.stringify([u,f||null]);
const nameOf=(s,fallback)=>typeof s==='string'&&s.trim()?s.trim().slice(0,160):fallback;
const safeName=s=>nameOf(s,'image').replace(/[^a-zA-Z0-9._-]/g,'_').replace(/^\.+/,'_').slice(0,100);
async function load(userId){const s=await spindle.userStorage.getJson(FILE,{userId,fallback:blank()});if(s?.version!==1||['favorites','collections','manual','history','chats'].some(k=>!Array.isArray(s[k])))throw new Error('Invalid gallery storage; existing data was not overwritten.');if(s.manualCharacters===undefined)s.manualCharacters=[];if(!Array.isArray(s.manualCharacters)||s.manualCharacters.some(row=>!Array.isArray(row)||row.length!==2||!textId(row[0])||(row[1]!==null&&!textId(row[1]))))throw new Error('Invalid character assignment storage; existing data was not overwritten.');return s;}
async function save(s,userId){await spindle.userStorage.setJson(FILE,s,{userId});}
async function listAll(fn,send,label){const x=await pages(fn,(n,t)=>send('progress',{stage:`${label}: ${n}/${t}`}));if(!x.audit.complete)throw new Error(`${label} changed during scan; refresh to retry.`);return x.rows;}
function publicImage(a){return {id:a.id,name:nameOf(a.original_filename,a.id),mime:a.mime_type,width:a.width,height:a.height,created:a.created_at||0,url:a.url,nativeChat:textId(a.owner_chat_id),character:textId(a.owner_character_id)};}
function effective(a,manual,history,live){if(manual.has(a.id))return {chat:manual.get(a.id),source:'manual'};if(a.nativeChat)return {chat:a.nativeChat,source:live.has(a.nativeChat)?'native':'archived'};const h=history.get(a.id);return h?{chat:h.chat,source:live.has(h.chat)?h.source:'archived'}:{chat:null,source:'unassigned'};}
function nativeCharacterIds(a,c){return [...new Set([a.character,...(c.characterRefs?.get(a.id)||[])].filter(Boolean))];}
function snapshot(c,s){
 const live=new Set(c.chats.map(x=>x.id)),manual=new Map(s.manual),history=new Map(s.history),manualCharacters=new Map(s.manualCharacters);
 const images=c.images.map(a=>{
  const native=nativeCharacterIds(a,c),overridden=manualCharacters.has(a.id),assigned=manualCharacters.get(a.id);
  return {...a,...effective(a,manual,history,live),characterIds:overridden?(assigned?[assigned]:[]):native,nativeCharacterIds:native,characterSource:overridden?'manual':'automatic'};
 });
 const used=new Set(images.map(a=>a.chat).filter(Boolean));const archived=s.chats.filter(x=>!live.has(x.id)&&used.has(x.id));for(const id of used)if(!live.has(id)&&!archived.some(x=>x.id===id))archived.push({id,name:'Unknown chat '+id.slice(0,8)});
 // Retain the override if its character is temporarily unavailable or deleted.
 const characters=[...c.characters],known=new Set(characters.map(x=>x.id));
 for(const a of images)for(const id of a.characterIds)if(!known.has(id)){characters.push({id,name:'Unknown character '+id.slice(0,8),unavailable:true});known.add(id);}
 return {images,collapsedSections:sectionPrefs(s),chats:c.chats,archived,characters,active:c.active,favorites:s.favorites,collections:s.collections,warnings:c.warnings,canExport:typeof spindle.files?.create==='function'&&typeof spindle.archives?.create==='function'};
}
async function readActive(userId,warnings){
 try{return textId((await spindle.chats.getActive(userId))?.id);}
 catch(e){warnings.push('Current chat unavailable: '+errorDetail(e).message);return null;}
}
async function refresh(userId,s,deep,send){
 const before=JSON.stringify(s);
 const images=(await listAll(o=>spindle.images.list({...o,userId,onlyOwned:false,specificity:'sm'}),send,'Images')).filter(a=>String(a.mime_type).startsWith('image/')).map(publicImage);
 const chats=(await listAll(o=>spindle.chats.list({...o,userId}),send,'Chats')).map(c=>({id:c.id,name:nameOf(c.name,'Untitled chat')}));
 const live=new Set(chats.map(c=>c.id)), ids=new Set(images.map(a=>a.id)), urls=new Map(images.map(a=>[a.url,a.id]));const warnings=[];
 let characters=[],characterComplete=true;const characterRefs=new Map();
 try{characters=(await listAll(o=>spindle.characters.list({...o,userId,includeSystem:true}),send,'Characters')).map(c=>({id:c.id,name:nameOf(c.name,'Unnamed character')}));}
 catch(e){characterComplete=false;warnings.push('Character names unavailable: '+errorDetail(e).message);}
 // Ownership tags are not the same thing as links in a character's native gallery.
 if(typeof spindle.characters.getGallery!=='function'){characterComplete=false;warnings.push('Character gallery reference checks unavailable on this host.');}
 else {
  for(let i=0;i<characters.length;i++){
   const char=characters[i];send('progress',{stage:`Checking character galleries: ${i+1}/${characters.length}`});
   try{
    const rows=await spindle.characters.getGallery(char.id,userId);if(!Array.isArray(rows)||rows.some(row=>!textId(row?.image_id)))throw new Error('Unexpected character gallery response');
    for(const row of rows){if(!ids.has(row.image_id))continue;if(!characterRefs.has(row.image_id))characterRefs.set(row.image_id,new Set());characterRefs.get(row.image_id).add(char.id);}
   }catch(e){characterComplete=false;warnings.push('Character gallery scan incomplete: '+char.name+': '+errorDetail(e).message);}
  }
 }
 for(const id of new Set(images.map(a=>a.character).filter(Boolean)))if(!characters.some(c=>c.id===id))characters.push({id,name:'Unknown character '+id.slice(0,8),unavailable:true});
 const activeId=await readActive(userId,warnings),active=live.has(activeId)?activeId:null;
 const hist=new Map(s.history),names=new Map(s.chats.map(c=>[c.id,c]));for(const c of chats)names.set(c.id,c);
 const refs=new Map();let complete=true;
 if(deep){for(let i=0;i<chats.length;i++){send('progress',{stage:`Checking attachments: ${i+1}/${chats.length}`});try{const rows=await spindle.chat.getMessages(chats[i].id,{userId,light:true,includeExtra:true});if(!Array.isArray(rows))throw new Error('Unexpected message response');for(const m of rows){const found=new Set();attachmentMatches(m.extra?.attachments,ids,urls,found);for(const id of found){if(!refs.has(id))refs.set(id,new Set());refs.get(id).add(chats[i].id);}}}catch(e){complete=false;warnings.push('Attachment scan incomplete: '+errorDetail(e).message);}}}
 for(const a of images){
  const prior=hist.get(a.id);
  if(a.nativeChat){hist.set(a.id,{chat:a.nativeChat,source:'native'});continue;}
  if(deep&&complete){
   const r=refs.get(a.id);
   if(r?.size===1)hist.set(a.id,{chat:[...r][0],source:'recovered'});
   else if(r?.size>1||(prior&&live.has(prior.chat)))hist.delete(a.id);
  }
 }
 // Only a successful, complete image inventory may remove records for missing assets.
 s.history=[...hist];s.chats=[...names.values()];pruneMissing(s,ids);
 if(JSON.stringify(s)!==before)await save(s,userId);
 const c={images,chats,characters,active,warnings,refs,attachmentComplete:deep&&complete,characterRefs,characterComplete};cache.set(userId,c);return c;
}
async function refreshMode(userId,s,mode,send){
 const c=cache.get(userId);
 if(!c||mode==='deep')return refresh(userId,s,true,send);
 if(mode==='active'){
  const warnings=c.warnings.filter(w=>!w.startsWith('Current chat unavailable'));
  let active=await readActive(userId,warnings);
  if(warnings.some(w=>w.startsWith('Current chat unavailable')))active=c.active;
  if(!active||c.chats.some(chat=>chat.id===active)){
   const next={...c,active,warnings};cache.set(userId,next);return next;
  }
  // A just-created chat may not be in the cached list yet.
 }
 return refresh(userId,s,false,send);
}
function requireIds(p,c){if(!Array.isArray(p.ids)||p.ids.length>100000)throw new Error('Invalid selection');const valid=new Set(c.images.map(a=>a.id));const ids=[...new Set(p.ids)];if(!ids.length||ids.some(id=>!valid.has(id)))throw new Error('Selection is empty or stale; refresh first.');return ids;}
// Only this explicitly confirmed route may invoke native image deletion.
function deletionRisk(ids,c){const set=new Set(ids),live=new Set(c.chats.map(x=>x.id));let chat=0,character=0;const linked=[];for(const a of c.images){if(!set.has(a.id))continue;const chats=new Set(c.refs?.get(a.id)||[]),chars=nativeCharacterIds(a,c);if(live.has(a.nativeChat))chats.add(a.nativeChat);if(chats.size)chat++;if(chars.length)character++;for(const id of chats)linked.push(JSON.stringify([a.id,'chat',id]));for(const id of chars)linked.push(JSON.stringify([a.id,'character',id]));}return {chat,character,linked,uncertain:!c.attachmentComplete||!c.characterComplete};}
function pruneMissing(s,present){s.favorites=s.favorites.filter(id=>present.has(id));for(const col of s.collections)col.ids=col.ids.filter(id=>present.has(id));s.manual=s.manual.filter(([id])=>present.has(id));s.manualCharacters=s.manualCharacters.filter(([id])=>present.has(id));s.history=s.history.filter(([id])=>present.has(id));}
async function prepareDeletion(p,c,userId,frontendSessionId,send){
 if(typeof spindle.images.deleteMany!=='function')throw new Error('Native bulk deletion is unavailable on this host.');
 deletePlans.delete(planKey(userId,frontendSessionId));const ids=requireIds(p,c);const s=await load(userId);const fresh=await refresh(userId,s,true,send);requireIds({ids},fresh);
 const risk=deletionRisk(ids,fresh),key=planKey(userId,frontendSessionId);for(const [k,v] of deletePlans)if(v.expires<Date.now())deletePlans.delete(k);
 const plan={id:p.requestId,ids,risk,expires:Date.now()+120000};deletePlans.set(key,plan);const byId=new Map(fresh.images.map(a=>[a.id,a]));const preview=ids.slice(0,12).map(id=>{const a=byId.get(id);return {id,name:a.name,url:a.url};});send('delete_plan',{planId:plan.id,count:ids.length,preview,risk:{chat:risk.chat,character:risk.character,uncertain:risk.uncertain}});
}
async function commitDeletion(p,userId,frontendSessionId,send){
 const key=planKey(userId,frontendSessionId),plan=deletePlans.get(key);deletePlans.delete(key);
 if(!plan||plan.id!==p.planId||plan.expires<Date.now()||p.confirmed!==true)throw new Error('Deletion confirmation expired or invalid. Select images again.');
 const strong=plan.risk.chat||plan.risk.character||plan.risk.uncertain;
 if(strong&&p.phrase!=='DELETE '+plan.ids.length)throw new Error('Typed confirmation does not match.');
 const s=await load(userId),fresh=await refresh(userId,s,true,send);requireIds({ids:plan.ids},fresh);
 const now=deletionRisk(plan.ids,fresh),known=new Set(plan.risk.linked);if(now.linked.some(x=>!known.has(x))||(now.uncertain&&!plan.risk.uncertain))throw new Error('Image reference status changed. Review the selection and confirm again.');
 let reported=0,operationError=null;const ids=plan.ids;
 try{for(let i=0;i<ids.length;i+=100){send('progress',{stage:`Deleting images: ${i}/${ids.length}`});const n=await spindle.images.deleteMany(ids.slice(i,i+100),{userId});if(!Number.isInteger(n)||n<0||n>Math.min(100,ids.length-i))throw new Error('Unexpected native delete result');reported+=n;}}catch(e){operationError=errorDetail(e).message;}
 // Counts alone cannot identify which records disappeared. Re-read inventory, even after a thrown deletion.
 let remaining;try{remaining=(await listAll(o=>spindle.images.list({...o,userId,onlyOwned:false,specificity:'sm'}),send,'Verifying deletion')).filter(a=>String(a.mime_type).startsWith('image/')).map(publicImage);}catch(e){cache.delete(userId);send('delete_unverified',{reported,message:'Deletion may have occurred; verification failed. Refresh before taking further action. '+errorDetail(e).message});return;}
 const present=new Set(remaining.map(a=>a.id)),gone=ids.filter(id=>!present.has(id)),still=ids.filter(id=>present.has(id));pruneMissing(s,present);let storageError=null;try{await save(s,userId);}catch(e){storageError=errorDetail(e).message;}
 fresh.images=remaining;cache.set(userId,fresh);send('deleted',{data:snapshot(fresh,s),requested:ids.length,reported,removed:gone.length,remaining:still.length,remainingIds:still,operationError,storageError});
}
async function exportFiles(p,c,userId,send){const ids=requireIds(p,c);if(ids.length>100)throw new Error('Select at most 100 images per ZIP.');if(!spindle.files?.create||!spindle.archives?.create)throw new Error('File transfers unavailable on this host.');const files=[], entries=[],failed=[];let total=0;const map=new Map(c.images.map(a=>[a.id,a]));try{for(let i=0;i<ids.length;i++){send('progress',{stage:`Preparing originals: ${i+1}/${ids.length}`});const a=map.get(ids[i]);let file;try{const bytes=await spindle.images.readBinary(a.id,userId);if(!bytes?.byteLength)throw new Error('Empty file');if(total+bytes.byteLength>512*1024*1024)throw new Error('512 MiB export limit reached');const name=`${i+1}-${safeName(a.name)}`;file=await spindle.files.create({userId,fileName:name,size:bytes.byteLength,mimeType:a.mime});files.push(file.fileId);let off=0;while(off<bytes.byteLength)off=await spindle.files.writeChunk(file.fileId,off,bytes.subarray(off,off+1048576),userId);await spindle.files.finish(file.fileId,userId);entries.push({name,source:{fileId:file.fileId},store:true});total+=bytes.byteLength;}catch(e){failed.push({name:a.name,error:errorDetail(e).message});}}
 if(!entries.length)throw new Error('No originals could be exported: '+(failed[0]?.error||''));const out=await spindle.archives.create(entries,{userId,fileName:'Gallery-Studio.zip',maxBytes:total+1048576});return {fileId:out.fileId,count:entries.length,failed};}finally{for(const id of files)try{await spindle.files.delete(id,userId);}catch(e){spindle.log.warn('Gallery Studio temporary file cleanup failed');}}}
spindle.onFrontendMessage((p,userId,frontendSessionId)=>{if(!p||typeof p.type!=='string'||!p.type.startsWith('gs_')||typeof p.requestId!=='string'||!textId(userId))return;const send=(kind,data)=>{const msg={type:'gs_'+kind,requestId:p.requestId,...data};if(frontendSessionId)spindle.sendToFrontend(msg,userId,{frontendSessionId});else spindle.sendToFrontend(msg,userId);};
 const task=async()=>{try{if(p.type==='gs_view'){const a=await spindle.images.get(p.id,{userId,onlyOwned:false,specificity:'full'});if(!a?.url)throw new Error('Image unavailable');send('view',{id:a.id,url:a.url});return;}
 if(p.type==='gs_refresh'){const s=await load(userId);const mode=p.mode??(p.deep===false?'inventory':'deep');if(!['active','inventory','deep'].includes(mode))throw new Error('Invalid refresh mode');const c=await refreshMode(userId,s,mode,send);send('state',{data:snapshot(c,s)});return;}
 if(p.type==='gs_delete_commit'){await commitDeletion(p,userId,frontendSessionId,send);return;}
 if(p.type==='gs_section_preference'){if(!SECTION_KEYS.includes(p.section)||typeof p.collapsed!=='boolean')throw new Error('Invalid gallery section preference');const s=await load(userId),prefs=sectionPrefs(s);if(p.collapsed)prefs[p.section]=true;else delete prefs[p.section];s.collapsedSections=prefs;await save(s,userId);send('section_saved',{section:p.section,collapsed:p.collapsed});return;}
 const c=cache.get(userId);if(!c)throw new Error('Load gallery first.');if(p.type==='gs_delete_prepare'){await prepareDeletion(p,c,userId,frontendSessionId,send);return;}if(p.type==='gs_export'){send('export',await exportFiles(p,c,userId,send));return;}
 const s=await load(userId);if(p.type==='gs_favorite'){const ids=requireIds(p,c),set=new Set(s.favorites);for(const id of ids)p.value?set.add(id):set.delete(id);s.favorites=[...set];}
 else if(p.type==='gs_create'){const name=nameOf(p.name,'');if(!name)throw new Error('Collection name required');if(s.collections.some(x=>x.name.toLowerCase()===name.toLowerCase()))throw new Error('Collection already exists');let id='col-'+Date.now()+'-'+s.collections.length;while(s.collections.some(x=>x.id===id))id+='x';s.collections.push({id,name,ids:[]});}
 else if(p.type==='gs_collection'){const col=s.collections.find(x=>x.id===p.collection);if(!col)throw new Error('Collection not found');if(p.action==='delete')s.collections=s.collections.filter(x=>x!==col);else if(p.action==='rename'){const name=nameOf(p.name,'');if(!name||s.collections.some(x=>x!==col&&x.name.toLowerCase()===name.toLowerCase()))throw new Error('Choose a unique collection name');col.name=name;}else if(['add','remove'].includes(p.action)){const set=new Set(col.ids);for(const id of requireIds(p,c))p.action==='add'?set.add(id):set.delete(id);col.ids=[...set];}else throw new Error('Unknown collection action');}
 else if(p.type==='gs_assign'){const ids=requireIds(p,c),map=new Map(s.manual);if(p.chat!==null&&p.chat!=='auto'&&![...c.chats,...s.chats].some(x=>x.id===p.chat))throw new Error('Unknown chat');for(const id of ids)p.chat==='auto'?map.delete(id):map.set(id,p.chat);s.manual=[...map];}
 // Manual character assignment changes only Gallery Studio metadata. Native references remain the source of deletion warnings.
 else if(p.type==='gs_assign_character'){const ids=requireIds(p,c),map=new Map(s.manualCharacters);if(p.character!==null&&p.character!=='auto'&&!c.characters.some(x=>x.id===p.character&&!x.unavailable))throw new Error('Unknown or unavailable character; refresh first.');for(const id of ids)p.character==='auto'?map.delete(id):map.set(id,p.character);s.manualCharacters=[...map];}
 else throw new Error('Unknown request');await save(s,userId);send('state',{data:snapshot(c,s)});
 }catch(e){send('error',{message:errorDetail(e).message});spindle.log.warn('Gallery Studio '+p.type+': '+errorDetail(e).type);}};
 const next=(userQueue.get(userId)||Promise.resolve()).then(task);userQueue.set(userId,next);next.finally(()=>{if(userQueue.get(userId)===next)userQueue.delete(userId);});return next;
});
spindle.log.info('Gallery Studio v0.1.4 ready.');
