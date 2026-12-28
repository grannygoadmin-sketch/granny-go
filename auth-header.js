/* Granny Go login header: Log in button when signed out, avatar menu when signed in. */
(function(){
  var SB_URL='https://hlwqarknqzombffpgvpd.supabase.co';
  var SB_KEY='sb_publishable_Yi-CeouDgzcWeujXFHTOJg_oBn78vO1';
  function ready(fn){if(document.readyState!=='loading')fn();else document.addEventListener('DOMContentLoaded',fn)}
  ready(function(){
    if(document.querySelector('.gg-auth'))return;
    var host=document.querySelector('.gg-nav .inner')||document.querySelector('header .nav .links')||document.querySelector('header .inner');
    if(!host)return;
    /* Remove any existing plain Log in nav link so there is exactly one login control. */
    host.querySelectorAll('a[href="account.html"]').forEach(function(a){if(a.textContent.trim()==='Log in')a.remove()});
    var style=document.createElement('style');
    style.textContent=[
      ".gg-auth{position:relative;margin-left:auto;font-family:Quicksand,sans-serif;flex:0 0 auto}",
      ".gg-auth-login{display:inline-block;border:2px solid #2E4A34;background:#F3F1E4;color:#2E4A34!important;border-radius:999px;padding:9px 18px;font-weight:700;text-decoration:none;line-height:1.1}",
      ".gg-auth-login:hover,.gg-auth-login:focus-visible{background:#FFD278;outline:3px solid #D9822B;outline-offset:2px}",
      ".gg-auth-avatar{width:42px;height:42px;border-radius:50%;border:2px solid #2E4A34;background:#D9822B;color:#fff;font-family:'Baloo 2',cursive;font-size:20px;font-weight:800;cursor:pointer;display:grid;place-items:center;padding:0;line-height:1}",
      ".gg-auth-avatar:focus-visible{outline:3px solid #FFD278;outline-offset:2px}",
      ".gg-auth-menu{position:absolute;right:0;top:calc(100% + 10px);width:220px;max-width:calc(100vw - 32px);background:#fff;border:2px solid #FFD278;border-radius:18px;box-shadow:0 12px 34px rgba(46,74,52,.22);padding:10px;z-index:200;color:#2E4A34}",
      ".gg-auth-menu[hidden]{display:none}",
      ".gg-auth-name{font-family:'Baloo 2',cursive;font-size:19px;font-weight:800;padding:6px 10px 8px;border-bottom:1px solid #FFD278;margin-bottom:6px;overflow-wrap:anywhere}",
      ".gg-auth-menu a,.gg-auth-menu button{display:block;width:100%;box-sizing:border-box;text-align:left;background:none;border:0;border-radius:12px;padding:10px;font:inherit;font-weight:700;color:#2E4A34!important;text-decoration:none;cursor:pointer}",
      ".gg-auth-menu a:hover,.gg-auth-menu button:hover,.gg-auth-menu a:focus-visible,.gg-auth-menu button:focus-visible{background:#F3F1E4;outline:none}",
      "@media(max-width:640px){.gg-auth{margin-left:auto}.gg-auth-login{padding:8px 14px}}"
    ].join('');
    document.head.appendChild(style);
    var wrap=document.createElement('div');wrap.className='gg-auth';
    wrap.innerHTML='<a class="gg-auth-login" href="account.html">Log in</a>';
    host.appendChild(wrap);
    function loadSupabase(cb){
      if(window.supabase&&window.supabase.createClient)return cb();
      var s=document.createElement('script');
      s.src='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.0/dist/umd/supabase.js';
      s.onload=cb;s.onerror=function(){};document.head.appendChild(s);
    }
    loadSupabase(function(){
      if(!window.supabase)return;
      var sb=window.supabase.createClient(SB_URL,SB_KEY);
      function render(user){
        if(!user){wrap.innerHTML='<a class="gg-auth-login" href="account.html">Log in</a>';return}
        var meta=user.user_metadata||{};
        var name=String(meta.full_name||meta.name||meta.first_name||(user.email?user.email.split('@')[0]:'Account')).trim()||'Account';
        var initial=(name.match(/[A-Za-z0-9]/)||['G'])[0].toUpperCase();
        wrap.innerHTML='';
        var btn=document.createElement('button');
        btn.type='button';btn.className='gg-auth-avatar';btn.textContent=initial;
        btn.setAttribute('aria-label','Account menu for '+name);
        btn.setAttribute('aria-haspopup','menu');btn.setAttribute('aria-expanded','false');
        var menu=document.createElement('div');
        menu.className='gg-auth-menu';menu.setAttribute('role','menu');menu.hidden=true;
        var head=document.createElement('div');head.className='gg-auth-name';head.textContent=name;menu.appendChild(head);
        [['My dashboard','account.html'],['My visits','account.html'],['Account settings','account.html']].forEach(function(item){
          var a=document.createElement('a');a.href=item[1];a.textContent=item[0];a.setAttribute('role','menuitem');menu.appendChild(a);
        });
        var out=document.createElement('button');out.type='button';out.textContent='Log out';out.setAttribute('role','menuitem');
        out.addEventListener('click',async function(){
          out.disabled=true;out.textContent='Logging out…';
          try{await sb.auth.signOut()}catch(e){}
          window.location.href='index.html';
        });
        menu.appendChild(out);
        function close(){menu.hidden=true;btn.setAttribute('aria-expanded','false')}
        btn.addEventListener('click',function(e){
          e.stopPropagation();var open=menu.hidden;menu.hidden=!open;btn.setAttribute('aria-expanded',String(open));
          if(open){var first=menu.querySelector('a');if(first)first.focus()}
        });
        document.addEventListener('click',function(e){if(!wrap.contains(e.target))close()});
        document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){close();btn.focus()}});
        wrap.appendChild(btn);wrap.appendChild(menu);
      }
      sb.auth.getSession().then(function(res){render(res&&res.data&&res.data.session?res.data.session.user:null)}).catch(function(){});
      sb.auth.onAuthStateChange(function(_event,session){render(session?session.user:null)});
    });
  });
})();
