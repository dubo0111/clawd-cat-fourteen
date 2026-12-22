'use strict'
const fs = require('node:fs')
const assert = require('node:assert/strict')
const {Zip, ZipPassThrough, Unzip} = require('fflate')
const {createHash} = require('node:crypto')

// Consumes entries: each key is deleted after its bytes have been written.
function writeArchive(file, entries) {
  const fd = fs.openSync(file, 'wx')
  const expected = new Map()
  try {
    let complete = false
    const writer = new Zip((error, chunk, final) => {
      if (error) throw error
      fs.writeFileSync(fd, chunk)
      complete = final
    })
    for (const [name, data] of Object.entries(entries)) {
      expected.set(name, createHash('sha256').update(data).digest('hex'))
      const entry = new ZipPassThrough(name)
      writer.add(entry)
      for (let offset=0; offset<data.length; offset+=65536) {
        entry.push(data.subarray(offset,offset+65536),offset+65536>=data.length)
      }
      delete entries[name]
    }
    writer.end()
    assert(complete, 'Incomplete ZIP')
    assert(fs.fstatSync(fd).size <= 80*1024*1024, 'ZIP exceeds 80 MiB')
  } finally {
    fs.closeSync(fd)
  }
  verifyArchive(file,expected)
}

function verifyArchive(file, expected) {
  const pending = new Map(expected)
  const reader = new Unzip(entry => {
    assert(pending.has(entry.name), 'Unexpected ZIP entry')
    const hash = createHash('sha256')
    entry.ondata = (error,chunk,final) => {
      if (error) throw error
      hash.update(chunk)
      if (final) {
        assert.equal(hash.digest('hex'),pending.get(entry.name),entry.name)
        pending.delete(entry.name)
      }
    }
    entry.start()
  })
  const fd = fs.openSync(file,'r')
  try {
    for (;;) {
      const buf = Buffer.allocUnsafe(65536)
      const n = fs.readSync(fd,buf)
      reader.push(buf.subarray(0,n),n===0)
      if (!n) break
    }
    assert.equal(pending.size,0,'Missing ZIP entries')
  } finally {
    fs.closeSync(fd)
  }
}
module.exports = {writeArchive,verifyArchive}
