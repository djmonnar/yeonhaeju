import {initializeAuth,signInWithEmailAndPassword,signOut,onAuthStateChanged,browserSessionPersistence,inMemoryPersistence,setPersistence} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';

export async function signInBeforeReading(app) {
  const auth=initializeAuth(app,{persistence:[browserSessionPersistence,inMemoryPersistence]});
  const header=document.querySelector('.topbar-right');
  const exit=document.createElement('button');
  exit.innerText='로그아웃';
  exit.style.cssText='border:1px solid currentColor;border-radius:8px;background:transparent;padding:6px 8px;font-size:12px;cursor:pointer;color:inherit;white-space:nowrap';
  if(document.querySelector('.topbar-title'))exit.style.color='#fff';
  exit.onclick=()=>signOut(auth);
  await auth.authStateReady();
  if(!auth.currentUser){
    const form=document.createElement('form');
    form.id='private-signin';
    form.method='post';
    form.innerHTML='<style>#private-signin{position:fixed;inset:0;overflow:auto;display:grid;place-items:center;background:#f4f7f5;font:15px sans-serif;color:#18332f;z-index:99999;padding:18px;box-sizing:border-box}#private-signin section{border:1px solid #dae4e1;border-radius:16px;padding:28px;width:min(100%,385px);box-sizing:border-box;background:white;display:grid;gap:18px}#private-signin label{display:grid;gap:6px}#private-signin input:not([type=checkbox]),#private-signin button{font-size:16px;background:white;padding:13px 12px;border:1px solid #809590;color:#173f37;border-radius:8px;width:100%;box-sizing:border-box}#private-signin button{background:#106f5d;color:#fff;border:0;cursor:pointer;font-weight:600}#private-signin a{color:#106f5d;text-align:center}#private-signin p{color:#ab372a;font-size:14px}#private-signin p:empty{display:none}</style><section><h2></h2><label>아이디<input name="username" autocomplete="username" required autocapitalize="none" spellcheck="false"></label><label>비밀번호<input name="password" type="password" autocomplete="current-password" required></label><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="remember" checked style="width:16px;height:16px;accent-color:#106f5d">이 탭에서 로그인 유지</label><p role="alert"></p><button type="submit">로그인</button><a href="https://yeonhaeju.web.app/">새 운영장부 열기</a></section>';
    form.querySelector('h2').textContent=document.title+' 로그인';
    document.body.append(form);
    await new Promise(resolve=>{
      form.onsubmit=async(event)=>{
        event.preventDefault();
        const btn=form.querySelector('button');
        if(btn.disabled)return;
        btn.disabled=true;
        const input=new FormData(form);
        try{
          const id=String(input.get('username')).trim().toLowerCase();
          if(!/^[a-z0-9_.-]{1,60}$/.test(id))throw new Error();
          await setPersistence(auth,input.has('remember')?browserSessionPersistence:inMemoryPersistence);
          await signInWithEmailAndPassword(auth,id+'@login.yeonhaeju.web.app',String(input.get('password')));
          form.reset();
          form.remove();
          resolve();
        }catch{
          form.querySelector('p').textContent='로그인하지 못했습니다. 아이디, 비밀번호와 연결 상태를 확인해 주세요.';
          btn.disabled=false;
        }
      };
    });
  }
  if(!auth.currentUser){location.reload();throw Error('로그인이 필요합니다.')}
  onAuthStateChanged(auth,user=>{if(!user){document.body.replaceChildren();location.reload();}});
  header.append(exit);
  document.getElementById('prevent-until-login').remove();
}
