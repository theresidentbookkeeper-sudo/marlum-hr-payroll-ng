/* v31: wrap every table in a scroller and label its cells so the CSS can show stacked cards on phones. Display only; never edits data. */
(function(){
  var queued=new Set(), scheduled=false;
  function isScroller(el){try{return /(auto|scroll)/.test(getComputedStyle(el).overflowX)}catch(e){return false}}
  function wrap(t){
    var p=t.parentElement; if(!p||p.classList.contains('v31-tablewrap'))return;
    if(p!==document.body&&p.children.length===1&&(p.id==='wtsTableWrap'||isScroller(p))){p.classList.add('v31-tablewrap');return}
    var w=document.createElement('div'); w.className='v31-tablewrap'; p.insertBefore(w,t); w.appendChild(t);
  }
  function txt(c){return (c.textContent||'').trim().replace(/\s+/g,' ')}
  function label(t){
    var hr=(t.tHead&&t.tHead.rows[0])||null, heads=[];
    if(!hr){var th=t.querySelector('tr th'); if(th&&th.parentElement.querySelectorAll('td').length===0)hr=th.parentElement}
    if(hr){for(var i=0;i<hr.cells.length;i++){var c=hr.cells[i],n=c.colSpan||1,s=txt(c);for(var k=0;k<n;k++)heads.push(s)}
      if(!(t.tHead&&hr.parentElement===t.tHead))hr.classList.add('v31-hr')}
    var rows=t.rows;
    for(var r=0;r<rows.length;r++){
      var row=rows[r]; if(row===hr)continue; var col=0;
      for(var j=0;j<row.cells.length;j++){
        var cell=row.cells[j], span=cell.colSpan||1;
        var lab=span>1?'':(heads[col]||'');
        if(cell.getAttribute('data-label')!==lab)cell.setAttribute('data-label',lab);
        col+=span;
      }
    }
    t.classList.add('v31-stack');
  }
  function process(){
    scheduled=false; var list=Array.from(queued); queued.clear();
    list.forEach(function(t){ if(!t.isConnected)return; try{wrap(t);label(t)}catch(e){} });
  }
  function enqueue(t){ if(!t)return; queued.add(t); if(!scheduled){scheduled=true;(window.requestAnimationFrame||setTimeout)(process)} }
  function scan(root){
    if(!root||root.nodeType!==1)return;
    if(root.tagName==='TABLE')enqueue(root);
    else if(root.querySelectorAll)root.querySelectorAll('table').forEach(enqueue);
  }
  var mo=new MutationObserver(function(ms){
    ms.forEach(function(m){
      if(m.addedNodes&&m.addedNodes.length){
        m.addedNodes.forEach(scan);
        var tb=m.target&&m.target.closest&&m.target.closest('table'); if(tb)enqueue(tb);
      }
    });
  });
  function start(){scan(document.body);mo.observe(document.body,{childList:true,subtree:true})}
  if(document.body)start(); else document.addEventListener('DOMContentLoaded',start);

  /* hide the floating assistant button while scrolling down so it never sits on top of content */
  var last=window.pageYOffset||0, idle=null;
  window.addEventListener('scroll',function(){
    var y=window.pageYOffset||0;
    if(y>last+6)document.body.classList.add('v31-fab-hide'); else if(y<last-6)document.body.classList.remove('v31-fab-hide');
    last=y; clearTimeout(idle); idle=setTimeout(function(){document.body.classList.remove('v31-fab-hide')},900);
  },{passive:true});

  /* choosing a page from the phone menu must close the menu, otherwise the page stays locked from scrolling */
  document.addEventListener('click',function(e){
    var it=e.target.closest&&e.target.closest('#mainNav .nav-item');
    if(it&&window.matchMedia('(max-width:650px)').matches&&typeof window.closeMobileNavV191==='function')setTimeout(window.closeMobileNavV191,50);
  },true);
})();
