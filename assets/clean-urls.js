(()=>{'use strict';
// Opened from disk: point folder links at their index.html so local previews work
if(location.protocol==='file:'){
 document.querySelectorAll('a[href]').forEach(a=>{const url=new URL(a.getAttribute('href'),location.href);if(url.protocol==='file:'&&url.pathname.endsWith('/')){url.pathname+='index.html';a.href=url.href;}});
// Show clean addresses: /contact/index.html becomes /contact/
}else if(/\/index\.html$/.test(location.pathname)){
 history.replaceState(null,'',location.pathname.replace(/index\.html$/,'')+location.search+location.hash);
}
})();
