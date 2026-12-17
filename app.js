const KEY='bodyMentorAI_v1';
const defaults={profile:{name:'',age:33,height:180,weight:65,target:75,goal:'gain',activity:'moderate'},foods:[],workouts:[],weights:[]};
let state=load();
function load(){try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){return structuredClone(defaults)}}
function persist(){localStorage.setItem(KEY,JSON.stringify(state));render()}
function today(){return new Date().toISOString().slice(0,10)}
function fmtDate(d){return new Date(d+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short'})}
function el(id){return document.getElementById(id)}
function toast(msg){const t=el('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2100)}
function showTab(tab){document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));el(tab+'View').classList.add('active');document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.tab===tab));window.scrollTo({top:0,behavior:'smooth'});if(tab==='profile')fillProfile()}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.tab)));
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.open)));
el('profileShortcut').onclick=()=>showTab('profile');
function fillProfile(){const p=state.profile;[['userName','name'],['userAge','age'],['userHeight','height'],['userWeight','weight'],['userTarget','target'],['userGoal','goal'],['userActivity','activity']].forEach(([a,b])=>el(a).value=p[b]??'')}
function render(){
 const p=state.profile,day=today(),foods=state.foods.filter(x=>x.date===day),workouts=state.workouts.filter(x=>x.date===day);
 const kcal=foods.reduce((s,x)=>s+x.calories,0),protein=foods.reduce((s,x)=>s+x.protein,0);
 el('todayLabel').textContent=new Date().toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'short'});
 el('goalCurrent').textContent=p.weight;el('goalTarget').textContent=p.target;
 const delta=Number(p.target)-Number(p.weight),total=Math.abs(Number(p.target)-Number(state.weights[0]?.weight??p.weight));
 const pct=Number(p.target)===Number(p.weight)?100:Math.max(0,Math.min(100,(Math.abs(Number(p.weight)-Number(state.weights[0]?.weight??p.weight)))/(total||1)*100));
 el('goalBar').style.width=(Number(p.weight)===Number(p.target)?100:Math.min(100,Math.max(5,100-Math.abs(delta)/Math.max(Number(p.target),1)*100)))+'%';
 el('goalCaption').textContent=`${p.weight} кг сейчас · цель ${p.target} кг`;
 el('caloriesToday').textContent=kcal;el('proteinToday').textContent=protein+' г';el('waterToday').textContent='—';el('workoutToday').textContent=workouts.length;
 el('nutritionCalories').textContent=kcal;el('nutritionProtein').textContent=protein;
 const targets={gain:[2400,120],loss:[1900,110],maintain:[2200,110],endurance:[2300,110]}[p.goal]||[2200,110];
 el('calorieTarget').textContent=targets[0];el('proteinTarget').textContent=targets[1];
 el('foodList').innerHTML=foods.length?foods.map(x=>entry(x.name,`${x.calories} ккал · ${x.protein} г белка`,fmtDate(x.date))).join(''):'<div class="empty">Пока нет записей. Добавь первый приём пищи.</div>';
 el('workoutList').innerHTML=state.workouts.length?state.workouts.slice().reverse().map(x=>entry(x.type,`${x.minutes} мин · ${x.feeling}`,fmtDate(x.date))).join(''):'<div class="empty">Тренировок пока нет. Запиши первое занятие.</div>';
 el('weightList').innerHTML=state.weights.length?state.weights.slice().reverse().map(x=>entry(x.weight+' кг',x.note||'Измерение веса',fmtDate(x.date))).join(''):'<div class="empty">История веса пока пустая.</div>';
}
function entry(title,sub,date){return `<div class="entry"><div><strong>${esc(title)}</strong><small>${esc(sub)}</small></div><div class="value">${date}</div></div>`}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
el('saveProfile').onclick=()=>{const p={name:el('userName').value.trim(),age:+el('userAge').value,height:+el('userHeight').value,weight:+el('userWeight').value,target:+el('userTarget').value,goal:el('userGoal').value,activity:el('userActivity').value};if(!p.age||!p.height||!p.weight||!p.target){toast('Заполни обязательные поля');return}state.profile=p;persist();toast('Профиль сохранён')};
el('saveFood').onclick=()=>{const name=el('foodName').value.trim(),calories=+el('foodCalories').value,protein=+el('foodProtein').value;if(!name||!Number.isFinite(calories)||calories<0||!Number.isFinite(protein)||protein<0){toast('Проверь название и значения');return}state.foods.push({name,calories,protein,date:today()});['foodName','foodCalories','foodProtein'].forEach(id=>el(id).value='');persist();toast('Добавлено в дневник')};
el('saveWorkout').onclick=()=>{const minutes=+el('workoutMinutes').value;if(!minutes||minutes<1){toast('Укажи длительность');return}state.workouts.push({type:el('workoutType').value,minutes,feeling:el('workoutFeeling').value,note:el('workoutNote').value.trim(),date:today()});el('workoutNote').value='';persist();toast('Тренировка сохранена')};
el('saveWeight').onclick=()=>{const weight=+el('weightInput').value;if(!weight||weight<20||weight>350){toast('Проверь значение веса');return}state.profile.weight=weight;state.weights.push({weight,note:el('weightNote').value.trim(),date:today()});el('weightInput').value='';el('weightNote').value='';persist();toast('Вес сохранён')};
document.querySelectorAll('[data-tip]').forEach(b=>b.onclick=()=>{const tips={mass:'Для набора массы обычно нужен небольшой профицит энергии, достаточное количество белка, силовые тренировки с постепенным увеличением нагрузки и сон. Отслеживай средний вес за неделю. Не форсируй набор.',loss:'Для снижения веса обычно используют умеренный дефицит энергии, полноценное питание, силовую активность и ежедневное движение. Избегай экстремальных ограничений и оценивай тенденцию за несколько недель.',energy:'Проверь сон, регулярность питания, нагрузку и восстановление. Если выраженная усталость сохраняется или сопровождается другими симптомами, обратись к врачу.',plateau:'Сначала проверь качество записей, регулярность и динамику за 2–4 недели. Вес может колебаться из-за воды и других факторов. Меняй план постепенно, а не после одного неудачного дня.'};el('coachAnswer').textContent=tips[b.dataset.tip]});
el('exportData').onclick=()=>{const blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='body-mentor-backup.json';a.click();URL.revokeObjectURL(url);toast('Резервная копия подготовлена')};
el('resetData').onclick=()=>{if(confirm('Удалить все записи на этом устройстве? Сначала экспортируй резервную копию.')){state=structuredClone(defaults);persist();fillProfile();toast('Данные очищены')}};
el('todayLabel').textContent=new Date().toLocaleDateString('ru-RU',{weekday:'short',day:'numeric',month:'short'});
fillProfile();render();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));