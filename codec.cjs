'use strict'
const assert=require('node:assert/strict')
const sharp=require('sharp')
const sha=b=>require('node:crypto').createHash('sha256').update(b).digest('hex')
sharp.cache(false)
function block(name, bytes) {
  const b=Buffer.alloc(8+bytes.length+(bytes.length&1))
  b.write(name); b.writeUInt32LE(bytes.length,4); bytes.copy(b,8)
  return b
}
function chunks(b) {
  assert.equal(b.toString('ascii',0,4),'RIFF')
  assert.equal(b.readUInt32LE(4),b.length-8)
  assert.equal(b.toString('ascii',8,12),'WEBP')
  const list=[]
  for(let i=12;i<b.length;) {
    const n=b.readUInt32LE(i+4), next=i+8+n+(n&1)
    assert(next<=b.length)
    list.push({type:b.toString('ascii',i,i+4),raw:b.subarray(i,next),data:b.subarray(i+8,i+8+n)})
    i=next
  }
  return list
}
function assemble(side, frames, plays=1) {
  const vp=Buffer.alloc(10)
  vp[0]=0x12 // alpha and animation
  vp.writeUIntLE(side-1,4,3); vp.writeUIntLE(side-1,7,3)
  const anim=Buffer.alloc(6)
  anim.writeUInt16LE(plays,4)
  const parts=[Buffer.from('WEBP'),block('VP8X',vp),block('ANIM',anim)]
  for(const {data,delay} of frames) {
    const h=Buffer.alloc(16)
    h.writeUIntLE(side-1,6,3); h.writeUIntLE(side-1,9,3)
    h.writeUIntLE(delay,12,3); h[15]=2
    parts.push(block('ANMF',Buffer.concat([h,data])))
  }
  return block('RIFF',Buffer.concat(parts))
}
function alpha(buf) {
  const a=Buffer.allocUnsafe(buf.length/4)
  for(let j=0;j<a.length;j++) a[j]=buf[j*4+3]
  return a
}
function bounds(a,side,start,cutoff) {
  let l=side,t=side,r=-1,b=-1
  for(let y=0;y<side;y++) {
    const row=start+y*side
    let x=0
    while(x<side && a[row+x]<cutoff) x++
    if(x===side) continue
    l=Math.min(l,x);t=Math.min(t,y);b=y
    x=side-1
    while(x>0 && a[row+x]<cutoff) x--
    r=Math.max(r,x)
  }
  assert(b>=0,'Empty frame')
  return [l,t,r+1,b+1]
}
async function verifyAnimation(bytes, side, times, plays, hashes) {
  const metadata=await sharp(bytes,{animated:true}).metadata()
  assert.equal(metadata.width,side)
  assert.equal(metadata.pageHeight,side)
  assert.equal(metadata.pages,hashes.length)
  assert.deepEqual(metadata.delay,times)
  assert.equal(metadata.loop,plays)
  assert(metadata.hasAlpha)
  const boxes=[],union=[side,side,0,0]
  for(let i=0;i<hashes.length;i+=24) {
    const pages=Math.min(24,hashes.length-i)
    const a=await sharp(bytes,{page:i,pages}).extractChannel('alpha').raw().toBuffer()
    assert.equal(a.length,side*side*pages)
    for(let j=0;j<pages;j++) {
      assert.equal(sha(a.subarray(j*side*side,(j+1)*side*side)),hashes[i+j],'Alpha mismatch '+(i+j))
      const outer=bounds(a,side,j*side*side,1)
      assert(outer[0]>0 && outer[1]>0 && outer[2]<side && outer[3]<side,'Cut off frame '+(i+j))
      outer.forEach((v,k)=>union[k]=k<2?Math.min(v,union[k]):Math.max(v,union[k]))
      boxes.push(bounds(a,side,j*side*side,96))
    }
  }
  return {boxes,union}
}
module.exports={assemble,chunks,alpha,verifyAnimation,sha}
