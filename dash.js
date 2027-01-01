/* lifeos-v46: dashboard removido a pedido do Bernardo; so limpa resto injetado de versao antiga em cache. Dados locais preservados. */
(()=>{const clean=()=>document.querySelectorAll('.bz-dash,.bz-entry').forEach(e=>e.remove());clean();new MutationObserver(clean).observe(document.documentElement,{childList:true,subtree:true});})();
