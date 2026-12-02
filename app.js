const app=document.getElementById('app');
let S=JSON.parse(localStorage.getItem('n5')||'{"xp":0,"done":{}}');
const save=()=>{localStorage.setItem('n5',JSON.stringify(S));document.getElementById('xp').textContent=S.xp+' XP'};
const shuffle=a=>[...a].sort(()=>Math.random()-.5);
const ALL=UNITS.flatMap(u=>u.words);
const label=w=>w.k?`${w.k}<small>${w.r}</small>`:w.r;
const $=s=>app.querySelector(s);

function home(){
 save();
 app.innerHTML='<h2>Units</h2>'+UNITS.map((u,i)=>`<button class='unit' data-i='${i}'><b>${i+1}. ${u.title}</b><span>${u.goal}</span><em>${S.done[u.id]!=null?'✓ best '+S.done[u.id]+'%':'new'}</em></button>`).join('');
 app.querySelectorAll('.unit').forEach(b=>b.onclick=()=>learn(UNITS[b.dataset.i]));
}

function learn(u,i=0){
 if(i>=u.words.length) return quiz(u);
 const w=u.words[i],last=i+1===u.words.length;
 app.innerHTML=`<p class='muted'>${u.title} · learn ${i+1}/${u.words.length}</p><div class='card'><div class='jp'>${label(w)}</div><div>${w.en}</div></div><button class='primary' id='nx'>${last?'Start quiz':'Next'}</button><button class='ghost' id='bk'>Back</button>`;
 $('#nx').onclick=()=>learn(u,i+1);$('#bk').onclick=home;
}

function quiz(u){
 let q=[];
 u.words.forEach(w=>{q.push({t:'mc',w,dir:'jp'},{t:'mc',w,dir:'en'},{t:'type',w})});
 u.sentences.forEach(s=>q.push({t:'build',s}));
 q=shuffle(q);
 const total=q.length;let mistakes=0;
 const step=()=>{
  if(!q.length) return finish();
  const ex=q.shift(),pct=Math.round((total-q.length)/total*100);
  const bar=`<div class='bar'><i style='width:${pct}%'></i></div>`;
  const done=(ok,ans)=>{
   if(ok)S.xp+=10;else{mistakes++;q.push(ex)}
   save();
   app.insertAdjacentHTML('beforeend',`<div class='fb ${ok?'ok':'no'}'>${ok?'Correct!':'Answer: '+ans}</div><button class='primary' id='go'>Continue</button>`);
   $('#go').onclick=step;
  };
  if(ex.t==='mc'){
   const w=ex.w,jp=ex.dir==='jp';
   const pool=shuffle(ALL.filter(x=>x.r!==w.r)).slice(0,3);
   const opts=shuffle([w,...pool]);
   app.innerHTML=bar+`<p class='muted'>${jp?'What does this mean?':'Pick the Japanese'}</p><div class='card'><div class='jp'>${jp?label(w):w.en}</div></div>`+opts.map((o,i)=>`<button class='opt' data-i='${i}'>${jp?o.en:label(o)}</button>`).join('');
   app.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
    app.querySelectorAll('.opt').forEach(x=>x.disabled=true);
    done(opts[b.dataset.i]===w,jp?w.en:w.r);
   });
  }else if(ex.t==='type'){
   const w=ex.w;
   app.innerHTML=bar+`<p class='muted'>Type it in kana</p><div class='card'><div class='jp'>${w.en}</div></div><input id='in' autocomplete='off' autofocus><button class='primary' id='ck'>Check</button>`;
   $('#ck').onclick=()=>{
    const v=$('#in').value.replace(/\s/g,'');
    $('#in').disabled=true;$('#ck').remove();
    done(v===w.r,w.r);
   };
  }else{
   const s=ex.s,picked=[];
   const bank=shuffle(s.t.map((x,i)=>({x,i})));
   const draw=()=>{
    app.innerHTML=bar+`<p class='muted'>Build the sentence</p><div class='card'>${s.en}</div><div class='line'>${picked.map(p=>`<button class='pk' data-i='${p.i}'>${p.x}</button>`).join('')}</div>`+bank.filter(b=>!picked.includes(b)).map(b=>`<button class='bk' data-i='${b.i}'>${b.x}</button>`).join('')+`<button class='primary' id='ck'>Check</button>`;
    app.querySelectorAll('.bk').forEach(b=>b.onclick=()=>{picked.push(bank.find(x=>x.i==b.dataset.i));draw()});
    app.querySelectorAll('.pk').forEach(b=>b.onclick=()=>{picked.splice(picked.findIndex(x=>x.i==b.dataset.i),1);draw()});
    $('#ck').onclick=()=>{
     const ok=picked.map(p=>p.x).join('')===s.t.join('');
     app.querySelectorAll('button').forEach(x=>x.disabled=true);
     done(ok,s.t.join(' '));
    };
   };
   draw();
  }
 };
 const finish=()=>{
  const score=Math.round(total/(total+mistakes)*100);
  S.done[u.id]=Math.max(S.done[u.id]||0,score);save();
  app.innerHTML=`<div class='card'><div class='jp'>完了!</div><p>Score ${score}% · ${mistakes} mistake(s)</p></div><button class='primary' id='hm'>Back to units</button>`;
  $('#hm').onclick=home;
 };
 step();
}
home();
