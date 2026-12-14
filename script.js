(function(){
  var D=[6,7.5,7.5,7.5,6.5,10,5],S=[0,6,13.5,21,28.5,35,45],T=50;
  var N=['Khởi đầu','Bình minh','Đêm khuya','Môn Văn','Lớn lên','Lời chúc','Tấm thiệp'];
  var $=function(s){return document.querySelector(s)};
  var sc=[].slice.call(document.querySelectorAll('.scene:not(#intro)'));
  var R=document.documentElement,stage=$('#stage'),hint=$('#hint'),chap=$('#chap'),fxBox=$('#fx');
  var tr=$('#track'),ln=$('#line'),runEl=$('#run');
  var el=0,last=0,run=false,paused=false,cur=-1,boom=false,pt;
  var bgm=$('#bgm'),mus=$('#mus'),muted=false,audioReady=false;
  bgm.loop=false;
  bgm.volume=.78;

  function startAudio(restart){
    if(restart){try{bgm.currentTime=0}catch(e){}}
    bgm.muted=muted;
    var p=bgm.play();
    if(p&&p.then){
      p.then(function(){audioReady=true;})
       .catch(function(){
         audioReady=false;
         hint.textContent='Không phát được nhạc — hãy kiểm tra file snaptik.vn_7508031985357524242.mp3 nhé.';
       });
    }else{audioReady=true;}
  }
  function audioPause(p){
    if(p){bgm.pause();}
    else if(run&&el<T){var p=bgm.play();if(p&&p.catch)p.catch(function(){});}
  }
  function audioStep(){
    bgm.muted=muted;
    if(el>=T&&!bgm.paused)bgm.pause();
    var lab=muted?'♪ Đã tắt':'♪ Nhạc';
    if(mus.textContent!==lab)mus.textContent=lab;
    mus.classList.toggle('off',muted);
    mus.setAttribute('aria-pressed',String(!muted));
  }

  var nodes=S.map(function(s){var n=document.createElement('i');n.style.left=(s/T*100)+'%';tr.appendChild(n);return n});
  tr.appendChild(runEl);

  document.querySelectorAll('[data-w]').forEach(function(n){
    var d=parseFloat(n.dataset.d||0),t=parseFloat(n.dataset.t||.08);
    n.innerHTML=n.textContent.trim().split(/\s+/).map(function(w,i){
      return '<span style="animation-delay:'+(d+i*t).toFixed(2)+'s">'+w+'</span>';
    }).join(' ');
  });

  function ambientLights(){
    var box=$('#ambient');
    if(!box||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    for(var i=0;i<22;i++){
      var dot=document.createElement('i');
      dot.style.left=(Math.random()*100)+'%';
      dot.style.setProperty('--dur',(9+Math.random()*12)+'s');
      dot.style.setProperty('--drift',(Math.random()*90-45)+'px');
      dot.style.animationDelay=(-Math.random()*18)+'s';
      dot.style.opacity=(.2+Math.random()*.45);
      box.appendChild(dot);
    }
  }
  ambientLights();

  function confetti(){
    if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    var c=['#FFD23F','#fff','#FF6B8B','#7FE3C4'];
    for(var i=0;i<40;i++){
      var s=document.createElement('span');
      s.style.cssText='left:'+Math.random()*100+'%;background:'+c[i%4]+';animation-duration:'+(2.5+Math.random()*2.5)+'s;animation-delay:'+Math.random()*.6+'s;--r:'+(Math.random()*720-360)+'deg';
      fxBox.appendChild(s);
      setTimeout(function(x){x.remove()},6500,s);
    }
  }

  function reset(){el=0;boom=false;paused=false;R.classList.remove('end','last','paused')}

  function tick(t){
    if(run&&!paused)el=Math.min(T,el+Math.min(.1,(t-last)/1000));
    last=t;
    var i=S.length-1;while(S[i]>el)i--;
    if(i!==cur){
      var old=cur;cur=i;
      sc.forEach(function(s,k){s.classList.toggle('on',k===i);s.classList.toggle('prev',k===old)});
      stage.dataset.s=i+1;
      chap.textContent='Chặng '+(i+1)+'/6: '+N[i];
      R.classList.toggle('last',i===6);
      clearTimeout(pt);pt=setTimeout(function(){sc.forEach(function(s){s.classList.remove('prev')})},750);
    }
    var pct=el/T*100;
    runEl.style.left=pct+'%';ln.style.width=pct+'%';
    nodes.forEach(function(n,k){n.classList.toggle('d',el>=S[k])});
    if(!boom&&el>=S[6]+.35){boom=true;confetti()}
    audioStep();
    R.classList.toggle('end',el>=T);
    var h=el>=T?'Chúc Hảo thi thật tốt!':paused?'Tạm dừng. Chạm để tiếp.':'Chạm để tạm dừng.';
    if(hint.textContent!==h)hint.textContent=h;
    requestAnimationFrame(tick);
  }

  bgm.addEventListener('error',function(){
    hint.textContent='Chưa tìm thấy snaptik.vn_7508031985357524242.mp3. Hãy để file nhạc này cùng thư mục với HTML.';
  });
  $('#go').onclick=function(){
    $('#intro').hidden=true;stage.classList.remove('pre');
    reset();run=true;last=performance.now();startAudio(true);requestAnimationFrame(tick);
  };
  $('#skip').onclick=function(){el=S[5];boom=false;startAudio(false)};
  $('#again').onclick=function(){reset();startAudio(true)};
  mus.onclick=function(){
    if(bgm.paused&&run&&!paused&&el<T){startAudio(false);}
    else{muted=!muted;bgm.muted=muted;this.classList.toggle('off',muted);this.setAttribute('aria-pressed',String(!muted));}
  };
  document.addEventListener('visibilitychange',function(){if(run)audioPause(document.hidden||paused||el>=T)});
  stage.onclick=function(e){
    if(e.target.closest('button')||!run||el>=T)return;
    paused=!paused;R.classList.toggle('paused',paused);
    audioPause(paused);
  };
  document.addEventListener('keydown',function(e){
    if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();stage.click()}
  });
})();
