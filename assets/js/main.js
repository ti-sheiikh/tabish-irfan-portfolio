(() => {
  const toggle=document.querySelector('.nav-toggle');
  const nav=document.querySelector('.primary-nav');
  if(toggle&&nav){
    toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));});
    nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');toggle.classList.remove('open');toggle.setAttribute('aria-expanded','false');}));
  }

  const reveals=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}}),{threshold:.12});
    reveals.forEach(el=>io.observe(el));
  } else reveals.forEach(el=>el.classList.add('visible'));


  const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  document.querySelectorAll('[data-slider]').forEach(slider=>{
    const slides=[...slider.querySelectorAll(':scope > .slider-stage > .media-slide')];
    if(slides.length<2) return;
    const dotsWrap=slider.querySelector(':scope > .slider-dots');
    let index=Math.max(0,slides.findIndex(s=>s.classList.contains('is-active')));
    let timer;
    const dots=slides.map((_,i)=>{
      const dot=document.createElement('span');
      dot.className='slider-dot'+(i===index?' is-active':'');
      dotsWrap?.appendChild(dot);
      return dot;
    });
    const show=next=>{
      if(next===index) return;
      const current=slides[index];
      const incoming=slides[next];
      current.classList.add('is-exiting');
      incoming.classList.add('is-active');
      dots[index]?.classList.remove('is-active');
      dots[next]?.classList.add('is-active');
      window.setTimeout(()=>{
        current.classList.remove('is-active','is-exiting');
      },820);
      index=next;
    };
    const interval=Math.max(3200,Number(slider.dataset.interval)||4600);
    const start=()=>{
      if(reducedMotion) return;
      window.clearInterval(timer);
      timer=window.setInterval(()=>show((index+1)%slides.length),interval);
    };
    const stop=()=>window.clearInterval(timer);
    const pauseOnHover=slider.dataset.pauseHover!=='false';
    if(pauseOnHover){
      slider.addEventListener('mouseenter',stop);
      slider.addEventListener('mouseleave',start);
      slider.addEventListener('focusin',stop);
      slider.addEventListener('focusout',start);
    }
    start();
  });

  const introVideo=document.querySelector('.home-video-section video');
  if(introVideo){
    if(reducedMotion){introVideo.pause();introVideo.removeAttribute('autoplay');}
    else if('IntersectionObserver' in window){
      const vio=new IntersectionObserver(entries=>entries.forEach(entry=>{
        if(entry.isIntersecting) introVideo.play().catch(()=>{});
        else introVideo.pause();
      }),{threshold:.2});
      vio.observe(introVideo);
    }
  }

  const soundToggle=document.querySelector('.video-sound-toggle');
  if(introVideo&&soundToggle){
    const syncSoundButton=()=>{
      const soundOn=!introVideo.muted;
      soundToggle.setAttribute('aria-pressed',soundOn?'true':'false');
      soundToggle.setAttribute('aria-label',soundOn?'Mute video':'Turn video sound on');
      const label=soundToggle.querySelector('.sound-label');
      if(label) label.textContent=soundOn?'Mute':'Sound on';
    };
    soundToggle.addEventListener('click',()=>{
      introVideo.muted=!introVideo.muted;
      if(!introVideo.muted) introVideo.volume=1;
      introVideo.play().catch(()=>{});
      syncSoundButton();
    });
    introVideo.addEventListener('volumechange',syncSoundButton);
    syncSoundButton();
  }

  const lightbox=document.querySelector('.lightbox');
  if(lightbox){
    const img=lightbox.querySelector('img');
    const close=()=>{lightbox.classList.remove('open');lightbox.setAttribute('aria-hidden','true');img.src='';};
    document.querySelectorAll('[data-lightbox]').forEach(btn=>btn.addEventListener('click',()=>{img.src=btn.dataset.lightbox;img.alt=btn.querySelector('img')?.alt||'Portfolio preview';lightbox.classList.add('open');lightbox.setAttribute('aria-hidden','false');lightbox.querySelector('button').focus();}));
    lightbox.querySelector('button').addEventListener('click',close);
    lightbox.addEventListener('click',e=>{if(e.target===lightbox)close();});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&lightbox.classList.contains('open'))close();});
  }

  const filters=[...document.querySelectorAll('[data-filter]')];
  const portfolioSearch=document.getElementById('portfolio-search');
  const filterable=[...document.querySelectorAll('.case-card[data-category], .archive-item[data-category]')];
  let activeCategory='all';
  const updatePortfolio=()=>{
    const q=(portfolioSearch?.value||'').trim().toLowerCase();
    filterable.forEach(card=>{
      const categoryMatch=activeCategory==='all'||card.dataset.category===activeCategory;
      const textMatch=!q||card.textContent.toLowerCase().includes(q);
      card.classList.toggle('is-hidden',!(categoryMatch&&textMatch));
    });
  };
  filters.forEach(btn=>btn.addEventListener('click',()=>{filters.forEach(x=>x.classList.remove('active'));btn.classList.add('active');activeCategory=btn.dataset.filter;updatePortfolio();}));
  portfolioSearch?.addEventListener('input',updatePortfolio);

  const form=document.getElementById('project-form');
  if(form){
    const status=form.querySelector('[role="status"]') || form.querySelector('.form-status');
    const emailLink=form.querySelector('[data-email-brief]');
    const copyButton=form.querySelector('[data-copy-brief]');
    const copyStatus=form.querySelector('[data-copy-status]');
    const serviceName=fd=>String(fd.get('service')||'Project').replace(/[\r\n]+/g,' ');
    const brief=fd=>[
      serviceName(fd), '', String(fd.get('summary')||'').trim(), '',
      String(fd.get('name')||'').trim(), String(fd.get('email')||'').trim()
    ].join('\r\n').trim();
    if(emailLink && copyButton && copyStatus){
      copyButton.disabled=false;
      const address=emailLink.getAttribute('href');
      emailLink.addEventListener('click',e=>{
        const fd=new FormData(form);
        const url=address+'?subject='+encodeURIComponent('Revorix inquiry - '+serviceName(fd))+
          '&body='+encodeURIComponent(brief(fd));
        if(url.length>1800){
          e.preventDefault();
          copyStatus.textContent='Your brief is too long for an email link. Choose Copy brief and paste it into a message to ti.sheiikh@gmail.com.';
          copyButton.focus();
          return;
        }
        emailLink.href=url;
        setTimeout(()=>{emailLink.href=address;},0);
      });
      copyButton.addEventListener('click',async ()=>{
        const fd=new FormData(form);
        const summary=String(fd.get('summary')||'').trim();
        if(!summary){copyStatus.textContent='Write a project summary before copying.';return;}
        const text=serviceName(fd)+'\r\n\r\n'+summary;
        try{
          await navigator.clipboard.writeText(text);
          copyStatus.textContent='Brief copied. Paste it into an email to ti.sheiikh@gmail.com or a Fiverr message.';
        }catch{
          copyStatus.textContent='Select and copy the text below.';
          const area=document.createElement('textarea');
          area.readOnly=true;
          area.value=text;
          area.setAttribute('aria-label','Project brief to copy');
          copyStatus.appendChild(area);
          area.focus();
          area.select();
        }
      });
      form.addEventListener('input',()=>{copyStatus.textContent='';});
    }
    form.querySelector('button[type=submit]').disabled=false;
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      const button=form.querySelector('button[type="submit"]');
      if(button.disabled) return;
      const fd=new FormData(form);
      const original=brief(fd);
      if(copyStatus) copyStatus.textContent='';
      const controller=new AbortController();
      const delayNote=setTimeout(()=>{
        status.textContent='We’re still waiting for confirmation. You can leave this page open while we check.';
      },12000);
      const timeout=setTimeout(()=>controller.abort(),75000);
      fd.append('_subject',`New Revorix project inquiry — ${fd.get('service')}`);
      fd.append('_template','table');
      status.textContent='Sending your project inquiry…';
      button.disabled=true;
      button.setAttribute('aria-busy','true');
      try{
        const response=await fetch('https://formsubmit.co/ajax/ti.sheiikh@gmail.com',{
          method:'POST',
          signal:controller.signal,
          headers:{Accept:'application/json','Content-Type':'application/json'},
          body:JSON.stringify(Object.fromEntries(fd))
        });
        const result=await response.json().catch(()=>({}));
        const confirmed = result?.success === true || result?.success === 'true';
        if(!response.ok || !confirmed) throw new Error('Submission unconfirmed');
        status.textContent='Your inquiry was submitted. We’ll reply at the email address you provided.';
        if(brief(new FormData(form))===original) form.reset();
        else status.textContent='Your earlier brief was submitted. Your latest edits are still here and have not been sent.';
      }catch(error){
        status.textContent='We couldn’t confirm submission. Your inquiry may already have arrived. We’ve kept the text here so you can copy it.';
      }finally{
        clearTimeout(delayNote);
        clearTimeout(timeout);
        button.disabled=false;
        button.removeAttribute('aria-busy');
      }
    });
  }
})();
