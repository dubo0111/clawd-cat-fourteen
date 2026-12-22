'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const {writeArchive} = require('./archive.cjs')
const {parseArgs} = require('node:util')
const sharp = require('sharp')
const {assemble, chunks, alpha, verifyAnimation, sha} = require('./codec.cjs')

function listFrames(input) {
  const numeric = new Intl.Collator('en', {numeric:true})
  return fs.readdirSync(input, {withFileTypes:true})
    .filter(f => f.isFile() && /[.]png$/i.test(f.name))
    .map(f => f.name).sort((a,b) => numeric.compare(a,b) || a.localeCompare(b,'en'))
}

async function encode(input, fps) {
  assert(Number.isInteger(fps) && fps >= 1 && fps <= 60, 'Expected 1–60 fps')
  const files = listFrames(input)
  assert(files.length >= 2 && files.length <= 600, 'Expected 2–600 PNG files')
  const frames = []
  let side
  const time = i => Math.round(i * 1000 / fps)
  for (const [i, file] of files.entries()) {
    const image = sharp(path.join(input, file), {limitInputPixels: 2048 ** 2})
    const meta = await image.metadata()
    side ??= meta.width
    assert(meta.format === 'png' && meta.hasAlpha && side >= 128 &&
      meta.width === side && meta.height === side, 'Check PNG size and alpha: ' + file)
    const raw = await image.toColourspace('srgb').ensureAlpha().raw().toBuffer()
    const still = await sharp(raw, {raw: {width: side, height: side, channels: 4}})
      .webp({quality: 90, alphaQuality: 100}).toBuffer()
    const data = Buffer.concat(chunks(still)
      .filter(c => ['ALPH','VP8 ','VP8L'].includes(c.type)).map(c => c.raw))
    frames.push({data, delay: time(i+1)-time(i), hash: sha(alpha(raw))})
  }
  const bytes = assemble(side, frames, 0)
  const {boxes, union} = await verifyAnimation(bytes, side, frames.map(f => f.delay), 0, frames.map(f => f.hash))
  return {bytes, side, boxes, union, duration:time(frames.length)}
}

const round = v => Math.round(v*100)/100
function layout(clip, baseline) {
  const {side, boxes, union} = clip
  // Translate the entire clip equally so jumps and breathing remain intact.
  const bottoms = boxes.map(box => box[3]).sort((a,b) => a-b)
  const foot = baseline ?? bottoms[Math.floor(bottoms.length * 0.9)]
  assert(Number.isFinite(foot) && foot > 0 && foot <= side, 'Invalid baseline')
  const scale = 1000 / side
  const y = round(940 - foot * scale)
  const [l,t,r,b] = union
  return {
    view:{x:0, y, width:1000, height:1000},
    hit:{x:round(l*scale), y:round(t*scale+y), w:round((r-l)*scale), h:round((b-t)*scale)}
  }
}

async function project(config, base = '.', output = '.') {
  const {id, actions, fps = 24} = config
  assert(typeof id === 'string' && /^[a-z][a-z0-9-]{1,39}$/.test(id), 'Invalid theme ID')
  assert(actions?.idle, 'Missing idle action')
  const theme = structuredClone(require('./theme.json'))
  theme.name = id
  theme.fileViewBoxes = {}
  theme.fileHitBoxes = {}
  const entries = Object.create(null)
  let size = 0
  for (const [key, spec] of Object.entries(actions)) {
    assert(Object.hasOwn(theme.states,key) || key === 'wave', 'Unknown action: '+key)
    assert(typeof spec?.dir === 'string' && spec.dir.trim(), 'Missing or invalid actions.'+key+'.dir')
    const clip = await encode(path.resolve(base,spec.dir), spec.fps ?? fps)
    const file = key+'.webp'
    size += clip.bytes.length
    assert(size <= 80*1024*1024, 'Assets exceed 80 MiB')
    entries[id+'/assets/'+file] = clip.bytes
    const {view,hit} = layout(clip,spec.baseline)
    theme.fileViewBoxes[file] = view
    theme.fileHitBoxes[file] = hit
    if (key === 'idle') {
      theme.layout.contentBox = {x:hit.x,y:hit.y,width:hit.w,height:hit.h}
      theme.hitBoxes = {default:hit,wide:hit,sleeping:hit}
    }
    if (key === 'wave') {
      const reaction = {file,duration:clip.duration}
      theme.reactions = {clickLeft:reaction,clickRight:reaction}
    } else theme.states[key] = [file]
  }
  entries[id+'/theme.json'] = Buffer.from(JSON.stringify(theme,null,2))
  fs.mkdirSync(output,{recursive:true})
  const out = fs.mkdtempSync(path.resolve(output,'clawd-cat-fourteen-output-'))
  try {
    fs.mkdirSync(path.join(out,id,'assets'),{recursive:true})
    for (const [name,data] of Object.entries(entries)) fs.writeFileSync(path.join(out,name),data)
    const zip = path.join(out,id+'.zip')
    writeArchive(zip,entries)
    return zip
  } catch (error) {
    fs.rmSync(out,{recursive:true,force:true})
    throw error
  }
}

function build(input,id,fps=24,output) {
  return project({id,fps,actions:{idle:{dir:input}}},'.',output)
}
module.exports = Object.assign(build,{project,listFrames,layout,parseCLI})

function parseCLI(argv) {
  const {values,positionals} = parseArgs({args:argv,allowPositionals:true,
    options:{out:{type:'string',multiple:true}}})
  if (values.out) assert(values.out.length===1 && values.out[0].trim(),'Expected one --out directory')
  return {args:positionals,output:values.out?.[0]}
}

async function main(argv) {
  const {args,output} = parseCLI(argv)
  if (args.length===1 && args[0].endsWith('.json')) {
    return project(JSON.parse(fs.readFileSync(args[0],'utf8')),path.dirname(args[0]),output)
  }
  assert(args.length===2 || args.length===3,'Usage: build.cjs config.json | frames id [fps] [--out dir]')
  return build(args[0],args[1],Number(args[2] ?? 24),output)
}
if (require.main === module) main(process.argv.slice(2)).then(console.log).catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
