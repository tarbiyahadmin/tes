import fs from 'node:fs';
import path from 'node:path';
const root=process.cwd();
// Only known obsolete source files inside this checkout are removed.
function remove(file){const absolute=path.resolve(root,file);if(!absolute.startsWith(root+path.sep))throw new Error('Outside checkout');fs.unlinkSync(absolute);}
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]);}
const keepApp=new Set(['src/app/page.tsx','src/app/layout.tsx','src/app/not-found.tsx','src/app/[...slug]/page.tsx','src/app/sitemap.ts','src/app/robots.ts'].map(p=>path.normalize(p)));
for(const file of files('src/app'))if(/\.(ts|tsx)$/.test(file)&&!keepApp.has(file))remove(file);
for(const file of files('src/views'))if(path.basename(file)!=='SchoolPage.tsx')remove(file);
for(const file of files('studio/schemaTypes'))if(!['school.ts','index.ts'].includes(path.basename(file)))remove(file);
// Remove unused Academy marketing/SEO integrations; preserve shared UI primitives.
const entries=[...keepApp];const used=new Set();
function visit(file){if(used.has(file)||!fs.existsSync(file))return;used.add(file);const text=fs.readFileSync(file,'utf8');
 for(const m of text.matchAll(/(?:from\s+|import\s*)['"]([^'"]+)['"]/g)){
 const spec=m[1];if(!spec.startsWith('.')&&!spec.startsWith('@/'))continue;
 const base=spec.startsWith('@/')?path.join('src',spec.slice(2)):path.join(path.dirname(file),spec);
 const next=[base,base+'.ts',base+'.tsx',path.join(base,'index.ts')].find(p=>fs.existsSync(p)&&fs.statSync(p).isFile());if(next&&/\.(ts|tsx)$/.test(next))visit(next);
 }}
entries.forEach(visit);
for(const dir of ['src/lib','src/components'])for(const file of files(dir))if(/\.(ts|tsx)$/.test(file)&&!used.has(file)&&!file.includes(path.join('components','ui')))remove(file);
for(const file of ['scripts/verify-production.mjs','public/favicon.ico','public/googlec4ec5f5b4036b691.html'])if(fs.existsSync(file))remove(file);
fs.writeFileSync('src/index.css',fs.readFileSync('src/index.css','utf8').replaceAll('Tarbiyah Academy','Tarbiyah Elementary'));
for(const file of ['package-lock.json','studio/package-lock.json']){const lock=JSON.parse(fs.readFileSync(file,'utf8'));const pkg=JSON.parse(fs.readFileSync(path.join(path.dirname(file),'package.json'),'utf8'));lock.name=pkg.name;lock.packages[''].name=pkg.name;if(file.startsWith('studio'))lock.packages[''].devDependencies=pkg.devDependencies;fs.writeFileSync(file,JSON.stringify(lock,null,2)+'\n');}
console.log('Removed obsolete Academy routes, schemas and unused code. Preserved shared design and fonts.');

