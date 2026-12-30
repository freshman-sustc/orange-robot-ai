
setTimeout(()=>{
 if(document.querySelector('#main').children.length===1 && !document.body.dataset.ready) {
   const p = document.createElement('p');
   p.className='shell fallback';
   p.textContent='片单暂时没有加载成功，请刷新页面重试。';
   document.querySelector('#main').append(p);
 }
},15000);
