import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initial,menu,shopping,schedule,report,swap,clock} from './plan.mjs'
import {reply,ideas} from './merry.mjs'
const talk=(...lines)=>lines.reduce((s,line)=>reply(s,line).state,initial())
const row=(s,id)=>shopping(s).find(r=>r.id===id)

test('understands a holiday, number words and a mixed 12-hour clock',()=>{
  const s=talk("New Year’s Eve for eight at 7:30 pm")
  assert.deepEqual([s.occasion,s.guests,s.serve,s.guestsKnown,s.timeKnown],['New Year’s Eve',8,1170,true,true])
  assert.deepEqual(ideas(s),['Potatoes','Carrots','Mushrooms','Apples'])
})

test('guided short replies distinguish guests from serving times',()=>{
  const s=talk('Diwali','8','6')
  assert.equal(s.guests,8)
  assert.equal(s.serve,1080)
  assert.equal(clock(talk('for 5 at noon').serve),'12:00 PM')
  assert.equal(clock(talk('for 5 at midnight').serve),'12:00 AM')
  assert.equal(talk('4 adults and two kids at 19:10').guests,6)
})

test('a changing guest list preserves existing ingredient quantities',()=>{
  const s=talk('Christmas for 6 at 7pm','I have 1 kg of potatoes, 4 apples and mushrooms')
  assert.deepEqual(s.pantry,{potatoes:1000,apple:4,mushrooms:true})
  assert.equal(row(s,'potatoes').buy,200)
  assert.equal(row(s,'mushrooms').buy,0)
  const t=reply(s,'Make it 8').state
  assert.equal(row(t,'potatoes').buy,600)
  assert.equal(row(t,'apple').buy,4)
  assert.equal(row(t,'oil').buy,200)
  assert.equal(s.guests,6)
})

test('whole pantry items and emptying the pantry stay reversible',()=>{
  const stocked=talk('I have 1.5kg potatoes and 0.2 l oil')
  assert.equal(stocked.pantry.potatoes,1500)
  assert.equal(stocked.pantry.oil,200)
  assert.equal(row(stocked,'oil').buy,0)
  assert.equal(row(reply(stocked,'remove oil').state,'oil').buy,150)
  assert.deepEqual(reply(stocked,'clear pantry').state.pantry,{})
})

test('whole meal adjustments and extra portions share exact totals',()=>{
  const s=talk('4 guests','save 2 extra portions')
  assert.equal(row(s,'apple').buy,6)
  assert.equal(row(reply(s,'no leftovers').state,'apple').buy,4)
  const u=talk('7 guests')
  assert.deepEqual(menu(u).map(d=>d.count),[2,2,2])
})

test('pantry influences a course until the user explicitly swaps it',()=>{
  const s=talk('I have carrots')
  assert.equal(menu(s)[1].name,'Maple carrots')
  const chosen=reply(s,'swap side').state
  assert.equal(menu(chosen)[1].id,'greens')
  assert.equal(menu(reply(chosen,'Potatoes').state)[1].id,'greens')
  let cycle=s
  for(let i=0;i<3;i++)cycle=swap(cycle,1)
  assert.equal(menu(cycle)[1].id,menu(s)[1].id)
})

test('invalid inputs leave the entire previous state unchanged',()=>{
  const s=talk('New Year’s Eve for 7 at 6:40pm')
  for(const line of ['for 0','99 guests','at 31:55','at 7:99pm','3 g apples','6 ml oats',
     '25 extra portions','gluten free','xyzzx','<script>alert(1)</script>','a'.repeat(400)])assert.equal(reply(s,line).state,s,line)
})

test('midnight rolls into the previous day and ends at dinner',()=>{
  const s=talk('8 guests','at 00:20')
  const times=schedule(s)
  assert.ok(times[0].previous)
  assert.deepEqual(times.at(-1),{time:'12:20 AM',previous:false,label:'Serve 8 guests'})
  assert.match(report(s),/Previous day/)
})

test('a fully stocked plan shows no missing food and excludes the chat log',()=>{
  const s=talk('Winter feast for 5 at 6pm','anonymous-text-123')
  const full={...s,pantry:Object.fromEntries(shopping(s).map(r=>[r.id,true]))}
  const text=report(full)
  assert.match(text,/Everything is on hand/)
  assert.doesNotMatch(text,/anonymous-text/)
  assert.match(text,/Winter feast/)
})

test('all 27 course combinations produce nonnegative shopping totals',()=>{
  for(let i=0;i<27;i++){
    let s={...initial(),guests:i%24+1,extra:6}
    for(let j=0;j<3;j++)for(let n=0;n<Math.floor(i/3**j)%3;n++)s=swap(s,j)
    const rows=shopping(s)
    assert.ok(rows.every(r=>r.buy>=0&&r.buy+r.have===r.total))
    assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
    assert.doesNotMatch(report(s),/undefined|NaN/)
  }
})
