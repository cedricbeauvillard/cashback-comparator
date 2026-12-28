import readXlsxFile from 'read-excel-file';
import {parseImportCsv,importCsv} from '../../lib/adminImportCsv';
export async function readImportFile(file:File):Promise<unknown[][]>{
  if(file.size>8*1024*1024)throw Error('Fichier de 8 Mo maximum.');
  const name=file.name.toLowerCase();
  if(name.endsWith('.csv'))return parseImportCsv(await file.text());
  if(name.endsWith('.xlsx'))return readXlsxFile(file);
  throw Error('Choisissez un fichier Excel .xlsx ou un CSV UTF-8.');
}
export function downloadImport(name:string,rows:unknown[][]){
  const blob=new Blob([importCsv(rows)],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
