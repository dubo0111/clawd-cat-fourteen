'use strict'
const fs = require('node:fs')
const path = require('node:path')
const sharp = require('sharp')
const build = require('./build.cjs')

async function demo() {
  const input = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'demo-'))
  try {
    for (let i=0; i<24; i++) {
      const y = 138 + 32 * Math.cos(i*Math.PI/12)
      const svg = '<svg width="256" height="256" xmlns="http://www.w3.org/2000/svg">' +
        '<circle cx="128" cy="'+y+'" r="60" fill="#14877b"/></svg>'
      await sharp(Buffer.from(svg)).png().toFile(path.join(input, String(i).padStart(3,'0')+'.png'))
    }
    return await build(input, 'clawd-cat-fourteen-demo')
  } finally {
    fs.rmSync(input, {recursive:true, force:true})
  }
}
module.exports = demo
if (require.main === module) demo().then(console.log)
