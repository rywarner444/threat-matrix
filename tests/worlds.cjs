const {test}=require('node:test')
const assert=require('node:assert/strict')
const R=require('../src/rules')
const setup=(goal,targets,holes=[])=>R.create(34,{goal,targets,holes,moves:20})
test('packets cannot swap or be removed by a magnet, but fall into bottom ports',()=>{
 const s=setup('packet',[36],[0,6])
 assert.equal(R.turn(s,36,37),undefined)
 assert.equal(R.turn(s,36),undefined)
 assert.equal(R.turn(s,0),undefined)
 const result=R.turn(s,43)
 assert.equal(result.outcome,'won')
 assert.deepEqual(result.waves[0].restored,[36])
 assert(!result.state.board.includes(R.PACKET))
 assert.equal(result.state.board[0],R.VOID)
})
test('a cross blast only cracks a fresh vault once and gravity stops at it',()=>{
 const s=setup('vault',[24])
 s.board[22]=6;s.board[23]=12
 const first=R.turn(s,22,23).waves[0]
 assert.equal(first.after[24],R.CRACKED)
 assert.equal(first.after[17],s.board[17])
 const next=setup('vault',[24])
 next.board[24]=R.CRACKED
 assert.equal(R.turn(next,23).outcome,'won')
 assert.equal(R.turn(s,16).waves[0].after[24],R.VAULT)
})
test('one wave only removes one infection layer',()=>{
 const s=setup('purge',[8,8,9])
 const wave=R.turn(s,8,9).waves[0]
 assert.deepEqual(wave.left,[8,9])
})
test('creation counts for the prism objective without activation',()=>{
 const s=setup('build',[-1])
 const result=R.turn(s,38,45)
 assert.equal(result.outcome,'won')
 assert.equal(result.waves[0].made.length,1)
})
test('reshuffles keep obstacles, packets and gaps in place',()=>{
 for(const goal of ['packet','vault']){
  const s=setup(goal,[2,4],[0,42])
  const initial=s.board.slice()
  R.stable(s)
  for(const i of [0,2,4,42])assert.equal(s.board[i],initial[i])
  assert.equal(R.groups(s.board).length,0)
  assert.ok(R.options(s).length)
 }
})
