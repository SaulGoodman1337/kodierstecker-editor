// Aufruf: node test.mjs <ordner> ; prüft alle f01-Images darin gegen den Kern aus index.html
import {readFileSync,readdirSync} from "node:fs";
import assert from "node:assert";

const html=readFileSync(new URL("./index.html",import.meta.url),"utf8");
const core=html.split("//CORE-START")[1].split("//CORE-END")[0];
const {crcStored,crcCalc,setByte,detect,f02Mirror,p106Calc}=new Function(core+"return {crcStored,crcCalc,setByte,detect,f02Mirror,p106Calc};")();

const dir=process.argv[2];
const files=readdirSync(dir,{recursive:true}).filter(f=>f.endsWith(".bin"));
let n=0,k=0;
for(const f of files){
  const d=new Uint8Array(readFileSync(`${dir}/${f}`));
  if(detect(d)==="f02"){for(let i=0;i<512;i++){const j=f02Mirror(i);if(j!==null)assert.strictEqual(d[i],d[j],f+" "+i);}assert.strictEqual(p106Calc(d),d[0x13],f+" P106");k++;continue;}
  if(detect(d)!=="f01")continue;
  assert.strictEqual(crcCalc(d),crcStored(d),f);
  for(let o=0x30;o<0x40;o+=2)assert.strictEqual(d[o]^d[o+1],255,f+" Paar "+o);
  const m=d.slice(); setByte(m,0x32,40);
  assert.strictEqual(m[0x33],0xd7);
  assert.strictEqual(crcCalc(m),crcStored(m));
  n++;
}
assert.ok(n>0,"keine f01-Images gefunden");
assert.ok(k>0);
console.log(`OK: ${n} f01-Images, ${k} f02-Images`);
