const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const canvas=$("#artCanvas"),ctx=canvas.getContext("2d"),photoInput=$("#photoInput"),empty=$("#emptyState"),wrap=$("#canvasWrap"),toast=$("#toast");
let image=null,baseData=null,activeStamp=null,ink="#ffffff",brush=5,drawing=false,last=null,spiralColor="#b51f43",selectedType="Full look";
function say(msg){toast.textContent=msg;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2600)}
function openPicker(){photoInput.click()}
$("#uploadTop").onclick=$("#browseBtn").onclick=$("#emptyBrowse").onclick=openPicker;
$("#startBtn").onclick=()=>$("#studio").scrollIntoView({behavior:"smooth"});
$("#dropZone").addEventListener("click",e=>{if(e.target.id!=="browseBtn")openPicker()});
$("#dropZone").addEventListener("dragover",e=>{e.preventDefault();$("#dropZone").style.background="#f6e5e6"});
$("#dropZone").addEventListener("drop",e=>{e.preventDefault();if(e.dataTransfer.files[0])loadFile(e.dataTransfer.files[0])});
photoInput.onchange=e=>{if(e.target.files[0])loadFile(e.target.files[0])};
function loadFile(file){if(!file.type.startsWith("image/"))return say("Please choose an image file.");const reader=new FileReader();reader.onload=()=>{image=new Image();image.onload=()=>{const scale=Math.min(900/image.width,1100/image.height,1);canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);ctx.drawImage(image,0,0,canvas.width,canvas.height);baseData=ctx.getImageData(0,0,canvas.width,canvas.height);canvas.style.display="block";empty.style.display="none";say("Your photo is on the canvas 🍒")};image.src=reader.result};reader.readAsDataURL(file)}
$$(".tab").forEach(b=>b.onclick=()=>{$$(".tab").forEach(x=>x.classList.toggle("active",x===b));$$(".tool-panel").forEach(p=>p.classList.toggle("active",p.id==="panel-"+b.dataset.panel))});
$$(".choice").forEach(b=>b.onclick=()=>{$$(".choice").forEach(x=>x.classList.remove("selected"));b.classList.add("selected");selectedType=b.textContent});
$("#makeLook").onclick=()=>{if(!image)return say("Upload your photo first.");const prompt=$("#stylePrompt").value.trim()||"A "+$("#aesthetic").value+" "+selectedType.toLowerCase();say("Your styling brief is ready. Connect a virtual try-on AI engine to render: "+prompt);};
$("#spiralRange").oninput=e=>$("#spiralOut").value=e.target.value;
$$("[data-color]").forEach(b=>b.onclick=()=>spiralColor=b.dataset.color);
$("#spiralApply").onclick=()=>{if(!image)return say("Upload your photo first.");const strength=+$("#spiralRange").value/100;const temp=document.createElement("canvas");temp.width=canvas.width;temp.height=canvas.height;temp.getContext("2d").drawImage(canvas,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);const cx=canvas.width/2,cy=canvas.height/2,max=Math.hypot(cx,cy);for(let r=max;r>4;r-=Math.max(4,8-strength*4)){ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.strokeStyle=spiralColor;ctx.globalAlpha=.12+strength*.45;ctx.lineWidth=1+strength*2;ctx.stroke()}ctx.globalAlpha=1;ctx.save();ctx.globalCompositeOperation="destination-in";ctx.drawImage(temp,0,0);ctx.restore();say("Spiral overlay applied. Reset to start again.")};
$("#brushRange").oninput=e=>{brush=+e.target.value;$("#brushOut").value=brush};
$$("[data-ink]").forEach(b=>b.onclick=()=>ink=b.dataset.ink);
$$(".stamp-grid button").forEach(b=>b.onclick=()=>{activeStamp=b.textContent;say("Stamp selected — tap your photo to place it.")});
function point(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}
canvas.addEventListener("pointerdown",e=>{if(!image)return;const p=point(e);if(activeStamp){ctx.save();ctx.font=`${Math.max(28,brush*8)}px serif`;ctx.textAlign="center";ctx.fillStyle=ink;ctx.fillText(activeStamp,p.x,p.y);ctx.restore();activeStamp=null;return}drawing=true;last=p;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener("pointermove",e=>{if(!drawing)return;const p=point(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.strokeStyle=ink;ctx.lineWidth=brush;ctx.lineCap="round";ctx.stroke();last=p});
canvas.addEventListener("pointerup",()=>drawing=false);canvas.addEventListener("pointercancel",()=>drawing=false);
$("#clearDoodles").onclick=()=>{if(!image)return;ctx.drawImage(image,0,0,canvas.width,canvas.height);say("Canvas restored to your original photo.")};
$("#abstractApply").onclick=()=>{if(!image)return say("Upload your photo first.");const effect=$("#abstractEffect").value;if(effect==="none"){ctx.drawImage(image,0,0,canvas.width,canvas.height);return}const data=canvas.toDataURL();const img=new Image();img.onload=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.filter=effect;ctx.drawImage(img,0,0,canvas.width,canvas.height);ctx.filter="none";say("Effect applied.")};img.src=data};
$("#addNote").onclick=()=>{if(!image)return say("Upload your photo first.");const note=$("#diaryText").value.trim()||"little things lately ♡";const mood=$("#diaryMood").value;ctx.save();ctx.fillStyle=mood==="Cherry pink"?"#f5dadd":mood==="Midnight blue"?"#252b4b":"#fff4e7";ctx.fillRect(18,18,canvas.width-36,Math.min(120,canvas.height*.16));ctx.fillStyle=mood==="Midnight blue"?"#fff":"#8f2845";ctx.font=`italic ${Math.max(20,canvas.width*.035)}px Georgia`;ctx.fillText(note.slice(0,80),35,Math.min(90,canvas.height*.11));ctx.restore();say("Diary note added.")};
$("#resetBtn").onclick=()=>{if(!image)return;ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);say("Back to your original photo.")};
$("#downloadBtn").onclick=()=>{if(!image)return say("Upload a photo before downloading.");const a=document.createElement("a");a.download="zobe-creative-edit.png";a.href=canvas.toDataURL("image/png");a.click()};
