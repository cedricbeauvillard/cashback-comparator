// Browser-safe CSV parser: French Excel semicolon, comma or tab; quoted cells and embedded newlines.
export function parseImportCsv(text:string):string[][] {
  text=text.replace(/^\uFEFF/,'');
  const first=text.split(/\r?\n/,1)[0];
  const delimiter=first.includes(';')?';':first.includes('\t')?'\t':',';
  const rows:string[][]=[];
  let row:string[]=[],value='',quoted=false,closed=false;
  const cell=()=>{row.push(value);value='';closed=false;};
  const line=()=>{cell();rows.push(row);row=[];if(rows.length>15001)throw Error('Fichier trop volumineux.');};
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){
      if(c==='"'){if(text[i+1]==='"'){value+='"';i++;}else{quoted=false;closed=true;}}
      else value+=c;
    }else if(c===delimiter){cell();}
    else if(c==='\r'||c==='\n'){if(c==='\r'&&text[i+1]==='\n')i++;line();}
    else if(c==='"'&&!value&&!closed){quoted=true;}
    else if(closed||c==='"')throw Error('CSV mal formé : guillemets invalides.');
    else value+=c;
  }
  if(quoted)throw Error('CSV mal formé : guillemet non fermé.');
  if(row.length||value||closed)line();
  return rows;
}

// Protect generated Excel-compatible exports from formula interpretation.
export function importCsv(rows:unknown[][]):string {
  const format=(v:unknown)=>{let s=String(v??'');if(/^[\s\u0000-\u001f]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};
  return '\uFEFF'+rows.map(row=>row.map(format).join(';')).join('\r\n');
}
