(() => {
  const id = new URLSearchParams(location.search).get('project') || 'arakai';
  const desktop = ['','arakai','dolitek','ipbl'].indexOf(id);
  if (desktop < 1) { location.replace('404.html'); return; }
  const main = document.querySelector('#case-content');
  const media = matchMedia('(max-width: 700px)');
  const src = key => 'assets/projects/' + key + '.webp';
  const name = ['','аракай','долитек','ipbl'][desktop];
  document.title = name + ' — Алена Войнова';
  main.classList.add(id);
  const el = (tag,cls,parent,text) => {
    const n=document.createElement(tag);
    if(cls)n.className=cls;
    if(text)n.textContent=text;
    parent.append(n);
    return n;
  };
  const header=window.createPortfolioHeader('case');
  const dialog=el('dialog','viewer',document.body);
  const exit=el('button','dismiss',dialog,'×');
  exit.setAttribute('aria-label','Закрыть');
  const zoom=el('img','',dialog);
  const prev=el('button','prev',dialog,'‹'),next=el('button','next',dialog,'›');
  prev.setAttribute('aria-label','Назад');next.setAttribute('aria-label','Далее');
  let pictures=[],index=0;
  // One device pixel per bitmap pixel at maximum magnification.
  function sizeViewer(){
    if(!zoom.complete||!zoom.naturalWidth)return;
    const limit=zoom.naturalWidth/Math.max(1,window.devicePixelRatio||1);
    const fit=Math.min(limit,dialog.clientWidth,dialog.clientHeight*zoom.naturalWidth/zoom.naturalHeight);
    const canZoom=limit>fit*1.005;
    zoom.classList.toggle('can-zoom',canZoom);
    if(!canZoom)zoom.classList.remove('enlarged');
    zoom.style.width=(zoom.classList.contains('enlarged')?limit:fit)+'px';
  }
  zoom.onload=sizeViewer;
  window.addEventListener('resize',sizeViewer);
  function show(i){
    zoom.classList.remove('enlarged','can-zoom');
    index=(i+pictures.length)%pictures.length;
    const item=pictures[index];
    zoom.alt=item.alt;
    zoom.src=item.dataset.viewer||item.src;
    dialog.setAttribute('aria-label',zoom.alt);
    if(!dialog.open)dialog.showModal();
    sizeViewer();
    dialog.scrollTop=dialog.scrollLeft=0;
  }
  zoom.onerror=()=>{
    const preview=pictures[index]?.src;
    if(preview&&zoom.src!==preview)zoom.src=preview;
  };
  prev.onclick=()=>show(index-1);next.onclick=()=>show(index+1);
  function dismiss(){
    const target=pictures[index]?.parentElement;
    dialog.close();
    // After a layout change the original opener is disconnected.
    target?.focus();
    requestAnimationFrame(()=>{
      if(!dialog.open&&document.activeElement===document.body&&target?.isConnected)target.focus();
    });
  }
  dialog.oncancel=event=>{event.preventDefault();dismiss()};
  exit.onclick=dismiss;
  dialog.onclick=e=>{if(e.target===dialog)dismiss()};
  dialog.onkeydown=e=>{
    if(e.key==='ArrowRight')show(index+1);
    if(e.key==='ArrowLeft')show(index-1);
  };
  zoom.onclick=event=>{
    if(!zoom.classList.contains('can-zoom'))return;
    const rect=zoom.getBoundingClientRect();
    const x=(event.clientX-rect.left)/rect.width,y=(event.clientY-rect.top)/rect.height;
    const enlarged=zoom.classList.toggle('enlarged');
    sizeViewer();
    if(enlarged){
      dialog.scrollLeft=zoom.clientWidth*x-event.clientX;
      dialog.scrollTop=zoom.clientHeight*y-event.clientY;
    }else dialog.scrollLeft=dialog.scrollTop=0;
  };
  let touch;
  dialog.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null};
  dialog.ontouchend=e=>{
    if(!touch||zoom.classList.contains("enlarged")||window.visualViewport?.scale>1)return;
    const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*2)show(index+(dx<0?1:-1));
    touch=null;
  };
  // Mobile browsers may redirect taps on adjacent paper to the nearest button.
  let tap;
  main.addEventListener('touchstart',event=>{
    const t=event.touches[0];
    tap=event.touches.length===1?document.elementFromPoint(t.clientX,t.clientY)?.closest('.gallery-item'):null;
  },{passive:true});
  // Порядок соответствует списку «Мои кейсы» на главной.
  const projects = ['ipbl', 'dolitek', 'arakai'];
  const projectIndex = projects.indexOf(id);
  const projectSwitch = document.createElement('nav');
  projectSwitch.className = 'project-switch';
  projectSwitch.setAttribute('aria-label', 'Другие проекты');
  function addProjectLink(offset, label) {
    const target = projects[(projectIndex + offset + projects.length) % projects.length];
    const link = el('a', '', projectSwitch);
    link.href = 'case-template.html?project=' + target;
    link.rel = offset < 0 ? 'prev' : 'next';
    el('span', '', link, label);
  }
  addProjectLink(-1, 'предыдущий проект');
  addProjectLink(1, 'следующий проект');

  const papers = 'IntersectionObserver' in window ? new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      const node = entry.target;
      node.style.backgroundImage = node.dataset.paper;
      papers.unobserve(node);
    }
  }, {rootMargin:'180px 0px'}) : null;
  function render(){
    papers?.disconnect();
    const focusedLink = projectSwitch.contains(document.activeElement) && document.activeElement;
    const active=dialog.open?pictures[index]:document.activeElement.closest('.gallery-item')?.querySelector('img');
    pictures=[];
    const mobile=media.matches,i=desktop+(mobile?5:0),w=mobile?390:1440;
    const layout=caseLayouts[i],copy=mobile?caseCopy[id].mobile:caseCopy[id];
    main.replaceChildren();
    const cover=el('section','project-cover',main);
    cover.append(header);
    const surface=el('div','cover-surface',cover);
    surface.style.aspectRatio=w+'/'+layout.height;
    const title=el('h1','',surface,name);
    {
      const logo=el('img','',title);
      logo.src=src(id==='ipbl'?i+'-title':'word'+i);logo.alt='';logo.onerror=()=>{logo.remove();title.classList.remove('wordmark')};title.className='wordmark';
    }
    const asset=(key,ext='webp')=>'assets/layers/'+key+'.'+ext;
    function position(node,n,width,height){
      Object.assign(node.style,{left:n.x/width*100+'%',top:n.y/height*100+'%',width:n.w/width*100+'%',height:n.h/height*100+'%'});
    }
    // Match the same artwork across layouts even when Figma reorders columns.
    const order=mobile?({'arakai-3':[0,1,2,3,5,4,6,7],'arakai-6':[1,2,0],'ipbl-3':[0,3,1,2]}):{};
    function layers(area,height,stage,block){
      let k=0;
      for(const n of caseLayers[i][stage]){
        let node;
        if(n.role==='note'){
          node=el('div','cover-note',area);
          const words=n.text.trim().split(/\s+/u);
          const lines=Math.round(n.th/n.line);
          const text=lines===1?n.text:lines===3?words.join('\n'):words[0]+'\n'+words.slice(1).join(' ');
          const label=el('span','',node,text);
          node.style.opacity=n.opacity;
          if(!n.arrow)node.classList.add('plain');
          node.style.animationDelay=-(area.childElementCount*.47)+'s';
          label.style.cssText='top:'+n.ty/n.h*100+'%;font-size:'+n.size/w*100+'cqw;line-height:'+n.line/n.size;
          if(n.arrow){
            const arrow=el('img','note-arrow',node);
            arrow.alt='';arrow.src=asset(n.arrow.key,'svg');
            position(arrow,n.arrow,n.w,n.h);
          }
        }else if(n.role==='stamp'||n.role==='connector'){
          node=el('div','gallery-'+n.role,area);
          node.setAttribute('aria-hidden','true');
          node.style.backgroundImage='url('+asset(n.key,'svg')+(n.role==='stamp'?'?v=2':'')+')';
        }else if(n.role==='cover'){
          node=el('img','cover-art',area);
          node.alt='';node.src=asset(n.key);node.fetchPriority='high';
        }else{
          node=el('button','gallery-item',area);
          node.type='button';
          if(id==='arakai'&&stage===6&&n.w===n.h)node.classList.add('round');
          const img=el('img','',node);
          img.width=n.px;img.height=n.py;
          img.loading='lazy';img.decoding='async';
          img.dataset.work=stage+'-'+(order[id+'-'+stage]?.[k]??k);
          img.alt=name+' — '+block.title.replace(/\s+/g,' ')+' · '+(++k);
          img.src=asset(n.key);
          img.dataset.viewer=n.viewer||img.src;
          const pos=pictures.push(img)-1;
          node.onclick=e=>{
            if(e.detail&&(e.pointerType==='touch'||e.sourceCapabilities?.firesTouchEvents)&&tap!==undefined&&tap!==node)return;
            show(pos);
          };
        }
        node.dataset.layer=n.id;
        position(node,n,w,height);
      }
    }
    layers(surface,layout.height,0);
    for(const color of ['pink','sage','yellow'])el('span','project-star '+color,surface);
    const intro=el('section','project-intro',main);
    intro.style.setProperty('--fabric','url('+src(desktop===1?(mobile?'fabric-m':'fabric-d'):i+'-cloth')+')');
    intro.style.setProperty('--tile',layout.cloth+'px');
    function textBlock(block,parent,list){
      el('h2','',parent,block.title);
      const body=el(list?'ul':'div','project-text',parent);
      for(const p of block.paragraphs)el(list?'li':'p','',body).innerHTML=p;
    }
    copy.intro.forEach((block,j)=>{
      const card=el('div','project-card',intro);
      const paper='url('+asset('sheet'+i+'-'+j)+')';
      if (j && papers) {
        card.dataset.paper=paper;
        papers.observe(card);
      } else card.style.backgroundImage=paper;
      card.style.minHeight=layout.intro[j]+'px';
      textBlock(block,card,true);
    });
    copy.stages.forEach((block,j)=>{
      const spec=layout.stages[j],section=el('section','project-stage',main);
      const binding=el('div','paper-binding',section);
      binding.setAttribute('aria-hidden','true');
      el('span','paper-seam',binding);
      el('span','binding-rings',binding);
      const desc=el('div','project-desc'+(spec.angle?' taped':''),section);
      desc.style.cssText='--column:'+spec.col+'px;--tracking:'+spec.tracking+'em;--gap:'+spec.gap+'px;--angle:'+spec.angle+'deg;min-height:'+spec.height+'px';
      textBlock(block,desc,false);
      const gallery=el('div','project-gallery',section);
      gallery.style.aspectRatio=w+'/'+spec.area;
      layers(gallery,spec.area,j+1,block);
    });
    main.lastElementChild.append(projectSwitch);
    if(focusedLink)focusedLink.focus({preventScroll:true});
    if(active){
      const pos=pictures.findIndex(pic=>pic.dataset.work===active.dataset.work);
      if(dialog.open){show(Math.max(0,pos));exit.focus()}
      else pictures[pos]?.parentElement.focus();
    }
  }
  media.addEventListener('change',render);
  render();
})();
