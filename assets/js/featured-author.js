(function(){
  var root=document.querySelector('[data-fa]');
  if(!root)return;
  var tabs=[].slice.call(root.querySelectorAll('.fa-tab'));
  var panels=[].slice.call(root.querySelectorAll('.fa-panel'));
  var covers=[].slice.call(root.querySelectorAll('.fa-cover'));
  var backs=[].slice.call(root.querySelectorAll('.fa-backdrop'));
  var pause=root.querySelector('.fa-pause');
  var tcEl=root.querySelector('.fa-tc');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
  var current=0;
  /* Single-book feature (no edition tabs): keep the one cover and panel active. */

  function setActive(i,focus){
    if(!tabs.length)return;
    current=(i+tabs.length)%tabs.length;
    tabs.forEach(function(t,n){
      var on=n===current;
      t.setAttribute('aria-selected',on?'true':'false');
      t.tabIndex=on?0:-1;
    });
    [panels,covers,backs].forEach(function(list){
      list.forEach(function(el,n){el.classList.toggle('is-active',n===current);});
    });
    panels.forEach(function(p,n){p.setAttribute('aria-hidden',n===current?'false':'true'); if('inert' in p)p.inert=n!==current;});
    covers.forEach(function(c,n){c.setAttribute('aria-hidden',n===current?'false':'true');});
    root.setAttribute('data-edition',String(current));
    if(focus)tabs[current].focus();
  }

  tabs.forEach(function(t,n){
    t.addEventListener('click',function(){stopReel();setActive(n);});
    t.addEventListener('keydown',function(e){
      var k=e.key,to=null;
      if(k==='ArrowRight'||k==='ArrowDown')to=current+1;
      else if(k==='ArrowLeft'||k==='ArrowUp')to=current-1;
      else if(k==='Home')to=0;
      else if(k==='End')to=tabs.length-1;
      if(to!==null){e.preventDefault();stopReel();setActive(to,true);}
    });
  });

  /* Autoplay reel: only while on screen, never with reduced motion, and a visible Pause control. */
  var reelStopped=false;
  function stopReel(){reelStopped=true;root.classList.remove('is-live');if(pause)pause.hidden=true;}
  tabs.forEach(function(t){
    t.addEventListener('animationend',function(e){
      if(e.animationName==='fa-progress'&&!reelStopped)setActive(current+1);
    });
  });
  // 'animationend' bubbles from the ::after pseudo-element to the button
  if(pause){
    pause.addEventListener('click',function(){
      var on=!root.classList.contains('is-paused');
      root.classList.toggle('is-paused',on);
      pause.setAttribute('aria-pressed',on?'true':'false');
      pause.textContent=on?'Play reel':'Pause reel';
    });
  }

  var visible=false;
  function syncLive(){
    var live=visible&&!reduce.matches&&!reelStopped;
    root.classList.toggle('is-live',live);
    if(pause)pause.hidden=reduce.matches||reelStopped;
  }
  if('IntersectionObserver' in window){
    /* On screen = at least 35% of the showcase is visible, OR (for the tall mobile layout, where the
       whole showcase can't fit in the viewport) it covers at least 35% of the viewport.
       A hidden in-page view (e.g. index.html .c-page[hidden]) makes the showcase non-intersecting,
       so the reel pauses when the Publishing view is hidden and resumes when it is shown again. */
    new IntersectionObserver(function(es){
      var e=es[0];
      visible=e.isIntersecting&&(e.intersectionRatio>=.35||e.intersectionRect.height>=.35*window.innerHeight);
      syncLive();
    },{threshold:[0,.05,.1,.15,.2,.25,.3,.35,.5,.75,1]}).observe(root);
  }else{visible=true;}
  reduce.addEventListener&&reduce.addEventListener('change',syncLive);

  /* 3D tilt on the spotlighted cover (fine pointers only) */
  var fine=window.matchMedia('(pointer: fine)');
  covers.forEach(function(c){
    var card=c.querySelector('.fa-cover-card');
    c.addEventListener('pointermove',function(e){
      if(reduce.matches||!fine.matches)return;
      var r=c.getBoundingClientRect();
      var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      card.style.setProperty('--rx',(x*16).toFixed(2)+'deg');
      card.style.setProperty('--ry',(-y*12).toFixed(2)+'deg');
    });
    c.addEventListener('pointerleave',function(){card.style.removeProperty('--rx');card.style.removeProperty('--ry');});
  });

  /* running timecode while on screen */
  if(tcEl){
    var start=performance.now(),timer=null;
    function pad(n){return n<10?'0'+n:''+n;}
    function tick(){
      var t=(performance.now()-start)/1000,f=Math.floor((t%1)*24),s=Math.floor(t)%60,m=Math.floor(t/60)%60;
      tcEl.textContent='TC 01:'+pad(m)+':'+pad(s)+':'+pad(f);
    }
    function loop(){
      if(visible&&!reduce.matches&&!document.hidden){tick();}
      timer=window.setTimeout(loop,83);
    }
    loop();
  }

  root.classList.add('is-ready');
  setActive(0);
  syncLive();
})();
