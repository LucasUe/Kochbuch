// Barcode-Erkennung auf dem Gerät. Wird erst beim ersten Scan geladen.
import{prepareZXingModule,readBarcodes}from'zxing-wasm/reader';
prepareZXingModule({overrides:{locateFile:p=>p.endsWith('.wasm')?new URL('vendor/zxing_reader.wasm',document.baseURI).href:p}});
window.Scanner={async read(img){const r=await readBarcodes(img,{formats:['EAN13','EAN8','UPCA','UPCE'],tryHarder:true,maxNumberOfSymbols:1});const x=r.find(x=>x.isValid&&/^\d{8,13}$/.test(x.text));return x?x.text:null}};
