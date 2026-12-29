/* K86 Connect: tambahan versi final. Dimuat setelah script utama. */
var WA_PEMILIK = ''; // isi nomor pemilik, format 62812xxxxxxx
var KEY = 'k86-data', PINS = {};
var BLN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
var BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
function tgl(d){return d.getDate()+' '+BLN[d.getMonth()]+' '+d.getFullYear()}
TODAY = tgl(new Date());

function simpan(){
  try{localStorage.setItem(KEY,JSON.stringify({reports:S.reports,nextRep:S.nextRep,receipts:S.receipts,nextRec:S.nextRec,jadwal:S.jadwal,pins:PINS,status:ROOMS.map(function(r){return r.st})}))}
  catch(e){toast('Data gagal disimpan. Penyimpanan browser penuh atau diblokir.')}
}
try{
  var x=JSON.parse(localStorage.getItem(KEY));
  if(x){['reports','nextRep','receipts','nextRec','jadwal'].forEach(function(k){S[k]=x[k]});PINS=x.pins||{};x.status.forEach(function(s,i){ROOMS[i].st=s})}
}catch(e){}

function setelah(nama,fn){var lama=window[nama];window[nama]=function(){var h=lama.apply(this,arguments);fn();return h}}
setelah('render',simpan);
setelah('kirimJadwal',simpan);

/* PIN per akun, bawaan 1234 */
window.doLogin=function(){
  var u=$('#lu').value;S.loginU=u;
  if($('#lp').value!==(PINS[u]||'1234')){S.loginErr=true;render();return}
  S.loginErr=false;S.stack=[];
  if(u==='pemilik'){S.role='pemilik';S.ownTab='laporan';S.screen='owner'}else{S.role='penghuni';S.room=+u;S.screen='dash'}
  render();
};
function simpanPin(){
  var v=$('#pn').value,bad=!/^[0-9]{4}$/.test(v);$('#f-pin').classList.toggle('bad',bad);
  if(bad)return;
  PINS[S.room]=v;simpan();$('#pn').value='';toast('PIN berhasil diganti');
}

function wa(){
  if(!WA_PEMILIK){toast('Nomor WhatsApp pemilik belum diisi');return}
  window.open('https://wa.me/'+WA_PEMILIK,'_blank');
}
function bagikan(){
  var r=S.receipts.filter(function(x){return x.id===S.selRec})[0];
  var t='Kuitansi '+r.id+' Krisna Kost 86, Kamar '+r.room+', '+r.bulan+', '+rp(r.amt)+', Lunas '+r.tgl;
  if(navigator.share)navigator.share({text:t}).catch(function(){});
  else if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast('Teks kuitansi disalin')});
  else toast('Browser ini tidak mendukung berbagi');
}

function ubah(nama,fn){var lama=V[nama];V[nama]=function(){return fn(lama())}}
ubah('login',function(h){return h.replace(/<div class="demo">[\s\S]*?<\/div>/,'').replace(/onclick="toast\([^"]*\)">Lupa/,'onclick="wa()">Lupa')});
ubah('profile',function(h){return h.replace(/onclick="toast\([^"]*WhatsApp[^"]*\)"/,'onclick="wa()"').replace(/onclick="var v=[^"]*"/,'onclick="simpanPin()"')});
ubah('receipt',function(h){return h.replace(/onclick="toast\([^"]*disimpan[^"]*\)"/,'onclick="window.print()"').replace(/onclick="toast\([^"]*dibagikan[^"]*\)"/,'onclick="bagikan()"')});
ubah('rooms',function(h){return h.replace('Harga dan fasilitas pada prototipe ini adalah data contoh.','')});
ubah('room',function(h){
  var o='<option value="">Pilih waktu</option>',d=new Date(),n=0,H=['Min','','','','','','Sab'];
  while(n<4){d.setDate(d.getDate()+1);if(H[d.getDay()]){['10.00','15.00'].forEach(function(j){o+='<option>'+H[d.getDay()]+', '+tgl(d)+', '+j+'</option>'});n++}}
  return h.replace(/(<select id="jt">)[\s\S]*?(<\/select>)/,'$1'+o+'$2').replace(' (data contoh)','');
});
var kuitansiLama=ownKuitansi;
ownKuitansi=function(){
  var o='<option value="">Pilih bulan</option>',d=new Date();d.setDate(1);
  for(var i=0;i<3;i++){var m=BULAN[d.getMonth()]+' '+d.getFullYear();o+='<option'+(S.terbit.bulan===m?' selected':'')+'>'+m+'</option>';d.setMonth(d.getMonth()+1)}
  return kuitansiLama().replace(/(<select id="kb">)[\s\S]*?(<\/select>)/,'$1'+o+'$2');
};

/* foto asli, diperkecil agar muat disimpan */
window.addFoto=function(){
  var f=document.createElement('input');f.type='file';f.accept='image/*';
  f.onchange=function(){
    if(!f.files[0])return;
    var img=new Image(),url=URL.createObjectURL(f.files[0]);
    img.onload=function(){
      var k=Math.min(1,640/Math.max(img.width,img.height)),c=document.createElement('canvas');
      c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      S.draft.img=c.toDataURL('image/jpeg',0.6);S.draft.photo=true;URL.revokeObjectURL(url);
      var b=$('#fotoBox');if(b)b.innerHTML=fotoHtml();
    };
    img.onerror=function(){toast('File itu bukan foto yang bisa dibaca')};
    img.src=url;
  };
  f.click();
};
var kirimLama=kirimLapor;
kirimLapor=function(){
  var d=S.draft;kirimLama();
  if(d.photo===true){S.reports[S.reports.length-1].img=d.img;simpan()}
};
function denganFoto(nama,key){ubah(nama,function(h){
  var r=S.reports.filter(function(x){return x.id===S[key]})[0];
  return r&&r.img?h+'<div class="card"><h3>Foto kendala</h3><img src="'+r.img+'" alt="Foto kendala" style="width:100%;border-radius:10px"></div>':h;
})}
denganFoto('report','selRep');denganFoto('ownrep','ownRep');

var css=document.createElement('style');
css.textContent='@media print{header,nav.bottom,#toast,#main .btn{display:none!important}#phone{height:auto;box-shadow:none}}';
document.head.appendChild(css);
render();
