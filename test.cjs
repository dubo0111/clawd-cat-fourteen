'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {unzipSync} = require('fflate')
const build = require('./build.cjs')

test('ZIP contains only the manifest and a one-second looping animation', async t => {
  const zip = await require('./demo.cjs')()
  t.after(() => fs.rmSync(path.dirname(zip), {recursive:true, force:true}))
  const entries = unzipSync(fs.readFileSync(zip))
  const names = Object.keys(entries).sort().reverse()
  assert.deepEqual(names,['clawd-cat-fourteen-demo/theme.json','clawd-cat-fourteen-demo/assets/idle.webp'])
  const read = name => Buffer.from(entries[name])
  const theme = JSON.parse(read(names[0]))
  for (const files of Object.values(theme.states)) assert.deepEqual(files, ['idle.webp'])
  const meta = await require('sharp')(read(names[1]),{animated:true}).metadata()
  assert.equal(meta.pages,24)
  assert.equal(meta.loop,0)
  assert.equal(meta.delay.reduce((a,b)=>a+b),1000)
})
test('reject invalid IDs and frame rates', async () => {
  await assert.rejects(build('.', '../bad'), /Invalid theme ID/)
  await assert.rejects(build('.', 'demo', 0), /fps/)
})
test('reject cropped frames', async t => {
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'crop-'))
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}))
  const svg = '<svg width="128" height="128"><circle cx="10" cy="50" r="20"/></svg>'
  for (const i of [1,2]) await require('sharp')(Buffer.from(svg)).png().toFile(path.join(dir,i+'.png'))
  await assert.rejects(build(dir,'demo'), /Cut off/)
})

test('numeric sort, directory exclusion and multistate ZIP', async t => {
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'clawd-cat-fourteen-'))
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}))
  fs.mkdirSync(path.join(dir,'bad.png'))
  for (const i of [10,2]) {
    const svg = '<svg width="128" height="128"><circle cx="60" cy="'+(65+i)+'" r="20"/></svg>'
    await require('sharp')(Buffer.from(svg)).png().toFile(path.join(dir,i+'.png'))
  }
  assert.deepEqual(build.listFrames(dir),['2.png','10.png'])
  const actions={idle:{dir},working:{dir,baseline:80},wave:{dir,fps:10}}
  const zip = await build.project({id:'cat',actions},dir,dir)
  assert.equal(path.dirname(path.dirname(zip)),dir)
  const entries = unzipSync(fs.readFileSync(zip))
  const theme = JSON.parse(Buffer.from(entries['cat/theme.json']))
  assert.equal(Object.keys(entries).length,4)
  assert.deepEqual(theme.states.working,['working.webp'])
  assert.deepEqual(theme.states.sleeping,['idle.webp'])
  assert.equal(theme.fileViewBoxes['working.webp'].y,315)
  assert.deepEqual(theme.reactions.clickLeft,{file:'wave.webp',duration:200})
})
test('clip baseline ignores an isolated low outlier', () => {
  const boxes = Array.from({length:20},(_,i)=>[10,20,110,i===19?126:96])
  const clip = {side:128,boxes,union:[10,20,110,126]}
  assert.equal(build.layout(clip).view.y,190)
  assert.throws(()=>build.layout(clip,150),/baseline/)
})
test('invalid actions and missing idle are rejected', async () => {
  await assert.rejects(build.project({id:'cat',actions:{}}),/Missing idle/)
  await assert.rejects(build.project({id:'cat',actions:{unknown:{},idle:{}}}),/Unknown action/)
})

test('output flag can precede, interrupt or follow positional arguments', () => {
  for (const i of [0,1,2,3]) {
    const args = ['frames','my-cat','24']
    args.splice(i,0,'--out','dist')
    assert.deepEqual(build.parseCLI(args),{args:['frames','my-cat','24'],output:'dist'})
  }
  assert.equal(build.parseCLI(['--out=dist','pet.json']).output,'dist')
  assert.throws(()=>build.parseCLI(['--out','x','--out','y']))
  assert.throws(()=>build.parseCLI(['--out']))
})
test('invalid input directory reports the action', async () => {
  for (const spec of [{}, {dir:3}, {dir:'  '}, null]) {
    await assert.rejects(build.project({id:'cat',actions:{wave:spec,idle:{}}}),/actions.wave.dir/)
  }
})
test('chunked archive round trip and digest mismatch', t => {
  const {writeArchive,verifyArchive} = require('./archive.cjs')
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'clawd-cat-fourteen-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const file = path.join(dir,'archive.zip')
  const payload = require('node:crypto').randomBytes(200000)
  writeArchive(file,{'test/data':payload})
  assert(payload.equals(unzipSync(fs.readFileSync(file))['test/data']))
  assert.throws(()=>verifyArchive(file,new Map([['test/data','incorrect']])),/test\/data/)
})
