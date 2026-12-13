/* Sélecteur Nuit / Jour partagé par index.html, concept.html et icons.html.
   « Nuit » (par défaut) = :root ; « Jour » = :root[data-ds="jour"] dans styles.css.
   Le choix est mémorisé dans le navigateur ; les échecs de stockage (navigation privée,
   file://) sont ignorés et la page reste en Nuit. */
(function(){
  var KEY='mycard-ds-theme', root=document.documentElement, t='';
  try{ t=localStorage.getItem(KEY)||''; }catch(e){}
  function apply(v){ if(v) root.setAttribute('data-ds',v); else root.removeAttribute('data-ds'); }
  apply(t);
  document.addEventListener('DOMContentLoaded',function(){
    var sel=document.getElementById('themeSel'); if(!sel) return;
    sel.value=t;
    sel.addEventListener('change',function(){
      t=sel.value; apply(t);
      try{ localStorage.setItem(KEY,t); }catch(e){}
      document.dispatchEvent(new CustomEvent('ds-theme',{detail:t}));
    });
  });
})();
