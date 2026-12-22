// Keep the offline edition self-contained and the hosted artwork cacheable.
const fs=require('node:fs')
const path=require('node:path')
const read=f=>fs.readFileSync('src/'+f,'utf8')
const embed=path=>'data:image/webp;base64,'+fs.readFileSync(path.slice(3)).toString('base64')
const html=read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,file)=>'<style>'+read(file)+'</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>'<script>'+read(file)+'</script>')
const asset=/\.\.\/public\/(assets\/[\w/-]+\.webp)/g
const offline=html.replace(asset,embed)
const site=html.replace(asset,(_,file)=>{
  fs.mkdirSync(path.dirname('dist/'+file),{recursive:true})
  fs.copyFileSync('public/'+file,'dist/'+file)
  return './'+file
})
for(const output of [offline,site]){
  if(/https?:|\.\.\/public|[A-Z]:\\/i.test(output))throw Error('Non-portable path')
}
fs.writeFileSync('dist/index.html',site)
fs.writeFileSync('dist/.nojekyll','')
fs.writeFileSync('First Response.html',offline)
console.log('HTML bytes', {site:Buffer.byteLength(site),offline:Buffer.byteLength(offline)})
