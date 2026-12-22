const http=require('node:http')
const fs=require('node:fs')
const server=http.createServer((req,res)=>{
  const prefix='/threat-matrix/'
  const name=req.url.slice(prefix.length)||'index.html'
  if(!req.url.startsWith(prefix)||! /^(index\.html|assets\/[\w/-]+\.webp)$/.test(name)
    ||!fs.existsSync('dist/'+name))return res.writeHead(404).end()
  res.setHeader('Content-Type',name.endsWith('.html')?'text/html; charset=utf-8':'image/webp')
  fs.createReadStream('dist/'+name).pipe(res)
})
server.listen(0,'127.0.0.1',()=>{
  server.unref()
  process.env.TEST_SITE='http://127.0.0.1:'+server.address().port+'/threat-matrix/'
  require('./campaign.cjs')
})
