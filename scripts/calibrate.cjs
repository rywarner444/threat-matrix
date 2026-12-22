// Offline equipment check. Only the review sheet belongs in documentation.
const fs = require('node:fs/promises')
const path = require('node:path')
const { chromium } = require('playwright')
const sharp = require('sharp')

async function run() {
  const root = path.resolve(__dirname, '..')
  const shader = await fs.readFile(path.join(__dirname, 'studio.frag'), 'utf8')
  const browser = await chromium.launch({ channel: 'chrome', headless: true })
  let png
  try {
    const page = await browser.newPage()
    png = await page.evaluate(source => {
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 1024
      const gl = canvas.getContext('webgl2', { premultipliedAlpha: false })
      if (!gl) throw new Error('WebGL 2 required for calibration')
      const program = gl.createProgram()
      function attach(type, code) {
        const shader = gl.createShader(type)
        gl.shaderSource(shader, code)
        gl.compileShader(shader)
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
          throw new Error(gl.getShaderInfoLog(shader))
        gl.attachShader(program, shader)
      }
      attach(gl.VERTEX_SHADER, `#version 300 es
        void main(){
          gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);
        }`)
      attach(gl.FRAGMENT_SHADER, source)
      gl.linkProgram(program)
      if (!gl.getProgramParameter(program, gl.LINK_STATUS))
        throw new Error(gl.getProgramInfoLog(program))
      gl.useProgram(program)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      const bytes = canvas.toDataURL().split(',')[1]
      if (gl.getError() !== gl.NO_ERROR) throw new Error('Render failed')
      return bytes
    }, shader)
  } finally {
    await browser.close()
  }
  const master = await sharp(Buffer.from(png, 'base64')).resize(512).png().toBuffer()
  const runtime = await sharp(master).resize(192).webp({ lossless: true }).toBuffer()
  const layers = []
  for (const [size, left, top] of [[512, 0, 0], [192, 544, 90], [72, 544, 330], [48, 632, 342], [36, 700, 348]]) {
    const input = await sharp(size === 512 ? master : runtime).resize(size).png().toBuffer()
    const { channels } = await sharp(input).metadata()
    const { data } = await sharp(input).raw().toBuffer({ resolveWithObject: true })
    if (channels !== 4 || data[3] !== 0 || data[2 * size * (size + 1) + 3] !== 255)
      throw new Error('Alpha check failed at ' + size)
    layers.push({ input, left, top })
  }
  await fs.mkdir(path.join(root, 'docs'), { recursive: true })
  await sharp({ create: { width: 784, height: 512, channels: 3, background: '#182841' } })
    .composite(layers).png().toFile(path.join(root, 'docs/calibration.png'))
  console.log('PNG and lossless WebP bytes', master.length, runtime.length)
}
run().catch(error => { console.error(error); process.exitCode = 1 })
