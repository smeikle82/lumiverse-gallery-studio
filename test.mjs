import assert from 'node:assert/strict';
let handler, replies=[], userData=new Map(), staged=new Map(), fileSeq=0;
let chats=[{id:'c1',name:'First'},{id:'c2',name:'Second'}];
let assets=Array.from({length:205},(_,i)=>({id:'a'+i,mime_type:'image/png',original_filename:'test.png',owner_chat_id:i<140?'c1':null,owner_character_id:i===0?'p1':null,url:'/api/v1/images/a'+i+'?size=sm',created_at:i}));
function scope(u){assert.ok(['u1','u2'].includes(u));}
function page(rows,o){scope(o.userId);return {data:rows.slice(o.offset,o.offset+o.limit),total:rows.length};}
globalThis.spindle={log:{info(){},warn(){}},onFrontendMessage(fn){handler=fn},sendToFrontend(m,u,o){scope(u);assert.equal(o.frontendSessionId,'session');replies.push(m)},userStorage:{async getJson(k,o){scope(o.userId);return structuredClone(userData.get(o.userId)||o.fallback)},async setJson(k,v,o){scope(o.userId);userData.set(o.userId,structuredClone(v))}},images:{list:o=>page(assets,o),get:async(id,o)=>{scope(o.userId);return assets.some(a=>a.id===id)?{id,url:'/api/v1/images/'+id}:null},readBinary:async(id,u)=>{scope(u);if(id==='a1')throw Error('Image not found');return new Uint8Array(120)}},chats:{list:o=>page(chats,o),getActive:async u=>{scope(u);return chats[0]||null}},characters:{list:o=>page([{id:'p1',name:'Character'}],o)},chat:{getMessages:async(id,o)=>{scope(o.userId);return id==='c2'?[{extra:{attachments:['a141','/api/v1/images/a142','a143']}}]:[{extra:{attachments:['a143']}}]}},files:{create:async o=>{scope(o.userId);let fileId='f'+(++fileSeq);staged.set(fileId,0);return {fileId}},writeChunk:async(id,offset,bytes,u)=>{scope(u);assert.equal(staged.get(id),offset);staged.set(id,offset+bytes.length);return offset+bytes.length},finish:async(id,u)=>scope(u),delete:async(id,u)=>{scope(u);staged.delete(id)}},archives:{create:async(entries,o)=>{scope(o.userId);assert.equal(entries.length,1);assert.equal(staged.get(entries[0].source.fileId),120);return {fileId:'zip1'}}}};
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
