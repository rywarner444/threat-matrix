// Harbor Signal • First Response • E minor • 100 BPM, 32 bars.
// Chord voicings are MIDI pitches. Each lead entry is [sixteenth, pitch, length].
const Scores = {
  'soc-01': {
    title:'Harbor Signal', bpm:100,
    harmony:{
      e:[40,55,59,62,66], c:[36,55,59,62,64], g:[31,54,57,59,62],
      d:[38,54,57,59,64], a:[33,55,59,60,64], b:[35,54,57,62,66]
    },
    phrases:[
      [[2,71,2],[5,74,2],[8,78,4],[14,76,2]],
      [[0,71,5],[8,67,2],[11,69,2],[14,71,3]],
      [[3,74,3],[7,71,2],[10,69,3]],
      [[0,66,4],[6,69,2],[10,76,4]],
      [[0,79,3],[4,78,2],[7,74,5],[13,71,2]],
      [[0,76,6],[9,74,2],[12,71,3]],
      [[2,69,2],[5,71,2],[8,74,4],[14,69,2]],
      [[0,66,6],[10,64,4]],
      [[0,72,5],[6,71,2],[9,67,4]],
      [[2,64,3],[7,67,2],[10,71,4]],
      [[0,74,4],[6,78,3],[11,76,4]],
      [[0,71,6],[10,69,2],[13,66,3]]
    ],
    // Arrangement data is independent of board seeds and game events.
    bars:[
      {chords:'ecgd',melody:[0,1,-1,3],energy:1},
      {chords:'ecgd',melody:[0,1,2,3],energy:2},
      {chords:'cegd',melody:[4,5,6,7],energy:3},
      {chords:'cead',melody:[4,5,8,3],energy:3},
      {chords:'aceb',melody:[8,9,-1,11],energy:0},
      {chords:'acgd',melody:[8,9,10,11],energy:2},
      {chords:'ecgd',melody:[0,1,2,3],energy:3},
      {chords:'cead',melody:[4,5,6,7],energy:1}
    ],
    pulse:[0,2,3,1,2,1,3,2]
  }
}


