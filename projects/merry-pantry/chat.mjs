import {initial,foods,menu,shopping,schedule,report,clock,plural,portions,quantity,courses} from './plan.mjs'
import {reply,ideas} from './merry.mjs'

const $=q=>document.querySelector(q)
const each=(q,f)=>document.querySelectorAll(q).forEach(f)
const field=$('#message'),content=$('#contents'),box=$('.conversation')
const el=(tag,name,text)=>{
  const item=document.createElement(tag)
  if(name)item.className=name
  if(text)item.textContent=text
  return item
}
let state=initial(),tab='menu',timer
function go(view){
  document.body.dataset.view=view
  each('#views button',b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)))
}
function notify(message){
  clearTimeout(timer)
  $('#notice').textContent=message
  timer=setTimeout(()=>$('#notice').textContent='',2600)
}
function answer(text){
  const row=el('div','bot')
  const avatar=el('i','pot art'),words=el('div')
  words.append(el('b','','Merry'),el('p','',text))
  row.append(avatar,words)
  $('#messages').append(row)
  const chips=$('#suggest')
  chips.replaceChildren()
  for(const idea of ideas(state)){
    const b=el('button','','')
    if(state.started&&Object.values(foods).some(([label])=>label===idea)){
      b.innerHTML='<svg aria-hidden="true"><use href="#plus"/></svg>'
    }
    b.append(document.createTextNode(idea))
    b.onclick=()=>submit(idea)
    chips.append(b)
  }
  box.scrollTop=box.scrollHeight
}
function coursesPanel(){
  for(const [i,d] of menu(state).entries()){
    const details=el('details','course')
    const row=el('summary')
    row.append(el('b','','0'+(i+1)),el('span','',d.name),el('i'),el('small','',plural(d.count,d.unit)))
    const wrap=el('div','more')
    const items=Object.entries(d.items).map(([id,n])=>foods[id][0]+' '+quantity(id,Math.ceil(n*portions(state))))
    const button=el('button','change','Swap '+courses[i].toLowerCase())
    button.onclick=()=>{
      submit('Swap '+courses[i].toLowerCase())
      content.querySelectorAll('summary')[i].focus()
    }
    wrap.append(el('p','',items.join(' · ')),el('p','',d.prep),button)
    details.append(row,wrap)
    details.ontoggle=()=>{
      if(!details.open)return
      for(const other of content.querySelectorAll('details'))if(other!==details)other.open=false
      content.scrollTop+=details.getBoundingClientRect().top-content.getBoundingClientRect().top-5
    }
    content.append(details)
  }
  content.append(el('p','hint','Select a dish for ingredients or a swap.'))
}
function shoppingPanel(){
  const list=shopping(state).filter(r=>r.buy)
  const line=(name,value)=>{
    const row=el('div','need')
    row.append(el('strong','',name),el('span','',value))
    content.append(row)
  }
  content.append(el('p','group',list.length?'To buy':'Everything is on hand'))
  for(const item of list)line(item.label,quantity(item.id,item.buy))
  const owned=Object.entries(state.pantry)
  if(owned.length){
    content.append(el('p','group','In your pantry'))
    for(const [id,n] of owned)line(foods[id][0],n===true?'Enough':quantity(id,n))
    content.append(el('p','hint','Say “remove oil” or “clear pantry” to update your supplies.'))
  }else content.append(el('p','hint','Tell Merry what you have to shorten this list.'))
}
function timelinePanel(){
  for(const event of schedule(state)){
    const row=el('div','event'),when=el('time','',event.time)
    if(event.previous)when.prepend(el('small','','Day before'))
    row.append(when,el('span','',event.label))
    content.append(row)
  }
  content.append(el('p','hint','Estimated start times. Allow for your equipment and extra oven batches.'))
}
function render(){
  $('#occasion').textContent=state.occasion
  $('#people').textContent=plural(state.guests,'guest')
  $('#time').textContent=clock(state.serve)
  const note=$('#servings')
  note.hidden=state.started&&!state.extra&&state.guestsKnown&&state.timeKnown
  note.textContent=state.extra?plural(state.extra,'extra portion')+' for later':
    !state.started?'Sample plan':!state.guestsKnown?'Guest count is an estimate':'Suggested serving time'
  $('#plan').dataset.tab=tab
  each('#tabs button',b=>b.setAttribute('aria-pressed',String(b.dataset.tab===tab)))
  content.replaceChildren()
  ;({menu:coursesPanel,shopping:shoppingPanel,timeline:timelinePanel})[tab]()
  content.scrollTop=0
  field.placeholder=state.started&&state.timeKnown&&!state.stockKnown?'Tell Merry what you have…':
    state.stockKnown?'Add food or change your plans…':'Tell Merry your plans…'
}
function reset(){
  state=initial();tab='menu'
  $('#messages').replaceChildren()
  field.value=''
  render();go('chat')
  answer('Welcome in! What are we celebrating?')
}
function submit(text){
  if(!text.trim())return
  const result=reply(state,text)
  if(result.reset){$('#confirm').showModal();return}
  state=result.state
  if(result.tab)tab=result.tab
  $('#messages').append(el('p','mine',text.trim()))
  field.value=''
  render()
  answer(result.text)
  if(result.tab&&/^(?:shopping list|timeline|menu)$/i.test(text.trim()))go('plan')
}
$('#compose').onsubmit=e=>{e.preventDefault();submit(field.value)}
$('#restart').onclick=()=>$('#confirm').showModal()
$('#confirm').onclose=e=>{
  if(e.target.returnValue==='reset')reset()
  e.target.returnValue='cancel'
}
each('#tabs button',b=>b.onclick=()=>{tab=b.dataset.tab;render()})
each('#views button',b=>b.onclick=()=>go(b.dataset.view))
$('#save').onclick=()=>{
  const item=el('a')
  item.href=URL.createObjectURL(new Blob([report(state)],{type:'text/plain;charset=utf-8'}))
  item.download='merry-pantry.txt'
  item.click()
  setTimeout(()=>URL.revokeObjectURL(item.href),60000)
  notify('Plan prepared for download')
}
reset()
document.fonts.ready.then(()=>{box.scrollTop=box.scrollHeight})
