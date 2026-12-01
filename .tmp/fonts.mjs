import fs from 'node:fs';
import {brotliDecompressSync} from 'node:zlib';
const tags='cmap head hhea hmtx maxp name OS/2 post cvt\u0020 fpgm glyf loca prep CFF\u0020 VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG\u0020 sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill'.split(' ');
// Only these indices are needed; preserve the standard tag indices for transformed tables.
const names={0:'cmap',1:'head',2:'hhea',3:'hmtx',4:'maxp',5:'name',6:'OS/2',10:'glyf',11:'loca'};
const faces=[];
fs.mkdirSync('public/fonts',{recursive:true});
for(const file of fs.readdirSync('.next/static/media').filter(f=>f.endsWith('.woff2'))){
 const buf=fs.readFileSync('.next/static/media/'+file);let pos=48,offset=0;const tables={};
 function uint(){let n=0,b;do{b=buf[pos++];n=n*128+(b&127);}while(b&128);return n;}
 for(let i=0;i<buf.readUInt16BE(12);i++){
  const flags=buf[pos++],index=flags&63;let tag=names[index]||'other';
  if(index===63){tag=buf.toString('ascii',pos,pos+4);pos+=4;}
  let len=uint();const version=flags>>6;
  if((['glyf','loca'].includes(tag)&&version===0)||(!['glyf','loca'].includes(tag)&&version!==0))len=uint();
  tables[tag]={offset,len};offset+=len;
 }
 const decoded=brotliDecompressSync(buf.subarray(pos,pos+buf.readUInt32BE(20)));
 const name=tables.name;const base=name.offset,count=decoded.readUInt16BE(base+2),strings=base+decoded.readUInt16BE(base+4);const info={};
 for(let i=0;i<count;i++){const r=base+6+i*12,platform=decoded.readUInt16BE(r),id=decoded.readUInt16BE(r+6),len=decoded.readUInt16BE(r+8),at=strings+decoded.readUInt16BE(r+10);if(![1,2,13].includes(id)||info[id])continue;
 let b=Buffer.from(decoded.subarray(at,at+len));info[id]=platform===0||platform===3?b.swap16().toString('utf16le'):b.toString('latin1');}
 const weight=decoded.readUInt16BE(tables['OS/2'].offset+4);
 if(!file.includes('.p.'))continue;
 const family=info[1].startsWith('Poppins')?'Poppins':info[1].startsWith('Amiri')?'Amiri':'Noto Naskh Arabic';
 const style=/italic/i.test(info[2])?'italic':'normal';
 fs.copyFileSync('.next/static/media/'+file,'public/fonts/'+file);
 faces.push(`@font-face{font-family:'${family}';font-style:${style};font-weight:${family==='Noto Naskh Arabic'?'400 700':weight};font-display:swap;src:url('/fonts/${file}') format('woff2');}`);
 console.log(file,info[1],info[2],weight);
 if(info[13])fs.writeFileSync('public/fonts/'+family.replaceAll(' ','-')+'-LICENSE.txt',info[13]);
}
fs.writeFileSync('src/app/fonts.css','/* Existing site fonts, served locally. */\n'+faces.join('\n')+'\n:root{--font-poppins:"Poppins",sans-serif;--font-amiri:"Amiri",serif;--font-noto-naskh:"Noto Naskh Arabic",serif;}\n');
