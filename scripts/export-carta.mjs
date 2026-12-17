// Generate a one-time installer locally. No Google API calls or credentials.
import {readFile,mkdir,writeFile} from 'node:fs/promises'
const seed=JSON.parse(await readFile('src/data/carta.json','utf8'))
const tables=Object.fromEntries(Object.entries(seed).map(([name,rows])=>{
  const headers=Object.keys(rows[0])
  return [name,[headers,...rows.map(row=>headers.map(key=>row[key]))]]
}))
await mkdir('dist-ssr',{recursive:true})
await writeFile('dist-ssr/instal-lar-carta.gs', `
function installCartaOnCopy_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var allowed = PropertiesService.getScriptProperties().getProperty('CARTA_TEST_SHEET_ID');
  if (!allowed || ss.getId() !== allowed) throw new Error('Cal identificar la còpia de proves.');
  var tables = ${JSON.stringify(tables)};
  var names = Object.keys(tables);
  if (names.some(function(name) {return ss.getSheetByName(name);})) throw new Error('Ja existeixen pestanyes de carta.');
  names.forEach(function(name) {
    var rows = tables[name];
    var sheet = ss.insertSheet(name);
    sheet.getRange(1,1,rows.length,rows[0].length).setValues(rows);
    sheet.setFrozenRows(1);
  });
}
`)
console.log('Generated dist-ssr/instal-lar-carta.gs (local file only)')
