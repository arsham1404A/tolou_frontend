(() => {
  const API="https://tolou-app.onrender.com/api";
  const createForm=document.getElementById("newGalleryAlbumForm");
  const uploadForm=document.getElementById("existingGalleryUploadForm");
  const select=document.getElementById("galleryAlbumSelect");
  const message=document.getElementById("galleryManagerMessage");
  if(!createForm||!uploadForm||!select||!message)return;
  let csrf="";
  const say=(text,error=false)=>{message.textContent=text;message.style.color=error?"#ff9b9b":"var(--green,#45df89)"};
  async function json(response){const data=await response.json();if(!response.ok)throw Error(data.error||"عملیات انجام نشد.");return data}
  async function loadAlbums(){
    const data=await fetch(API+"/gallery/",{cache:"no-store",credentials:"include"}).then(json);
    const albums=data.albums||[];
    select.innerHTML='<option value="">یک آلبوم انتخاب کنید</option>'+albums.map(a=>'<option value="'+String(a.id)+'">'+String(a.title).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))+' ('+a.photoCount+' تصویر)</option>').join("");
    return albums;
  }
  async function init(){
    try{
      const session=await fetch(API+"/session/",{credentials:"include"}).then(json);
      const allowed=["photographer","director_actor","general_supervisor","women_supervisor"].includes(session.user?.role)||session.user?.isSuperuser;
      if(!session.authenticated||!allowed){createForm.closest(".gallery-manager-card").hidden=true;return}
      csrf=session.csrfToken||"";
      const albums=await loadAlbums();
      say(albums.length?"آلبوم‌ها آماده‌اند. می‌توانید آلبوم تازه بسازید یا به آلبوم قبلی عکس اضافه کنید.":"هنوز آلبومی ثبت نشده؛ اولین آلبوم را از همین‌جا بسازید.");
    }catch(error){say(error.message||"دریافت آلبوم‌ها ناموفق بود.",true)}
  }
  createForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=createForm.querySelector('button[type="submit"]');button.disabled=true;
    const files=createForm.elements.namedItem("images").files;
    if(!files.length){say("ابتدا تصاویر آلبوم را انتخاب کنید.",true);button.disabled=false;return}
    if(files.length>80||Array.from(files).some(file=>file.size>12*1024*1024)){
      say("حداکثر ۸۰ تصویر و حداکثر ۱۲ مگابایت برای هر تصویر مجاز است.",true);button.disabled=false;return;
    }
    say("در حال ساخت آلبوم و بارگذاری "+files.length+" تصویر...");
    try{
      const data=await fetch(API+"/gallery/create/",{method:"POST",body:new FormData(createForm),credentials:"include",headers:{"X-CSRFToken":csrf}}).then(json);
      createForm.reset();await loadAlbums();if(data.album)select.value=String(data.album.id);
      say(data.message||"آلبوم ثبت شد.");
    }catch(error){say(error.message||"ساخت آلبوم ناموفق بود.",true)}
    finally{button.disabled=false}
  });
  uploadForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=uploadForm.querySelector('button[type="submit"]');button.disabled=true;
    const albumId=select.value,files=uploadForm.elements.namedItem("images").files;
    if(!albumId||!files.length){say("آلبوم و حداقل یک تصویر را انتخاب کنید.",true);button.disabled=false;return}
    if(Array.from(files).some(file=>file.size>12*1024*1024)){
      say("هر تصویر باید حداکثر ۱۲ مگابایت باشد.",true);button.disabled=false;return;
    }
    let done=0;
    try{
      for(const file of files){
        const body=new FormData();body.append("photo_file",file);
        await fetch(API+"/gallery/"+encodeURIComponent(albumId)+"/photos/",{method:"POST",body,credentials:"include",headers:{"X-CSRFToken":csrf}}).then(json);
        done++;say("بارگذاری تصاویر: "+done+" از "+files.length);
      }
      uploadForm.reset();await loadAlbums();select.value=albumId;say(done+" تصویر با موفقیت به آلبوم اضافه شد.");
    }catch(error){say("تا این مرحله "+done+" تصویر ثبت شد؛ خطا: "+(error.message||"نامشخص"),true);await loadAlbums()}
    finally{button.disabled=false}
  });
  init();
})();