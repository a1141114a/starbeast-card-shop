/* Star beast league. The shop owns card inventory and prize settlement. */
(() => {
  'use strict';
  const W = window;
  const trainers = [
    {name: '阿屿', level: '新手', avatar: 0, team: [[0,0,1],[0,1,0],[1,0,1]]},
    {name: '桃子', level: '精英', avatar: 1, team: [[2,1,3],[2,2,2],[1,3,2]]},
    {name: '夏弦', level: '冠军', avatar: 4, team: [[3,4,4],[4,3,4],[4,4,3]]}
  ];
  const elements = ['木','火','水'];
  const extra = ['回复自身 20% 生命', '造成双倍攻击伤害', '保留 1 格能量'];
  const I = (name,n=18) => W.icon(name,n);
  const get = id => W.G.cards[id];
  const displayName = c => (c.baby?'幼·':'')+c.name+(c.foil?' ✦':'');
  const left = () => W.G.battleLeft();
  const allOwned = () => W.G.cards.filter(c=>W.G.s.owned[c.id]>0)
    .sort((a,b)=>(b.rank-a.rank)||Number(b.foil)-Number(a.foil)||b.atk-a.atk).map(c=>c.id);
  const element = set => `<span class="bt-dot bt-e${set}">${elements[set]}</span>`;
  const thumbnail = id => `<span class="bt-thumb" aria-hidden="true">${W.monArt(id)}</span>`;
  const coins = amount => `<strong class="bt-payout">${I('coin',16)}${amount}</strong>`;
  const zoom = '<svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6M7 10h6M10 7v6"/></svg>';
  const button = (action,label,classes='',disabled=false,attrs='') =>
    `<button type="button" data-bt="${action}" class="bt-btn ${classes}" ${attrs} ${disabled?'disabled':''}>${label}</button>`;
  const enlarge = (id,label,cls='')=>button('inspect-'+id,label,'bt-zoom '+cls,false,
    `aria-haspopup="dialog" aria-label="放大查看${displayName(get(id))}" title="放大卡面"`);
  function inspect(id) {
    const c=get(id);
    if(!c)return;
    const style=W.PrintStyles?.[c.set];
    W.sfx('tap');
    W.dialog(displayName(c),`<div class="bt-proof">
      <div class="bt-cardwrap">${W.cardHTML(id)}</div>
      <div class="bt-caption">${W.G.sets[c.set]}${style?.name?' · '+style.name:''}</div>
      <div class="bt-ability">${element(c.element)} <b>${c.skill}</b> ${extra[c.element]}</div>
    </div>`,'bt-inspect');
  }

  let level=0, deck=[], picked=null, game=null, result=null, explain=false, retreat=false;
  const PAGE_SIZE=12;
  const defaults=()=>({set:-1,element:-1,rank:-1,baby:-1,foil:-1,sort:0,page:0});
  let filters=defaults();
  function reset() {
    level=0; deck=[]; picked=game=result=null; explain=retreat=false;
    filters=defaults();
  }
  function rivals(n) {
    const day=W.G.s.day-1;
    return trainers[n].team[day%3].map((rank,i)=>{
      const type=(day+n+(day%2===0?i:2*i))%3;
      const foil=n===2 ? i===2||i===day%3 : n===1&&i===day%3;
      const baby=rank<=1&&(n===0?i===(day+1)%3:day%4===0);
      const pool=W.G.cards.filter(c=>c.element===type&&c.rank===rank&&c.foil===foil&&c.baby===baby);
      return pool[(day*7+Math.floor(day/3)+n*17+i*13)%pool.length].id;
    });
  }
  function mult(a,b) {
    return a===b?1:(a+2)%3===b?1.4:0.75;
  }
  function recommended() {
    const pool=allOwned();
    return rivals(level).slice(0,pool.length).map(id=>{
      const score = x => {
        const c = get(x);
        return c.atk*c.hp*mult(c.element,get(id).element);
      };
      pool.sort((a,b)=>score(b)-score(a));
      return pool.shift();
    });
  }
  function checkDeck(){
    deck=deck.filter(id=>W.G.s.owned[id]>0);
    if(deck.length<3) deck=[...new Set(deck.concat(recommended()))].slice(0,3);
    if(picked!==null&&!W.G.s.owned[picked]) picked=null;
  }
  function portrait(n) {
    return `<span class="bt-face" aria-hidden="true">${W.portrait(trainers[n].avatar)}</span>`;
  }
  function header(title) {
    return `<header class="bt-heading">
      <h2>${I('sword',26)}${title}</h2>
      <div class="bt-elements">${element(0)}<b>›</b>${element(2)}<b>›</b>${element(1)}<b>›</b>${element(0)}<span>克制伤害 ×1.4</span></div>
      <span class="bt-tickets">今日剩余 <b>${left()}</b> 次</span>
      ${button('help',explain?'收起规则':'对战规则','bt-small',false,`aria-expanded="${explain}"`)}
    </header>
    ${explain?`<div class="bt-rules bt-panel">
      <p><b>胜负</b>　选 3 张不同的卡，同种精灵的不同形态和版本可同时登场。击倒对手全队即获胜，卡牌不会消耗。败北获 ${W.G.lossReward} 金币，结算时扣 1 次机会。</p>
      <p><b>行动</b>　每回合先看对手意图，可免费换卡一次，再选择行动。防御先结算，随后我方先攻。被击倒的卡无法反击，替补下回合登场。</p>
      <p><b>克制</b>　木克水、水克火、火克木。克制伤害 ×1.4，被克制 ×0.75。普通攻击和防御各蓄 1 格能量，防御可抵挡 80% 伤害。</p>
      <p><b>绝招</b>　蓄满 2 格施放。木系造成 1.75 倍伤害并回血 20%，火系造成 2 倍伤害，水系造成 1.75 倍伤害且保留 1 格能量。冠军的队员自带 1 格能量。</p>
    </div>`:''}`;
  }
  function trainerRow(t,i) {
    const selected=i===level;
    const cards=rivals(i);
    return button('rival-'+i,`
      ${portrait(i)}
      <span class="bt-who"><b>${t.name}</b><span>${t.level}</span></span>
      <span class="bt-rivals">${cards.map(id=>`<span title="${displayName(get(id))} · ${W.G.ranks[get(id).rank]} · ${get(id).hp} 生命 / ${get(id).atk} 攻击">${thumbnail(id)}${element(get(id).element)}</span>`).join('')}</span>
      <span class="bt-prize">奖金${coins(W.G.rewards[i])}</span>
      <span class="bt-radio">${selected?I('check',13):''}</span>
    `,'bt-trainer'+(selected?' is-picked':''),false,`aria-pressed="${selected}"`);
  }
  function roster(reserve) {
    if(!reserve.length)return '<p class="bt-tip">暂无候选卡牌，开包收集新伙伴就能换阵。</p>';
    const options=(key,title,labels)=>{
      const labelsWithValue=labels.map((label,i)=>[i,label]);
      if(key!=='sort')labelsWithValue.unshift([-1,title]);
      return `<select aria-label="${title}" data-bt-filter="${key}">${labelsWithValue.map(([i,label])=>
        `<option value="${i}"${filters[key]===i?' selected':''}>${label}</option>`).join('')}</select>`;
    };
    const rows=reserve.map(get).filter(c=>
      ['element','rank','set','foil','baby'].every(key=>filters[key]<0||Number(c[key])===filters[key]));
    if(filters.sort===1)rows.sort((a,b)=>b.atk-a.atk);
    if(filters.sort===2)rows.sort((a,b)=>b.hp-a.hp);
    if(filters.sort===3)rows.sort((a,b)=>a.id%300-b.id%300);
    const total=Math.max(1,Math.ceil(rows.length/PAGE_SIZE));
    filters.page=Math.max(0,Math.min(total-1,filters.page));
    const start=filters.page*PAGE_SIZE;
    const bench=rows.slice(start,start+PAGE_SIZE).map(c=>{
      const id=c.id;
      return button('pick-'+id,`
        ${thumbnail(id)}<span class="bt-mon"><b>${displayName(c)}</b>
        <span class="bt-stat"><i>${W.G.ranks[c.rank]}</i>${I('sword',13)} ${c.atk} ${I('heart',13)} ${c.hp}</span></span>
        ${element(c.element)}`,'bt-reserve'+(picked===id?' is-picked':''),false,`aria-pressed="${picked===id}" title="${W.G.sets[c.set]} · ${displayName(c)} · ${c.skill}"`);
    }).join('');
    return `<div class="bt-filters">
      ${options('element','全部属性',elements.map(s=>s+'系'))}
      ${options('rank','全部稀有度',W.G.ranks)}
      ${options('set','全部系列',W.G.sets)}
      ${options('baby','全部形态',['进化态','小形态'])}
      ${options('foil','全部版本',['普卡','闪卡'])}
      ${options('sort','排序',['稀有优先','攻击最高','生命最高','图鉴顺序'])}
      ${button('clear','重置筛选','bt-small')}
    </div>
    ${bench?`<div class="bt-roster">${bench}</div>`:'<p class="bt-tip">没有符合条件的候选卡牌</p>'}
    <div class="bt-pagination"><span>符合条件 ${rows.length} 张</span>
      ${total>1?button('prior','上一页','bt-small',filters.page===0)+'<b>'+(filters.page+1)+' / '+total+'</b>'+button('next','下一页','bt-small',filters.page+1>=total):''}
    </div>`;
  }
  function team() {
    checkDeck();
    const reserve=allOwned().filter(id=>!deck.includes(id));
    const deckHTML=Array.from({length:3},(_,i)=>{
      const id=deck[i];
      if(id===undefined)return '<div class="bt-blank">等待出战</div>';
      const slot=i===0?'首发':'替补 '+i;
      const pick=button('pick-'+id,`<span class="bt-cardwrap">${W.cardHTML(id)}</span>`,
        'bt-hero'+(picked===id?' is-picked':''),false,`aria-pressed="${picked===id}" aria-label="选择${displayName(get(id))}，${slot}"`);
      return `<div class="bt-position">${pick}${enlarge(id,slot+zoom,'bt-slot')}</div>`;
    }).join('');
    const hint=deck.length<3?'至少需要 3 种卡牌，去开包补充阵容吧':picked!==null?
      `已选${displayName(get(picked))}，点${deck.includes(picked)?'另一张卡':'出战卡'}交换，再点一次取消`:'点两张卡交换位置，点放大镜查看卡面';
    return header('店内挑战赛')+`
      <div class="bt-setup">
        <div class="bt-panel bt-deck">
          <div class="bt-title"><h3>出战阵容 <small>${deck.length} / 3</small></h3>
          ${button('auto',I('bolt',16)+' 推荐配队','bt-small bt-green')}</div>
          <div class="bt-slots">${deckHTML}</div>
          <div class="bt-tip" aria-live="polite">${hint}</div>
        </div>
        <div class="bt-panel bt-selection">
          <div class="bt-title"><h3>挑选对手</h3><span>${I('trophy',18)} 累计胜场 ${W.G.s.won.reduce((a,b)=>a+b,0)}</span></div>
          ${trainers.map(trainerRow).join('')}
          ${button('start',left()<=0?'今日挑战已结束':'开始对战 '+I('arrow',19),'bt-start bt-primary',left()<=0||deck.length<3)}
        </div>
      </div>
      <div class="bt-panel bt-bench">
        <div class="bt-title"><h3>候选卡牌 <small>${reserve.length}</small></h3><span>不同形态可同时上场</span></div>
        ${roster(reserve)}
      </div>`;
  }

  const unit = (id,energy=0) => ({...get(id),name:displayName(get(id)),max:get(id).hp,energy,guards:0});
  const living = team => team.filter(c=>c.hp>0);
  function begin() {
    checkDeck();
    if(deck.length!==3||!left()) return;
    picked=result=null;
    explain=retreat=false;
    game={turn:1, ally:deck.map(id=>unit(id)), foe:rivals(level).map(id=>unit(id,level===2?1:0)),
      swapped:false, log:[],hits:[0,0], lastAction:0};
    game.intent=intent();
    W.sfx('open');
  }
  function intent() {
    const c=game.foe[0];
    if(c.energy===2) return 'skill';
    if(level>0&&c.guards===0&&c.energy===1&&
       (c.hp/c.max<.51||game.ally[0].energy===2)) return 'guard';
    return 'hit';
  }
  function damage(c,d,act,guard) {
    if(act==='guard') return 0;
    const power=act==='skill'?(c.element===1?2:1.75):1;
    return Math.max(1,Math.round(c.atk*power*mult(c.element,d.element)*(guard ? .2 : 1)));
  }
  function act(c,d,move,guard) {
    if(!c.hp) return 0;
    const amount=damage(c,d,move,guard);
    d.hp=Math.max(0,d.hp-amount);
    if(move==='skill'){
      c.energy=c.element===2?1:0;
      if(c.element===0)c.hp=Math.min(c.max,c.hp+Math.round(c.max*.2));
    } else {
      c.energy=Math.min(2,c.energy+1);
      if(move==='guard')c.guards++;
    }
    const verb=move==='skill'?c.skill:move==='guard'?'防御':'攻击';
    game.log.push(`${c.name} · ${verb}${amount?' −'+amount:''}${!d.hp?'，击倒'+d.name:''}`);
    return amount;
  }
  function promote(team){
    if(!team[0].hp&&living(team).length) team.unshift(...team.splice(team.findIndex(c=>c.hp>0),1));
  }
  function play(move){
    if(!game||retreat||Date.now()-game.lastAction<320)return;
    const a=game.ally[0],b=game.foe[0];
    if(move==='skill'&&a.energy<2)return;
    game.lastAction=Date.now();
    const enemy=game.intent;
    game.log=[];
    const toB=act(a,b,move,enemy==='guard');
    const toA=act(b,a,enemy,move==='guard');
    const won=!living(game.foe).length;
    if(won||!living(game.ally).length) {
      const settlement=W.G.finishBattle(level,won);
      result={...game,won,settlement};
      game=null;
      W.sfx(won?'win':'hit');
      return;
    }
    game.hits=[a.hp?toA:0,b.hp?toB:0];
    promote(game.ally);
    promote(game.foe);
    game.swapped=false;
    game.turn++;
    game.intent=intent();
    W.sfx('hit');
  }
  function reserveUnit(c,i,own) {
    const meter=`<span class="bt-mini-hp"><i style="width:${100*c.hp/c.max}%"></i></span>`;
    return button('swap-'+(i+1),thumbnail(c.id)+`
      <span><b>${c.name}</b>${meter}<small>${!c.hp?'已倒下':own&&!game.swapped?'换上场':c.hp+' HP'}</small></span>`,
      'bt-sidekick'+(!c.hp?' bt-down':''),!own||game.swapped||!c.hp||retreat);
  }
  function wing(team,own) {
    const c=team[0],hit=game.hits[own?0:1];
    const hpRatio=c.hp/c.max;
    return `<div class="bt-wing ${own?'bt-own':'bt-enemy'}">
      <div class="bt-fighter">
        ${enlarge(c.id,W.cardHTML(c.id)+(hit?`<span class="bt-impact">−${hit}</span>`:''),'bt-cardwrap'+(hit?' bt-hit':''))}
        <div class="bt-hpbox">
          <div class="bt-hptext">${I('heart',15)}<b>${c.hp}</b> / ${c.max}
            <span class="bt-charge" aria-label="能量 ${c.energy}/2">${I('bolt',14)}<i class="${c.energy>0?'full':''}"></i><i class="${c.energy>1?'full':''}"></i></span>
          </div>
          <div class="bt-life"><i class="${hpRatio<.25?'low':hpRatio<.5?'mid':''}" style="width:${hpRatio*100}%"></i></div>
        </div>
      </div>
      <div class="bt-side">
        <strong>${own?'我的队伍':trainers[level].name+'的队伍'}</strong>
        ${team.slice(1).map((x,i)=>reserveUnit(x,i,own)).join('')}
      </div>
    </div>`;
  }
  function arena() {
    const a=game.ally[0],b=game.foe[0],move=game.intent,guard=move==='guard';
    const amount=damage(b,a,move,false);
    const guardCost=damage(b,a,move,true);
    const effect=mult(a.element,b.element);
    const explainMove=guard?'抵挡 80% 伤害':('预计伤害 '+amount);
    const retreatPrompt=retreat?`<div class="bt-retreat bt-panel"><b>退出本场对战？</b>本场无奖励，不消耗挑战次数。
        ${button('stay','继续战斗','bt-small bt-green')}${button('leave','确认退出','bt-small')}</div>`:'';
    return header('第 '+game.turn+' 回合')+retreatPrompt+`
      <div class="bt-panel bt-battleground">
        <div class="bt-stage">
          ${wing(game.ally,true)}
          <div class="bt-versus">
            <div class="bt-vs" aria-hidden="true">${I('sword',28)}</div>
            <div class="bt-relation">${element(a.element)}${effect===1.4?'克制':effect===1?'同系':'被克制'}${element(b.element)}</div>
            <div class="bt-intent ${move==='skill'?'bt-danger':''}">
              <small>对手意图</small><b>${guard?'防御':move==='hit'?'普通攻击':b.skill}</b>
              <span>${explainMove}</span>
            </div>
          </div>
          ${wing(game.foe,false)}
        </div>
        <div class="bt-log" aria-live="polite">${game.log.length?game.log.map(part=>`<span>${part}</span>`).join(''):'每回合可以先换卡，再选行动。我方先攻！'}</div>
      </div>
      <div class="bt-moves">
        ${button('hit',I('sword',24)+`<span><b>普通攻击</b><small>伤害 ${damage(a,b,'hit',guard)} · 能量 +1</small></span>`,'bt-primary',retreat)}
        ${button('guard',I('shield',27)+`<span><b>防御蓄力</b><small>承伤 ${guardCost} · 能量 +1</small></span>`,'bt-green',retreat)}
        ${button('skill',I('bolt',27)+`<span><b>${a.skill}</b><small>${a.energy===2?'伤害 '+damage(a,b,'skill',guard)+' · 绝招':'能量 '+a.energy+' / 2'}</small></span>`,'bt-special',retreat||a.energy<2)}
      </div>
      <div class="bt-foot"><span>绝招效果 · ${extra[a.element]}</span>${button('retreat','退出对战','bt-small',retreat)}</div>`;
  }
  function summary() {
    const {won,turn,settlement,ally,log}=result;
    return header('对战结算')+`
      <div class="bt-panel bt-summary">
        <h2>${I(won?'trophy':'shield',28)}${won?'挑战成功':'惜败，再接再厉'}</h2>
        <p>${trainers[level].level}训练师 · ${trainers[level].name}　共 ${turn} 回合</p>
        <div class="bt-endteam">${ally.map(c=>enlarge(c.id,W.cardHTML(c.id),'bt-cardwrap')).join('')}</div>
        <div class="bt-earn">${settlement.ok?(won?'胜利奖励 ':'参与奖励 ')+coins('+'+settlement.price):settlement.msg}</div>
        <div class="bt-log">${log.map(part=>`<span>${part}</span>`).join('')}</div>
        <div class="bt-again">${button('back','返回组队','')}${button('again',left()>0?'再战一场':'今日次数已用完','bt-primary',left()<=0||allOwned().length<3)}</div>
      </div>`;
  }
  function onClick(event) {
    const btn=event.target.closest('#page .bt-root [data-bt]');
    if(!btn||btn.disabled) return;
    const [op,n]=btn.dataset.bt.split('-');
    const val=Number(n);
    if(op==='inspect')return inspect(val);
    if(op==='help') {
      explain=!explain;
      if(game)game.hits=[0,0];
    }
    else if(game) {
      if(op==='swap'&&!game.swapped&&!retreat&&game.ally[val]?.hp>0) {
        [game.ally[0],game.ally[val]]=[game.ally[val],game.ally[0]];
        game.swapped=true; game.hits=[0,0];
        game.log=[game.ally[0].name+' 登场！本回合已换卡，请选择行动。'];
      } else if(op==='retreat'){retreat=true;game.hits=[0,0];}
      else if(op==='stay')retreat=false;
      else if(op==='leave'&&retreat) {retreat=false;game=null;}
      else if(['hit','guard','skill'].includes(op))play(op);
      else return;
    } else if(result) {
      if(op==='back')result=null;
      else if(op==='again')begin();
      else return;
    } else if(op==='rival') {level=val; picked=null;}
    else if(op==='clear'){filters=defaults();picked=null;}
    else if(op==='prior'||op==='next'){filters.page+=op==='prior'?-1:1;}
    else if(op==='auto'){deck=recommended();picked=null;W.toast('已按对手属性搭配阵容');}
    else if(op==='pick') {
      const a=deck.indexOf(picked),b=deck.indexOf(val);
      if(picked===val)picked=null;
      else if(picked===null||a<0&&b<0)picked=val;
      else {
        if(a>=0)deck[a]=val;
        if(b>=0)deck[b]=picked;
        picked=null;
      }
    } else if(op==='start')begin();
    else return;
    if(!['hit','guard','skill','start','again'].includes(op))W.sfx('tap');
    W.render();
    if(['start','again','leave','back','retreat'].includes(op)||result&&op!=='help') {
      const root=document.querySelector('#page .bt-root');
      if(root&&root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start'});
    } else if(op==='pick'&&picked!==null&&!deck.includes(picked)&&window.innerWidth<=800) {
      document.querySelector('#page .bt-slots')?.scrollIntoView({block:'center',behavior:'smooth'});
    }
  }
  document.addEventListener('click',onClick);
  // Keep a held Esc from falling through to the shop after the preview closes.
  let dismissing=false;
  document.addEventListener('keydown',event=>{
    if(event.key!=='Escape')return;
    if(!event.repeat)dismissing=false;
    const preview=document.querySelector('#modal.bt-inspect[open]');
    if(!preview&&!dismissing)return;
    dismissing=true;
    event.preventDefault();
    event.stopPropagation();
    if(preview)W.closeModal();
  },true);
  document.addEventListener('keyup',event=>{
    if(event.key==='Escape')dismissing=false;
  },true);
  document.addEventListener('change',event=>{
    const select=event.target.closest('#page .bt-root [data-bt-filter]');
    if(!select||game||result)return;
    const key=select.dataset.btFilter;
    filters[key]=Number(select.value);
    filters.page=0;
    W.render();
    document.querySelector('#page .bt-root [data-bt-filter="'+key+'"]')?.focus({preventScroll:true});
  });
  W.Battle={
    render:()=>`<section class="bt-root">${result?summary():game?arena():team()}</section>`,
    active:()=>!!game,
    reset
  };
})();
