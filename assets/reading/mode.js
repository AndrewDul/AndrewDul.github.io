// This module shares the portfolio renderer. It is loaded only when a long note opens.
const version = new URL(import.meta.url).search;
const css = document.createElement('link');
css.rel = 'stylesheet';
css.href = new URL('mode.css' + version, import.meta.url).href;
const styles = new Promise((ok, fail) => {
  css.onload = ok;
  css.onerror = fail;
});
document.head.append(css);
await styles;

const $ = selector => document.querySelector(selector);
const body = document.body;
const address = slug => new URL(slug + '.html', document.baseURI);
const direct = () => location.pathname.endsWith('/performance.html');
const clamp = x => Math.min(1, Math.max(0, x));

export function create({t, language, homeTitle, reduce, holograms, actor, unit, fallback, redraw, awake}) {
  Object.assign(holograms, {
    cube: {color:'#9beaff',svg:'<path d="M50 11 85 30V70L50 89 15 70V30ZM15 30 50 50 85 30M50 50V89M15 70 50 51 85 70M50 11V51"/>'},
    bars: {color:'#ffcf98',svg:'<path d="M14 81H88M21 73V51H34V73ZM44 73V34H57V73ZM67 73V16H80V73Z"/>'},
    done: {color:'#81ffd4',svg:'<circle cx="50" cy="50" r="36"/><path d="M29 50 44 65 72 34"/>'}
  });
  const back = document.createElement('button');
  back.id = 'notesBack';
  $('#topLocale').before(back);
  const shell = document.createElement('div');
  shell.id = 'readingMode';
  shell.innerHTML = `<div id="readMeter" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i></div>
    <div id="pageScroll" role="main" tabindex="0"><div id="paper"></div></div>
    <div id="pageMarker" aria-hidden="true"></div>
    <dialog id="zoomPhoto"><button type="button">×</button><div><img alt=""></div></dialog>`;
  body.append(shell);
  const scroller = $('#pageScroll'), paper = $('#paper'), meter = $('#readMeter');
  const photo = $('#zoomPhoto'), photoImage = $('#zoomPhoto img');
  const main = $('main'), meta = $('meta[name=description]');
  let active = false, icon = 'book', offset = 0, showing = false, request;
  let parked = false;
  let frame = 0, start = 0, from = 0, ticket = 0, previous, article, currentLang, saveTimer;
  const motion = target => {
    parked = false;
    from = offset;
    start = performance.now();
    showing = Boolean(target);
    if (reduce.matches) offset = target;
    redraw();
  };
  function park(w,h,x,y,z,a) {
    const progress = reduce.matches ? 1 : clamp((performance.now() - start) / (showing ? 720 : 530));
    const p = progress * progress * (3 - 2 * progress);
    offset = from + ((showing ? 1 : 0) - from) * p;
    parked = showing && progress === 1;
    const narrow = w < 760;
    const size = narrow ? Math.min(h * .16, 122, w * .32) : Math.min(w * .204, h * .38, 290);
    const targetX = w - size * (narrow ? .62 : .58) - (narrow ? 6 : 22);
    const targetY = h - size * (narrow ? .46 : .61) - (narrow ? 7 : 28);
    const mix = (v,end) => v + (end-v)*offset;
    return [mix(x,targetX),mix(y,targetY) - Math.sin(offset*Math.PI)*Math.min(h*.065,52),mix(z,size),mix(a,-.52)];
  }
  function position() {
    const blocks = Array.from(paper.querySelectorAll('.chapter > *'));
    const line = scroller.getBoundingClientRect().top + scroller.clientHeight*.26;
    let index=blocks.length-1;
    while(index>0 && blocks[index].getBoundingClientRect().top>line)index--;
    const el = blocks[index];
    return {index, part:el ? (line-el.getBoundingClientRect().top)/Math.max(1,el.offsetHeight) : 0, y:scroller.scrollTop};
  }
  function restore(pos) {
    const block = paper.querySelectorAll('.chapter > *')[pos?.index];
    scroller.scrollTop = block && pos.y > 0
      ? scroller.scrollTop + block.getBoundingClientRect().top - scroller.getBoundingClientRect().top + block.offsetHeight*pos.part - scroller.clientHeight*.26
      : pos?.y || 0;
  }
  function update() {
    frame = 0;
    if (!showing) return;
    const progress = clamp(scroller.scrollTop/Math.max(1,scroller.scrollHeight-scroller.clientHeight));
    meter.firstChild.style.transform = 'scaleX('+progress+')';
    meter.setAttribute('aria-valuenow',Math.round(progress*100));
    const chapters = paper.querySelectorAll('[data-chapter]');
    if (!chapters.length) return;
    const line = scroller.getBoundingClientRect().top+scroller.clientHeight*.32;
    let index = 0;
    for (let i=1;i<chapters.length;i++) if (chapters[i].getBoundingClientRect().top <= line) index=i;
    const chapter = chapters[index];
    const next = chapter.dataset.chapter;
    if (next !== icon) {
      icon = next;
      awake();
      actor(icon === 'done' ? 'Smile' : 'Nod');
      redraw();
    }
    const marker = $('#pageMarker');
    const label = (index+1)+' / '+chapters.length+'   ·   '+chapter.querySelector('h2').textContent;
    if (marker.textContent !== label) marker.textContent = label;
  }
  function schedule(){if(!frame && showing)frame=requestAnimationFrame(update)}
  new ResizeObserver(schedule).observe(paper);
  scroller.addEventListener('scroll',()=>{
    schedule();
    clearTimeout(saveTimer);
    saveTimer=setTimeout(()=>{
      if (showing && direct() && !request) history.replaceState({...history.state,readingAt:position()},'');
    },180);
  },{passive:true});
  function labels(){
    document.title=t('speedTitle')+' · Andrzej Dul';
    meta.content=t('speedIntro');
    back.textContent='← '+t('backNotes');
    back.setAttribute('aria-label',t('backNotes'));
    scroller.setAttribute('aria-label',t('speedTitle'));
    meter.setAttribute('aria-label',t('progress'));
    photo.querySelector('button').setAttribute('aria-label',t('close'));
  }
  async function load(pos){
    request?.abort();
    const controller = request = new AbortController();
    const lang = language();
    const timeout = setTimeout(()=>controller.abort(),15000);
    labels();
    const heading = document.createElement('h1');
    heading.textContent = t('speedTitle');
    if(!paper.children.length) paper.append(heading);
    paper.setAttribute('aria-busy','true');
    try{
      let markup;
      if (fallback && lang==='en' && article==='performance') markup=fallback.slice(fallback.indexOf('<div class="chapter"'));
      else {
        const url = new URL(article+'/'+lang+'.html'+version,import.meta.url);
        const res = await fetch(url,{signal:controller.signal});
        if(!res.ok)throw Error('Unavailable');
        markup=await res.text();
      }
      if(controller!==request)return;
      if(!markup.startsWith('<div class="chapter"'))throw Error('Invalid article');
      const end = document.createElement('button');
      end.className='endNote';
      end.textContent='← '+t('backNotes');
      end.onclick=leave;
      const anchor=pos || (currentLang && position());
      paper.innerHTML=markup;
      paper.append(end);
      paper.lang=lang==='zh'?'zh-Hans':lang;
      currentLang=lang;
      restore(anchor);
    }catch(error){
      if(controller!==request)return;
      const msg=document.createElement('p'),retry=document.createElement('button');
      msg.setAttribute('role','alert');
      msg.textContent=t('loadingError');
      retry.className='endNote';
      retry.textContent=t('retry');
      const original=pos || (currentLang && position());
      retry.onclick=()=>load(original);
      paper.replaceChildren(heading,msg,retry);
      paper.lang=document.documentElement.lang;
      currentLang=null;
      $('#pageMarker').textContent='';
    }finally{
      clearTimeout(timeout);
      if(controller===request){
        request=null;
        paper.removeAttribute('aria-busy');
        schedule();
      }
    }
  }
  function open(link) {
    if(showing)return;
    ticket++;
    article=link?.dataset.read || 'performance';
    if (link){
      const notes=new URL(location.href);
      notes.hash='blog';
      previous={top:link.getBoundingClientRect().top};
      history.replaceState({...history.state,notesAt:previous},'',notes);
      const url=address(article);
      if(notes.searchParams.has('mode'))url.searchParams.set('mode',notes.searchParams.get('mode'));
      history.pushState({fromNotes:true,notesAt:previous},'',url);
    }else previous=history.state?.notesAt;
    active=true;
    icon='book';
    awake();
    actor('Listen');
    unit.inert=main.inert=true;
    document.documentElement.classList.add('readingOn');
    body.classList.remove('closingBook');
    body.classList.add('inBook');
    motion(1);
    load(history.state?.readingAt);
    scroller.focus({preventScroll:true});
    if(!reduce.matches)scroller.addEventListener('animationend',()=>{if(showing) schedule()},{once:true});
  }
  function leave(){
    if(!showing)return;
    if(history.state?.fromNotes){
      if(!request && currentLang)history.replaceState({...history.state,readingAt:position()},'');
      history.back();
    }
    else{
      const target=new URL('./#blog',document.baseURI);
      target.search=location.search;
      history.replaceState(null,'',target);
      close();
    }
  }
  function close(){
    if(!showing)return;
    const id=++ticket;
    request?.abort();
    request=null;
    clearTimeout(saveTimer);
    if(photo.open)photo.close();
    motion(0);
    body.classList.add('closingBook');
    const toggle=$('#notes .speedPost');
    if(toggle?.getAttribute('aria-expanded')==='false')toggle.click();
    document.title=homeTitle();
    meta.content=t('intro');
    const target=$('#notes [data-read]');
    const restoreNotes=()=>{
      if(id!==ticket)return;
      if(previous && target)scrollBy({top:target.getBoundingClientRect().top-Math.min(Math.max(previous.top,78),innerHeight-60),behavior:'instant'});
      else $('#blog').scrollIntoView({behavior:'instant'});
    };
    restoreNotes();
    awake();
    actor('Return');
    setTimeout(()=>{
      if(id!==ticket)return;
      active=false;
      offset=0;
      unit.inert=main.inert=false;
      body.classList.remove('inBook','closingBook');
      document.documentElement.classList.remove('readingOn');
      paper.replaceChildren();
      currentLang=null;
      restoreNotes();
      (previous ? target : toggle)?.focus({preventScroll:true});
      redraw();
    },reduce.matches?0:530);
  }
  back.onclick=leave;
  document.addEventListener('click',e=>{
    if(showing&&e.target.closest('#brand')){
      e.stopImmediatePropagation();e.preventDefault();leave();
    }
  },true);
  document.addEventListener('rove-language',()=>{
    if(showing){if(photo.open)photo.close();load()}
  });
  document.addEventListener('keydown',e=>{
    if(!showing||e.key!=='Escape'||photo.open||e.target.closest('select'))return;
    e.preventDefault();e.stopImmediatePropagation();leave();
  },true);
  paper.addEventListener('click',e=>{
    const a=e.target.closest('[data-zoom]');
    if(!a||e.ctrlKey||e.metaKey)return;
    e.preventDefault();
    const img=a.querySelector('img');
    photoImage.src=img.src;photoImage.alt=img.alt;
    photo.setAttribute('aria-label',img.alt);
    photo.classList.remove('actual');
    photo.showModal();
  });
  photo.onclick=e=>{
    if(e.target===photoImage)photo.classList.toggle('actual');
    else photo.close();
  };
  return {open,close,park,get parked(){return parked},get active(){return active},get icon(){return icon},get offset(){return offset}};
}
