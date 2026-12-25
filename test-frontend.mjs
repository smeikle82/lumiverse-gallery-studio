// DOM-light frontend integration test: real setup, controls, events, and backend replies.
import assert from 'node:assert/strict';
import {setup} from './dist/frontend.js';

class Element {
 constructor(tag){this.tagName=tag.toUpperCase();this.children=[];this.parent=null;this.className='';this.dataset={};this.listeners=new Map();this.style={setProperty(){}};this.value='';this.scrollTop=0;this._text='';}
 set textContent(v){this._text=String(v);this.replaceChildren();}
 get textContent(){return this._text+this.children.map(c=>c.textContent).join('');}
 appendChild(e){this.children.push(e);e.parent=this;return e;}
 insertBefore(e,ref){this.children.splice(this.children.indexOf(ref),0,e);e.parent=this;}
 replaceChildren(){for(const c of this.children)c.parent=null;this.children=[];}
 remove(){if(this.parent){this.parent.children=this.parent.children.filter(c=>c!==this);this.parent=null;}}
 setAttribute(k,v){this[k]=v;}
 addEventListener(name,f){const callbacks=this.listeners.get(name)||[];callbacks.push(f);this.listeners.set(name,callbacks);}
 emit(name){for(const f of this.listeners.get(name)||[])f({target:this,preventDefault(){},stopPropagation(){}});}
 click(){assert.ok(!this.disabled,'Clicked disabled '+this.textContent);this.emit('click');}
 focus(){}
 contains(e){return this===e||this.descendants().includes(e);}
 get classList(){return {add:c=>{if(!this.className.split(' ').includes(c))this.className+=' '+c;},remove:c=>{this.className=this.className.split(' ').filter(x=>x!==c).join(' ');}};}
 descendants(){return this.children.flatMap(c=>[c,...c.descendants()]);}
 querySelectorAll(q){return this.descendants().filter(c=>q.startsWith('.')?c.className.split(' ').includes(q.slice(1)):c.tagName===q.toUpperCase());}
 querySelector(q){return this.querySelectorAll(q)[0]||null;}
}
globalThis.document={createElement:tag=>new Element(tag),createElementNS:(_ns,tag)=>new Element(tag)};
const drawer=new Element('div'),sent=[],events=new Map(),modals=[],mounts=[];
let backend;
const cleanup=setup({
 ui:{mountApp:()=>{const mount={root:new Element('div'),destroyed:false,destroy(){this.destroyed=true;}};mounts.push(mount);return mount;},registerDrawerTab:()=>({root:drawer,destroy(){}}),showModal:()=>{const root=new Element('div');modals.push(root);let dismiss;return {root,onDismiss(fn){dismiss=fn;},dismiss(){dismiss?.();}};}},
 dom:{addStyle:()=>()=>{}},
 events:{on(name,cb){if(name==='CHARACTER_DUPLICATED')throw Error('event unsupported');events.set(name,cb);return ()=>events.delete(name);}},
 sendToBackend(p){sent.push(p);},onBackendMessage(fn){backend=fn;return ()=>{};}
});
const a={id:'a',name:'Alpha.png',url:'/api/v1/images/a',chat:'c1',created:1,character:null,characterIds:['p1','p2']};
const b={id:'b',name:'Beta.png',url:'/api/v1/images/b',chat:'c2',created:2};
let state={images:[a,b],chats:[{id:'c1',name:'First'},{id:'c2',name:'Second'}],archived:[],characters:[{id:'p1',name:'One'},{id:'p2',name:'Two'}],active:'c1',favorites:['a'],collections:[{id:'col',name:'Collection',ids:['a','b']}],warnings:[],collapsedSections:{},canExport:false};
const button=(root,label)=>root.descendants().find(e=>e.tagName==='BUTTON'&&(e.textContent===label||e['aria-label']===label));
const click=(root,label)=>{const b=button(root,label);assert.ok(b,'Missing button '+label);b.click();};
const latest=()=>sent.at(-1);
const reply=(type,more={})=>backend({type:'gs_'+type,requestId:latest().requestId,...more});
const stateReply=()=>reply('state',{data:structuredClone(state)});
const emit=event=>{assert.ok(events.has(event),'Missing listener '+event);events.get(event)({});};
const wait=()=>new Promise(resolve=>setTimeout(resolve,320));
click(drawer,'Load gallery');assert.equal(latest().mode,'deep');stateReply();
click(drawer,'Expand ↗');const root=modals[0];
const pick=value=>{const b=root.querySelector('.gs-side').descendants().find(e=>e.dataset.album===value);assert.ok(b,'Missing album '+value);b.click();};
const selected=n=>assert.ok(root.textContent.includes(n+' selected'),root.textContent);
assert.ok(!drawer.querySelector('.gs-selection'));
assert.ok(!drawer.querySelector('.gs-size-control'));
assert.ok(!root.querySelector('.gs-selection'));
click(root,'Masonry layout');assert.ok(root.querySelector('.gs-masonry'));assert.ok(!drawer.querySelector('.gs-masonry'));
click(root,'Grid layout');assert.ok(!root.querySelector('.gs-masonry'));
pick('all');const field=root.querySelector('.gs-search').querySelector('input');field.value='Beta';field.emit('input');click(root,'Apply search');assert.equal(root.querySelectorAll('.gs-tile').length,1);assert.equal(root.querySelector('.gs-tile').querySelector('img').alt,'Beta.png');
click(drawer,'Clear search');assert.equal(root.querySelectorAll('.gs-tile').length,2);
pick('char:p2');
assert.ok(root.textContent.includes('1 images'));
assert.ok(root.querySelectorAll('.gs-tile').some(t=>t.querySelector('img').alt==='Alpha.png'));
pick('col:col');click(root,'Select');
const first=root.querySelectorAll('.gs-tile').find(t=>t.querySelector('img').alt==='Alpha.png');
first.querySelector('.gs-check').click();selected(1);
click(root,'Manage collections');click(root,'Remove from collection');assert.deepEqual(latest().ids,['a']);
state.collections[0].ids=['b'];stateReply();
selected(0);assert.ok(!button(root,'Permanently delete'));
pick('favorites');click(root,'Select shown');selected(1);
click(root,'Unfavorite');state.favorites=[];stateReply();
selected(0);assert.ok(!button(root,'Permanently delete'));
pick('current');click(root,'Select shown');selected(1);
emit('CHAT_SWITCHED');assert.equal(latest().mode,'active');selected(0);
const grid=root.querySelector('.gs-grid');
reply('progress',{stage:'Checking progress'});assert.equal(root.querySelector('.gs-grid'),grid);assert.equal(root.querySelector('.gs-status').textContent,'Checking progress');
state.active='c2';stateReply();selected(0);assert.ok(root.querySelectorAll('.gs-tile').some(t=>t.querySelector('img').alt==='Beta.png'));
click(root,'Select shown');click(root,'Permanently delete');assert.deepEqual(latest().ids,['b']);
reply('delete_plan',{planId:latest().requestId,count:1,preview:[b],risk:{chat:1,character:0,uncertain:false}});
assert.equal(root.querySelector('.gs-delete-preview').querySelector('img').alt,'Beta.png');
assert.equal(button(root,'Delete 1 permanently').disabled,true);
click(root,'Cancel');assert.ok(!root.querySelector('.gs-confirm'));
click(root,'Permanently delete');emit('CHAT_SWITCHED');
reply('delete_plan',{planId:latest().requestId,count:1,preview:[b],risk:{chat:1,character:0,uncertain:false}});
assert.ok(!root.querySelector('.gs-confirm'));assert.equal(latest().mode,'active');
state.active='c1';stateReply();selected(0);
const count=sent.length;
emit('CHAT_CHANGED');emit('CHAT_DELETED');emit('CHARACTER_EDITED');emit('CHARACTER_GALLERY_ITEM_REMOVED');emit('CHARACTER_LIBRARY_CHANGED');emit('IMAGE_UPLOADED');
await wait();assert.equal(sent.length,count+1);assert.equal(latest().mode,'inventory');
const during=sent.length;emit('IMAGE_DELETED');emit('CHAT_SWITCHED');
assert.equal(sent.length,during);stateReply();assert.equal(sent.length,during+1);assert.equal(latest().mode,'inventory');stateReply();
assert.equal(sent.filter(x=>x.type==='gs_delete_commit').length,0);
// v0.1.4: character assignment controls, effective albums, and empty selection reconciliation.
state.characters.push({id:'p3',name:'Noelle'});
emit('CHARACTER_CREATED');await wait();stateReply();
pick('char:p2');click(root,'Select shown');selected(1);
click(root,'Manage character assignment');let charSelect=root.querySelector('.gs-character-assignment');
assert.ok(charSelect.children.some(o=>o.value==='id:p3'&&o.textContent==='Noelle'));
charSelect.value='id:p3';click(root,'Assign character');assert.equal(latest().type,'gs_assign_character');assert.equal(latest().character,'p3');assert.deepEqual(latest().ids,['a']);
state.images[0]={...a,characterIds:['p3'],nativeCharacterIds:['p1','p2'],characterSource:'manual'};stateReply();selected(0);
pick('char:p3');assert.ok(root.querySelectorAll('.gs-tile').some(t=>t.querySelector('img').alt==='Alpha.png'));click(root,'Select shown');
click(root,'Manage character assignment');charSelect=root.querySelector('.gs-character-assignment');charSelect.value='none';click(root,'Assign character');assert.equal(latest().character,null);
state.images[0]={...a,characterIds:[],nativeCharacterIds:['p1','p2'],characterSource:'manual'};stateReply();selected(0);
pick('all');const alphaTile=root.querySelectorAll('.gs-tile').find(t=>t.querySelector('img').alt==='Alpha.png');alphaTile.querySelector('.gs-check').click();
click(root,'Manage character assignment');charSelect=root.querySelector('.gs-character-assignment');assert.equal(charSelect.value,'auto');click(root,'Assign character');assert.equal(latest().character,'auto');assert.deepEqual(latest().ids,['a']);
state.images[0]=a;stateReply();pick('char:p2');assert.ok(root.querySelectorAll('.gs-tile').some(t=>t.querySelector('img').alt==='Alpha.png'));
pick('all');click(root,'Select shown');selected(2);click(root,'Manage chat assignment');
const chatPicker=root.querySelector('.gs-action-panel').querySelector('select');chatPicker.value='id:c2';click(root,'Assign chat');assert.equal(latest().type,'gs_assign');assert.equal(latest().chat,'c2');assert.equal(latest().ids.length,2);stateReply();
click(root,'Clear');assert.ok(!root.querySelector('.gs-action-panel'));assert.ok(!button(root,'Permanently delete'));
// Fullscreen controls are independent docks, and retain the original viewer actions.
click(root,'Done');pick('all');root.querySelector('.gs-tile').querySelector('img').click();assert.equal(latest().type,'gs_view');const id=latest().id;
reply('view',{url:'/api/v1/images/'+id+'?original=1'});const view=modals[1];click(view,'Fullscreen');
const mount=mounts.at(-1);const full=mount.root.querySelector('.gs-fullscreen');assert.ok(full);
assert.equal(full.querySelectorAll('.gs-fullscreen-dock').length,3);
assert.ok(full.querySelector('.gs-viewbar').querySelector('.gs-viewinfo'));
const actions=full.querySelector('.gs-view-actions');assert.ok(actions);assert.equal(actions.querySelector('a')['aria-label'],'Download original');
assert.ok(button(actions,'Close viewer'));assert.ok(button(actions,'Exit fullscreen'));assert.ok(button(actions,'Permanently delete'));
click(actions,'Next ›');assert.equal(latest().type,'gs_view');assert.notEqual(latest().id,id);const next=latest().id;reply('view',{url:'/api/v1/images/'+next+'?original=1'});
click(full.querySelector('.gs-view-actions'),'Permanently delete');assert.equal(latest().type,'gs_delete_prepare');assert.deepEqual(latest().ids,[next]);
reply('delete_plan',{planId:latest().requestId,count:1,preview:[state.images.find(a=>a.id===next)],risk:{chat:1,character:0,uncertain:false}});
assert.ok(full.querySelector('.gs-confirm'));assert.ok(button(full,'Delete 1 permanently').disabled);
click(full,'Cancel');click(full.querySelector('.gs-view-actions'),'Exit fullscreen');assert.ok(mount.destroyed);
assert.ok(view.querySelector('.gs-viewinfo'));assert.ok(!view.querySelector('.gs-fullscreen-dock'));click(view,'Fullscreen');click(mounts.at(-1).root,'Close viewer');assert.ok(mounts.at(-1).destroyed);
assert.ok(!sent.some(x=>x.type==='gs_delete_commit'));
cleanup();assert.equal(events.size,0);
console.log('PASS: real frontend state/controls: character albums, collection and favorite selection reconciliation, immediate chat-switch clearing, progress-only updates, deletion preview, stale plan cancellation, event coalescing, character assignment control and restoration, and teardown.');
