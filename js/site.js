{
const $=i=>document.getElementById(i),all=(s,r=document)=>[...r.querySelectorAll(s)];
document.documentElement.classList.add('js');
/* ページ切り替え: #id のページ、またはその中の見出しを表示する */
const pages=all('.page');
const show=first=>{
  const el=$(location.hash.slice(1))||$('home'),pg=el.closest('.page')||$('home');
  pages.forEach(p=>p.classList.toggle('now',p===pg));
  const top=pg.id.split('-')[0],par={service:'services',case:'cases',column:'columns'}[top]||pg.id;
  all('.main a,.menu nav a').forEach(a=>a.hash==='#'+par?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  $('menu').open=false;bar();
  if(el!==pg)el.scrollIntoView();else{scrollTo(0,0);if(!first)pg.querySelector('h1').focus({preventScroll:true})}
  self.ScrollTrigger?.refresh();
};
/* ヘッダーは写真を過ぎたら背景をつける */
const bar=()=>$('site').classList.toggle('on',scrollY>60||$('menu').open);
addEventListener('scroll',bar,{passive:true});$('menu').addEventListener('toggle',bar);addEventListener('hashchange',()=>show());
/* 工事の種類: 文章の位置に合わせて写真を切り替える */
const shots=all('#stack .ph'),arts=all('.s');shots[0].classList.add('on');
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)shots.forEach((x,i)=>x.classList.toggle('on',arts[i]===e.target))}),{rootMargin:'-48% 0px -48% 0px'});
arts.forEach(x=>seen.observe(x));
/* GSAP: 写真の視差、流れの線、題字 */
if(self.gsap&&self.ScrollTrigger&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  gsap.registerPlugin(ScrollTrigger);
  gsap.from('.hero h1 span',{clipPath:'inset(0 0 100% 0)',duration:1.8,stagger:.5,ease:'power3.out',clearProps:'clipPath'});
  gsap.from('.say',{y:24,opacity:0,duration:1.2,delay:1});
  all('.call>.ph img,.trio .ph img').forEach(x=>gsap.fromTo(x,{scale:1.14,yPercent:-5},{scale:1.14,yPercent:5,ease:'none',scrollTrigger:{trigger:x.parentNode,start:'top bottom',end:'bottom top',scrub:true}}));
  gsap.fromTo('.steps',{'--p':'0%'},{'--p':'100%',ease:'none',scrollTrigger:{trigger:'.steps',start:'top 85%',end:'top 35%',scrub:true}});
}
/* 場所の診断 */
const S=[
['キッチン',['冷えて固まった油','床下の管のたるみ','トラップの劣化'],['高圧洗浄','管の勾配を直す','トラップの交換']],
['浴室',['髪の毛と石けんかす','床下の接続部のずれ','管の中の汚れ'],['トラップの分解清掃','接続部の補修','管内の洗浄']],
['トイレ',['紙や異物の詰まり','床との接続部の劣化','屋外の管の詰まり'],['便器を外して除去','接続部の部材交換','屋外側から洗浄']],
['洗面・洗濯',['髪の毛や糸くず','排水ホースの外れ','立ち上がり管の詰まり'],['トラップの清掃','ホースの接続直し','立ち上がり管の洗浄']],
['屋外の排水管',['木の根の侵入','沈下による管のずれ','ますの破損'],['管内カメラ調査','根の除去と洗浄','管・ますの交換']]];
let sel=0,step=0,sent=false;
const li=a=>`<ul>${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
$('chips').innerHTML=S.map((s,i)=>`<button id="chip${i}">${s[0]}</button>`).join('');
const pick=i=>{sel=i;all('#view .ph').forEach((g,j)=>g.classList.toggle('on',i===j));S.forEach((_,j)=>$('chip'+j).setAttribute('aria-pressed',i===j));
  $('ans').innerHTML=`<div><b>考えられる原因</b>${li(S[i][1])}</div><div><b>主な工事方法</b>${li(S[i][2])}</div><a class="more" id="go" href="#estimate">見積もりへ進む</a>`};
$('chips').onclick=e=>{const b=e.target.closest('button');if(b){pick(+b.id.slice(4));save()}};
$('ans').onclick=e=>{if(e.target.closest('#go')){$('place'+sel).checked=true;step=1;sent=false;draw();save()}};
/* 記事の絞り込み */
const cols=all('#cols .card'),tag=c=>c.querySelector('.tag').textContent,cats=['すべて',...new Set(cols.map(tag))];
$('cats').innerHTML=cats.map((c,i)=>`<button id="cat${i}" aria-pressed="${!i}">${c}</button>`).join('');
$('cats').onclick=e=>{const b=e.target.closest('button');if(!b)return;all('button',$('cats')).forEach(x=>x.setAttribute('aria-pressed',x===b));cols.forEach(c=>c.hidden=b.id!=='cat0'&&tag(c)!==b.textContent)};
/* 見積もりフォーム（見本のため送信しない） */
const Q=[['place','困っている場所はどこですか？',S.map(s=>s[0]).concat('わからない')],['symptom','どんな症状ですか？',['流れが悪い','完全に詰まった','水が漏れている','臭い・音が気になる','古い管を交換したい','その他']],['when','いつごろ工事をご希望ですか？',['できるだけ早く','1か月以内','3か月以内','まだ決めていない']]];
const T=[['name','お名前','text','name'],['tel','電話番号','tel','tel'],['area','工事場所の市区町村','text','address-level2']];
const L={place:'場所',symptom:'症状',when:'時期',name:'お名前',tel:'電話番号',area:'工事場所',memo:'補足'};
$('qsteps').innerHTML=Q.map(([k,t,o])=>`<fieldset><legend>${t}</legend><div class="opts">${o.map((x,i)=>`<label><input type="radio" id="${k}${i}" name="${k}" value="${x}">${x}</label>`).join('')}</div></fieldset>`).join('')+`<fieldset><legend>ご連絡先を教えてください</legend>${T.map(([k,t,y,a])=>`<label class="f">${t}<input id="${k}" name="${k}" type="${y}" autocomplete="${a}"></label>`).join('')}<label class="f">補足（任意）<textarea id="memo" name="memo" rows="3"></textarea></label></fieldset>`;
const F=$('form'),fs=all('fieldset',F),vals=()=>Object.fromEntries(new FormData(F));
const draw=()=>{fs.forEach((f,i)=>f.hidden=i!==step);$('cnt').textContent=`質問 ${step+1} / 4`;$('prog').style.width=(step+1)*25+'%';$('back').style.visibility=step?'visible':'hidden';$('next').textContent=step<3?'次へ':'内容を確認する';$('err').textContent='';F.hidden=sent;$('done').hidden=!sent;
  if(sent){const v=vals();$('sum').replaceChildren(...Object.keys(L).filter(k=>v[k]).flatMap(k=>{const a=document.createElement('dt'),b=document.createElement('dd');a.textContent=L[k];b.textContent=v[k];return[a,b]}))}};
$('back').onclick=()=>{step--;draw();save()};
F.onsubmit=e=>{e.preventDefault();const v=vals();
  if(step<3){if(!v[Q[step][0]]){$('err').textContent='1つ選んでください。';return}step++;draw();fs[step].querySelector('input').focus({preventScroll:true})}
  else{const m=T.find(([k])=>!v[k].trim());if(m){$('err').textContent=m[1]+'を入力してください。';$(m[0]).focus();return}
    if(!/^[0-9０-９+()（）\-ー－\s]{10,}$/.test(v.tel.trim())){$('err').textContent='電話番号を市外局番から入力してください。';$('tel').focus();return}sent=true;draw();$('done').focus()}save()};
$('again').onclick=()=>{F.reset();step=0;sent=false;draw();save()};
const hot=window.claude?.hot,save=()=>hot?.snapshot?.(()=>({sel,step,sent,v:vals()}));F.oninput=save;
const start=d=>{if(d?.v){for(const[k,x]of Object.entries(d.v)){const e=F.elements[k];if(e)e.value=x}step=d.step||0;sent=!!d.sent}pick(d?.sel||0);draw()};
start({});show(true);hot?.ready?.(d=>d?.v&&start(d));
}
