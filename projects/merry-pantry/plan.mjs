export const foods={
  mushrooms:['Mushrooms','g','mushrooms?'],
  pastry:['Puff pastry','g','(?:puff )?pastry'],
  onion:['Onion','g','onions?'],
  lentils:['Cooked lentils','g','(?:cooked )?lentils?'],
  peas:['Peas','g','peas?'],
  tomatoes:['Tomatoes','g','tomato(?:es)?'],
  potatoes:['Potatoes','g','potato(?:es)?'],
  rosemary:['Rosemary','g','rosemary'],
  carrots:['Carrots','g','carrots?'],
  maple:['Maple syrup','ml','maple(?: syrup)?'],
  beans:['Green beans','g','(?:green )?beans?'],
  lemon:['Lemons','','lemons?'],
  apple:['Apples','','apples?'],
  pear:['Pears','','pears?'],
  oranges:['Oranges','','oranges?'],
  dates:['Dates','g','dates'],
  sugar:['Brown sugar','g','(?:brown )?sugar'],
  oil:['Olive oil','ml','(?:olive )?oil'],
  oats:['Rolled oats','g','(?:rolled )?oats?'],
  cinnamon:['Cinnamon','g','cinnamon']
}
export const courses=['Main','Side','Dessert']
// Amounts are per portion. Individual fruit rounds up after portions are combined.
export const dishes=[
 [
  {id:'pie',name:'Mushroom pie',unit:'pie',capacity:6,
   items:{mushrooms:150,onion:40,lentils:80,pastry:60,oil:5},
   prep:'Soften the onion and mushrooms. Fold in cooked lentils, then cover with puff pastry and bake until golden.'},
  {id:'hash',name:'Lentil hash',unit:'pan',capacity:6,
   items:{lentils:160,peas:60,onion:50,oil:8},
   prep:'Soften chopped onion in olive oil. Stir in cooked lentils and peas and finish in a wide pan.'},
  {id:'stew',name:'Tomato stew',unit:'pot',capacity:8,
   items:{tomatoes:190,carrots:60,lentils:120,onion:35,oil:5},
   prep:'Soften onion and carrots in olive oil. Stir in chopped tomatoes and cooked lentils, then simmer together.'}
 ],[
  {id:'roast',name:'Roast potatoes',unit:'tray',capacity:6,
   items:{potatoes:200,oil:12,rosemary:1},
   prep:'Cut even pieces. Toss in olive oil and rosemary, spread on a tray and roast until crisp.'},
  {id:'maple',name:'Maple carrots',unit:'pan',capacity:6,
   items:{carrots:140,oil:6,maple:8},
   prep:'Slice and sauté the carrots, then glaze with maple syrup.'},
  {id:'greens',name:'Lemon beans',unit:'bowl',capacity:8,
   items:{beans:130,lemon:.25,oil:5},
   prep:'Steam the green beans. Toss with olive oil, fresh lemon juice and zest.'}
 ],[
  {id:'crumble',name:'Apple crumble',unit:'dish',capacity:6,
   items:{apple:1,oats:35,sugar:12,oil:8,cinnamon:1},
   prep:'Layer sliced apples with cinnamon. Top with oats, olive oil and sugar, then bake until golden.'},
  {id:'pears',name:'Spiced pears',unit:'pan',capacity:6,
   items:{pear:1,cinnamon:1,maple:12},
   prep:'Halve and core the pears. Simmer with maple syrup, cinnamon and a splash of water.'},
  {id:'citrus',name:'Orange & dates',unit:'bowl',capacity:8,
   items:{oranges:1,dates:35,cinnamon:1},
   prep:'Slice the oranges, pit and chop the dates and layer together with a little cinnamon.'}
 ]
]

export function initial(){
  return {occasion:'Christmas dinner',guests:6,serve:1140,extra:0,pantry:{},choices:[null,null,null],
    started:false,guestsKnown:false,timeKnown:false,stockKnown:false}
}
export const portions=s=>s.guests+s.extra
export const plural=(n,word)=>n+' '+word+(n===1?'':word==='dish'?'es':'s')
export function quantity(id,n){
  const unit=foods[id][1]
  if(unit==='g'&&n>=1000)return Number((n/1000).toFixed(3))+' kg'
  if(unit==='ml'&&n>=1000)return Number((n/1000).toFixed(3))+' L'
  return unit?n+' '+unit:String(n)
}
export function clock(t){
  const m=((t%1440)+1440)%1440
  return (Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+(m>=720?' PM':' AM')
}
function covered(stock,need){
  return stock===true?need:Math.min(need,stock||0)
}
export function menu(s){
  const n=portions(s)
  return dishes.map((options,j)=>{
    const score=d=>Object.entries(d.items).reduce((a,[id,per],i)=>{
      const need=Math.ceil(per*n)
      return a+(i===0?4:1)*covered(s.pantry[id],need)/need
    },0)
    const picked=s.choices[j]===null?
      options.reduce((best,d)=>score(d)>score(best)?d:best):
      options.find(d=>d.id===s.choices[j])
    return {...picked,count:Math.ceil(n/picked.capacity)}
  })
}
export function swap(s,i){
  const next={...s,choices:[...s.choices]}
  const options=dishes[i],k=options.findIndex(d=>d.id===menu(s)[i].id)
  next.choices[i]=options[(k+1)%options.length].id
  next.started=true
  return next
}
export function shopping(s){
  const totals={}
  for(const d of menu(s))for(const [id,n] of Object.entries(d.items)){
    totals[id]=(totals[id]||0)+Math.ceil(n*portions(s))
  }
  return Object.entries(totals).map(([id,total])=>{
    const have=covered(s.pantry[id],total)
    return {id,label:foods[id][0],total,have,buy:total-have}
  })
}
export function schedule(s){
  const [main,side,sweet]=menu(s)
  const load=Math.max(0,Math.ceil(portions(s)/6)-1)*15
  const oven=main.id==='pie'||side.id==='roast'
  const events=[
    [95+load+(sweet.id==='crumble'?40:0),'Set out ingredients and serving dishes'],
    [80+load+(sweet.id==='crumble'?40:0),'Start '+sweet.name.toLowerCase()],
    [64+load,'Prepare '+main.name.toLowerCase()],
    [side.id==='roast'?53+load:24+load,'Start '+side.name.toLowerCase()],
    [45+load,main.id==='pie'?'Bake the mushroom pie':'Cook '+main.name.toLowerCase()],
    [15,oven?'Check the trays and set the table':'Set the table'],
    [0,'Serve '+plural(s.guests,'guest')]
  ]
  return events.sort((a,b)=>b[0]-a[0]).map(([lead,label])=>{
    const start=s.serve-lead
    return {time:clock(start),previous:start<0,label}
  })
}
export function report(s){
  const lines=['MERRY PANTRY',s.occasion,plural(s.guests,'guest')+' at '+clock(s.serve),
    plural(s.extra,'extra portion'),'','MENU']
  for(const d of menu(s)){
    const amounts=Object.entries(d.items).map(([id,n])=>foods[id][0]+' '+quantity(id,Math.ceil(n*portions(s))))
    lines.push(d.name+' · '+plural(d.count,d.unit),amounts.join(' / '),d.prep,'')
  }
  lines.push('TO BUY')
  const list=shopping(s)
  const need=list.filter(r=>r.buy)
  for(const r of need)lines.push('[ ] '+r.label+' · '+quantity(r.id,r.buy))
  if(!need.length)lines.push('Everything is on hand.')
  lines.push('','ON HAND')
  const owned=Object.entries(s.pantry)
  for(const [id,q] of owned)lines.push(foods[id][0]+' · '+(q===true?'enough':quantity(id,q)))
  if(!owned.length)lines.push('None listed.')
  lines.push('','PREP TIMELINE')
  for(const e of schedule(s))lines.push((e.previous?'Previous day · ':'')+e.time+' · '+e.label)
  lines.push('','Planning estimates only. Check quantities, cooking times, oven space and ingredients before you cook.',
    'If two dishes share an oven, check the recipes and allow time for separate batches.')
  return lines.join('\n')+'\n'
}
