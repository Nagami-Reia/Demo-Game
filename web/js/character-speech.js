// Authored game dialogue. Selection is deterministic and never consumes gameplay RNG.
export function speech_quote(text){
 const value=String(text??'').trim();
 return value.startsWith('"')&&value.endsWith('"')?value:'"'+value+'"';
}
export function character_speech(catalog,id,scene,context={},variant=0){
 const rows=catalog?.profiles?.[id]?.lines?.[scene];
 if(!Array.isArray(rows)||!rows.length)return null;
 const index=Math.abs(Math.trunc(Number(variant)||0))%rows.length;
 const text=rows[index].replace(/\{([A-Za-z]+)\}/g,(token,key)=>{
  if(!Object.hasOwn(context,key))throw new Error('Missing dialogue context: '+key+' ('+id+'/'+scene+')');
  return String(context[key]);
 });
 return speech_quote(text);
}
