import {foods,courses,initial,swap,menu,clock,plural,shopping,quantity} from './plan.mjs'

const holidays=[
  [/\b(?:christmas|xmas)\b/,'Christmas dinner'],
  [/\bnew year(?:'s|s)?\b/,'New Year’s Eve'],
  [/\b(?:hanukkah|chanukah)\b/,'Hanukkah dinner'],
  [/\bthanksgiving\b/,'Thanksgiving'],
  [/\b(?:winter|solstice)\b/,'Winter feast'],
  [/\bdiwali\b/,'Diwali dinner'],
  [/\beid\b/,'Eid dinner'],
  [/\bkwanzaa\b/,'Kwanzaa feast'],
  [/\bfriendsgiving\b/,'Friendsgiving']
]
const numbers='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty'.split(' ')
const foodPatterns=Object.entries(foods).map(([id,[,unit,rx]])=>({
  id,unit,expr:new RegExp('\\b(?:(\\d+(?:\\.\\d+)?)\\s*(kilograms?|kg|grams?|g|ml|litres?|liters?|l)?(?:\\s+of)?\\s*)?'+rx+'\\b')
}))
const example=['Christmas for 6 at 7pm','New Year’s Eve for 4','Winter feast for 8']
export function ideas(s){
  if(!s.started)return example
  if(!s.guestsKnown)return ['4 guests','6 guests','8 guests']
  if(!s.timeKnown)return ['At noon','At 6pm','At 7:30pm']
  if(!s.stockKnown)return ['Potatoes','Carrots','Mushrooms','Apples']
  return ['Swap dessert','Save 2 extra portions','Shopping list','Timeline']
}
const next=s=>!s.guestsKnown?'How many people are coming?':
  !s.timeKnown?'What time would you like to eat?':
  !s.stockKnown?'What do you already have on hand?':
  'You can change a course, add ingredients or ask for the timeline.'

function when(line,waiting){
  if(/\bnoon\b/.test(line))return 720
  if(/\bmidnight\b/.test(line))return 0
  const m=line.match(/\b(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\.?\b/)||
    line.match(/\b(\d{1,2}):(\d{2})\b/)||
    line.match(/\b(?:at|eat|time to|serve by)\s+(\d{1,2})\b/)||
    (waiting&&line.match(/^(\d{1,2})$/))
  if(!m)return null
  const h=Number(m[1]),minute=Number(m[2]||0)
  if(minute>59||h>23||m[3]&&(h>12||!h))return false
  const hour=m[3]?h%12+(m[3]==='p'?12:0):!m[2]&&h>=1&&h<=9?h+12:h
  return hour*60+minute
}

function headcount(line,waiting){
  const bulk=[...line.matchAll(/\b(\d+)\s+(?:adults?|kids?|children|child)\b/g)]
  if(bulk.length)return bulk.reduce((sum,m)=>sum+Number(m[1]),0)
  const m=line.match(/\b(\d+)\s*(?:people|guests?|friends?|persons?|of us|for dinner)\b/)||
    line.match(/\b(?:for|party of|serving|make it|change to|we are|we're|expecting|guests to)\s+(\d+)\b(?![:.]|\s*(?:am|pm|portions?|leftovers?))/)||
    waiting&&line.match(/^(\d+)$/)
  return m?Number(m[1]):null
}

function remember(s,line){
  const names=[]
  for(const {id,unit,expr} of foodPatterns){
    const m=line.match(expr)
    if(!m)continue
    const context=line.slice(0,m.index)
    const negative=/\b(?:remove|no|out of|no more|without|don't have|ran out of)\s+(?:any\s+|the\s+)?$/.test(context)
    const label=foods[id][0].toLowerCase()
    if(negative||m[1]&&Number(m[1])===0){
      delete s.pantry[id]
      names.push('out of '+label)
      continue
    }
    const qty=Number(m[1]),u=m[2]
    if(m[1]){
      const measure=!u?'':/^(kg|kilogram|gram|g)/.test(u)?'g':'ml'
      const raw=qty*(u&&/^(kg|kilogram|l)/.test(u)?1000:1)
      const amount=Math.abs(raw-Math.round(raw))<1e-8?Math.round(raw):raw
      if(measure!==unit||!Number.isSafeInteger(amount)||amount>1e6)
        return {warning:'For '+label+', give me '+(unit==='g'?'a weight like 500 g':unit==='ml'?'a volume like 50 ml':'a whole number')+'. Or just name it if you have enough.'}
      s.pantry[id]=amount
      names.push(quantity(id,amount)+' '+label)
    }else{
      s.pantry[id]=true
      names.push('enough '+label)
    }
  }
  if(names.length)s.stockKnown=true
  return {names}
}
export function reply(previous,input){
  const unchanged=text=>({state:previous,text})
  const line=input.trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ')
    .replace(/\b[a-z]+\b/g,word=>numbers.includes(word)?String(numbers.indexOf(word)):word)
  if(!line||line.length>280)return unchanged('Try a short message like “Winter feast for 8 at 7pm”.')
  if(/\b(?:allerg\w*|gluten|medical|diabetic|nut[- ]free|vegan|kosher|halal|avoid|intolerance|dairy[- ]free)\b/.test(line))
    return unchanged('I can’t check dietary restrictions or allergens. Please verify every ingredient independently. Your plan is unchanged.')
  if(/^(?:reset|start over|new plan)[.!]?$/.test(line))return {state:initial(),text:'Welcome in! What are we celebrating?',reset:true}
  if(/^(?:hi|hello|help|what can you do)[.?!]*$/.test(line))
    return unchanged('I’m a local, rule-based planner. Try “Christmas for six at 7pm”, “I have 1 kg potatoes” or “swap dessert”. Name an ingredient alone to mark it fully stocked.')
  let s={...previous,pantry:{...previous.pantry},choices:[...previous.choices]}
  const say=[]
  let tab='menu'
  const changed=holidays.find(([p])=>p.test(line))
  if(changed){s.occasion=changed[1];say.push(s.occasion)}
  const guests=headcount(line,!previous.guestsKnown||previous.timeKnown)
  if(guests!==null){
    if(guests<1||guests>24)return unchanged('I can plan for 1 to 24 guests. How many are coming?')
    s.guestsKnown=true;s.guests=guests;say.push(plural(guests,'guest'))
  }
  const time=when(line,previous.guestsKnown&&!previous.timeKnown)
  if(time===false)return unchanged('Try a serving time like 6:30pm or 18:30.')
  if(time!==null){s.timeKnown=true;s.serve=time;say.push(clock(time))}
  const extra=line.match(/(\d+)\s*(?:extra(?: portions?| servings?)?|leftovers?|spare portions?)/)
  if(extra||/\b(?:no leftovers|no extra|skip leftovers)\b/.test(line)){
    const n=Number(extra?.[1]||0)
    if(n>6)return unchanged('Allow up to 6 extra portions. How many should I set aside?')
    s.extra=n;say.push(plural(n,'extra portion'))
  }
  if(/\b(?:empty pantry|clear pantry|nothing|start from scratch|no ingredients|skip pantry)\b/.test(line)){
    s.stockKnown=true;s.pantry={};say.push('I’ll put everything on the list')
  }else{
    const stock=remember(s,line)
    if(stock.warning)return unchanged(stock.warning)
    if(stock.names.length){
      say.push('Pantry updated — '+stock.names.join(', '))
      tab='shopping'
    }
  }
  const course=line.match(/\b(?:swap|switch|replace|change|different|another)\s+(?:the |my )?(main|side|dessert)\b/)
  if(course){
    const i=courses.findIndex(c=>c.toLowerCase()===course[1])
    s=swap(s,i);say.push('Let’s try '+menu(s)[i].name.toLowerCase())
    tab='menu'
  }
  if(/\b(?:timeline|when do i start|schedule|prep time)\b/.test(line)){
    tab='timeline';say.push('I’ve worked back from '+clock(s.serve))
  }else if(/\b(?:shopping|groceries|to buy|do i need)\b/.test(line)){
    tab='shopping';say.push(plural(shopping(s).filter(r=>r.buy).length,'item')+' left to buy')
  }else if(/\b(?:menu|what are we eating)\b/.test(line)){
    tab='menu';say.push(menu(s).map(d=>d.name).join(', '))
  }
  if(!say.length)return unchanged('I didn’t catch that. Try “8 guests”, “at 7pm”, “1 kg potatoes” or “swap main”.')
  s.started=true
  const first=!previous.started&&s.guestsKnown&&s.timeKnown&&!s.stockKnown&&!course&&tab==='menu'
  return {state:s,text:(first?'Lovely':say.join(' · '))+'. '+next(s),tab}
}
