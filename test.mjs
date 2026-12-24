import assert from 'node:assert/strict';
let handler, replies=[], userData=new Map(), staged=new Map(), fileSeq=0;
let chats=[{id:'c1',name:'First'},{id:'c2',name:'Second'}];
let assets=Array.from({length:205},(_,i)=>({id:'a'+i,mime_type:'image/png',original_filename:'test.png',owner_chat_id:i<140?'c1':null,owner_character_id:i===0?'p1':null,url:'/api/v1/images/a'+i+'?size=sm',created_at:i}));
function scope(u){assert.ok(['u1','u2'].includes(u));}
function page(rows,o){scope(o.userId);return {data:rows.slice(o.offset,o.offset+o.limit),total:rows.length};}
globalThis.spindle={log:{info(){},warn(){}},onFrontendMessage(fn){handler=fn},sendToFrontend(m,u,o){scope(u);assert.equal(o.frontendSessionId,'session');replies.push(m)},userStorage:{async getJson(k,o){scope(o.userId);return structuredClone(userData.get(o.userId)||o.fallback)},async setJson(k,v,o){scope(o.userId);userData.set(o.userId,structuredClone(v))}},images:{list:o=>page(assets,o),get:async(id,o)=>{scope(o.userId);return assets.some(a=>a.id===id)?{id,url:'/api/v1/images/'+id}:null},readBinary:async(id,u)=>{scope(u);if(id==='a1')throw Error('Image not found');return new Uint8Array(120)}},chats:{list:o=>page(chats,o),getActive:async u=>{scope(u);return chats[0]||null}},characters:{list:o=>page([{id:'p1',name:'Character'}],o),getGallery:async(id,u)=>{scope(u);return []}},chat:{getMessages:async(id,o)=>{scope(o.userId);return id==='c2'?[{extra:{attachments:['a141','/api/v1/images/a142','a143']}}]:[{extra:{attachments:['a143']}}]}},files:{create:async o=>{scope(o.userId);let fileId='f'+(++fileSeq);staged.set(fileId,0);return {fileId}},writeChunk:async(id,offset,bytes,u)=>{scope(u);assert.equal(staged.get(id),offset);staged.set(id,offset+bytes.length);return offset+bytes.length},finish:async(id,u)=>scope(u),delete:async(id,u)=>{scope(u);staged.delete(id)}},archives:{create:async(entries,o)=>{scope(o.userId);assert.equal(entries.length,1);assert.equal(staged.get(entries[0].source.fileId),120);return {fileId:'zip1'}}}};
await import('./dist/backend.js');
let i=0;async function call(type,p={},user='u1'){replies=[];await handler({type:'gs_'+type,requestId:'r'+(++i),...p},user,'session');let r=replies.at(-1);assert.ok(r);assert.notEqual(r.type,'gs_error',r.message);return r;}
let r=await call('refresh');assert.equal(r.data.images.length,205);assert.equal(r.data.images[141].chat,'c2');assert.equal(r.data.images[143].chat,null);assert.equal(r.data.active,'c1');assert.equal(r.data.images[0].source,'native');
r=await call('favorite',{ids:['a0'],value:true});assert.deepEqual(r.data.favorites,['a0']);r=await call('create',{name:'References'});let col=r.data.collections[0].id;r=await call('collection',{collection:col,action:'add',ids:['a0','a141']});assert.equal(r.data.collections[0].ids.length,2);
r=await call('assign',{ids:['a0'],chat:null});assert.equal(r.data.images[0].chat,null);r=await call('assign',{ids:['a0'],chat:'auto'});assert.equal(r.data.images[0].chat,'c1');
r=await call('refresh',{},'u2');assert.equal(r.data.favorites.length,0);assert.equal(r.data.collections.length,0);
chats=[{id:'c2',name:'Renamed second'}];assets=assets.map(a=>({...a,owner_chat_id:null}));r=await call('refresh');assert.equal(r.data.images[0].source,'archived');assert.equal(r.data.archived[0].name,'First');assert.equal(r.data.chats[0].name,'Renamed second');assert.deepEqual(r.data.favorites,['a0']);
r=await call('view',{id:'a0'});assert.equal(r.url,'/api/v1/images/a0');r=await call('export',{ids:['a0','a1']});assert.equal(r.count,1);assert.equal(r.failed.length,1);assert.equal(staged.size,0);
replies=[];await handler({type:'gs_assign',requestId:'bad',ids:['not-an-image'],chat:'c2'},'u1','session');assert.equal(replies.at(-1).type,'gs_error');
replies=[];await handler({type:'gs_refresh',requestId:'no-user'},undefined,'session');assert.equal(replies.length,0);
console.log('PASS: pagination, recovery/ambiguity, favorites, collections, manual override, archived chats, rename, per-user isolation, original URL, partial ZIP, invalid selection and missing user context.');
// v0.1.1 regression: only a confirmed, user/session-scoped deletion plan can delete.
let deleteCalls=[], blocked=new Set(['a1']);
spindle.images.deleteMany=async(ids,o)=>{scope(o.userId);deleteCalls.push({ids,user:o.userId});const old=assets.length;assets=assets.filter(a=>!ids.includes(a.id)||blocked.has(a.id));return old-assets.length;};
async function rejected(type,p={},u='u1',session='session'){replies=[];await handler({type:'gs_'+type,requestId:'r'+(++i),...p},u,session);assert.equal(replies.at(-1).type,'gs_error');}
r=await call('collection',{collection:col,action:'remove',ids:['a0']});assert.equal(r.data.images.length,205);assert.equal(deleteCalls.length,0);r=await call('collection',{collection:col,action:'delete'});assert.equal(r.data.images.length,205);assert.equal(deleteCalls.length,0);
await rejected('delete_commit',{planId:'fake',confirmed:true});assert.equal(deleteCalls.length,0);
r=await call('delete_prepare',{ids:['a0','a1','a141']});assert.equal(r.risk.character,1);assert.equal(r.risk.chat,1);assert.equal(deleteCalls.length,0);let planId=r.planId;
await rejected('delete_commit',{planId,confirmed:true,phrase:'DELETE 3'},'u2');assert.equal(deleteCalls.length,0);
await rejected('delete_commit',{planId,confirmed:true,phrase:'wrong'});assert.equal(deleteCalls.length,0);
r=await call('delete_prepare',{ids:['a0','a1','a141']});planId=r.planId;
r=await call('create',{name:'Delete test'});const cdel=r.data.collections.find(c=>c.name==='Delete test').id;await call('collection',{collection:cdel,action:'add',ids:['a0','a1','a141']});await call('favorite',{ids:['a1','a141'],value:true});await call('assign',{ids:['a141'],chat:null});
r=await call('delete_prepare',{ids:['a0','a1','a141']});planId=r.planId;
r=await call('delete_commit',{planId,confirmed:true,phrase:'DELETE 3'});assert.equal(r.removed,2);assert.equal(r.reported,2);assert.equal(r.remaining,1);assert.deepEqual(r.remainingIds,['a1']);assert.deepEqual(r.data.collections.find(c=>c.id===cdel).ids,['a1']);assert.deepEqual(r.data.favorites,['a1']);assert.equal(userData.get('u1').manual.some(([id])=>id==='a141'),false);assert.equal(deleteCalls[0].user,'u1');assert.equal(r.data.images.length,203);await rejected('delete_commit',{planId,confirmed:true,phrase:'DELETE 3'});assert.equal(deleteCalls.length,1);
r=await call('delete_prepare',{ids:['a150']});planId=r.planId;assets=assets.map(a=>a.id==='a150'?{...a,owner_character_id:'p1'}:a);await rejected('delete_commit',{planId,confirmed:true});assert.equal(deleteCalls.length,1);
r=await call('delete_prepare',{ids:['a151','a152']});planId=r.planId;spindle.images.deleteMany=async(ids,o)=>{scope(o.userId);assets=assets.filter(a=>a.id!==ids[0]);throw Error('simulated partial failure');};r=await call('delete_commit',{planId,confirmed:true});assert.equal(r.removed,1);assert.equal(r.remaining,1);assert.ok(r.operationError);
console.log('PASS: safe collection removal/deletion, invalid and cross-user confirmation, typed confirmation, partial results, metadata cleanup, one-use plan, changed reference protection, and partial native exception.');
// v0.1.2: preference-only writes preserve existing organization and authenticated scoping.
const beforePrefs=structuredClone(userData.get('u1'));
r=await call('section_preference',{section:'Chats',collapsed:true});assert.equal(r.type,'gs_section_saved');assert.equal(r.collapsed,true);
r=await call('section_preference',{section:'Characters',collapsed:true});assert.equal(r.type,'gs_section_saved');
assert.deepEqual(userData.get('u1').collapsedSections,{Chats:true,Characters:true});
const {collapsedSections:ignored,...afterPrefs}=userData.get('u1');assert.deepEqual(afterPrefs,beforePrefs);
r=await call('refresh',{},'u2');assert.deepEqual(r.data.collapsedSections,{});
r=await call('refresh');assert.deepEqual(r.data.collapsedSections,{Chats:true,Characters:true});
await call('section_preference',{section:'Chats',collapsed:false});
r=await call('refresh');assert.deepEqual(r.data.collapsedSections,{Characters:true});
const unchanged=structuredClone(userData.get('u1'));
await rejected('section_preference',{section:'__proto__',collapsed:true});await rejected('section_preference',{section:'Library',collapsed:'true'});
assert.deepEqual(userData.get('u1'),unchanged);
replies=[];await handler({type:'gs_section_preference',requestId:'no-user-pref',section:'Library',collapsed:true},undefined,'session');assert.equal(replies.length,0);assert.deepEqual(userData.get('u1'),unchanged);
console.log('PASS: independent persisted section preferences, existing metadata preservation, user isolation, invalid preference rejection, authenticated context.');

// v0.1.3 stability: refresh cost, real gallery links, ambiguity, and external cleanup.
userData.delete('u2');
let activeChat='old';
chats=[{id:'old',name:'Original'},{id:'other',name:'Other'}];
assets=[
 {id:'archived',mime_type:'image/png',original_filename:'Archived.png',url:'/api/v1/images/archived',owner_chat_id:'old',created_at:1},
 {id:'ghost',mime_type:'image/png',url:'/api/v1/images/ghost',owner_chat_id:'old',created_at:2},
 {id:'linked',mime_type:'image/png',url:'/api/v1/images/linked',owner_character_id:null,created_at:3},
 {id:'free',mime_type:'image/png',url:'/api/v1/images/free',created_at:4},
 {id:'keep-archive',mime_type:'image/png',url:'/api/v1/images/keep-archive',owner_chat_id:'old',created_at:5}
];
let imageReads=0,chatReads=0,characterReads=0,galleryReads=0,messageReads=0;
const charRows=[{id:'p1',name:'Character one'},{id:'p2',name:'Character two'}];
let galleryLinks={p1:['linked'],p2:['linked']},messageLinks={};
spindle.images.list=o=>{imageReads++;return page(assets,o)};
spindle.chats.list=o=>{chatReads++;return page(chats,o)};
spindle.chats.getActive=async u=>{scope(u);return activeChat?{id:activeChat}:null};
spindle.characters.list=o=>{characterReads++;assert.equal(o.includeSystem,true);return page(charRows,o)};
const galleryReader=async(id,u)=>{scope(u);assert.equal(u,'u2');galleryReads++;return (galleryLinks[id]||[]).map(image_id=>({image_id}))};
spindle.characters.getGallery=galleryReader;
spindle.chat.getMessages=async(id,o)=>{scope(o.userId);messageReads++;return (messageLinks[id]||[]).map(id=>({extra:{attachments:[id]}}))};
r=await call('refresh',{mode:'deep'},'u2');
assert.equal(messageReads,2);
assert.deepEqual(r.data.images.find(a=>a.id==='linked').characterIds,['p1','p2']);
assert.equal(r.data.images.find(a=>a.id==='linked').character,null);
const beforeReads=[imageReads,chatReads,characterReads,galleryReads,messageReads];
activeChat='other';
r=await call('refresh',{mode:'active'},'u2');
assert.equal(r.data.active,'other');
assert.deepEqual([imageReads,chatReads,characterReads,galleryReads,messageReads],beforeReads);
chats.push({id:'new',name:'New chat'});activeChat='new';
r=await call('refresh',{mode:'active'},'u2');
assert.equal(r.data.active,'new');
assert.ok(r.data.chats.some(c=>c.id==='new'));
assert.equal(messageReads,beforeReads[4]);
chats[1].name='Renamed chat';charRows[0].name='Renamed character';
r=await call('refresh',{mode:'inventory'},'u2');
assert.equal(r.data.chats[1].name,'Renamed chat');
assert.equal(r.data.characters[0].name,'Renamed character');
assert.equal(messageReads,beforeReads[4]);
await rejected('refresh',{mode:'invalid'},'u2');

r=await call('delete_prepare',{ids:['linked']},'u2');
assert.deepEqual(r.risk,{chat:0,character:1,uncertain:false});
assert.deepEqual(r.preview.map(a=>a.id),['linked']);
assert.equal(r.preview[0].url,'/api/v1/images/linked');
assert.equal(messageReads,beforeReads[4]+chats.length);
await rejected('delete_commit',{planId:r.planId,confirmed:true},'u2');
r=await call('delete_prepare',{ids:['free']},'u2');
assert.equal(r.risk.character,0);
galleryLinks.p1.push('free');
await rejected('delete_commit',{planId:r.planId,confirmed:true},'u2');
galleryLinks.p1.pop();
r=await call('delete_prepare',{ids:['free']},'u2');
delete spindle.characters.getGallery;
await rejected('delete_commit',{planId:r.planId,confirmed:true},'u2');
r=await call('delete_prepare',{ids:['free']},'u2');
assert.equal(r.risk.uncertain,true);
await rejected('delete_commit',{planId:r.planId,confirmed:true},'u2');
spindle.characters.getGallery=async(id,u)=>{if(id==='p2')throw Error('gallery unavailable');return galleryReader(id,u)};
r=await call('delete_prepare',{ids:['free']},'u2');assert.equal(r.risk.uncertain,true);
await rejected('delete_commit',{planId:r.planId,confirmed:true},'u2');
spindle.characters.getGallery=galleryReader;

await call('favorite',{ids:['ghost'],value:true},'u2');
r=await call('create',{name:'Cleanup'},'u2');const cleanupCol=r.data.collections[0].id;
await call('collection',{collection:cleanupCol,action:'add',ids:['ghost','free']},'u2');
await call('assign',{chat:'other',ids:['ghost']},'u2');
const beforeExternal=structuredClone(userData.get('u2'));
const imageList=spindle.images.list;
spindle.images.list=async()=>({data:[],total:1});
await rejected('refresh',{mode:'inventory'},'u2');
assert.deepEqual(userData.get('u2'),beforeExternal);
spindle.images.list=imageList;
assets=assets.filter(a=>a.id!=='ghost');
r=await call('refresh',{mode:'inventory'},'u2');
assert.deepEqual(r.data.favorites,[]);
assert.deepEqual(r.data.collections[0].ids,['free']);
assert.ok(!userData.get('u2').manual.some(([id])=>id==='ghost'));
assert.ok(!userData.get('u2').history.some(([id])=>id==='ghost'));

chats=chats.filter(c=>c.id!=='old');
assets=assets.map(a=>({...a,owner_chat_id:null}));
messageLinks={other:['archived'],new:['archived']};
r=await call('refresh',{mode:'deep'},'u2');
assert.equal(r.data.images.find(a=>a.id==='archived').chat,null);
assert.equal(r.data.images.find(a=>a.id==='archived').source,'unassigned');
assert.equal(r.data.images.find(a=>a.id==='keep-archive').source,'archived');
assert.equal(r.data.images.find(a=>a.id==='keep-archive').chat,'old');
await call('assign',{ids:['archived'],chat:'other'},'u2');
r=await call('refresh',{mode:'deep'},'u2');
assert.equal(r.data.images.find(a=>a.id==='archived').source,'manual');
assert.equal(r.data.images.find(a=>a.id==='archived').chat,'other');
console.log('PASS: active/inventory/deep refresh paths; newly active chat fallback; real multi-character gallery links; typed confirmation; changed and incomplete link checks; deletion preview; complete-scan-only metadata cleanup; archived ambiguity and manual overrides.');

// v0.1.4: reversible manual character album overrides, never native link mutations.
const originalGalleryReader=spindle.characters.getGallery;
spindle.characters.getGallery=async(id,u)=>{scope(u);return (galleryLinks[id]||[]).map(image_id=>({image_id}));};
charRows.push({id:'p3',name:'Noelle'});
assets=assets.map(a=>a.id==='linked'?{...a,owner_character_id:'p1'}:a);
delete userData.get('u2').manualCharacters; // storage saved before this feature existed
r=await call('refresh',{mode:'deep'},'u2');
let linked=r.data.images.find(a=>a.id==='linked');
assert.deepEqual(linked.characterIds,['p1','p2']);assert.deepEqual(linked.nativeCharacterIds,['p1','p2']);
assert.equal(linked.characterSource,'automatic');
const beforeAssign=structuredClone(userData.get('u2'));
delete beforeAssign.manualCharacters;
const nativeAssets=structuredClone(assets),nativeLinks=structuredClone(galleryLinks);
let nativeMutations=0;
spindle.characters.addToGallery=()=>{nativeMutations++;throw Error('No native writes allowed');};
spindle.images.deleteMany=()=>{nativeMutations++;throw Error('No native deletion allowed during assignment');};
r=await call('assign_character',{ids:['linked','free'],character:'p3'},'u2');
linked=r.data.images.find(a=>a.id==='linked');
assert.deepEqual(linked.characterIds,['p3']);assert.deepEqual(linked.nativeCharacterIds,['p1','p2']);assert.equal(linked.characterSource,'manual');
assert.equal(linked.character,'p1');
assert.deepEqual(r.data.images.find(a=>a.id==='free').characterIds,['p3']);
const {manualCharacters,...remainingStorage}=userData.get('u2');
assert.deepEqual(remainingStorage,beforeAssign);assert.deepEqual(manualCharacters,[['linked','p3'],['free','p3']]);
assert.deepEqual(assets,nativeAssets);assert.deepEqual(galleryLinks,nativeLinks);assert.equal(nativeMutations,0);
r=await call('refresh',{mode:'deep'},'u2');assert.deepEqual(r.data.images.find(a=>a.id==='linked').characterIds,['p3']);
r=await call('refresh',{mode:'active'},'u2');assert.deepEqual(r.data.images.find(a=>a.id==='linked').characterIds,['p3']);
r=await call('refresh',{mode:'deep'},'u1');assert.deepEqual(r.data.images.find(a=>a.id==='linked').characterIds,['p1','p2']);
assert.equal(r.data.images.find(a=>a.id==='linked').characterSource,'automatic');
const saved=structuredClone(userData.get('u2'));
await rejected('assign_character',{ids:['linked'],character:'invalid'},'u2');
await rejected('assign_character',{ids:['linked']},'u2');
await rejected('assign_character',{ids:['nonexistent'],character:'p3'},'u2');
assert.deepEqual(userData.get('u2'),saved);
// Moving, or unassigning, a native-linked image must NOT reduce deletion-reference warnings.
r=await call('delete_prepare',{ids:['linked']},'u2');assert.equal(r.risk.character,1);
await rejected('delete_commit',{planId:r.planId,confirmed:true},'u2');
r=await call('assign_character',{ids:['linked'],character:null},'u2');
assert.deepEqual(r.data.images.find(a=>a.id==='linked').characterIds,[]);
assert.deepEqual(r.data.images.find(a=>a.id==='linked').nativeCharacterIds,['p1','p2']);
r=await call('delete_prepare',{ids:['linked']},'u2');assert.equal(r.risk.character,1);
await rejected('delete_commit',{planId:r.planId,confirmed:true},'u2');
// Assigning a free asset to a virtual album must not invent native references.
r=await call('delete_prepare',{ids:['free']},'u2');assert.equal(r.risk.character,0);
r=await call('assign_character',{ids:['linked'],character:'auto'},'u2');
assert.deepEqual(r.data.images.find(a=>a.id==='linked').characterIds,['p1','p2']);
assert.ok(!userData.get('u2').manualCharacters.some(([id])=>id==='linked'));
assert.equal(nativeMutations,0);
// Missing characters retain existing overrides in identifiable buckets, but cannot be newly assigned.
charRows.splice(charRows.findIndex(c=>c.id==='p3'),1);
r=await call('refresh',{mode:'inventory'},'u2');
assert.deepEqual(r.data.images.find(a=>a.id==='free').characterIds,['p3']);
assert.equal(r.data.characters.find(c=>c.id==='p3').unavailable,true);
await rejected('assign_character',{ids:['linked'],character:'p3'},'u2');
// Prune an external deletion after a complete inventory scan.
assets=assets.filter(a=>a.id!=='free');
r=await call('refresh',{mode:'inventory'},'u2');
assert.deepEqual(userData.get('u2').manualCharacters,[]);
assert.ok(!r.data.characters.some(c=>c.id==='p3'));
assert.equal(nativeMutations,0);
spindle.characters.getGallery=originalGalleryReader;
console.log('PASS: legacy storage, bulk/individual character overrides, unassign/restore, refresh persistence, user isolation, invalid selections/characters, true native deletion risk, missing character handling, and orphaned override cleanup with no native mutations.');
