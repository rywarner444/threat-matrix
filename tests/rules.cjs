const assert=require('node:assert/strict')
const test=require('node:test')
const R=require('../src/rules')
test('invalid move leaves all state intact',()=>{
 const s=R.create(34)
 for(const [a,b] of [[0,1],[6,7],[0,8],[-1,0],[0,0]])assert.equal(R.turn(s,a,b),undefined)
 assert.deepEqual(s,R.create(34))
})
test('B2 relay, last move victory, bonus and no double credit',()=>{
 const s=R.create(34)
 s.left=[8];s.moves=1
 const result=R.turn(s,8,9)
 assert.equal(result.outcome,'won')
 assert.equal(result.waves[0].points,400)
 assert.equal(result.state.moves,0)
 assert.deepEqual(result.waves.flatMap(w=>w.restored),[8])
 assert.equal(R.turn(result.state,8),undefined)
})
test('special creation and activation for every orientation',()=>{
 const found=new Set()
 for(let n=1;n<=200&&found.size<4;n++){
   const s=R.create(n)
   for(const m of R.options(s)){
     const result=R.turn(s,m.a,m.b)
     for(const w of result.waves)for(const [,v] of w.made)found.add(R.kind(v))
   }
 }
 assert.deepEqual([...found].sort(),[1,2,3,4])
 for(const [special,size] of [[6,7],[12,7],[18,9]]){
   const s=R.create(34)
   s.board[24]=special
   const result=R.turn(s,24)
   assert.equal(result.state.moves,18)
   assert.equal(result.state.tools,1)
   assert.equal(result.waves[0].hit.length,size)
 }
})
test('combined powers clear once, in either input order',()=>{
 for(const [u,v,count] of [[6,12,13],[6,18,33],[18,19,25],[24,24,49],[24,6,0],[24,2,0]]){
   for(const [a,b] of [[u,v],[v,u]]){
     const s=R.create(34)
     s.board[23]=a;s.board[24]=b
     const w=R.turn(s,23,24).waves[0]
     if(count)assert.equal(w.hit.length,count)
     else for(const i of R.relays)if(R.color(w.board[i])===R.color(v))assert.ok(w.hit.includes(i))
     assert.equal(w.points,new Set(w.hit).size*50+w.restored.length*250)
   }
 }
})
test('dead board shuffles without losing tiles or objectives',()=>{
 const s=R.create(34)
 s.board=s.board.map((_,i)=>(R.x(i)+R.y(i))%6)
 assert.equal(R.options(s).length,0)
 const sorted=s.board.slice().sort()
 R.stable(s)
 assert.deepEqual(s.board.slice().sort(),sorted)
 assert.equal(R.groups(s.board).length,0)
 assert.ok(R.options(s).length)
 assert.deepEqual(s.left,R.relays)
})
test('1000 seeded boards and deterministic turns',()=>{
 for(let seed=0;seed<1000;seed++){
   const s=R.create(seed)
   assert.equal(R.groups(s.board).length,0)
   const {a,b}=R.options(s)[0]
   const r=R.turn(s,a,b)
   assert.deepEqual(r,R.turn(s,a,b))
   assert.equal(r.state.moves,17)
   assert.equal(r.state.board.length,49)
   assert.ok(r.state.board.every(v=>Number.isInteger(v)&&v>=0&&v<=24))
   assert.equal(R.groups(r.state.board).length,0)
   assert.ok(r.outcome||R.options(r.state).length)
   for(const w of r.waves)for(let i=0;i<49;i++){
     const source=i-7*w.drops[i]
     if(source>=0&&!w.hit.includes(source))assert.equal(w.after[i],w.board[source])
   }
 }
})
