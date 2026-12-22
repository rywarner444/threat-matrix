const Rules = (() => {
  const relays = [8,12,17,31,36,40]
  const cells = Array.from({length:49},(_,i)=>i)
  const x = i=>i%7, y = i=>Math.floor(i/7)
  const VOID=-1, PACKET=-2, VAULT=-3, CRACKED=-4
  const kind = v=>v<0?0:Math.floor(v/6) // normal, row, column, area, agent
  const color = v=>v===24 ? -1 : v%6
  const near = (a,b)=>cells.includes(a)&&cells.includes(b)&&Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b))===1
  function roll(s,n){
    s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0
    return Math.floor(s.seed*n/4294967296)
  }
  function groups(board){
    const result=[]
    for(const step of [1,7])for(const i of cells){
      const same=j=>j>=0&&j<49&&(step===7||y(i)===y(j))&&color(board[j])===color(board[i])
      if(board[i]<0||board[i]===24||same(i-step)||!same(i+step)||!same(i+2*step))continue
      const run=[]
      for(let j=i;same(j);j+=step)run.push(j)
      const joined=result.filter(g=>run.some(j=>g.ids.has(j)))
      const g={ids:new Set(run),runs:[run]}
      for(const old of joined){
        result.splice(result.indexOf(old),1)
        old.ids.forEach(j=>g.ids.add(j))
        g.runs.push(...old.runs)
      }
      result.push(g)
    }
    return result
  }
  function swapped(board,a,b){
    const copy=board.slice()
    ;[copy[a],copy[b]]=[copy[b],copy[a]]
    return copy
  }
  function combo(a,b){return a===24||b===24||(a>=6&&b>=6)}
  function options(s){
    const list=[]
    for(const a of cells)for(const b of [a+1,a+7]){
      if(!near(a,b)||s.board[a]<0||s.board[b]<0)continue
      const board=swapped(s.board,a,b)
      const pair=combo(board[a],board[b])
      if(!pair&&color(board[a])===color(board[b]))continue
      const runs=groups(board).filter(g=>g.ids.has(a)||g.ids.has(b))
      if(!pair&&!runs.length)continue
      const hits=runs.flatMap(g=>[...g.ids])
      let rank=Number(pair)*15+hits.filter(i=>s.left.includes(i)).length*10+
        hits.filter(i=>board[i]>=6).length*5+hits.length
      if(s.goal==='build')rank+=runs.filter(g=>g.ids.size>=4).length*25
      if(s.goal==='vault')rank+=s.left.filter(i=>hits.some(j=>near(i,j))).length*12
      if(s.goal==='packet')rank+=hits.filter(i=>s.left.some(j=>x(i)===x(j)&&i>j)).length*10
      list.push({a,b,rank})
    }
    return list.sort((u,v)=>v.rank-u.rank)
  }
  function stable(s){
    const free=cells.filter(i=>s.board[i]>=0)
    for(let attempt=0;attempt<150;attempt++){
      for(let n=free.length-1;n>0;n--){
        const i=free[n],j=free[roll(s,n+1)]
        ;[s.board[i],s.board[j]]=[s.board[j],s.board[i]]
      }
      if(!groups(s.board).length&&options(s).length)return
    }
    throw Error('No stable shuffle')
  }
  function create(seed,mission){
    const s={seed,board:[],moves:18,left:relays.slice(),score:0,best:0,tools:2,scans:3}
    for(const i of cells){
      const valid=[0,1,2,3,4,5].filter(c=>!(x(i)>=2&&s.board[i-1]===c&&s.board[i-2]===c)
        &&!(i>=14&&s.board[i-7]===c&&s.board[i-14]===c))
      s.board.push(valid[roll(s,valid.length)])
    }
    if(mission&&mission.goal){
      s.goal=mission.goal
      s.moves=mission.moves
      s.left=mission.targets.slice()
      for(const i of mission.holes)s.board[i]=VOID
      if(s.goal==='packet'||s.goal==='vault')
        for(const i of s.left)s.board[i]=s.goal==='packet'?PACKET:VAULT
    }
    if(!options(s).length)stable(s)
    return s
  }
  function reward(g,board,preferred){
    const ids=[...g.ids].sort((a,b)=>a-b)
    const line=g.runs.find(r=>r.length>=5)
    const cross=ids.filter(i=>g.runs.filter(r=>r.includes(i)).length>1)
    const type=line?4:cross.length?3:ids.length===4?(ids[1]-ids[0]===1?1:2):0
    if(!type)return
    const candidates=line||ids
    const index=[...(!line?cross:[]),...preferred,...candidates].find(i=>candidates.includes(i)&&board[i]<6)
    if(index!==undefined)return [index,type===4?24:type*6+board[index]]
  }
  // Pack each open vertical segment. Capsules leave through the bottom row.
  function fall(s,after,drops,delivered){
    for(let col=0;col<7;col++){
      let segment=[]
      function settle(){
        let n=0
        for(const i of segment)if(after[i]!==null){
          if(after[i]===PACKET&&y(segment[n])===6){
            delivered.push(i)
            continue
          }
          const dst=segment[n++]
          after[dst]=after[i]
          drops[dst]=(dst-i)/7
        }
        const distance=segment.length-n
        for(;n<segment.length;n++){
          after[segment[n]]=roll(s,6)
          drops[segment[n]]=distance
        }
        segment=[]
      }
      for(let i=42+col;i>=0;i-=7){
        if(after[i]===VOID||after[i]<=VAULT)settle()
        else segment.push(i)
      }
      settle()
    }
  }
  function turn(state,a,b){
    const tool=b===undefined
    if(!state.moves||!state.left.length||!cells.includes(a)||state.board[a]===VOID||state.board[a]===PACKET||
      (tool?!state.tools:!near(a,b)||state.board[a]<0||state.board[b]<0))return
    const s={...state,board:tool?state.board.slice():swapped(state.board,a,b)}
    const waves=[]
    let pair=!tool&&combo(s.board[a],s.board[b])
    let runs=tool?[]:groups(s.board)
    if(!tool&&!pair&&!runs.some(g=>g.ids.has(a)||g.ids.has(b)))return
    if(tool)s.tools--
    else s.moves--
    do {
      if(waves.length>=64)throw Error('Cascade limit')
      const board=s.board
      const hit=new Set(), fired=new Set(), effects=[], made=[]
      const add=condition=>{for(const i of cells)if(board[i]!==VOID&&board[i]!==PACKET&&condition(i))hit.add(i)}
      function fire(at,type,target){
        effects.push({at,type})
        if(type===4&&target===undefined){
          const count=[0,0,0,0,0,0]
          for(const v of board)if(v>=0&&v!==24)count[color(v)]++
          target=count.indexOf(Math.max(...count))
        }
        add(i=>{
          const dx=Math.abs(x(i)-x(at)),dy=Math.abs(y(i)-y(at))
          return type===1?dy===0:type===2?dx===0:type===3?Math.max(dx,dy)<=1:
            type===4?color(board[i])===target:type===5?dx*dy===0:
            type===6?Math.min(dx,dy)<=1:type===7?Math.max(dx,dy)<=2:true
        })
      }
      if(!waves.length&&tool)hit.add(a)
      if(pair){
        hit.add(a);hit.add(b);fired.add(a);fired.add(b)
        const [low,high]=[board[a],board[b]].sort((u,v)=>u-v)
        if(low===24)fire(b,8)
        else if(high===24){
          fire(b,4,color(low))
          if(kind(low))for(const i of cells)if(color(board[i])===color(low)){
            fired.add(i);fire(i,kind(low))
          }
        }else fire(b,kind(low)===3?7:kind(high)===3?6:5)
      }
      for(const g of runs){
        g.ids.forEach(i=>hit.add(i))
        const item=reward(g,board,waves.length||pair?[]:[b,a])
        if(item)made.push(item)
      }
      // Set iteration also visits newly struck tiles, once per position.
      for(const i of hit)if(kind(board[i])&&!fired.has(i)){
        fired.add(i)
        fire(i,kind(board[i]))
      }
      const restored=[],damaged=[]
      if(s.goal==='vault'){
        for(const i of s.left){
          if(hit.has(i)||[...hit].some(j=>board[j]>=0&&near(i,j))){
            damaged.push(i)
            if(board[i]===CRACKED)hit.add(i)
            else hit.delete(i)
          }
        }
      }
      const after=board.map((v,i)=>hit.has(i)?null:v)
      for(const i of damaged)if(board[i]===VAULT)after[i]=CRACKED
      for(const [i,v] of made)after[i]=v
      const drops=Array(49).fill(0)
      fall(s,after,drops,restored)
      if(s.goal==='packet')s.left=cells.filter(i=>after[i]===PACKET)
      else if(s.goal==='build'){
        restored.push(...made.slice(0,s.left.length).map(([i])=>i))
        s.left=s.left.slice(restored.length)
      }else{
        // A double infection loses exactly one layer per wave.
        s.left=s.left.filter(i=>{
          if(!hit.has(i)||restored.includes(i))return true
          restored.push(i)
          return false
        })
      }
      const points=hit.size*50*Math.min(5,waves.length+1)+restored.length*250
      s.score+=points
      waves.push({board,after,drops,hit:[...hit],damaged,made,effects,restored,points,score:s.score,left:s.left,pair})
      s.board=after
      pair=false
      runs=groups(after)
    }while(runs.length)
    s.best=Math.max(s.best,waves.length)
    const outcome=!s.left.length?'won':!s.moves?'lost':null
    const shuffle=!outcome&&!options(s).length
    if(shuffle){s.board=s.board.slice();stable(s)}
    return {state:s,waves,outcome,shuffle}
  }
  return {create,turn,options,groups,stable,near,relays,x,y,color,kind,VOID,PACKET,VAULT,CRACKED}
})()
if(typeof module!=='undefined')module.exports=Rules
