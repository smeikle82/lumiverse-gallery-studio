export function setup(ctx){
 const tab=ctx.ui.registerDrawerTab({id:'gallery',title:'Gallery Studio',shortName:'Gallery',description:'Browse and organize your image library',keywords:['gallery','images','albums'],iconSvg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="m3 17 6-6 4 4 3-3 5 5"/></svg>'});
 const unstyle=ctx.dom.addStyle(`.gs-panel{display:flex;flex-direction:column;gap:10px;padding:10px;color:var(--lumiverse-text);font-size:13px;min-width:0}
.gs-panel *{box-sizing:border-box}
.gs-panel button,.gs-panel select,.gs-panel input,.gs-panel a.gs-button{border:1px solid var(--lumiverse-border);border-radius:7px;background:var(--lumiverse-fill);color:var(--lumiverse-text);padding:7px 9px;font:inherit;min-width:0}
.gs-panel button,.gs-panel a.gs-button{cursor:pointer}
.gs-panel button:disabled{opacity:.45;cursor:default}
.gs-panel button:hover:not(:disabled){border-color:var(--lumiverse-text-muted)}
.gs-row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.gs-grow{flex:1;min-width:0}
.gs-muted{color:var(--lumiverse-text-muted);font-size:12px;overflow-wrap:anywhere}
.gs-body{display:flex;gap:12px;min-height:0;flex:1}
.gs-side{width:205px;flex-shrink:0;overflow:auto;display:flex;flex-direction:column;gap:4px;padding-right:8px;border-right:1px solid var(--lumiverse-border)}
.gs-side button{text-align:left;overflow-wrap:anywhere}
.gs-side .gs-active{background:var(--lumiverse-fill-hover,var(--lumiverse-fill));border-color:var(--lumiverse-text)}
.gs-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px;min-height:0}
.gs-scroll{overflow:auto;min-height:0;max-height:65vh}
.gs-expanded{height:min(78vh,850px);min-height:0}
.gs-expanded .gs-scroll{flex:1;max-height:none}
.gs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--gs-size,110px)),1fr));gap:7px;align-items:start}
.gs-tile{position:relative;min-width:0;overflow:hidden;border:1px solid var(--lumiverse-border);border-radius:8px;background:var(--lumiverse-fill);aspect-ratio:3/4}
.gs-tile.gs-selected{outline:2px solid var(--lumiverse-text);outline-offset:-2px}
.gs-tile img{width:100%;height:100%;object-fit:cover;display:block;cursor:pointer}
.gs-tile .gs-fav,.gs-tile .gs-check{position:absolute;top:5px;padding:4px 7px;background:rgba(0,0,0,.72);color:white;border:1px solid #aaa;font-size:14px}
.gs-fav{right:5px}
.gs-check{left:5px}
.gs-tile .gs-broken{position:absolute;inset:25% 4px auto;text-align:center;pointer-events:none;font-size:12px}
.gs-view{min-height:0;outline:none}
.gs-panel .gs-danger{color:#fff;background:#862c36;border-color:#c66b73}
.gs-delete-preview{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:6px}
.gs-delete-preview-item{min-width:0;font-size:11px;overflow-wrap:anywhere}
.gs-delete-preview-item img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:4px}
.gs-confirm{border:1px solid #c66b73;border-radius:8px;padding:10px;display:flex;flex-direction:column;gap:8px;background:var(--lumiverse-fill,#27272a);max-height:45vh;overflow:auto}
.gs-fullscreen{position:fixed;inset:0;z-index:2147483000;background:#101114;color:#f4f4f4;display:flex;flex-direction:column;gap:0;padding:0;isolation:isolate;overflow:hidden}
.gs-fullscreen .gs-picture{height:auto;flex:1;min-height:0;border-radius:0;width:100%;background:#101114}
.gs-fullscreen .gs-confirm{position:absolute;z-index:4;top:15%;left:50%;transform:translateX(-50%);width:min(92vw,540px);background:#222;color:#fff}
.gs-fullscreen .gs-muted{color:#ccc}
.gs-fullscreen button,.gs-fullscreen a.gs-button{background:#282a30;color:#fff;border-color:#777}
.gs-picture.gs-zoom{cursor:grab}
.gs-picture.gs-zoom:active{cursor:grabbing}
.gs-picture{height:min(62vh,700px);overflow:auto;display:flex;align-items:center;justify-content:center;background:#111;border-radius:8px;touch-action:pan-y}
.gs-picture img{max-width:100%;max-height:100%;object-fit:contain}
.gs-picture.gs-zoom{display:block;touch-action:auto}
.gs-picture.gs-zoom img{max-width:none;max-height:none;display:block}
.gs-panel .gs-error{color:var(--lumiverse-danger,#e29a81)}
.gs-nav-section{display:flex;flex-direction:column;gap:4px}
.gs-panel .gs-nav-heading{display:flex;align-items:center;gap:5px;text-align:left;font-weight:600;background:transparent;border-color:transparent;margin-top:5px;padding:6px 4px;width:100%}
.gs-nav-heading .gs-nav-count{margin-left:auto;font-weight:400}
.gs-nav-items{display:flex;flex-direction:column;gap:4px}
.gs-nav-items[hidden]{display:none}
.gs-nav-items button{text-align:left;overflow-wrap:anywhere}
.gs-nav-items .gs-active{background:var(--lumiverse-fill-hover,var(--lumiverse-fill));border-color:var(--lumiverse-text)}
.gs-compact-nav{border:1px solid var(--lumiverse-border);border-radius:7px;padding:5px 8px}
.gs-compact-nav>summary{cursor:pointer}
.gs-compact-nav .gs-nav-list{max-height:30vh;overflow:auto;margin-top:4px}
.gs-expanded .gs-compact-nav{display:none}
@media(max-width:720px){.gs-expanded .gs-compact-nav{display:block}
}
.gs-strip{display:flex;gap:5px;overflow:auto}
.gs-strip img{height:48px;width:36px;object-fit:cover;border-radius:4px;cursor:pointer}
.gs-strip img.gs-active{outline:2px solid var(--lumiverse-text);outline-offset:-2px}
@media(max-width:720px){.gs-side{display:none}
.gs-expanded{height:76vh}
.gs-panel{padding:6px}
.gs-picture{height:55vh}
}

/* Shared theme, compact drawer, and expanded workspace */
.gs-panel{--gs-border:var(--lumiverse-border,#444);--gs-fill:var(--lumiverse-fill,#25262b);--gs-muted:var(--lumiverse-text-muted,#a6a6af);--gs-active:var(--lumiverse-fill-hover,var(--gs-fill));--gs-accent:var(--lumiverse-accent,var(--lumiverse-text,#dedee5));gap:12px;padding:12px;font-size:13px}
.gs-panel button,.gs-panel select,.gs-panel input,.gs-panel a.gs-button{border-radius:9px;padding:7px 10px;line-height:1.35}
.gs-panel button:focus-visible,.gs-panel select:focus-visible,.gs-panel input:focus-visible,.gs-panel img:focus-visible,.gs-panel summary:focus-visible,.gs-panel a:focus-visible{outline:2px solid var(--gs-accent);outline-offset:2px}
.gs-panel .gs-icon{width:16px;height:16px;flex:0 0 16px;vertical-align:middle}
.gs-panel .gs-icon-button,.gs-panel .gs-tool-button{display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap}
.gs-panel .gs-icon-button{width:34px;height:34px;padding:0;border-color:transparent;background:transparent}
.gs-panel .gs-icon-button:hover:not(:disabled),.gs-panel .gs-icon-button[aria-pressed="true"]{background:var(--gs-active);border-color:var(--gs-border)}
.gs-panel .gs-primary{border-color:var(--gs-accent);background:var(--gs-active);font-weight:600}
.gs-panel .gs-danger{border-color:#a35d66;background:#742b36;color:#fff}
.gs-panel .gs-pressed{background:var(--gs-active);border-color:var(--gs-accent)}
.gs-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}
.gs-top-title{font-size:16px;font-weight:650;letter-spacing:-.025em;flex:1;min-width:0}
.gs-quick{padding:8px;gap:8px}
.gs-quick .gs-top-title{font-size:14px}
.gs-status{line-height:1.45;overflow-wrap:anywhere}
.gs-quick .gs-status{font-size:11px}
.gs-body{gap:0;min-height:0}
.gs-expanded{height:min(80vh,860px);padding:4px 8px 8px;gap:10px}
.gs-expanded .gs-body{border:1px solid var(--gs-border);border-radius:13px;overflow:hidden}
.gs-side{width:218px;gap:10px;padding:13px 10px 12px;border-color:var(--gs-border);background:var(--gs-fill)}
.gs-side-title{font-weight:650;font-size:13px;padding:0 7px 7px}
.gs-nav-section{gap:3px}
.gs-panel .gs-nav-heading{font-size:11px;letter-spacing:.055em;text-transform:uppercase;color:var(--gs-muted);font-weight:650;margin-top:3px;padding:7px 5px}
.gs-nav-heading .gs-nav-chevron{width:10px;text-align:center}
.gs-nav-count{font-variant-numeric:tabular-nums}
.gs-nav-items{gap:2px}
.gs-panel .gs-nav-item{display:flex;align-items:center;gap:9px;width:100%;padding:8px 7px;border:1px solid transparent;background:transparent;text-align:left;border-radius:8px;min-width:0;color:var(--lumiverse-text)}
.gs-nav-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gs-nav-item .gs-nav-count{font-size:11px;color:var(--gs-muted)}
.gs-panel .gs-nav-item.gs-active{border-color:var(--gs-border);background:var(--gs-active);box-shadow:inset 3px 0 0 var(--gs-accent);font-weight:650}
.gs-panel .gs-nav-item:hover:not(:disabled){background:var(--gs-active)}
.gs-main{gap:0;min-width:0;padding:14px 15px 0}
.gs-quick .gs-main{padding:0;gap:8px}
.gs-compact-nav{padding:0;border-radius:9px;position:relative;background:var(--gs-fill)}
.gs-compact-nav>summary{padding:10px 11px;display:flex;align-items:center;gap:8px;list-style:none}
.gs-compact-nav>summary::-webkit-details-marker{display:none}
.gs-compact-nav>summary .gs-caret{color:var(--gs-muted);transition:transform .15s}
.gs-compact-nav[open]>summary .gs-caret{transform:rotate(180deg)}
.gs-compact-nav .gs-nav-list{max-height:32vh;padding:4px 8px 8px;margin-top:0;border-top:1px solid var(--gs-border)}
.gs-quick .gs-album-heading{display:none}
.gs-album-heading{display:flex;align-items:center;gap:12px;justify-content:space-between;min-width:0;margin-bottom:12px;flex-wrap:wrap}
.gs-album-name{font-size:22px;line-height:1.25;font-weight:650;overflow-wrap:anywhere;letter-spacing:-.035em}
.gs-album-meta{font-size:12px;color:var(--gs-muted);margin-top:4px}
.gs-toolbar{display:flex;align-items:center;gap:7px;flex-wrap:wrap;padding:0 0 12px;border-bottom:1px solid var(--gs-border)}
.gs-quick .gs-toolbar{padding:0;border:0}
.gs-search{display:flex;align-items:center;gap:5px;flex:1 1 200px;min-width:0;border:1px solid var(--gs-border);border-radius:9px;padding:0 4px 0 9px;background:var(--gs-fill)}
.gs-search>.gs-icon{color:var(--gs-muted)}
.gs-panel .gs-search input{flex:1;min-width:60px;max-width:100%;border:0;background:transparent;padding:9px 2px}
.gs-panel .gs-search .gs-icon-button{height:29px;width:29px}
.gs-size-control{display:flex;align-items:center;gap:5px;min-width:80px;color:var(--gs-muted)}
.gs-panel .gs-size-control input{padding:0;width:74px;min-width:42px;accent-color:var(--gs-accent)}
.gs-layout-control{display:flex;gap:2px;padding:2px;background:var(--gs-fill);border:1px solid var(--gs-border);border-radius:9px}
.gs-panel .gs-layout-control button{height:29px;width:29px;padding:0}
.gs-scroll{padding:12px 0 14px;scrollbar-width:thin}
.gs-quick .gs-scroll{padding:0 0 6px;max-height:65vh}
.gs-grid{gap:10px;grid-template-columns:repeat(auto-fill,minmax(min(100%,var(--gs-size,145px)),1fr))}
.gs-quick .gs-grid{gap:5px;grid-template-columns:repeat(auto-fill,minmax(min(100%,86px),1fr))}
.gs-tile{border-radius:10px;border:1px solid var(--gs-border);background:var(--gs-fill);aspect-ratio:3/4;isolation:isolate;transition:border-color .15s}
.gs-quick .gs-tile{border-radius:7px}
.gs-tile:hover{border-color:var(--gs-accent)}
.gs-tile.gs-selected{border-color:var(--gs-accent);outline:2px solid var(--gs-accent);outline-offset:-2px}
.gs-tile .gs-fav,.gs-tile .gs-check{width:29px;height:29px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:8px;background:rgba(10,10,14,.72);border:1px solid rgba(255,255,255,.35);color:#fff;font-size:16px;z-index:1;backdrop-filter:blur(7px)}
.gs-tile .gs-fav{opacity:0;transition:opacity .15s}
.gs-tile:hover .gs-fav,.gs-tile:focus-within .gs-fav,.gs-tile .gs-fav.gs-favorite{opacity:1}
.gs-tile .gs-favorite{color:#ff9cb3}
.gs-tile.gs-selected .gs-check{background:var(--gs-active);color:var(--lumiverse-text);border-color:var(--gs-accent)}
.gs-masonry{display:block;columns:var(--gs-size,145px);column-gap:10px}
.gs-masonry .gs-tile{break-inside:avoid;display:block;width:100%;aspect-ratio:var(--gs-ratio,3/4);margin-bottom:10px}
.gs-masonry .gs-tile img{object-fit:contain}
.gs-empty{min-height:140px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;text-align:center;color:var(--gs-muted)}
.gs-empty .gs-icon{width:32px;height:32px;flex:0 0 32px;opacity:.7}
.gs-load-more{display:flex;justify-content:center;margin:14px 0 4px}
.gs-selection{flex-shrink:0;padding:10px 0 12px;border-top:1px solid var(--gs-border);display:flex;flex-direction:column;gap:8px;max-height:42%;overflow:auto;scrollbar-width:thin}
.gs-selection-count{font-weight:650;margin-right:5px}
.gs-selection-tools,.gs-selection-actions{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.gs-action-panel{padding:10px;background:var(--gs-fill);border:1px solid var(--gs-border);border-radius:9px;display:flex;flex-direction:column;gap:7px}
.gs-action-panel select{min-width:100px}
.gs-view{gap:10px;padding:8px;--gs-accent:var(--lumiverse-accent,var(--lumiverse-text,#dedee5))}
.gs-viewbar{gap:7px;align-items:center}
.gs-view-heading{flex:1;min-width:100px;max-width:100%;overflow:hidden}
.gs-view-name{font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gs-view-counter{font-size:11px;color:var(--gs-muted);margin-top:3px}
.gs-picture{border-radius:12px;border:1px solid var(--gs-border);background:#111216}
.gs-controls{justify-content:center;gap:6px}
.gs-controls .gs-view-status{margin-left:5px}
.gs-viewinfo{border:1px solid var(--gs-border);border-radius:9px;padding:8px}
.gs-viewinfo summary{cursor:pointer}
.gs-strip{justify-content:center;padding:3px 0}
.gs-strip img{width:44px;height:58px;border-radius:7px}
.gs-fullscreen{padding:0;gap:0}
.gs-fullscreen .gs-picture{border:0;border-radius:0}
/* Independent corner docks keep the center and the image unobstructed where possible. */
.gs-fullscreen .gs-fullscreen-dock{position:absolute;z-index:2;padding:8px;background:rgba(16,17,20,.82);backdrop-filter:blur(12px);border:1px solid #ffffff24;border-radius:12px;transition:opacity .18s;box-shadow:0 3px 12px #0004}
.gs-fullscreen .gs-viewbar{top:max(10px,env(safe-area-inset-top));left:max(10px,env(safe-area-inset-left));right:auto;width:min(250px,calc(50% - 14px));display:flex;flex-direction:column;align-items:stretch;gap:6px}
.gs-fullscreen .gs-view-heading{flex:none;min-width:0;width:100%;max-width:100%}
.gs-fullscreen .gs-viewbar .gs-viewinfo{position:static;max-height:30vh;overflow:auto;padding:6px 0 0;border:0;border-top:1px solid #ffffff24;border-radius:0;background:none;overflow-wrap:anywhere}
.gs-fullscreen .gs-viewbar .gs-viewinfo>div{margin-top:5px}
.gs-fullscreen .gs-view-actions{top:max(10px,env(safe-area-inset-top));right:max(10px,env(safe-area-inset-right));left:auto;display:grid;grid-template-columns:repeat(4,34px);gap:4px;width:max-content;padding:6px}
.gs-fullscreen .gs-view-actions .gs-icon-button{width:34px;height:34px;display:flex;align-items:center;justify-content:center;border:1px solid #ffffff22;background:#ffffff0c;padding:0;border-radius:8px;color:#fff;text-decoration:none}
.gs-fullscreen .gs-view-actions .gs-icon-button:hover:not(:disabled),.gs-fullscreen .gs-view-actions .gs-icon-button[aria-pressed="true"]{background:#ffffff24;border-color:#ffffff55}
.gs-fullscreen .gs-view-actions .gs-danger{background:#742b36;border-color:#a35d66;color:#fff}
.gs-fullscreen .gs-view-actions .gs-danger:hover:not(:disabled){background:#a23949;border-color:#e3949d}
.gs-fullscreen .gs-controls{bottom:max(10px,env(safe-area-inset-bottom));right:max(10px,env(safe-area-inset-right));left:auto;width:max-content;max-width:min(320px,calc(100% - 24px));justify-content:flex-end;gap:5px}
.gs-fullscreen .gs-controls .gs-view-status{max-width:100%;overflow-wrap:anywhere}
.gs-fullscreen.gs-hide .gs-fullscreen-dock{opacity:0;pointer-events:none}
.gs-fullscreen.gs-hide .gs-fullscreen-dock:focus-within{opacity:1;pointer-events:auto}
@media(max-width:460px){
 .gs-fullscreen .gs-view-actions{grid-template-columns:repeat(3,34px)}
 .gs-fullscreen .gs-viewbar{width:calc(100% - 148px);max-width:calc(100% - 148px)}
 .gs-fullscreen .gs-controls{max-width:calc(100% - 24px)}
}
@media(max-height:360px){.gs-fullscreen .gs-viewbar .gs-viewinfo{max-height:20vh}.gs-fullscreen .gs-controls{max-width:min(320px,calc(50% - 16px))}}
.gs-fullscreen .gs-view-counter{color:#ccc}
@media(hover:none){.gs-tile .gs-fav{opacity:1}}
@media(max-width:720px){.gs-panel{padding:6px}.gs-expanded{height:76vh}.gs-expanded .gs-body{border:0;border-radius:0}.gs-expanded .gs-side{display:none}.gs-expanded .gs-compact-nav{display:block;margin-bottom:10px}.gs-main{padding:0}.gs-album-heading{margin-bottom:8px}.gs-album-name{font-size:18px}.gs-toolbar{gap:5px;padding-bottom:8px}.gs-search{flex-basis:100%}.gs-selection{max-height:42%;padding:8px 0}.gs-selection button{font-size:12px}.gs-view-heading{flex-basis:100%}.gs-fullscreen{padding:0}}
@media(prefers-reduced-motion:reduce){.gs-panel *{transition:none!important}}
`);
 const panel=document.createElement('div');tab.root.appendChild(panel);
 let expanded=null,expandedPanel=null,viewer=null,viewerPanel=null,data=null,scope='current',sort='new',query='',searchDraft='',size=145,layout='grid',actionPanel='',limit=60,selectMode=false,selected=new Set(),busy=null,seq=0,status='Open or refresh the gallery to load images.',failure=false,exportResult=null,viewerIds=[],viewerIndex=0,viewReq=null,viewUrl=null,viewError='',zoom=1,actualSize=false,disposed=false,queuedRefresh=null,eventRefresh=null,eventTimer=null,deleteInvalidated=false,fullMount=null,fullPanel=null,hideTimer=null,deletePlan=null,deleteOrigin=null,deleteBusy=false,deleteResult=null;
 const SECTION_KEYS=['Library','Chats','Archived chats','Characters','Collections'];
 let collapsedSections={},compactOpen=false,preferenceError='';const prefRequests=new Map();
 const session=String(Date.now())+'-'+String(Math.random()).slice(2); // no browser storage or crypto needed
 const req=()=>`gs-${session}-${++seq}`;
 function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;}
 function add(parent,tag,cls,text){const e=el(tag,cls,text);parent.appendChild(e);return e;}
 function button(parent,text,fn,disabled=false){const b=add(parent,'button','',text);b.type='button';b.disabled=disabled;b.addEventListener('click',fn);return b;}
 const ICONS={
 refresh:'M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7',expand:'M13 4h7v7M20 4l-9 9M10 20H4v-6',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',masonry:'M3 3h7v11H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 18h7v3H3z',search:'M20 20l-5-5M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z',close:'M6 6l12 12M18 6 6 18',chat:'M4 4h16v12H9l-5 4z',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 6v6l4 2',heart:'M12 20S3 14 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6-9 12-9 12z',person:'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 21v-2a8 8 0 0 1 16 0v2z',folder:'M3 5h6l3 3h9v12H3z',image:'M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M15 8h.01',inbox:'M3 13l3-9h12l3 9v7H3zM3 13h5l2 3h4l2-3h5',caret:'m6 9 6 6 6-6',left:'m15 18-6-6 6-6',right:'m9 18 6-6-6-6',check:'m5 12 4 4L19 6',plus:'M12 5v14M5 12h14',size:'M4 20 20 4M4 12v8h8M12 4h8v8',download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',trash:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14M10 11v6M14 11v6'};
 function icon(parent,name){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','gs-icon');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.65');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',ICONS[name]||ICONS.image);svg.appendChild(path);parent.appendChild(svg);return svg;}
 function iconButton(parent,name,label,fn,disabled=false,showLabel=false){const b=button(parent,'',fn,disabled);b.className=showLabel?'gs-tool-button':'gs-icon-button';b.title=label;b.setAttribute('aria-label',label);icon(b,name);if(showLabel)add(b,'span','',label);return b;}
 function albumIcon(g){return g.group==='Characters'?'person':g.group==='Collections'?'folder':g.group==='Chats'||g.group==='Archived chats'||g.key==='current'?'chat':g.key==='recent'?'clock':g.key==='favorites'?'heart':g.key==='unassigned'?'inbox':'image';}
 function option(select,value,label){const o=add(select,'option','',label);o.value=value;}
 function safeUrl(url){return typeof url==='string'&&/^\/api\/v1\/images\/[a-zA-Z0-9_-]+(?:\?[^#\s]*)?$/.test(url)?url:null;}
 function image(parent,a,url,click){const img=add(parent,'img');img.alt=a.name;img.loading='lazy';img.decoding='async';const u=safeUrl(url);if(u)img.src=u;else img.alt='Image URL unavailable';if(click){img.tabIndex=0;img.addEventListener('click',click);img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();click();}});}return img;}
 function send(type,p={},label='Working…'){if(busy||deletePlan)return;const id=req();busy=id;failure=false;status=label;if(type==='export')exportResult=null;render();try{ctx.sendToBackend({type:'gs_'+type,requestId:id,...p});}catch(e){busy=null;failure=true;status=String(e?.message??e);render();}}
 const refreshPriority={active:1,inventory:2,deep:3};
 function strongestRefresh(a,b){return !a||refreshPriority[b]>refreshPriority[a]?b:a;}
 function refresh(mode='deep'){if(busy||deletePlan){queuedRefresh=strongestRefresh(queuedRefresh,mode);return;}send('refresh',{mode},mode==='active'?'Updating current chat…':mode==='inventory'?'Updating library…':'Scanning library and attachments…');}
 function drainRefresh(){if(!disposed&&!busy&&!deletePlan&&queuedRefresh){const mode=queuedRefresh;queuedRefresh=null;refresh(mode);}}
 function scheduleRefresh(mode){if(disposed||!data)return;if(busy||deletePlan){queuedRefresh=strongestRefresh(queuedRefresh,mode);return;}eventRefresh=strongestRefresh(eventRefresh,mode);if(eventTimer===null)eventTimer=setTimeout(()=>{const pending=eventRefresh;eventRefresh=null;eventTimer=null;if(pending&&!disposed)refresh(pending);},250);}
 function updateProgress(){for(const root of [panel,expandedPanel]){const label=root?.querySelector('.gs-status');if(label)label.textContent=status;}if(deleteBusy){const label=(fullPanel||viewerPanel)?.querySelector('.gs-view-status');if(label)label.textContent=status;}}
 function imageCharacterIds(a){return Array.isArray(a.characterIds)?a.characterIds:(a.character?[a.character]:[]);}
 function reconcileSelection(previousActive){if(!data){selected.clear();return;}if(!groups().some(g=>g.key===scope)){scope='all';selected.clear();return;}if(scope==='current'&&previousActive!==data.active){selected.clear();limit=60;return;}const valid=new Set(visible().map(a=>a.id));selected=new Set([...selected].filter(id=>valid.has(id)));}
 function pick(v){if(deleteBusy||deletePlan)return;scope=v;limit=60;selected.clear();actionPanel='';render();}
 function groups(){if(!data)return [];const result=[{key:'current',name:'Current chat',group:'Library'},{key:'all',name:'All images',group:'Library'},{key:'recent',name:'Recent (30 days)',group:'Library'},{key:'favorites',name:'Favorites',group:'Library'},{key:'unassigned',name:'Unassigned',group:'Library'}];for(const c of data.chats)result.push({key:'chat:'+c.id,name:c.name,group:'Chats'});for(const c of data.archived)result.push({key:'chat:'+c.id,name:c.name,group:'Archived chats'});const usedCharacters=new Set(data.images.flatMap(imageCharacterIds));for(const c of data.characters.filter(c=>usedCharacters.has(c.id)))result.push({key:'char:'+c.id,name:c.name,group:'Characters'});for(const c of data.collections)result.push({key:'col:'+c.id,name:c.name,group:'Collections'});return result;}
 function syncSections(){for(const root of [panel,expandedPanel]){if(!root)continue;for(const section of root.querySelectorAll('.gs-nav-section')){const collapsed=collapsedSections[section.dataset.section]===true;const heading=section.querySelector('.gs-nav-heading');heading.setAttribute('aria-expanded',String(!collapsed));section.querySelector('.gs-nav-chevron').textContent=collapsed?'▸':'▾';section.querySelector('.gs-nav-items').hidden=collapsed;}const notice=root.querySelector('.gs-pref-error');if(notice){notice.textContent=preferenceError;notice.hidden=!preferenceError;}}}
 function setCollapsed(section){const collapsed=collapsedSections[section]!==true;if(collapsed)collapsedSections[section]=true;else delete collapsedSections[section];preferenceError='';syncSections();const id=req();prefRequests.set(id,section);try{ctx.sendToBackend({type:'gs_section_preference',requestId:id,section,collapsed});}catch(e){prefRequests.delete(id);preferenceError='Section preference not saved: '+String(e?.message??e);syncSections();}}
 function applyPreferences(snapshot){if(!prefRequests.size){collapsedSections=Object.fromEntries(SECTION_KEYS.filter(k=>snapshot?.collapsedSections?.[k]===true).map(k=>[k,true]));preferenceError='';}}
 function albumCounts(){const counts=new Map(),ids=new Set(),favorites=new Set(data.favorites);const bump=k=>counts.set(k,(counts.get(k)||0)+1);const recentCutoff=Date.now()/1000-30*86400;for(const a of data.images){ids.add(a.id);bump('all');if(!data.active||a.chat===data.active)bump('current');if(a.created>=recentCutoff)bump('recent');if(favorites.has(a.id))bump('favorites');if(!a.chat)bump('unassigned');else bump('chat:'+a.chat);for(const id of imageCharacterIds(a))bump('char:'+id);}for(const col of data.collections)counts.set('col:'+col.id,new Set(col.ids.filter(id=>ids.has(id))).size);return counts;}
 function buildNav(parent,all,counts,compact=false){
   for(const group of SECTION_KEYS){
     const entries=all.filter(g=>g.group===group);if(group==='Archived chats'&&!entries.length)continue;
     const section=add(parent,'div','gs-nav-section');section.dataset.section=group;
     const heading=button(section,'',()=>setCollapsed(group));heading.className='gs-nav-heading';const expanded=collapsedSections[group]!==true;
     heading.setAttribute('aria-expanded',String(expanded));add(heading,'span','gs-nav-chevron',expanded?'▾':'▸').setAttribute('aria-hidden','true');add(heading,'span','',group);add(heading,'span','gs-muted gs-nav-count',String(entries.length));
     const list=add(section,'div','gs-nav-items');list.hidden=!expanded;
     for(const g of entries){
       const count=counts.get(g.key)||0;
       const b=button(list,'',()=>{if(compact)compactOpen=false;pick(g.key);});b.className='gs-nav-item'+(scope===g.key?' gs-active':'');b.dataset.album=g.key;b.title=g.name;b.setAttribute('aria-label',g.name+' · '+count);if(scope===g.key)b.setAttribute('aria-current','true');
       icon(b,albumIcon(g));add(b,'span','gs-nav-label',g.name);add(b,'span','gs-nav-count',String(count));
     }
     if(!entries.length)add(list,'span','gs-muted','No entries');
   }
 }
 function compactNav(parent,all,counts){
   const d=add(parent,'details','gs-compact-nav');d.open=compactOpen;
   const summary=add(d,'summary');summary.setAttribute('aria-label','Browse albums');
   const active=all.find(g=>g.key===scope)||all[0];if(active)icon(summary,albumIcon(active));add(summary,'strong','gs-nav-label',active?.name||'Browse albums');add(summary,'span','gs-muted',String(counts.get(scope)||0));const caret=add(summary,'span','gs-caret');icon(caret,'caret');
   const nav=add(d,'div','gs-nav-list');buildNav(nav,all,counts,true);
   d.addEventListener('toggle',()=>{if(!d.isConnected)return;compactOpen=d.open;for(const root of [panel,expandedPanel]){const other=root?.querySelector('.gs-compact-nav');if(other&&other!==d&&other.open!==compactOpen)other.open=compactOpen;}});
 }
 function inScope(a,key){if(!data)return false;if(key==='all')return true;if(key==='current')return data.active? a.chat===data.active:true;if(key==='recent')return a.created>=Date.now()/1000-30*86400;if(key==='favorites')return data.favorites.includes(a.id);if(key==='unassigned')return !a.chat;if(key.startsWith('chat:'))return a.chat===key.slice(5);if(key.startsWith('char:'))return imageCharacterIds(a).includes(key.slice(5));if(key.startsWith('col:'))return !!data.collections.find(c=>c.id===key.slice(4))?.ids.includes(a.id);return false;}
 function visible(){if(!data)return [];const term=query.trim().toLowerCase();const chatNames=new Map([...data.chats,...data.archived].map(c=>[c.id,c.name])),charNames=new Map(data.characters.map(c=>[c.id,c.name]));return data.images.filter(a=>inScope(a,scope)&&(!term||[a.name,a.id,chatNames.get(a.chat)||'',...imageCharacterIds(a).map(id=>charNames.get(id)||'')].some(x=>String(x).toLowerCase().includes(term)))).sort((a,b)=>sort==='name'?a.name.localeCompare(b.name)||a.id.localeCompare(b.id):sort==='old'?a.created-b.created||a.id.localeCompare(b.id):b.created-a.created||a.id.localeCompare(b.id));}
 function toggle(id){if(deleteBusy||deletePlan)return;selected.has(id)?selected.delete(id):selected.add(id);render();}
 function nameForm(parent,label,initial,action){const row=add(parent,'div','gs-row');const input=add(row,'input','gs-grow');input.placeholder=label;input.value=initial;input.maxLength=160;button(row,'Save',()=>{if(input.value.trim())action(input.value.trim());},!!busy);button(row,'Cancel',()=>row.remove());input.focus();}
 function bulk(parent,items){
   const footer=add(parent,'div','gs-selection');
   const row=add(footer,'div','gs-selection-tools');add(row,'span','gs-selection-count',`${selected.size} selected`);
   button(row,'Select shown',()=>{for(const a of items.slice(0,limit))selected.add(a.id);render();},!!busy);
   button(row,'Select all results',()=>{selected=new Set(items.map(a=>a.id));render();},!!busy);
   button(row,'Clear',()=>{selected.clear();render();});
   if(!selected.size){actionPanel='';return;}
   const ids=[...selected];const actions=add(footer,'div','gs-selection-actions');
   button(actions,'Favorite',()=>send('favorite',{ids,value:true}),!!busy);button(actions,'Unfavorite',()=>send('favorite',{ids,value:false}),!!busy);
   for(const [key,label,symbol] of [['chat','Chat','chat'],['character','Character','person'],['collections','Collections','folder']]){
     const b=iconButton(actions,symbol,label,()=>{actionPanel=actionPanel===key?'':key;render();},!!busy,true);b.setAttribute('aria-label','Manage '+(key==='collections'?'collections':key+' assignment'));b.setAttribute('aria-expanded',String(actionPanel===key));if(actionPanel===key)b.className+=' gs-pressed';
   }
   if(data.canExport&&ctx.files?.download)button(actions,'Prepare ZIP',()=>send('export',{ids},'Preparing ZIP…'),!!busy||ids.length>100);
   const del=button(actions,'Permanently delete',()=>prepareDelete(ids,'gallery'),!!busy||!!deletePlan);del.className='gs-danger';
   if(!actionPanel)return;
   const pane=add(footer,'div','gs-action-panel');const r=add(pane,'div','gs-row');
   if(actionPanel==='chat'){
     const s=add(r,'select','gs-grow');s.setAttribute('aria-label','Chat assignment');option(s,'auto','Restore automatic chat');option(s,'none','Unassigned');for(const c of [...data.chats,...data.archived])option(s,'id:'+c.id,c.name);s.value='auto';
     button(r,'Assign chat',()=>send('assign',{ids,chat:s.value==='auto'?'auto':s.value==='none'?null:s.value.slice(3)}),!!busy);
   }else if(actionPanel==='collections'){
     const c=add(r,'select','gs-grow');c.setAttribute('aria-label','Collection');for(const v of data.collections)option(c,v.id,v.name);
     if(data.collections.length)c.value=scope.startsWith('col:')?scope.slice(4):data.collections[0].id;c.disabled=!data.collections.length;
     button(r,'Add to collection',()=>send('collection',{ids,collection:c.value,action:'add'}),!!busy||!data.collections.length);
     if(scope.startsWith('col:'))button(r,'Remove from collection',()=>send('collection',{ids,collection:scope.slice(4),action:'remove'}),!!busy);
     if(!data.collections.length)add(pane,'span','gs-muted','Create a collection before adding images.');
   }else if(actionPanel==='character'){
     const cs=add(r,'select','gs-grow gs-character-assignment');cs.setAttribute('aria-label','Gallery Studio character assignment');option(cs,'auto','Restore automatic character');option(cs,'none','Unassigned character');for(const ch of data.characters.filter(ch=>!ch.unavailable))option(cs,'id:'+ch.id,ch.name);cs.value='auto';
     const assign=button(r,'Assign character',()=>send('assign_character',{ids,character:cs.value==='auto'?'auto':cs.value==='none'?null:cs.value.slice(3)},'Updating character assignment…'),!!busy);assign.title='Gallery Studio only: native Lumiverse character gallery links remain unchanged';
     add(pane,'div','gs-muted','Character assignments affect Gallery Studio only; native gallery links stay unchanged.');
   }
 }
 function applySearch(value){query=value;searchDraft=value;limit=60;selected.clear();actionPanel='';render();}
 function renderOne(root,full,all,counts){
   const old=root.querySelector('.gs-scroll')?.scrollTop||0,sideScroll=root.querySelector('.gs-side')?.scrollTop||0,navScroll=root.querySelector('.gs-nav-list')?.scrollTop||0;
   root.replaceChildren();root.className='gs-panel'+(full?' gs-expanded':' gs-quick');
   const top=add(root,'div','gs-top');
   if(!full)add(top,'strong','gs-top-title','Gallery Studio');else add(top,'span','gs-grow gs-muted',data?`${data.images.length} images in library`:'');
   iconButton(top,'refresh','Refresh',()=>refresh('deep'),!!busy);
   if(!full)iconButton(top,'expand','Expand ↗',openExpanded);else iconButton(top,'plus','New collection',()=>nameForm(root,'Collection name','',name=>send('create',{name})),!!busy||!data,true);
   if(busy&&!deleteBusy)button(top,'Reset waiting',()=>{busy=null;queuedRefresh=null;selected.clear();status='Local waiting state cleared; server operation may still finish. Refresh before making changes.';data=null;render();});
   add(root,'div','gs-status gs-muted'+(failure?' gs-error':''),status);
   if(full&&deletePlan&&deleteOrigin==='gallery')drawDeleteConfirm(root);if(deleteBusy||deletePlan)top.inert=true;
   if(deleteResult){const d=add(root,'details');add(d,'summary','gs-muted','Last deletion result');add(d,'div','gs-muted',deleteResult);}
   if(exportResult){
     const r=add(root,'div','gs-row');button(r,`Download ZIP (${exportResult.count})`,()=>{try{const result=ctx.files.download(exportResult.fileId);result?.catch?.(e=>{failure=true;status=String(e?.message??e);render();});}catch(e){failure=true;status=String(e?.message??e);render();}});
     if(exportResult.failed.length){const d=add(root,'details');add(d,'summary','gs-error',`${exportResult.failed.length} originals skipped`);for(const f of exportResult.failed)add(d,'div','gs-muted',f.name+': '+f.error);}
   }
   const prefNotice=add(root,'div','gs-muted gs-error gs-pref-error',preferenceError);prefNotice.hidden=!preferenceError;
   if(!data){if(!busy)button(root,'Load gallery',()=>refresh('deep'));return;}
   const items=visible(),active=all.find(g=>g.key===scope)||all[0];
   const body=add(root,'div','gs-body');if(deleteBusy||deletePlan)body.inert=true;
   if(full){const side=add(body,'nav','gs-side');side.setAttribute('aria-label','Gallery albums');add(side,'div','gs-side-title','Albums');buildNav(side,all,counts);side.scrollTop=sideScroll;}
   const main=add(body,'div','gs-main');compactNav(main,all,counts);main.querySelector('.gs-nav-list').scrollTop=navScroll;
   if(full){
     const heading=add(main,'div','gs-album-heading');const name=add(heading,'div','gs-grow');add(name,'div','gs-album-name',active?.name||'Gallery');add(name,'div','gs-album-meta',`${items.length} images${scope==='current'&&!data.active?' · No active chat; showing all':''}${items.length>limit?' · showing '+limit:''}`);
     if(scope.startsWith('col:')){const col=data.collections.find(c=>c.id===scope.slice(4));if(col){const controls=add(heading,'div','gs-row');button(controls,'Rename',()=>nameForm(main,'Collection name',col.name,name=>send('collection',{collection:col.id,action:'rename',name})),!!busy);button(controls,'Delete collection',()=>{const r=add(heading,'div','gs-row');add(r,'span','','Delete collection only? Images remain.');button(r,'Confirm',()=>send('collection',{collection:col.id,action:'delete'}),!!busy);button(r,'Cancel',()=>r.remove());},!!busy);}}
   }
   const tools=add(main,'div','gs-toolbar');
   if(full){
     const search=add(tools,'div','gs-search');icon(search,'search');const q=add(search,'input');q.placeholder='Search images…';q.setAttribute('aria-label','Search filenames, chat or character');q.value=searchDraft;
     q.addEventListener('input',()=>{searchDraft=q.value;});q.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();applySearch(q.value);}});iconButton(search,'search','Apply search',()=>applySearch(q.value));if(query||searchDraft)iconButton(search,'close','Clear search',()=>applySearch(''));
   }else if(query){button(tools,'Clear search',()=>applySearch(''));add(tools,'span','gs-muted gs-grow',`Search: ${query}`);}
   const ss=add(tools,'select',full?'':'gs-grow');ss.setAttribute('aria-label','Sort images');option(ss,'new','Newest');option(ss,'old','Oldest');option(ss,'name','Filename');ss.value=sort;ss.addEventListener('change',()=>{sort=ss.value;limit=60;selected.clear();actionPanel='';render();});
   if(full){
     const sizes=add(tools,'label','gs-size-control');icon(sizes,'size');const slider=add(sizes,'input');slider.setAttribute('aria-label','Thumbnail size');slider.type='range';slider.min='72';slider.max='260';slider.value=String(size);slider.addEventListener('change',()=>{size=Number(slider.value);render();});
     const modes=add(tools,'div','gs-layout-control');for(const [key,label] of [['grid','Grid layout'],['masonry','Masonry layout']]){const b=iconButton(modes,key,label,()=>{layout=key;render();});b.setAttribute('aria-pressed',String(layout===key));}
     const select=iconButton(tools,'check',selectMode?'Done':'Select',()=>{selectMode=!selectMode;selected.clear();actionPanel='';render();},false,true);select.className+=' gs-primary';select.setAttribute('aria-pressed',String(selectMode));
   }else if(scope==='current'&&!data.active){add(main,'span','gs-muted','No active chat; showing all');}
   const scroll=add(main,'div','gs-scroll');const grid=add(scroll,'div','gs-grid'+(full&&layout==='masonry'?' gs-masonry':''));grid.style.setProperty('--gs-size',size+'px');
   for(const a of items.slice(0,limit)){
     const tile=add(grid,'div','gs-tile'+(full&&selectMode&&selected.has(a.id)?' gs-selected':''));tile.title=a.name;
     if(full&&layout==='masonry'&&Number.isFinite(a.width)&&Number.isFinite(a.height)&&a.width>0&&a.height>0)tile.style.setProperty('--gs-ratio',String(a.width/a.height));
     const img=image(tile,a,a.url,()=>full&&selectMode?toggle(a.id):openViewer(a.id,items));img.addEventListener('error',()=>{img.style.opacity='.15';if(!tile.querySelector('.gs-broken'))add(tile,'span','gs-broken','Preview unavailable');});
     const favorite=data.favorites.includes(a.id);const f=button(tile,favorite?'♥':'♡',()=>send('favorite',{ids:[a.id],value:!data.favorites.includes(a.id)}),!!busy);f.className='gs-fav'+(favorite?' gs-favorite':'');f.title=favorite?'Remove favorite':'Add favorite';f.setAttribute('aria-label',f.title);f.setAttribute('aria-pressed',String(favorite));
     if(full&&selectMode){const b=button(tile,selected.has(a.id)?'✓':'□',()=>toggle(a.id));b.className='gs-check';b.title='Toggle selection';b.setAttribute('aria-label','Select '+a.name);b.setAttribute('aria-pressed',String(selected.has(a.id)));}
   }
   if(items.length>limit){const more=add(scroll,'div','gs-load-more');button(more,'Load more',()=>{limit+=60;render();});}
   if(!items.length){const blank=add(scroll,'div','gs-empty');icon(blank,'image');add(blank,'strong','','No images match this view.');if(query)button(blank,'Clear search',()=>applySearch(''));}
   scroll.scrollTop=old;
   if(full&&selectMode)bulk(main,items);
   if(data.warnings.length){const d=add(root,'details');add(d,'summary','gs-muted','Compatibility notices');for(const w of data.warnings)add(d,'div','gs-muted',w);}
 }
 function render(){if(disposed)return;const all=groups(),counts=data?albumCounts():new Map();renderOne(panel,false,all,counts);if(expandedPanel)renderOne(expandedPanel,true,all,counts);}
 function openExpanded(){if(expanded)return;try{expanded=ctx.ui.showModal({title:'Gallery Studio',width:1280,maxHeight:950});expandedPanel=el('div');expanded.root.appendChild(expandedPanel);expanded.onDismiss(()=>{if(deleteOrigin==='gallery'&&!deleteBusy)cancelDelete(false);expanded=null;expandedPanel=null;render();drainRefresh();});render();if(!data&&!busy)refresh('deep');}catch(e){failure=true;status=String(e?.message??e);render();}}
 function openViewer(id,items){if(viewer)return;viewerIds=items.map(a=>a.id);viewerIndex=viewerIds.indexOf(id);if(viewerIndex<0)return;try{viewer=ctx.ui.showModal({title:'Image viewer',width:1100,maxHeight:900});viewerPanel=el('div');viewer.root.appendChild(viewerPanel);viewer.onDismiss(()=>{if(deleteOrigin==='viewer'&&!deleteBusy)cancelDelete(false);closeFullscreen(false);viewer=null;viewerPanel=null;viewReq=null;render();drainRefresh();});loadViewer();}catch(e){failure=true;status=String(e?.message??e);render();}}
 function move(step){if(deletePlan||deleteBusy)return;const next=viewerIndex+step;if(next<0||next>=viewerIds.length)return;viewerIndex=next;loadViewer();}
 function loadViewer(){viewUrl=null;viewError='';zoom=1;actualSize=false;viewReq=req();drawViewer(true);try{ctx.sendToBackend({type:'gs_view',requestId:viewReq,id:viewerIds[viewerIndex]});}catch(e){viewError=String(e?.message??e);drawViewer();}}
 function prepareDelete(ids,origin){if(busy||deletePlan||!ids.length)return;if(origin==='gallery'){const valid=new Set(visible().map(a=>a.id));if(ids.some(id=>!valid.has(id))){selected=new Set([...selected].filter(id=>valid.has(id)));status='Selection changed. Review visible images and select again.';failure=true;render();return;}}deleteOrigin=origin;deleteInvalidated=false;deleteBusy=true;deleteResult=null;send('delete_prepare',{ids},'Checking image references…');if(!busy){deleteBusy=false;deleteOrigin=null;}if(viewer)drawViewer();}
 function cancelDelete(redraw=true){if(deleteBusy)return;deletePlan=null;deleteOrigin=null;deleteInvalidated=false;status='Deletion cancelled; no images deleted.';if(redraw){render();if(viewer)reconcileViewer();drainRefresh();}}
 function drawDeleteConfirm(root){const plan=deletePlan;if(!plan)return;const d=add(root,'div','gs-confirm');add(d,'strong','',`Permanently delete ${plan.count} image${plan.count===1?'':'s'}?`);add(d,'div','','This deletes the underlying assets from Lumiverse, not merely from a collection. It cannot be undone. Existing attachments, avatars, backgrounds or other references may break.');const r=plan.risk;const strong=r.chat||r.character||r.uncertain;add(d,'div','gs-muted',`Known live chat references: ${r.chat}; known character references: ${r.character}. ${r.uncertain?'Some references could not be checked. ':''}Other references may exist.`);if(Array.isArray(plan.preview)&&plan.preview.length){const preview=add(d,'div','gs-delete-preview');for(const a of plan.preview){const item=add(preview,'div','gs-delete-preview-item');image(item,a,a.url);add(item,'div','',a.name);}if(plan.count>plan.preview.length)add(d,'div','gs-muted',`and ${plan.count-plan.preview.length} more selected images`);}const row=add(d,'div','gs-row');const del=button(row,`Delete ${plan.count} permanently`,()=>{if(busy||deletePlan!==plan)return;const phrase=input?.value||'';deletePlan=null;deleteBusy=true;send('delete_commit',{planId:plan.planId,confirmed:true,phrase},'Deleting selected images…');if(!busy){deleteBusy=false;deleteOrigin=null;}if(viewer)drawViewer();},!!strong||!!busy);del.className='gs-danger';let input=null;if(strong){const expected='DELETE '+plan.count;const label=add(d,'label','',`Type ${expected} to confirm`);input=add(label,'input');input.placeholder=expected;input.addEventListener('input',()=>{del.disabled=busy||input.value!==expected;});d.insertBefore(label,row);}button(row,'Cancel',()=>cancelDelete(),!!busy);}
 function showControls(){if(!fullPanel)return;fullPanel.classList.remove('gs-hide');if(hideTimer!==null)clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(fullPanel&&!deletePlan&&!deleteBusy&&!fullPanel.querySelector('details[open]')&&!fullPanel.querySelector('.gs-fullscreen-dock:hover'))fullPanel.classList.add('gs-hide');},3200);}
 function closeFullscreen(redraw=true){if(hideTimer!==null){clearTimeout(hideTimer);hideTimer=null;}const mount=fullMount;fullMount=null;fullPanel=null;if(mount)try{mount.destroy();}catch(e){}if(redraw&&viewer)drawViewer(true);}
 function toggleFullscreen(){if(fullMount){closeFullscreen();return;}try{fullMount=ctx.ui.mountApp({className:'gs-fullscreen-mount',position:'end'});fullPanel=el('div');fullMount.root.appendChild(fullPanel);drawViewer(true);showControls();}catch(e){closeFullscreen(false);viewError='Fullscreen unavailable: '+String(e?.message??e);drawViewer(true);}}
 function drawViewer(focus=false){if(!viewer)return;const a=data?.images.find(x=>x.id===viewerIds[viewerIndex]);if(!a)return;const root=fullPanel||viewerPanel;const full=!!fullPanel;const wasFocused=focus||root.contains(document.activeElement);root.replaceChildren();root.className='gs-panel gs-view'+(full?' gs-fullscreen':'');root.tabIndex=0;root.onpointermove=full?showControls:null;root.ontouchstart=full?showControls:null;root.onkeydown=e=>{if(full)showControls();if(e.key==='Escape'&&(full||deletePlan)){e.preventDefault();e.stopPropagation();if(deletePlan)cancelDelete();else closeFullscreen();return;}if(e.target?.tagName==='INPUT'||e.target?.tagName==='SELECT')return;if(e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();move(-1);}if(e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();move(1);}if(e.key.toLowerCase()==='f'&&!deleteBusy&&!deletePlan){e.preventDefault();toggleFullscreen();}};
 const bar=add(root,'div','gs-row gs-viewbar'+(full?' gs-fullscreen-dock':''));
 const heading=add(bar,'div','gs-view-heading');const filename=add(heading,'div','gs-view-name',a.name);filename.title=a.name;add(heading,'div','gs-view-counter',`${viewerIndex+1} / ${viewerIds.length}`);
 const actions=full?add(root,'div','gs-view-actions gs-fullscreen-dock'):bar;
 if(full)actions.setAttribute('aria-label','Image actions');
 iconButton(actions,'left','‹ Previous',()=>move(-1),viewerIndex===0||deleteBusy||!!deletePlan);
 iconButton(actions,'right','Next ›',()=>move(1),viewerIndex===viewerIds.length-1||deleteBusy||!!deletePlan);
 const favorite=data.favorites.includes(a.id);const favoriteAction=()=>send('favorite',{ids:[a.id],value:!favorite});
 const fav=full?iconButton(actions,'heart',favorite?'Remove favorite':'Add favorite',favoriteAction,!!busy||!!deletePlan):button(actions,favorite?'♥':'♡',favoriteAction,!!busy||!!deletePlan);
 fav.setAttribute('aria-pressed',String(favorite));
 iconButton(actions,'expand',full?'Exit fullscreen':'Fullscreen',toggleFullscreen,!!deleteBusy);
 if(viewUrl){
   const dl=add(actions,'a','gs-button'+(full?' gs-icon-button':''),full?'':'Download original');dl.href=viewUrl;dl.download=a.name;dl.target='_blank';dl.rel='noopener';dl.title='Download original';dl.setAttribute('aria-label','Download original');if(full)icon(dl,'download');
 }
 const del=full?iconButton(actions,'trash','Permanently delete',()=>prepareDelete([a.id],'viewer'),!!busy||!!deletePlan):button(actions,'Permanently delete',()=>prepareDelete([a.id],'viewer'),!!busy||!!deletePlan);del.className=full?'gs-icon-button gs-danger':'gs-danger';
 if(full)iconButton(actions,'close','Close viewer',()=>{closeFullscreen(false);viewer?.dismiss();},deleteBusy);
 const picture=add(root,'div','gs-picture'+(zoom>1||actualSize?' gs-zoom':''));const img=image(picture,a,viewUrl||a.url);img.loading='eager';img.draggable=false;if(actualSize){img.style.width=a.width?`${a.width}px`:'auto';img.style.height='auto';}else if(zoom>1){img.style.width=(zoom*100)+'%';img.style.height='auto';}img.addEventListener('error',()=>{if(!picture.querySelector('.gs-error'))add(picture,'span','gs-error','Image could not be displayed.');});picture.addEventListener('dblclick',e=>{e.preventDefault();if(!deleteBusy&&!deletePlan)toggleFullscreen();});picture.addEventListener('click',()=>{if(full)showControls();});let start=null;picture.addEventListener('touchstart',e=>{if(zoom===1&&!actualSize)start={x:e.changedTouches[0]?.clientX,y:e.changedTouches[0]?.clientY};},{passive:true});picture.addEventListener('touchend',e=>{if(!start)return;const dx=(e.changedTouches[0]?.clientX??start.x)-start.x,dy=(e.changedTouches[0]?.clientY??start.y)-start.y;start=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))move(dx>0?-1:1);},{passive:true});let drag=null;picture.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0&&(zoom>1||actualSize)){drag={x:e.clientX,y:e.clientY,left:picture.scrollLeft,top:picture.scrollTop};try{picture.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();}});picture.addEventListener('pointermove',e=>{if(drag){picture.scrollLeft=drag.left+drag.x-e.clientX;picture.scrollTop=drag.top+drag.y-e.clientY;}});picture.addEventListener('pointerup',()=>{drag=null;});picture.addEventListener('pointercancel',()=>{drag=null;});
 const controls=add(root,'div','gs-row gs-controls'+(full?' gs-fullscreen-dock':''));button(controls,'−',()=>{actualSize=false;zoom=Math.max(1,zoom-.5);drawViewer();});button(controls,'Fit',()=>{actualSize=false;zoom=1;drawViewer();});button(controls,'Actual size',()=>{actualSize=true;zoom=1;drawViewer();},!viewUrl);button(controls,'+',()=>{actualSize=false;zoom=Math.min(4,zoom+.5);drawViewer();});add(controls,'span','gs-muted gs-view-status',deleteBusy?status:viewError||(!viewUrl?'Loading original…':actualSize?'Actual size':zoom===1?'Fit to screen':` ${Math.round(zoom*100)}%`));if(deleteResult)add(controls,'span','gs-muted',deleteResult);const info=add(full?bar:root,'details','gs-viewinfo');add(info,'summary','','Image information');add(info,'div','gs-muted',`${a.name} · ${a.width||'?'} × ${a.height||'?'} · ${a.mime} · ${a.source}`);const charNames=new Map(data.characters.map(c=>[c.id,c.name]));const displayCharacters=ids=>ids.map(id=>charNames.get(id)||'Unknown character '+id.slice(0,8)).join(', ')||'Unassigned';add(info,'div','gs-muted','Character album: '+displayCharacters(imageCharacterIds(a))+(a.characterSource==='manual'?' (manual override)':''));if(a.characterSource==='manual')add(info,'div','gs-muted','Native character references: '+displayCharacters(a.nativeCharacterIds||[]));if(a.created)add(info,'div','gs-muted',new Date(a.created*1000).toLocaleString());if(!full){const strip=add(root,'div','gs-strip');for(let i=Math.max(0,viewerIndex-3);i<Math.min(viewerIds.length,viewerIndex+4);i++){const x=data.images.find(x=>x.id===viewerIds[i]);if(x){const t=image(strip,x,x.url,()=>{if(deleteBusy||deletePlan)return;viewerIndex=i;loadViewer();});if(i===viewerIndex)t.className='gs-active';}}}if(deletePlan&&deleteOrigin==='viewer')drawDeleteConfirm(root);if(wasFocused)root.focus();if(full){for(const dock of [bar,actions,controls])dock.addEventListener('pointerleave',showControls);showControls();}}
 function reconcileViewer(){if(!viewer||!data)return;const prev=viewerIds[viewerIndex],oldIndex=viewerIndex,valid=new Set(data.images.map(a=>a.id));viewerIds=viewerIds.filter(id=>valid.has(id));if(!viewerIds.length){closeFullscreen(false);viewer.dismiss();return;}const idx=viewerIds.indexOf(prev);viewerIndex=idx<0?Math.min(oldIndex,viewerIds.length-1):idx;if(idx<0)loadViewer();else drawViewer();}
 const unsub=ctx.onBackendMessage(m=>{if(disposed||!m)return;if(prefRequests.has(m.requestId)){if(m.type==='gs_progress')return;prefRequests.delete(m.requestId);if(m.type!=='gs_section_saved'){preferenceError='Section preference not saved: '+(m.message||'Unexpected response');syncSections();}return;}if(m.requestId===viewReq){if(m.type==='gs_view'){viewUrl=safeUrl(m.url);viewError=viewUrl?'':'Unexpected original URL';viewReq=null;drawViewer();}else if(m.type==='gs_error'){viewError=m.message;viewReq=null;drawViewer();}return;}if(m.requestId!==busy||!busy)return;if(m.type==='gs_progress'){status=m.stage;updateProgress();return;}if(m.type==='gs_state'){const previousActive=data?.active;data=m.data;applyPreferences(data);busy=null;failure=false;status=`${data.images.length} images · ${data.chats.length} chats · ${data.archived.length} archived`;reconcileSelection(previousActive);}else if(m.type==='gs_delete_plan'){busy=null;deleteBusy=false;deletePlan=m;status='Review permanent deletion confirmation.';if(deleteInvalidated&&deleteOrigin==='gallery'){deletePlan=null;deleteOrigin=null;deleteInvalidated=false;status='Current chat changed; deletion cancelled. Select images again.';}else if(deleteOrigin==='viewer'&&!viewer){deletePlan=null;deleteOrigin=null;status='Viewer closed; deletion cancelled.';}else if(deleteOrigin==='gallery'&&!expandedPanel){deletePlan=null;deleteOrigin=null;status='Gallery closed; deletion cancelled.';}}else if(m.type==='gs_deleted'){busy=null;deleteBusy=false;deletePlan=null;deleteOrigin=null;const previousActive=data?.active;data=m.data;applyPreferences(data);selected=new Set(m.remainingIds);reconcileSelection(previousActive);failure=!!(m.operationError||m.storageError||m.remaining||m.reported!==m.removed);deleteResult=`${m.removed} of ${m.requested} images no longer in library; ${m.remaining} remain. Native API reported ${m.reported} deleted.`+(m.operationError?' '+m.operationError:'')+(m.storageError?' Organization cleanup failed: '+m.storageError:'');status=deleteResult;}else if(m.type==='gs_delete_unverified'){busy=null;deleteBusy=false;deletePlan=null;deleteOrigin=null;failure=true;status=m.message;deleteResult=m.message;data=null;selected.clear();if(viewer){closeFullscreen(false);viewer.dismiss();}}else if(m.type==='gs_export'){busy=null;exportResult=m;status=`ZIP ready: ${m.count} originals${m.failed.length?' · '+m.failed.length+' skipped':''}`;}else if(m.type==='gs_error'){busy=null;deleteBusy=false;deletePlan=null;deleteOrigin=null;failure=true;status=m.message;if(viewer)viewError=m.message;}else return;render();if(viewer)reconcileViewer();drainRefresh();});
 const clean=[];
 try{if(ctx.ui.events?.onDrawerChange)clean.push(ctx.ui.events.onDrawerChange(({open,tabId})=>{if(open&&(tabId==='gallery'||String(tabId).endsWith(':gallery')||String(tabId).endsWith('_gallery'))){if(data)scheduleRefresh('inventory');else refresh('deep');}}));}catch(e){}
 function bindEvent(event,handler){try{if(ctx.events?.on){const off=ctx.events.on(event,handler);if(typeof off==='function')clean.push(off);}}catch(e){/* Older hosts may not expose every event. */}}
 bindEvent('CHAT_SWITCHED',()=>{
  if(!data)return;
  if(scope==='current'){
   if(deleteOrigin==='gallery'&&(deleteBusy||deletePlan))deleteInvalidated=true;
   if(selected.size){selected.clear();render();}
   if(deletePlan&&deleteOrigin==='gallery'){queuedRefresh=strongestRefresh(queuedRefresh,'active');cancelDelete();return;}
  }
  refresh('active');
 });
 for(const event of ['IMAGE_DELETED','IMAGE_UPLOADED','CHAT_CREATED','CHAT_CHANGED','CHAT_DELETED','CHAT_FORKED','CHARACTER_CREATED','CHARACTER_EDITED','CHARACTER_DELETED','CHARACTER_DUPLICATED','CHARACTER_GALLERY_ITEM_REMOVED','CHARACTER_LIBRARY_CHANGED'])bindEvent(event,()=>scheduleRefresh('inventory'));
 render(); // explicit load remains available if startup delivery or drawer events are unavailable
 return()=>{disposed=true;if(eventTimer!==null)clearTimeout(eventTimer);unsub();for(const f of clean)if(typeof f==='function')f();closeFullscreen(false);if(viewer)viewer.dismiss();if(expanded)expanded.dismiss();unstyle();tab.destroy();};
}
