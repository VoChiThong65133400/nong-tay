/* Logic ứng dụng đặt món, thanh toán QR, chatbot, tài khoản & quản lý quán – Nóng Tay */
const $=i=>document.getElementById(i),items=Object.values(M).flat();
const f=v=>(v*1000).toLocaleString("vi-VN")+"đ";
const dishImg=i=>`images/m${String(DETAILS[i]?DETAILS[i].img:i).padStart(2,"0")}.jpg`;
let cart=[],favs={},sum=0,ship=0,disc=0,activeVoucher="",modalState=null,quickFilter="all",searchKw="";
try{favs=JSON.parse(localStorage.getItem("nt_favs")||"{}")}catch(e){favs={}}
const saveFavs=()=>{try{localStorage.setItem("nt_favs",JSON.stringify(favs))}catch(e){}};
const updateNavBadges=()=>{
  $("fav-cnt").textContent=Object.values(favs).filter(Boolean).length;
  $("ord-cnt").textContent=ids().length;
};
function applyMenuFilter(){
  const kw=searchKw.trim().toLowerCase();
  let totalVis=0;
  document.querySelectorAll("#menu .menu-grid").forEach(grid=>{
    let vis=0;
    grid.querySelectorAll("[data-row]").forEach(card=>{
      const idx=+card.dataset.row,d=DETAILS[idx],price=items[idx][1];
      let okF=true;
      if(quickFilter==="u40")okF=price<=40;
      else if(quickFilter==="hot")okF=d.rating==="4.9"||d.tags.some(t=>/bán chạy|best seller|đặc sản/i.test(t));
      else if(quickFilter==="fav")okF=!!favs[idx];
      const okKw=!kw||items[idx][0].toLowerCase().includes(kw)||d.desc.toLowerCase().includes(kw);
      const show=okF&&okKw;
      card.hidden=!show;
      if(show){vis++;totalVis++}
    });
    const heading=grid.previousElementSibling;
    grid.hidden=vis===0;
    if(heading)heading.hidden=vis===0;
  });
  $("clear-q").hidden=!kw;
  $("menu-empty").hidden=totalVis>0;
  $("btn-favs").classList.toggle("on",quickFilter==="fav");
  document.querySelectorAll(".qf-btn").forEach(b=>b.classList.toggle("on",b.dataset.qf===quickFilter));
}
const cartDishCount=i=>cart.reduce((s,c)=>c.i===i?s+c.qty:s,0);
const cartEntryUnit=e=>{
  const d=DETAILS[e.i],sz=(SIZES[d.kind][e.sizeIdx]||[0,0])[1],tops=TOPPINGS[d.kind];
  return items[e.i][1]+sz+e.toppings.reduce((s,ti)=>s+(tops[ti]?tops[ti][1]:0),0);
};
const cartEntryMeta=e=>{
  const d=DETAILS[e.i],sz=SIZES[d.kind][e.sizeIdx],tops=TOPPINGS[d.kind],parts=[];
  if(e.sizeIdx>0&&sz)parts.push(sz[0]);
  e.toppings.forEach(ti=>{if(tops[ti])parts.push("+ "+tops[ti][0])});
  if(e.note)parts.push("Ghi chú: "+e.note);
  return parts.join(" · ");
};

const menuQtyHtml=i=>{
  const cnt=cartDishCount(i);
  const stepper=cnt
    ?`<button type="button" class="step-btn" data-dec="${i}" aria-label="Bớt">−</button><b>${cnt}</b><button type="button" class="step-btn" data-add="${i}" aria-label="Thêm">+</button>`
    :`<button type="button" class="add-btn" data-add="${i}">+ Thêm</button>`;
  return `<button type="button" class="opt-btn" data-opt="${i}">Tùy chọn</button>${stepper}`;
};

const menuCard=i=>{
  const d=DETAILS[i],cnt=cartDishCount(i);
  return `<div class="row${cnt?" in-cart":""}" data-row="${i}">
    <div class="thumb-wrap" data-opt="${i}">
      <img class="th" src="${dishImg(i)}" alt="${items[i][0]}" loading="lazy">
      <button type="button" class="fav-btn${favs[i]?" on":""}" data-fav="${i}" aria-label="Yêu thích">${favs[i]?"♥":"♡"}</button>
    </div>
    <div class="nm">
      <div class="dish-meta"><span class="star">★</span> <b>${d.rating}</b> · Đã bán ${d.sold}</div>
      <span class="dish-name" data-opt="${i}">${items[i][0]}</span>
      <div class="dish-tags">${d.tags.map((t,ti)=>`<span class="dish-tag${ti===0?" hot":""}">${t}</span>`).join("")}</div>
      <p class="dish-desc">${d.desc}</p>
    </div>
    <div class="dish-foot">
      <span class="price">${f(items[i][1])}</span>
      <div class="qty" data-qty="${i}">${menuQtyHtml(i)}</div>
    </div>
  </div>`;
};

const cartRow=(e,idx)=>{
  const meta=cartEntryMeta(e),unit=cartEntryUnit(e);
  return `<div class="row">
    <div class="thumb-wrap"><img class="th" src="${dishImg(e.i)}" alt="${items[e.i][0]}" loading="lazy"></div>
    <div class="nm">
      <span class="dish-name">${items[e.i][0]}</span>
      ${meta?`<div class="cart-meta">${E(meta)}</div>`:""}
      <span class="price">${f(unit)}</span>
      <div><button type="button" class="edit-opt-btn" data-edit="${idx}">✏️ Tùy chỉnh món</button></div>
    </div>
    <div class="qty">
      <button type="button" class="step-btn" data-cidx="${idx}" data-cd="-1" aria-label="Bớt">−</button>
      <b>${e.qty}</b>
      <button type="button" class="step-btn" data-cidx="${idx}" data-cd="1" aria-label="Thêm">+</button>
    </div>
  </div>`;
};

function initMenu(){
  let i=0;
  const entries=Object.entries(M);
  $("cat-pills").innerHTML=entries.map(([g],idx)=>`<button type="button" class="cat-pill${idx===0?" on":""}" data-cat="cat-${idx}">${g}</button>`).join("");
  $("menu").innerHTML=entries.map(([g,a],idx)=>`<h2 class="cat-heading" id="cat-${idx}">${g}</h2><div class="menu-grid">`+a.map(()=>menuCard(i++)).join("")+`</div>`).join("");
}

function updateMobileBar(){
  const count=cart.reduce((a,c)=>a+c.qty,0);
  const onMenu=!$("thuc-don").hidden;
  const show=onMenu&&count>0;
  $("mbar").hidden=!show;
  document.body.classList.toggle("has-mbar",show);
  $("mbar-cnt").textContent=count+" món";
  $("mbar-sum").textContent=f(sum);
}

function draw(){
  document.querySelectorAll("[data-qty]").forEach(el=>{
    const idx=+el.dataset.qty;
    el.innerHTML=menuQtyHtml(idx);
    const card=el.closest("[data-row]");
    if(card)card.classList.toggle("in-cart",cartDishCount(idx)>0);
  });
  $("cart").innerHTML=cart.map((e,idx)=>cartRow(e,idx)).join("")||'<p>Giỏ đang trống. <a href="#thuc-don">Chọn món ngay</a></p>';
  sum=cart.reduce((s,e)=>s+cartEntryUnit(e)*e.qty,0);
  const k=$("km").value;
  ship=k=="1"?(sum>=100?0:10):20;
  disc=0;
  const vm=$("v-msg");
  if(activeVoucher&&VOUCHERS[activeVoucher]){
    const v=VOUCHERS[activeVoucher];
    if(sum>=v.min&&k!=="3"){
      disc=v.calc(sum,ship);
      vm.className="ok";
      vm.textContent=disc?`✓ Đã áp mã ${activeVoucher} (-${f(disc)})`:`✓ Đã áp mã ${activeVoucher} (Đơn đã được Freeship)`;
    }else if(sum>0){
      vm.className="";
      vm.textContent=`Mã ${activeVoucher} cần đơn món tối thiểu ${f(v.min)}.`;
    }else{
      vm.textContent="";
    }
  }
  $("btn-vclear").hidden=!activeVoucher;
  document.querySelectorAll(".v-chip").forEach(c=>c.classList.toggle("on",c.dataset.vc===activeVoucher));
  const paySum=sum?Math.max(0,sum+ship-disc):0;
  const totalCnt=cart.reduce((a,c)=>a+c.qty,0);
  const eta=k==="1"?"Giao nóng ~15–20 phút":k==="2"?"Giao nóng ~20–30 phút":"Ngoài phạm vi 5 km";
  $("cart-cnt").textContent=totalCnt;
  $("total").innerHTML=k=="3"?"Địa chỉ ngoài vùng giao 5 km.":`
    <div class="sum-lines">
      <div class="sum-row"><span>Tạm tính</span><b>${f(sum)}</b></div>
      <div class="sum-row"><span>Phí giao nóng</span><b>${f(sum?ship:0)}</b></div>
      ${disc?`<div class="sum-row"><span>Giảm giá (${E(activeVoucher)})</span><b style="color:#15803d">−${f(disc)}</b></div>`:""}
      <div class="sum-row"><span>Dự kiến nhận hàng</span><b style="color:#15803d">${E(selectedSlot==="Giao ngay (15–30 phút)"?eta:selectedSlot)}</b></div>
      <div class="sum-row grand"><span>Tổng thanh toán</span><span>${f(paySum)}</span></div>
    </div>`;
  $("n").textContent=totalCnt;
  updateNavBadges();
  updateMobileBar();
}

function updateModalTotal(){
  if(!modalState)return;
  const d=DETAILS[modalState.i],sz=(SIZES[d.kind][modalState.sizeIdx]||[0,0])[1],tops=TOPPINGS[d.kind];
  const unit=items[modalState.i][1]+sz+modalState.toppings.reduce((s,ti)=>s+(tops[ti]?tops[ti][1]:0),0);
  $("m-qty").textContent=modalState.qty;
  $("m-save").textContent=(modalState.editIdx!==null?"Lưu thay đổi":"Xác nhận thêm")+" · "+f(unit*modalState.qty);
}

function renderModalOptions(){
  if(!modalState)return;
  const d=DETAILS[modalState.i];
  $("m-sizes").innerHTML=SIZES[d.kind].map((s,si)=>`<button type="button" class="size-card${si===modalState.sizeIdx?" on":""}" data-msize="${si}"><span>${s[0]}</span><small>${s[1]?"+"+f(s[1]):"Giá gốc"}</small></button>`).join("");
  $("m-tops").innerHTML=TOPPINGS[d.kind].map((t,ti)=>{const on=modalState.toppings.includes(ti);return`<button type="button" class="addon-chip${on?" on":""}" data-mtop="${ti}"><span>${t[0]}</span><span class="addon-right">+${f(t[1])}<span class="addon-mark">${on?"✓":"+"}</span></span></button>`}).join("");
  updateModalTotal();
}

function syncNoteChips(){
  if(!modalState)return;
  const chips=NOTE_CHIPS[DETAILS[modalState.i].kind==="drink"?"drink":"food"];
  const curVal=$("m-note").value;
  $("m-note-chips").innerHTML=chips.map(ch=>`<button type="button" class="note-chip${curVal.includes(ch)?" on":""}" data-nchip="${ch}">${ch}</button>`).join("");
}

function openModal(i,editIdx=null){
  const d=DETAILS[i],ex=editIdx!==null?cart[editIdx]:null;
  modalState={i,editIdx,sizeIdx:ex?ex.sizeIdx:0,toppings:ex?[...ex.toppings]:[],note:ex?ex.note:"",qty:ex?ex.qty:1};
  $("m-title").textContent=items[i][0];
  $("m-img").src=dishImg(i);
  $("m-img").alt=items[i][0];
  $("m-base").textContent="Từ "+f(items[i][1]);
  $("m-facts").textContent=`${d.kcal} · ${d.prep} · Lưu ý: ${d.allergen}`;
  $("m-desc").textContent=d.desc;
  $("m-top-title").textContent=d.kind==="drink"?"Topping đồ uống":"Món kèm & Sốt chấm";
  $("m-note").value=modalState.note;
  renderModalOptions();
  syncNoteChips();
  $("opt-modal").hidden=false;
  document.body.style.overflow="hidden";
}

function closeModal(){
  $("opt-modal").hidden=true;
  document.body.style.overflow="";
  modalState=null;
}

$("m-close").onclick=closeModal;
$("opt-modal").onclick=e=>{if(e.target===$("opt-modal"))closeModal()};
addEventListener("keydown",e=>{if(e.key==="Escape"){if(!$("opt-modal").hidden)closeModal();if(!$("rcpt-modal").hidden)closeReceipt();if(!$("assist-pop").hidden)toggleChat(false)}});
$("m-sizes").onclick=e=>{const b=e.target.closest("[data-msize]");if(modalState&&b){modalState.sizeIdx=+b.dataset.msize;renderModalOptions()}};
$("m-tops").onclick=e=>{const b=e.target.closest("[data-mtop]");if(modalState&&b){const ti=+b.dataset.mtop,p=modalState.toppings.indexOf(ti);if(p>=0)modalState.toppings.splice(p,1);else modalState.toppings.push(ti);renderModalOptions()}};
$("m-note-chips").onclick=e=>{
  const b=e.target.closest("[data-nchip]");if(!modalState||!b)return;
  const ch=b.dataset.nchip,parts=$("m-note").value.split(",").map(s=>s.trim()).filter(Boolean),idx=parts.indexOf(ch);
  if(idx>=0)parts.splice(idx,1);else parts.push(ch);
  $("m-note").value=parts.join(", ");
  syncNoteChips();
};
$("m-note").oninput=syncNoteChips;
$("m-dec").onclick=()=>{if(modalState&&modalState.qty>1){modalState.qty--;updateModalTotal()}};
$("m-inc").onclick=()=>{if(modalState){modalState.qty++;updateModalTotal()}};
$("m-save").onclick=()=>{
  if(!modalState)return;
  const entry={i:modalState.i,sizeIdx:modalState.sizeIdx,toppings:[...modalState.toppings].sort((a,b)=>a-b),note:$("m-note").value.trim(),qty:modalState.qty};
  if(modalState.editIdx!==null){
    cart[modalState.editIdx]=entry;
  }else{
    const key=e=>`${e.i}|${e.sizeIdx}|${e.toppings.join(",")}|${e.note}`;
    const same=cart.find(c=>key(c)===key(entry));
    if(same)same.qty+=entry.qty;else cart.push(entry);
  }
  closeModal();draw();
  showToast(entry.qty>1?`✓ Đã lưu ${items[entry.i][0]} (x${entry.qty})`:`✓ Đã thêm ${items[entry.i][0]} vào giỏ`);
};

$("btn-search").onclick=()=>{
  if(location.hash&&location.hash!=="#thuc-don")location.hash="thuc-don";
  setTimeout(()=>{$("search-bar").scrollIntoView({behavior:"smooth",block:"center"});$("menu-q").focus()},60);
};
$("menu-q").oninput=()=>{searchKw=$("menu-q").value;applyMenuFilter()};
$("clear-q").onclick=()=>{searchKw="";$("menu-q").value="";applyMenuFilter();$("menu-q").focus()};
$("quick-filters").onclick=e=>{
  const b=e.target.closest("[data-qf]");if(!b)return;
  quickFilter=b.dataset.qf;
  applyMenuFilter();
};
$("reset-filters").onclick=()=>{searchKw="";$("menu-q").value="";quickFilter="all";applyMenuFilter()};
$("btn-favs").onclick=()=>{
  if(location.hash&&location.hash!=="#thuc-don")location.hash="thuc-don";
  quickFilter=quickFilter==="fav"?"all":"fav";
  applyMenuFilter();
};
function applyVoucherCode(code){
  const c=code.trim().toUpperCase();
  if(!c){activeVoucher="";$("v-msg").textContent="";draw();return}
  if(!VOUCHERS[c]){activeVoucher="";$("v-msg").className="";$("v-msg").textContent="Mã không hợp lệ. Thử: NONGTAY15K, SINHVIEN10 hoặc FREESHIP.";draw();return}
  activeVoucher=c;
  $("v-input").value=c;
  draw();
  if(sum>=VOUCHERS[c].min)showToast(`🎟️ Đã áp mã ${c}`);
}
$("btn-vapply").onclick=()=>applyVoucherCode($("v-input").value);
$("btn-vclear").onclick=()=>{activeVoucher="";$("v-input").value="";$("v-msg").textContent="";draw()};
$("v-chips").onclick=e=>{
  const b=e.target.closest("[data-vc]");if(!b)return;
  if(activeVoucher===b.dataset.vc){activeVoucher="";$("v-input").value="";$("v-msg").textContent="";draw()}
  else applyVoucherCode(b.dataset.vc);
};
$("cta-menu").onclick=()=>{const t=$("cat-0");if(t)t.scrollIntoView({behavior:"smooth",block:"start"})};
$("cta-combo").onclick=()=>{const t=$("cat-0");if(t)t.scrollIntoView({behavior:"smooth",block:"start"})};

/* Auto-Rotating Featured Dish Showcase */
const HERO_SLIDES=[
  {i:3,tag:"🎓 Sinh viên NTU",title:"Combo Sinh viên NTU",sub:"Cơm gà xối mỡ giòn rụm & trà tắc mật ong sả"},
  {i:4,tag:"🔥 Combo Cặp đôi",title:"Combo Cặp đôi Mì Ý",sub:"2 mì Ý bò bằm, khoai lắc phô mai & 2 trà đào"},
  {i:8,tag:"🍔 Best seller mới",title:"Burger bò 2 tầng BBQ",sub:"2 lớp bò nướng lửa hồng & phô mai Cheddar"},
  {i:5,tag:"🎉 Tiệc nhóm 3–4 người",title:"Combo Tiệc Gà & Burger",sub:"2 burger bò, 4 cánh gà mắm tỏi, 2 khoai & 2 Coca"}
];
let heroIdx=0,heroTimer=null;
function renderHeroSlide(idx,animate){
  heroIdx=(idx+HERO_SLIDES.length)%HERO_SLIDES.length;
  const s=HERO_SLIDES[heroIdx],card=$("hero-card");
  const apply=()=>{
    $("h-img").src=dishImg(s.i);
    $("h-img").alt=s.title;
    $("h-tag").textContent=s.tag;
    $("h-title").textContent=s.title;
    $("h-sub").textContent=`Chỉ ${f(items[s.i][1])} · ${s.sub}`;
    $("hero-dots").innerHTML=HERO_SLIDES.map((_,k)=>`<button type="button" class="hero-dot${k===heroIdx?" on":""}" data-hslide="${k}" aria-label="Xem món nổi bật ${k+1}"></button>`).join("");
    card.classList.remove("fade");
  };
  if(animate){card.classList.add("fade");setTimeout(apply,160)}else apply();
}
function startHeroAuto(){
  clearInterval(heroTimer);
  heroTimer=setInterval(()=>renderHeroSlide(heroIdx+1,true),4500);
}
$("hero-card").onclick=()=>openModal(HERO_SLIDES[heroIdx].i);
$("hero-card").onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openModal(HERO_SLIDES[heroIdx].i)}};
$("hero-dots").onclick=e=>{
  const b=e.target.closest("[data-hslide]");
  if(b){renderHeroSlide(+b.dataset.hslide,true);startHeroAuto()}
};
$("hero-banner").onmouseenter=()=>clearInterval(heroTimer);
$("hero-banner").onmouseleave=startHeroAuto;
renderHeroSlide(0,false);
startHeroAuto();
$("to-top").onclick=()=>scrollTo({top:0,behavior:"smooth"});

/* Chatbot Trợ lý Nóng Tay */
const norm=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d");
function chatAddMsg(role,html){
  const el=document.createElement("div");
  el.className="cmsg "+role;
  el.innerHTML=html;
  $("chat-msgs").append(el);
  $("chat-msgs").scrollTop=$("chat-msgs").scrollHeight;
}
function chatCardsHtml(indices){
  return `<div class="chat-cards">${indices.slice(0,4).map(i=>`<div class="chat-card"><img src="${dishImg(i)}" alt="${E(items[i][0])}"><div class="chat-card-info"><b>${E(items[i][0])}</b><span>${f(items[i][1])}</span></div><button type="button" data-add="${i}" data-cadd="1">+ Thêm</button></div>`).join("")}</div>`;
}
function chatWelcome(){
  $("chat-msgs").innerHTML="";
  chatAddMsg("bot",`<p>Xin chào! Mình là <b>Trợ lý ảo Nóng Tay</b>.</p><p>Mình có thể gợi ý món từ thực đơn 40 món, hướng dẫn quét <b>VietQR Mobile</b>, báo phí giao hàng, tra cứu đơn hoặc giải đáp <b>Chính sách bảo mật</b>. Bạn cần giúp gì nào?</p>`);
}
function botAnswer(raw){
  const t=norm(raw);
  const priceMatch=t.match(/(?:duoi|<=|<|tam)\s*(\d{2,3})\s*k?/);
  if(priceMatch||t.includes("gia re")||t.includes("sinh vien")){
    const maxK=priceMatch?+priceMatch[1]:60;
    const list=items.map((x,i)=>x[1]<=maxK?i:-1).filter(i=>i>=0);
    if(!list.length)return `<p>Hiện tại món rẻ nhất của quán là <b>${f(15)}</b>. Bạn thử mức giá từ 20K trở lên nhé!</p>`;
    return `<p>Các món ngon giá <b>từ ${f(maxK)} trở xuống</b> đang có sẵn:</p>${chatCardsHtml(list)}`;
  }
  if(t.includes("combo")||t.includes("nhom")||t.includes("tiet kiem")){
    return `<p>Gợi ý <b>Combo tiết kiệm</b> được đặt nhiều nhất (hiện có 6 combo):</p>${chatCardsHtml([3,4,1,5])}`;
  }
  if(t.includes("mi y")||t.includes("spaghetti")||t.includes("carbonara")){
    return `<p>Các món <b>Mì Ý</b> nóng hổi đậm vị tại quán:</p>${chatCardsHtml([20,21,22,23])}`;
  }
  if(t.includes("com")||t.includes("teriyaki")||t.includes("xoi mo")||t.includes("tieu den")||t.includes("an no")){
    return `<p>Nhóm <b>Cơm gà</b> ăn no chắc bụng tại quán:</p>${chatCardsHtml([24,25,26,27])}`;
  }
  if(t.includes("sandwich")||t.includes("ca ngu")){
    return `<p>Các món <b>Sandwich</b> tiện lợi, làm nhanh:</p>${chatCardsHtml([10,11,12,13])}`;
  }
  if(t.includes("burger")||t.includes("bo")||t.includes("tom")){
    return `<p>Các món <b>Burger</b> nóng hổi tại quán:</p>${chatCardsHtml([6,7,8,9])}`;
  }
  if(t.includes("ga")||t.includes("cay")||t.includes("nuoc mam")||t.includes("mat ong")){
    return `<p>Mời bạn chọn nhóm <b>Gà rán giòn &amp; Sốt đặc biệt</b>:</p>${chatCardsHtml([14,16,18,19])}`;
  }
  if(t.includes("an vat")||t.includes("khoai")||t.includes("pho mai")||t.includes("xuc xich")||t.includes("banh trang")||t.includes("ca vien")){
    return `<p>Món <b>Ăn vặt</b> giòn ngon, lên món nhanh:</p>${chatCardsHtml([28,29,32,33])}`;
  }
  if(t.includes("uong")||t.includes("nuoc")||t.includes("tra")||t.includes("coca")||t.includes("matcha")||t.includes("khat")){
    return `<p><b>Đồ uống mát lạnh</b> giải ngấy cực hợp:</p>${chatCardsHtml([35,36,37,39])}`;
  }
  if(t.includes("qr")||t.includes("vietqr")||t.includes("thanh toan")||t.includes("chuyen khoan")||t.includes("ngan hang")){
    return `<p><b>Hướng dẫn thanh toán VietQR trên Mobile &amp; Desktop:</b></p><p>1. Vào <b>Giỏ hàng</b> nhập thông tin giao và bấm <b>Đặt hàng và thanh toán QR</b>.<br>2. Quét mã QR trực tiếp, hoặc bấm <b>Tải ảnh QR</b> / <b>Sao chép STK</b> nếu dùng trên điện thoại.<br>3. Bấm <b>Tôi đã chuyển khoản</b> để theo dõi đơn.</p><div class="chat-links"><a href="#gio-hang">Mở Giỏ hàng</a><a href="#thanh-toan">Trang Thanh toán QR</a></div>`;
  }
  if(t.includes("dia chi")||t.includes("o dau")||t.includes("cho nao")||t.includes("chi nhanh")||t.includes("cua hang")){
    return `<p><b>Địa chỉ quán Nóng Tay (dữ liệu minh họa):</b></p><p>📍 <b>18 Nguyễn Đình Chiểu, P. Vĩnh Thọ, TP. Nha Trang</b> (mô phỏng gần cổng ĐH Nha Trang).<br>🕒 Mở cửa: <b>10:00 – 22:00 hằng ngày</b>, giao nhanh trong 5 km.</p><div class="chat-links"><a href="#ho-tro">Xem thông tin quán</a></div>`;
  }
  if(t.includes("ship")||t.includes("phi")||t.includes("freeship")||t.includes("km")||t.includes("gio")||t.includes("mo cua")){
    return `<p><b>Giờ mở cửa &amp; Phí giao hàng:</b></p><p>• Mở cửa: <b>10:00 – 22:00 hằng ngày</b>.<br>• Dưới 2 km: <b>10.000đ</b> (<b>Freeship</b> cho đơn từ 100.000đ).<br>• Từ 2 đến 5 km: <b>20.000đ</b> (không nhận giao ngoài 5 km).</p><div class="chat-links"><a href="#gio-hang">Tính phí ship ngay</a></div>`;
  }
  if(t.includes("bao mat")||t.includes("du lieu")||t.includes("rieng tu")||t.includes("luat")){
    return `<p><b>Cam kết bảo mật thông tin:</b> Nóng Tay chỉ dùng họ tên, SĐT, địa chỉ và lịch sử đặt món để giao đơn (lưu tối đa 24 tháng), không bán dữ liệu và không lưu OTP/mật khẩu ngân hàng, tuân thủ <b>Luật 91/2025/QH15</b>.</p><div class="chat-links"><a href="#bao-mat">Xem Chính sách bảo mật</a></div>`;
  }
  if(t.includes("don")||t.includes("kiem tra")||t.includes("tre")||t.includes("thieu")||t.includes("ho tro")||t.includes("hotline")||t.includes("zalo")){
    const cnt=ids().length;
    return `<p>Bạn đang có <b>${cnt} đơn</b> lưu trên thiết bị này. Nếu đơn trễ hoặc cần xác nhận chuyển khoản nhanh, hãy gọi Hotline <b>0900 000 000</b> hoặc nhắn Zalo quán.</p><div class="chat-links"><a href="#don-cua-toi">Xem Đơn của tôi</a><a href="tel:0900000000">Gọi 0900 000 000</a><a href="#ho-tro">Mở trang Hỗ trợ</a></div>`;
  }
  if(t.includes("dang nhap")||t.includes("dang ky")||t.includes("tai khoan")||t.includes("demo")){
    return `<p>Bạn có thể tạo tài khoản mới hoặc bấm nút <b>Dùng ngay Tài khoản Demo</b> (SĐT: <b>0912345678</b> / MK: <b>123456</b>) để hệ thống tự điền thông tin giao hàng.</p><div class="chat-links"><a href="#tai-khoan">Mở Tài khoản / Demo</a></div>`;
  }
  if(t.includes("ma giam")||t.includes("voucher")||t.includes("khuyen mai")||t.includes("uu dai")||t.includes("giam gia")){
    return `<p><b>Mã giảm giá đang áp dụng tại Nóng Tay:</b></p><p>• <b>NONGTAY15K</b>: Giảm 15.000đ (đơn từ 100k)<br>• <b>SINHVIEN10</b>: Giảm 10% tối đa 20k (đơn từ 60k)<br>• <b>FREESHIP</b>: Miễn phí giao hàng (đơn từ 50k)</p><div class="chat-links"><a href="#gio-hang">Áp mã trong Giỏ hàng</a></div>`;
  }
  if(t.includes("tuy chon")||t.includes("topping")||t.includes("size")||t.includes("ghi chu")){
    return `<p>Tại mỗi món trong <b>Thực đơn</b>, bạn bấm nút <b>Tùy chọn</b> để chọn khẩu phần, món kèm/sốt chấm và ghi chú riêng cho bếp (ít cay, không hành, ít đá...).</p>`;
  }
  if(t.includes("ngon")||t.includes("ban chay")||t.includes("goi y")||t.includes("menu")||t.includes("thuc don")){
    return `<p>Top món bán chạy được khách đặt nhiều tại <b>Nóng Tay</b>:</p>${chatCardsHtml([3,23,27,39])}`;
  }
  return `<p>Mình chưa hiểu rõ ý bạn lắm. Bạn thử chọn gợi ý nhanh bên dưới hoặc hỏi về: <b>món dưới 50K</b>, <b>combo</b>, <b>phí ship</b>, <b>quét VietQR</b>, <b>đơn hàng</b> hoặc <b>bảo mật</b> nhé!</p>`;
}
function toggleChat(open){
  $("assist-pop").hidden=!open;
  $("assist-btn").setAttribute("aria-expanded",String(open));
  if(open)$("chat-input").focus();
}
$("assist-btn").onclick=e=>{e.stopPropagation();toggleChat($("assist-pop").hidden)};
$("open-chat-support").onclick=e=>{e.stopPropagation();toggleChat(true)};
$("chat-close").onclick=()=>toggleChat(false);
$("chat-reset").onclick=chatWelcome;
function sendChat(txt){
  const v=txt.trim();if(!v)return;
  chatAddMsg("user",E(v));
  $("chat-input").value="";
  setTimeout(()=>chatAddMsg("bot",botAnswer(v)),160);
}
$("chat-form").onsubmit=e=>{e.preventDefault();sendChat($("chat-input").value)};
$("chat-chips").onclick=e=>{const b=e.target.closest("[data-ask]");if(b)sendChat(b.dataset.ask)};
chatWelcome();
document.addEventListener("click",e=>{
  const j=e.target.closest("[data-jump]");
  if(j){setTimeout(()=>{const t=$(j.dataset.jump);if(t)t.scrollIntoView({behavior:"smooth",block:"start"})},60)}
  if(!$("assist-pop").hidden&&!e.target.closest("#assist-pop")&&!e.target.closest("#assist-btn")){
    $("assist-pop").hidden=true;
    $("assist-btn").setAttribute("aria-expanded","false");
  }
  const fv=e.target.closest("[data-fav]");
  if(fv){const idx=+fv.dataset.fav;favs[idx]=!favs[idx];saveFavs();fv.classList.toggle("on",!!favs[idx]);fv.textContent=favs[idx]?"♥":"♡";updateNavBadges();if(quickFilter==="fav")applyMenuFilter();return}
  const ed=e.target.closest("[data-edit]");
  if(ed){const idx=+ed.dataset.edit;openModal(cart[idx].i,idx);return}
  const op=e.target.closest("[data-opt]");
  if(op){openModal(+op.dataset.opt);return}
  const add=e.target.closest("[data-add]");
  if(add){
    const idx=+add.dataset.add;
    const def=cart.find(c=>c.i===idx&&c.sizeIdx===0&&!c.toppings.length&&!c.note);
    if(def)def.qty++;else cart.push({i:idx,sizeIdx:0,toppings:[],note:"",qty:1});
    draw();
    showToast(`✓ Đã thêm ${items[idx][0]} vào giỏ`);
    if(add.dataset.cadd){const old=add.textContent;add.textContent="✓ Đã thêm";setTimeout(()=>{add.textContent=old},900)}
    return;
  }
  const dec=e.target.closest("[data-dec]");
  if(dec){
    const idx=+dec.dataset.dec;
    for(let k=cart.length-1;k>=0;k--){if(cart[k].i===idx){cart[k].qty--;if(cart[k].qty<=0)cart.splice(k,1);break}}
    draw();return;
  }
  const cb=e.target.closest("[data-cidx]");
  if(cb){
    const idx=+cb.dataset.cidx,d=+cb.dataset.cd;
    cart[idx].qty+=d;if(cart[idx].qty<=0)cart.splice(idx,1);
    draw();return;
  }
  const c=e.target.closest("[data-cat]");
  if(c){
    document.querySelectorAll(".cat-pill").forEach(p=>p.classList.toggle("on",p===c));
    const t=$(c.dataset.cat);if(t)t.scrollIntoView({behavior:"smooth",block:"start"});
  }
});
function syncShipZone(val){
  $("km").value=val;
  $("ship-zone").value=val;
  const r=$("ship-res");
  if(val==="1"){r.className="ship-res ok";r.innerHTML="<b>Giao ~15–20 phút</b> · Phí 10.000đ (Freeship ≥ 100k)"}
  else if(val==="2"){r.className="ship-res ok";r.innerHTML="<b>Giao ~20–30 phút</b> · Phí 20.000đ"}
  else{r.className="ship-res no";r.innerHTML="<b>Ngoài phạm vi 5 km</b> · Quán chưa hỗ trợ giao"}
  draw();
}
$("km").onchange=()=>syncShipZone($("km").value);
$("ship-zone").onchange=()=>syncShipZone($("ship-zone").value);

function makeDb(){
  const K="nt_db",ls=[];
  const rd=()=>{try{return JSON.parse(localStorage.getItem(K)||"{}")}catch(e){return{}}};
  const wr=o=>{try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}ls.forEach(fn=>fn())};
  addEventListener("storage",e=>{if(e.key===K)ls.forEach(fn=>fn())});
  const snap=(id,v)=>({id,exists:v!==undefined,data:()=>v});
  return{
    doc:p=>({
      get:async()=>snap(p.split("/").pop(),rd()[p]),
      set:async v=>{const o=rd();o[p]=v;wr(o)},
      onSnapshot:cb=>{const fn=()=>cb(snap(p.split("/").pop(),rd()[p]));ls.push(fn);fn();return()=>{const i=ls.indexOf(fn);if(i>=0)ls.splice(i,1)}}
    }),
    collection:c=>({
      onSnapshot:cb=>{const fn=()=>{const o=rd(),d=Object.keys(o).filter(k=>k.startsWith(c+"/")).map(k=>snap(k.split("/").pop(),o[k]));cb({docs:d,empty:!d.length})};ls.push(fn);fn();return()=>{const i=ls.indexOf(fn);if(i>=0)ls.splice(i,1)}}
    })
  };
}

const E=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ST={cho:"Chờ quán xác nhận tiền",nhan:"Quán đã nhận tiền",lam:"Đang chế biến",giao:"Đang giao",xong:"Hoàn thành",huy:"Đã hủy"};
const BANKS={"970436":"Vietcombank","970422":"MB Bank","970416":"ACB","970407":"Techcombank","970418":"BIDV","970415":"VietinBank"};
let db=null,cur=null,bank=null,local={},myUn=[];
const ids=()=>{try{return JSON.parse(localStorage.getItem("nt_ids")||"[]")}catch(e){return[]}};
const saveId=i=>{try{const c=JSON.parse(localStorage.getItem("nt_consent")||"{}");if(c.history===false)return;localStorage.setItem("nt_ids",JSON.stringify([i,...ids()].slice(0,20)))}catch(e){}};

const DEMO_BANK={bin:"970422",acc:"0900000000",name:"NONG TAY DEMO",isDemo:true};
function initDb(){
  db=makeDb();
  $("mode").textContent="Bản demo: đơn được lưu trong trình duyệt này, quán chưa nhận được từ máy khác.";
  if(db){
    try{db.doc("config/bank").onSnapshot(x=>{bank=x.exists?x.data():{...DEMO_BANK}})}catch(e){}
    $("navq").hidden=false;
    startMgr();
    watchMine();
  }
}

const crc=s=>{let c=0xFFFF;for(const ch of s){c^=ch.charCodeAt(0)<<8;for(let k=0;k<8;k++)c=c&0x8000?((c<<1)^0x1021)&0xFFFF:(c<<1)&0xFFFF}return c.toString(16).toUpperCase().padStart(4,"0")};
const tl=(i,v)=>i+String(v.length).padStart(2,"0")+v;
function vietqr(bin,acc,amount,memo){
  const m=tl("00","A000000727")+tl("01",tl("00",bin)+tl("01",acc))+tl("02","QRIBFTTA");
  const p=tl("00","01")+tl("01","12")+tl("38",m)+tl("53","704")+tl("54",String(amount))+tl("58","VN")+tl("62",tl("08",memo))+"6304";
  return p+crc(p);
}
function drawQR(text){
  const qr=qrcode(0,"M");qr.addData(text);qr.make();
  const c=$("qr").getContext("2d"),n=qr.getModuleCount(),z=Math.floor(230/n),off=Math.floor((230-n*z)/2);
  c.fillStyle="#fff";c.fillRect(0,0,230,230);c.fillStyle="#000";
  for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))c.fillRect(off+x*z,off+y*z,z,z);
}

async function copyText(val,label){
  try{await navigator.clipboard.writeText(val);$("cp-msg").textContent="Đã sao chép "+label+": "+val;showToast("📋 Đã sao chép "+label)}
  catch(e){$("cp-msg").textContent=label+": "+val}
}
let payMethod="mb",selectedSlot="Giao ngay (15–30 phút)",qrCopyAcc="",qrCountdown=null;
const PAY_CHANNELS={
  mb:{label:"VietQR • MB Bank",cls:"",bankName:"MB Bank (NAPAS 247 — Kênh chính)",bin:"970422"},
  vcb:{label:"VietQR • Vietcombank",cls:"vcb",bankName:"Vietcombank (NAPAS 247 — Dự phòng)",bin:"970436"},
  momo:{label:"Ví MoMo",cls:"momo",bankName:"Ví điện tử MoMo (QR liên thông)",phone:"0900000000"},
  vnpay:{label:"VNPAY-QR",cls:"vnpay",bankName:"Cổng VNPAY-QR (Mọi App Ngân hàng)",bin:"970422"},
  zalopay:{label:"Ví ZaloPay",cls:"zalopay",bankName:"Ví điện tử ZaloPay (QR liên thông)",phone:"0900000000"}
};
$("slot-grid").onclick=e=>{
  const b=e.target.closest("[data-slot]");if(!b)return;
  selectedSlot=b.dataset.slot;
  document.querySelectorAll(".slot-btn").forEach(x=>x.classList.toggle("on",x===b));
  draw();
};
$("pay-methods").onclick=e=>{
  const b=e.target.closest("[data-pm]");if(!b)return;
  payMethod=b.dataset.pm;
  document.querySelectorAll(".pm-btn").forEach(x=>x.classList.toggle("on",x===b));
  $("cust-bank-wrap").hidden=payMethod==="cod"||payMethod==="momo"||payMethod==="zalopay";
  $("pay").textContent=payMethod==="cod"?"Đặt hàng (Thanh toán tiền mặt) →":payMethod==="momo"?"Tạo đơn & Sinh mã MoMo QR →":payMethod==="zalopay"?"Tạo đơn & Sinh mã ZaloPay QR →":"Tạo đơn & Sinh mã VietQR động →";
};
function startQrTimer(){
  clearInterval(qrCountdown);
  let sec=15*60;
  const tick=()=>{
    const m=String(Math.floor(sec/60)).padStart(2,"0"),s=String(sec%60).padStart(2,"0");
    $("qr-timer").textContent="🕒 "+m+":"+s;
    if(sec<=0)clearInterval(qrCountdown);else sec--;
  };
  tick();
  qrCountdown=setInterval(tick,1000);
}
function renderPaymentChannel(chKey){
  if(!cur)return;
  const ch=PAY_CHANNELS[chKey]||PAY_CHANNELS.mb;
  cur.channel=chKey;
  document.querySelectorAll(".psw-btn").forEach(b=>b.classList.toggle("on",b.dataset.pch===chKey));
  const pill=$("qr-ch-pill");
  pill.className="qr-ch-pill"+(ch.cls?" "+ch.cls:"");
  pill.textContent=ch.label;
  $("pay-amt").textContent=cur.total.toLocaleString("vi-VN")+"đ";
  const memo="NONGTAY "+cur.code;
  const isWallet=chKey==="momo"||chKey==="zalopay";
  const accNum=isWallet?ch.phone:(bank&&bank.acc?bank.acc:"0900000000");
  const owner=bank&&bank.name?bank.name:"NONG TAY FOOD DELIVERY";
  const bin=isWallet?"":(chKey==="mb"&&bank&&bank.bin?bank.bin:ch.bin);
  qrCopyAcc=accNum;
  $("order").innerHTML=`
    <div class="pay-tr"><span>Mã đơn hàng</span><div class="pay-tr-r">${E(cur.code)}</div></div>
    <div class="pay-tr"><span>Kênh thụ hưởng</span><div class="pay-tr-r">${E(ch.bankName)}</div></div>
    <div class="pay-tr"><span>${isWallet?"SĐT ví nhận":"Số tài khoản nhận"}</span><div class="pay-tr-r"><span>${E(accNum)}</span><button type="button" class="cp-mini" data-cp="${E(accNum)}" data-cpl="${isWallet?"SĐT ví":"STK"}">Sao chép</button></div></div>
    <div class="pay-tr"><span>Chủ tài khoản</span><div class="pay-tr-r">${E(owner)}</div></div>
    <div class="pay-tr"><span>Nội dung CK (tự điền)</span><div class="pay-tr-r"><span style="color:#15803d">${E(memo)}</span><button type="button" class="cp-mini" data-cp="${E(memo)}" data-cpl="nội dung CK">Sao chép</button></div></div>`;
  $("qr").style.display="block";
  $("qr-actions").hidden=true;
  try{
    const payload=isWallet?`${chKey.toUpperCase()}|${accNum}|${cur.total}|${memo}`:vietqr(bin,accNum,cur.total,memo);
    drawQR(payload);
    $("qr-actions").hidden=false;
    $("qr-sub-meta").innerHTML=`<b>${E(owner)}</b> · ${E(accNum)}<br>Quét bằng App Ngân hàng, MoMo, VNPAY hoặc ZaloPay — Số tiền &amp; mã đơn tự động điền.`;
    $("qrnote").innerHTML=bank&&bank.isDemo&&!isWallet
      ?'Hệ thống đang dùng <b>QR minh họa chạy thử</b> — bạn có thể đổi STK thật trong mục <a href="#quan-ly">Quán</a>.'
      :`Mở ứng dụng ngân hàng hoặc ${E(ch.label)} trên điện thoại để quét mã QR thanh toán.`;
  }catch(e){
    $("qr").style.display="none";
    $("qrnote").textContent="Không tạo được mã QR (cần kết nối mạng). Vui lòng chuyển khoản thủ công theo thông tin bên dưới.";
  }
}
$("pay-switch").onclick=e=>{
  const b=e.target.closest("[data-pch]");
  if(b&&cur)renderPaymentChannel(b.dataset.pch);
};
$("cp-amt").onclick=()=>{if(cur)copyText(String(cur.total),"số tiền")};
$("order").onclick=e=>{
  const b=e.target.closest("[data-cp]");
  if(b)copyText(b.dataset.cp,b.dataset.cpl||"thông tin");
};
$("dl-qr").onclick=()=>{
  const a=document.createElement("a");
  a.download=(cur?cur.code:"nong-tay-qr")+".png";
  a.href=$("qr").toDataURL("image/png");
  a.click();
};
$("btn-pay-issue").onclick=()=>{
  const p=$("pay-status-pill");
  p.className="status-pill warn";
  p.textContent="⚠ Đang kiểm tra giao dịch";
  const m=$("pay-issue-msg");
  m.hidden=false;
  m.innerHTML=`Đừng lo! Hãy gửi mã đơn <b>${E(cur?cur.code:"")}</b> qua <a href="tel:0900000000">Hotline 0900 000 000</a> hoặc <a href="https://zalo.me/0900000000" target="_blank" rel="noopener">Zalo Nóng Tay</a> để quán xác nhận ngay trong 2 phút.`;
};

$("pay").onclick=async()=>{
  const m=!sum?"Hãy chọn ít nhất một món.":$("km").value=="3"?"Quán chỉ giao trong 5 km.":!$("name").value.trim()||!$("addr").value.trim()||!/^0\d{9}$/.test($("phone").value.replace(/\s/g,""))?"Nhập đủ họ tên, địa chỉ và số điện thoại 10 số.":"";
  $("err").textContent=m;if(m)return;
  const total=Math.max(0,sum+ship-disc)*1000,code="NT"+Math.floor(1000+Math.random()*9000),id="o"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const custBank=$("cust-bank").value;
  const pmLabel=payMethod==="cod"?"Tiền mặt (COD)":(PAY_CHANNELS[payMethod]?PAY_CHANNELS[payMethod].label:"VietQR")+(payMethod==="mb"||payMethod==="vcb"||payMethod==="vnpay"?" ("+custBank+")":"");
  cur={id,code,total,payMethod,channel:payMethod};
  const o={code,total,sum:sum*1000,ship:ship*1000,disc:disc*1000,voucher:disc?activeVoucher:"",slot:selectedSlot,payLabel:pmLabel,name:$("name").value.trim(),phone:$("phone").value.trim(),addr:$("addr").value.trim(),items:cart.map(e=>{const m=cartEntryMeta(e);return items[e.i][0]+(m?" ("+m+")":"")+" x"+e.qty}),cartRaw:cart.map(e=>({i:e.i,sizeIdx:e.sizeIdx,toppings:[...e.toppings],note:e.note,qty:e.qty})),createdAt:Date.now()};
  $("pay").disabled=true;
  try{
    if(db){const uid="local",r=db.doc("orders/"+uid),g=await r.get(),old=g.exists?g.data().list||[]:[];await r.set({list:[{...o,id},...old].slice(0,10)})}
    else local[id]={o,status:"cho"};
    saveId(id);
  }catch(e){
    $("pay").disabled=false;
    $("err").textContent="Không gửi được đơn (có thể bạn chưa có quyền đặt hàng). Thử lại hoặc gọi quán.";
    return;
  }
  $("pay").disabled=false;
  $("cp-msg").textContent="";
  $("pay-issue-msg").hidden=true;
  const sp=$("pay-status-pill");
  if(payMethod==="cod"){
    clearInterval(qrCountdown);
    $("pay-heading").textContent="Đặt hàng thành công (Tiền mặt COD)";
    $("pay-sub").textContent="Quán đang chuẩn bị món nóng và sẽ giao đúng khung giờ bạn đã chọn.";
    $("pay-switch").hidden=true;
    $("qr-card").hidden=true;
    $("qrbox").classList.add("no-qr");
    $("sim-pay-box").hidden=true;
    $("done-cod").hidden=false;
    $("pay-amt").textContent=total.toLocaleString("vi-VN")+"đ";
    sp.className="status-pill ok";sp.textContent="✓ Đã tiếp nhận đơn COD";
    $("qrnote").textContent="Vui lòng giữ điện thoại khi shipper liên hệ giao món. Kiểm tra món nóng trước khi thanh toán.";
    $("order").innerHTML=`
      <div class="pay-tr"><span>Mã đơn hàng</span><div class="pay-tr-r">${E(code)}</div></div>
      <div class="pay-tr"><span>Khung giờ giao</span><div class="pay-tr-r">${E(selectedSlot)}</div></div>
      <div class="pay-tr"><span>Hình thức</span><div class="pay-tr-r">💵 Tiền mặt khi nhận hàng</div></div>`;
  }else{
    $("pay-heading").textContent="Thanh toán Mã QR động";
    $("pay-sub").textContent="Hỗ trợ quét liên thông chuẩn VietQR NAPAS 247 trên mọi App Ngân hàng & Ví điện tử.";
    $("pay-switch").hidden=false;
    $("qr-card").hidden=false;
    $("qrbox").classList.remove("no-qr");
    $("sim-pay-box").hidden=false;
    $("done-cod").hidden=true;
    sp.className="status-pill";sp.textContent="● Chờ xác nhận...";
    renderPaymentChannel(payMethod);
    startQrTimer();
  }
  $("qrbox").hidden=false;$("state").textContent="";cart=[];activeVoucher="";$("v-input").value="";$("v-msg").textContent="";draw();location.hash="thanh-toan";
};
$("done").onclick=async()=>{
  if(cur){
    clearInterval(qrCountdown);
    const sp=$("pay-status-pill");sp.className="status-pill ok";sp.textContent="✓ Đã xác nhận thanh toán";
    try{await db.doc("status/"+cur.id).set({status:"nhan",code:cur.code,at:Date.now()})}catch(e){}
    if($("auto-demo").checked)startSim(cur.id,cur.code);
  }
  location.hash="don-cua-toi";
};
$("done-cod").onclick=()=>{
  if(cur&&$("auto-demo").checked)startSim(cur.id,cur.code);
  location.hash="don-cua-toi";
};

const SIM_FLOW=["cho","nhan","lam","giao","xong"];
const simTimers={};
function stopSim(id){
  if(simTimers[id]){clearInterval(simTimers[id]);delete simTimers[id]}
}
function startSim(id,code){
  stopSim(id);
  simTimers[id]=setInterval(async()=>{
    const r=db.doc("status/"+id),g=await r.get();
    const curS=g.exists?g.data().status:"cho";
    const idx=SIM_FLOW.indexOf(curS);
    if(curS==="huy"||idx>=SIM_FLOW.length-1){stopSim(id);watchMine();return}
    const next=SIM_FLOW[Math.max(0,idx)+1];
    await r.set({status:next,code:code||(g.exists&&g.data().code)||id.slice(-4),at:Date.now()});
    if(next==="xong")stopSim(id);
  },3000);
}

const STEP_LABELS=["Xác nhận tiền","Chế biến","Đang giao","Hoàn thành"];
const stepIdxOf=s=>s==="lam"?1:s==="giao"?2:s==="xong"?3:0;
let savedOrdersCache={},mineFilter="all",mineStatusMap={};
const readRatings=()=>{try{return JSON.parse(localStorage.getItem("nt_ratings")||"{}")}catch(e){return{}}};
const writeRatings=r=>{try{localStorage.setItem("nt_ratings",JSON.stringify(r))}catch(e){}};

function renderTimeline(s){
  if(s==="huy")return `<div class="ord-cancel">✕ Đơn hàng đã bị hủy</div>`;
  const curIdx=stepIdxOf(s),allDone=s==="xong";
  return `<div class="ord-steps">${STEP_LABELS.map((lbl,idx)=>{
    const isDone=allDone||idx<curIdx,isCur=!allDone&&idx===curIdx;
    return `<div class="ostep${isDone?" done":isCur?" cur":""}"><div class="ostep-dot">${isDone?"✓":idx+1}</div><span>${lbl}</span></div>`;
  }).join("")}</div>`;
}

function refreshMineFilterUI(){
  const list=Object.entries(mineStatusMap);
  let act=0,done=0,huy=0;
  list.forEach(([,s])=>{if(s==="xong")done++;else if(s==="huy")huy++;else act++});
  $("mc-all").textContent=list.length;
  $("mc-act").textContent=act;
  $("mc-done").textContent=done;
  $("mc-huy").textContent=huy;
  let vis=0;
  document.querySelectorAll("#mine [data-myoid]").forEach(card=>{
    const s=mineStatusMap[card.dataset.myoid]||"cho";
    const ok=mineFilter==="all"||(mineFilter==="act"?(s!=="xong"&&s!=="huy"):s===mineFilter);
    card.hidden=!ok;
    if(ok)vis++;
  });
  const emp=$("mine-empty-filter");
  if(emp)emp.hidden=vis>0||!list.length;
}

$("mine-filters").onclick=e=>{
  const b=e.target.closest("[data-myf]");if(!b)return;
  mineFilter=b.dataset.myf;
  document.querySelectorAll("#mine-filters .mgr-fbtn").forEach(x=>x.classList.toggle("on",x===b));
  refreshMineFilterUI();
};

async function watchMine(){
  const box=$("mine");myUn.forEach(fn=>fn());myUn=[];mineStatusMap={};
  const L=ids();
  if(!L.length){
    box.innerHTML=`<div class="card-panel empty-ord"><div class="empty-ico">🍔</div><h3 style="margin-bottom:4px">Bạn chưa có đơn hàng nào</h3><p style="margin:0 0 12px;color:var(--muted);font-size:14px">Khám phá thực đơn 40 món nóng giòn giao nhanh quanh ĐH Nha Trang.</p><a class="btn btn-primary" href="#thuc-don">Đặt món ngay →</a></div>`;
    refreshMineFilterUI();
    return;
  }
  let orderMap={};
  try{
    const g=await db.doc("orders/local").get();
    if(g.exists)(g.data().list||[]).forEach(o=>{orderMap[o.id]=o});
  }catch(e){}
  savedOrdersCache=orderMap;
  box.innerHTML="";
  const empDiv=document.createElement("div");
  empDiv.id="mine-empty-filter";
  empDiv.className="card-panel empty-ord";
  empDiv.hidden=true;
  empDiv.innerHTML=`<p style="margin:0;color:var(--muted)">Không có đơn hàng nào ở trạng thái này.</p>`;
  L.forEach(id=>{
    const o=orderMap[id];
    const d=document.createElement("div");d.className="card-panel ord-card";d.dataset.myoid=id;box.append(d);
    myUn.push(db.doc("status/"+id).onSnapshot(x=>{
      const s=x.exists?x.data().status:"cho";
      mineStatusMap[id]=s;
      const code=E((o&&o.code)||(x.exists&&x.data().code)||id.slice(-4));
      const timeStr=o&&o.createdAt?new Date(o.createdAt).toLocaleString("vi-VN"):"Vừa đặt";
      const totalStr=o&&o.total?o.total.toLocaleString("vi-VN")+"đ":"";
      const itemsHtml=o&&o.items?`<p style="margin:6px 0;font-size:13.5px">${o.items.map(E).join("<br>")}</p>`:"";
      const addrHtml=o&&o.addr?`<div class="ord-time">📍 Giao tới: ${E(o.addr)}${o.payLabel?` · 💳 ${E(o.payLabel)}`:""}</div>`:"";
      const metaTags=`<div class="ord-meta-tags">${o&&o.slot?`<span class="ord-tag">🕒 ${E(o.slot)}</span>`:""}${o&&o.disc?`<span class="ord-tag save">🎟️ Đã giảm ${o.disc.toLocaleString("vi-VN")}đ${o.voucher?" ("+E(o.voucher)+")":""}</span>`:""}</div>`;
      const shipperHtml=s==="giao"?`
        <div class="shipper-bar">
          <div class="shipper-l">
            <span class="shipper-av">🛵</span>
            <div><b>Shipper Minh Quân · 79N2-458.12</b><small>Đang rời quán 18 Nguyễn Đình Chiểu · Dự kiến còn ~8–10 phút</small></div>
          </div>
          <a class="btn btn-primary" href="tel:0900000000" style="min-height:36px;padding:5px 12px;font-size:12.5px">📞 Gọi tài xế</a>
        </div>`:"";
      const curStar=readRatings()[id]||0;
      const rateHtml=s==="xong"?`
        <div class="rate-bar">
          <span>${curStar?`<b>Cảm ơn bạn đã đánh giá ${curStar}/5 ★!</b>`:"Đánh giá chất lượng món &amp; giao hàng:"}</span>
          <div class="rate-stars">${[1,2,3,4,5].map(k=>`<button type="button" class="rate-star${k<=curStar?" on":""}" data-rate="${E(id)}" data-star="${k}" aria-label="Đánh giá ${k} sao">★</button>`).join("")}</div>
        </div>`:"";
      d.innerHTML=`
        <div class="ord-head">
          <div><b>Đơn #${code}</b><div class="ord-time">🕒 ${timeStr}</div></div>
          <div style="text-align:right"><span class="st">${E(ST[s]||ST.cho)}</span>${totalStr?`<div><b>${totalStr}</b></div>`:""}</div>
        </div>
        ${renderTimeline(s)}
        ${shipperHtml}
        ${itemsHtml}
        ${metaTags}
        ${addrHtml}
        ${rateHtml}
        <div class="ord-foot">
          <a href="#ho-tro" data-help="${code}" style="font-size:13px;font-weight:600">Cần hỗ trợ đơn này?</a>
          <div style="display:flex;flex-wrap:wrap;gap:6px">
            ${s==="cho"?`<button type="button" class="btn-ghost" data-cancel="${E(id)}" style="color:var(--red)">✕ Hủy đơn</button>`:""}
            ${s==="xong"
              ?`<button type="button" class="btn-ghost" data-replay="${E(id)}">🔄 Chạy lại demo</button>`
              :(s!=="huy"?`<button type="button" class="btn-ghost" data-sim="${E(id)}">${simTimers[id]?"⏹ Dừng chạy thử":"⚡ Chạy thử tự động"}</button>`:"")}
            ${o?`<button type="button" class="btn-ghost" data-myrcpt="${E(id)}">🧾 Phiếu đơn</button>`:""}
            ${o?`<button type="button" class="btn-ghost" data-reorder="${E(id)}">🔁 Đặt lại đơn này</button>`:""}
          </div>
        </div>`;
      refreshMineFilterUI();
    }));
  });
  box.append(empDiv);
  refreshMineFilterUI();
}

document.addEventListener("click",async e=>{
  const hl=e.target.closest("[data-help]");
  if(hl){$("sup-code").value=hl.dataset.help;return}
  const rt=e.target.closest("[data-rate]");
  if(rt){
    const id=rt.dataset.rate,st=+rt.dataset.star,all=readRatings();
    all[id]=st;writeRatings(all);
    showToast(`★ Cảm ơn bạn đã đánh giá ${st}/5 sao!`);
    watchMine();
    return;
  }
  const cn=e.target.closest("[data-cancel]");
  if(cn){
    const id=cn.dataset.cancel,o=savedOrdersCache[id];
    stopSim(id);
    await db.doc("status/"+id).set({status:"huy",code:o&&o.code||id.slice(-4),at:Date.now()});
    showToast("✕ Đã hủy đơn hàng");
    return;
  }
  const mr=e.target.closest("[data-myrcpt]");
  if(mr){
    const id=mr.dataset.myrcpt,o=savedOrdersCache[id];
    if(o)openReceipt(o,mineStatusMap[id]||"cho");
    return;
  }
  const rp=e.target.closest("[data-replay]");
  if(rp){
    const id=rp.dataset.replay,o=savedOrdersCache[id];
    await db.doc("status/"+id).set({status:"cho",code:o&&o.code||id.slice(-4),at:Date.now()});
    startSim(id,o&&o.code);
    watchMine();
    return;
  }
  const sm=e.target.closest("[data-sim]");
  if(sm){
    const id=sm.dataset.sim;
    if(simTimers[id]){stopSim(id);watchMine()}
    else{const o=savedOrdersCache[id];startSim(id,o&&o.code);watchMine()}
    return;
  }
  const ro=e.target.closest("[data-reorder]");
  if(!ro)return;
  const o=savedOrdersCache[ro.dataset.reorder];
  if(!o)return;
  if(o.cartRaw&&o.cartRaw.length){
    cart=o.cartRaw.map(c=>({i:c.i,sizeIdx:c.sizeIdx||0,toppings:[...(c.toppings||[])],note:c.note||"",qty:c.qty||1}));
  }else if(o.items){
    cart=[];
    o.items.forEach(line=>{
      const m=line.match(/^(.*?)\s+x(\d+)$/);
      const name=m?m[1].replace(/\s*\(.*\)$/,""):line,qty=m?+m[2]:1;
      const idx=items.findIndex(it=>it[0]===name);
      if(idx>=0)cart.push({i:idx,sizeIdx:0,toppings:[],note:"",qty});
    });
  }
  draw();
  showToast("🔁 Đã đưa lại các món vào giỏ hàng");
  location.hash="gio-hang";
});

/* Privacy Consent & Data Rights Controls */
const readConsent=()=>{try{return{history:true,promo:false,...JSON.parse(localStorage.getItem("nt_consent")||"{}")}}catch(e){return{history:true,promo:false}}};
const writeConsent=c=>{try{localStorage.setItem("nt_consent",JSON.stringify(c))}catch(e){}};
function syncConsentUI(){
  const c=readConsent();
  $("c-history").checked=!!c.history;
  $("c-promo").checked=!!c.promo;
}
$("c-history").onchange=()=>{
  const c=readConsent();c.history=$("c-history").checked;writeConsent(c);
  $("data-msg").className="auth-msg ok";
  $("data-msg").textContent=c.history?"Đã bật lưu lịch sử đặt món trên thiết bị.":"Đã tắt lưu lịch sử đặt món mới (bạn vẫn có thể xóa đơn cũ bên dưới).";
  showToast("✓ Đã cập nhật tùy chọn bảo mật");
};
$("c-promo").onchange=()=>{
  const c=readConsent();c.promo=$("c-promo").checked;writeConsent(c);
  $("data-msg").className="auth-msg ok";
  $("data-msg").textContent=c.promo?"Đã bật nhận thông báo ưu đãi & mã giảm giá.":"Đã rút lại sự đồng ý nhận tin khuyến mãi.";
  showToast("✓ Đã cập nhật quyền nhận ưu đãi");
};
syncConsentUI();

function buildUserDataExport(){
  return{
    exportedAt:new Date().toISOString(),
    consent:readConsent(),
    account:curUser||{name:$("name").value.trim()||null,phone:$("phone").value.trim()||null,addr:$("addr").value.trim()||null},
    ordersCount:ids().length,
    orderIds:ids(),
    favorites:Object.keys(favs).filter(k=>favs[k]).map(k=>items[+k]?items[+k][0]:k)
  };
}
$("btn-view-data").onclick=()=>{
  const box=$("data-preview");
  if(!box.hidden){box.hidden=true;return}
  const d=buildUserDataExport();
  box.innerHTML=`<b>Tài khoản / Phiên:</b> ${E(d.account.name||"Chưa nhập")} · SĐT: ${E(d.account.phone||"Chưa có")} · Địa chỉ: ${E(d.account.addr||"Chưa có")}<br><b>Số đơn đã lưu:</b> ${d.ordersCount} đơn<br><b>Món yêu thích:</b> ${d.favorites.length?d.favorites.map(E).join(", "):"Chưa có"}`;
  box.hidden=false;
};
$("btn-dl-data").onclick=()=>{
  const blob=new Blob([JSON.stringify(buildUserDataExport(),null,2)],{type:"application/json"});
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download="nong-tay-my-data.json";
  a.click();
  URL.revokeObjectURL(a.href);
  $("data-msg").className="auth-msg ok";
  $("data-msg").textContent="Đã tải xuống bản sao dữ liệu của bạn (nong-tay-my-data.json).";
};
$("btn-del-orders").onclick=()=>{
  try{
    localStorage.removeItem("nt_ids");
    const raw=JSON.parse(localStorage.getItem("nt_db")||"{}");
    Object.keys(raw).forEach(k=>{if(k.startsWith("orders/")||k.startsWith("status/"))delete raw[k]});
    localStorage.setItem("nt_db",JSON.stringify(raw));
  }catch(e){}
  updateNavBadges();watchMine();startMgr();
  $("data-preview").hidden=true;
  $("data-msg").className="auth-msg ok";
  $("data-msg").textContent="Đã xóa toàn bộ lịch sử đặt món trên trình duyệt.";
  showToast("🗑️ Đã xóa lịch sử đơn hàng");
};
$("btn-del-all").onclick=()=>{
  try{["nt_ids","nt_db","nt_users","nt_session","nt_favs","nt_tickets","nt_consent","nt_ratings","nt_reviews"].forEach(k=>localStorage.removeItem(k))}catch(e){}
  curUser=null;favs={};quickFilter="all";bank={...DEMO_BANK};
  $("name").value="";$("phone").value="";$("addr").value="";
  syncAuthUI(false);syncConsentUI();updateNavBadges();applyMenuFilter();watchMine();startMgr();renderTickets();renderReviews();
  $("data-preview").hidden=true;
  $("data-msg").className="auth-msg ok";
  $("data-msg").textContent="Đã xóa toàn bộ dữ liệu cá nhân, tài khoản, phiếu hỗ trợ và lịch sử đơn trên trình duyệt.";
  showToast("🗑️ Đã xóa toàn bộ dữ liệu");
};
addEventListener("hashchange",()=>{
  if(db&&location.hash=="#don-cua-toi")watchMine();
  if(!db&&location.hash=="#don-cua-toi"){
    const k=Object.entries(local);
    $("mine").innerHTML=k.length?k.map(([i,v])=>`<div class="box">Đơn <b>${E(v.o.code)}</b>: <span class="st">${ST.cho}</span> (chế độ thử)</div>`).join(""):"<p>Chưa có đơn nào.</p>";
  }
});

function openReceipt(o,statusKey){
  const itemsList=(o.items||[]).map(it=>`<div>• ${E(it)}</div>`).join("");
  const dt=o.createdAt?new Date(o.createdAt).toLocaleString("vi-VN"):"";
  $("rcpt-body").innerHTML=`
    <div style="text-align:center"><b>NÓNG TAY – ĐÓI LÀ CÓ, NÓNG LÀ GIAO (DEMO)</b><br><small>18 Nguyễn Đình Chiểu, P. Vĩnh Thọ, Nha Trang (Minh họa)<br>Hotline: 0900 000 000 · 10:00–22:00</small></div>
    <hr>
    <div><b>Mã đơn:</b> ${E(o.code)}<br><b>Thời gian:</b> ${dt}<br><b>Trạng thái:</b> ${E(ST[statusKey]||ST.cho)}${o.slot?`<br><b>Khung giờ giao:</b> ${E(o.slot)}`:""}${o.payLabel?`<br><b>Thanh toán:</b> ${E(o.payLabel)}`:""}</div>
    <hr>
    <div><b>Khách:</b> ${E(o.name)}<br><b>SĐT:</b> ${E(o.phone)}<br><b>Địa chỉ:</b> ${E(o.addr)}</div>
    <hr>
    <div><b>Chi tiết món:</b>${itemsList}</div>
    <hr>
    <div>Tiền món: ${(o.sum||0).toLocaleString("vi-VN")}đ<br>Phí giao: ${(o.ship||0).toLocaleString("vi-VN")}đ${o.disc?`<br>Giảm giá${o.voucher?" ("+E(o.voucher)+")":""}: −${o.disc.toLocaleString("vi-VN")}đ`:""}<br><b>TỔNG CỘNG: ${(o.total||0).toLocaleString("vi-VN")}đ</b></div>`;
  $("rcpt-modal").hidden=false;
  document.body.style.overflow="hidden";
}
function closeReceipt(){$("rcpt-modal").hidden=true;document.body.style.overflow=""}
$("r-close").onclick=closeReceipt;
$("r-close2").onclick=closeReceipt;
$("rcpt-modal").onclick=e=>{if(e.target===$("rcpt-modal"))closeReceipt()};
$("r-print").onclick=()=>window.print();

function startMgr(){
  const m=$("mgr");
  m.innerHTML=`
    <div class="mgr-filters" id="mgr-period" style="margin-bottom:8px" aria-label="Kỳ thống kê doanh thu">
      <button type="button" class="mgr-fbtn on" data-mp="day">📅 Hôm nay</button>
      <button type="button" class="mgr-fbtn" data-mp="month">📆 Tháng này</button>
      <button type="button" class="mgr-fbtn" data-mp="year">🗓️ Năm nay</button>
      <button type="button" class="mgr-fbtn" data-mp="all">📊 Tất cả</button>
    </div>

    <div class="mgr-stats" id="mgr-stats">
      <div class="stat-card"><small id="st-cnt-lbl">Đơn hôm nay</small><b id="st-cnt">0</b></div>
      <div class="stat-card"><small id="st-rev-lbl">Doanh thu hôm nay</small><b id="st-rev">0đ</b></div>
      <div class="stat-card"><small>Đang xử lý</small><b id="st-act">0</b></div>
    </div>

    <div class="mgr-toolbar">
      <div class="search-wrap" style="flex:1;margin:0">
        <span>🔍</span>
        <input id="mgr-q" type="search" placeholder="Tìm mã đơn, tên khách, SĐT..." aria-label="Tìm đơn hàng">
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px">
        <button type="button" class="btn-ghost" id="mgr-sample">➕ Tạo đơn mẫu</button>
        <button type="button" class="btn-ghost" id="mgr-csv">📥 Xuất CSV</button>
        <button type="button" class="btn-ghost" id="mgr-clean" style="color:var(--red)">🧹 Dọn đơn xong/hủy</button>
      </div>
    </div>

    <div class="mgr-filters" id="mgr-filters">
      <button type="button" class="mgr-fbtn on" data-mf="all">Tất cả</button>
      <button type="button" class="mgr-fbtn" data-mf="cho">Chờ xác nhận</button>
      <button type="button" class="mgr-fbtn" data-mf="proc">Đang làm &amp; giao</button>
      <button type="button" class="mgr-fbtn" data-mf="xong">Hoàn thành</button>
      <button type="button" class="mgr-fbtn" data-mf="huy">Đã hủy</button>
    </div>

    <div id="ol"></div>

    <div class="card-panel" style="margin-top:16px">
      <h3>📩 Phiếu hỗ trợ từ khách hàng (<span id="mgr-tk-cnt">0</span>)</h3>
      <div id="mgr-tickets"></div>
    </div>

    <details class="card-panel mgr-bank-acc" style="margin-top:16px">
      <summary>⚙️ Cài đặt tài khoản nhận tiền (VietQR)</summary>
      <div style="margin-top:10px">
        <select id="bk"><option value="970436">Vietcombank</option><option value="970422">MB Bank</option><option value="970416">ACB</option><option value="970407">Techcombank</option><option value="970418">BIDV</option><option value="970415">VietinBank</option></select>
        <input id="acc" placeholder="Số tài khoản" inputmode="numeric">
        <input id="an" placeholder="Tên chủ tài khoản">
        <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:6px">
          <button id="sv">Lưu tài khoản</button>
          <button type="button" class="btn-ghost" id="sv-demo">Dùng QR minh họa</button>
          <small id="svm"></small>
        </div>
      </div>
    </details>`;
  const fillBankFields=b=>{if(!b)return;if(b.bin)$("bk").value=b.bin;if(b.acc)$("acc").value=b.acc;if(b.name)$("an").value=b.name};
  fillBankFields(bank);
  $("sv").onclick=async()=>{
    const acc=$("acc").value.replace(/\D/g,"");
    if(acc.length<6){$("svm").textContent="Số tài khoản chưa hợp lệ";return}
    try{await db.doc("config/bank").set({bin:$("bk").value,acc,name:$("an").value.trim(),isDemo:false});$("svm").textContent="Đã lưu STK thật";showToast("✓ Đã lưu tài khoản VietQR")}
    catch(e){$("svm").textContent="Không lưu được"}
  };
  $("sv-demo").onclick=async()=>{
    try{await db.doc("config/bank").set({...DEMO_BANK});fillBankFields(DEMO_BANK);$("svm").textContent="Đã bật QR minh họa";showToast("✓ Đã bật QR minh họa")}
    catch(e){}
  };
  let mu=[],mgrFilter="all",mgrPeriod="day",mgrKw="",ordStatus={},allOrders=[];
  function inPeriod(ts){
    if(mgrPeriod==="all"||!ts)return true;
    const d=new Date(ts),now=new Date();
    if(mgrPeriod==="year")return d.getFullYear()===now.getFullYear();
    if(mgrPeriod==="month")return d.getFullYear()===now.getFullYear()&&d.getMonth()===now.getMonth();
    return d.getFullYear()===now.getFullYear()&&d.getMonth()===now.getMonth()&&d.getDate()===now.getDate();
  }
  function refreshMgrStatsAndFilter(){
    const now=new Date();
    const pLabels={day:"hôm nay",month:`tháng ${now.getMonth()+1}/${now.getFullYear()}`,year:`năm ${now.getFullYear()}`,all:"tất cả"};
    const pl=pLabels[mgrPeriod]||"tất cả";
    $("st-cnt-lbl").textContent="Đơn "+pl;
    $("st-rev-lbl").textContent="Doanh thu "+pl;
    let cnt=0,rev=0,act=0;
    allOrders.forEach(o=>{
      const s=ordStatus[o.id]||"cho";
      if(s==="cho"||s==="nhan"||s==="lam"||s==="giao")act++;
      if(inPeriod(o.createdAt)){
        cnt++;
        if(s!=="huy")rev+=o.total||0;
      }
    });
    $("st-cnt").textContent=cnt;
    $("st-rev").textContent=rev.toLocaleString("vi-VN")+"đ";
    $("st-act").textContent=act;
    const kw=mgrKw.trim().toLowerCase();
    document.querySelectorAll("#ol [data-oid]").forEach(card=>{
      const oid=card.dataset.oid,s=ordStatus[oid]||"cho",o=allOrders.find(x=>x.id===oid);
      const okP=!o||inPeriod(o.createdAt);
      const okF=mgrFilter==="all"||(mgrFilter==="proc"?(s==="nhan"||s==="lam"||s==="giao"):s===mgrFilter);
      const okKw=!kw||(o&&((o.code||"").toLowerCase().includes(kw)||(o.name||"").toLowerCase().includes(kw)||(o.phone||"").includes(kw)));
      card.hidden=!(okP&&okF&&okKw);
    });
  }
  $("mgr-period").onclick=e=>{
    const b=e.target.closest("[data-mp]");if(!b)return;
    mgrPeriod=b.dataset.mp;
    document.querySelectorAll("#mgr-period .mgr-fbtn").forEach(x=>x.classList.toggle("on",x===b));
    refreshMgrStatsAndFilter();
  };
  $("mgr-q").oninput=()=>{mgrKw=$("mgr-q").value;refreshMgrStatsAndFilter()};
  $("mgr-filters").onclick=e=>{
    const b=e.target.closest("[data-mf]");if(!b)return;
    mgrFilter=b.dataset.mf;
    document.querySelectorAll("#mgr-filters .mgr-fbtn").forEach(x=>x.classList.toggle("on",x===b));
    refreshMgrStatsAndFilter();
  };
  $("mgr-sample").onclick=async()=>{
    const samples=[
      {name:"Trần Minh Khôi",phone:"0935112233",addr:"KTX ĐH Nha Trang, 02 Nguyễn Đình Chiểu, P. Vĩnh Thọ",payLabel:"VietQR • MB Bank",slot:"Giao ngay (15–30 phút)",sum:108000,ship:0,disc:15000,voucher:"NONGTAY15K",total:93000,items:["Combo Sinh viên NTU: cơm gà xối mỡ, trà tắc mật ong x1","Mì Ý sốt bò bằm x1"],cartRaw:[{i:3,sizeIdx:0,toppings:[],note:"",qty:1},{i:20,sizeIdx:0,toppings:[],note:"",qty:1}]},
      {name:"Lê Ngọc Thảo",phone:"0987654321",addr:"45 Đoàn Trần Nghiệp, P. Vĩnh Phước, TP. Nha Trang",payLabel:"Ví MoMo",slot:"Bữa trưa (11:30 – 13:00)",sum:149000,ship:0,disc:15000,voucher:"SINHVIEN10",total:134000,items:["Combo Cặp đôi Mì Ý: 2 mì Ý bò bằm, khoai lắc, 2 trà đào x1"],cartRaw:[{i:4,sizeIdx:0,toppings:[],note:"Ít cay",qty:1}]}
    ];
    const pick=samples[Math.floor(Math.random()*samples.length)];
    const code="NT"+Math.floor(1000+Math.random()*9000),id="o"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
    const r=db.doc("orders/local"),g=await r.get(),old=g.exists?g.data().list||[]:[];
    await r.set({list:[{...pick,code,id,createdAt:Date.now()},...old].slice(0,15)});
    saveId(id);updateNavBadges();watchMine();
    showToast(`➕ Đã tạo đơn mẫu #${code}`);
  };
  async function deleteOrderIds(delSet){
    if(!delSet.size)return;
    delSet.forEach(id=>stopSim(id));
    const r=db.doc("orders/local"),g=await r.get();
    const keep=(g.exists?g.data().list||[]:[]).filter(o=>!delSet.has(o.id));
    try{
      const raw=JSON.parse(localStorage.getItem("nt_db")||"{}");
      delSet.forEach(id=>delete raw["status/"+id]);
      localStorage.setItem("nt_db",JSON.stringify(raw));
      localStorage.setItem("nt_ids",JSON.stringify(ids().filter(id=>!delSet.has(id))));
    }catch(e){}
    await r.set({list:keep});
    updateNavBadges();watchMine();
  }
  $("mgr-clean").onclick=async()=>{
    const toDel=new Set(allOrders.filter(o=>{const s=ordStatus[o.id]||"cho";return s==="xong"||s==="huy"}).map(o=>o.id));
    if(!toDel.size){showToast("Không có đơn hoàn thành hoặc đã hủy để dọn");return}
    await deleteOrderIds(toDel);
    showToast(`🧹 Đã dọn ${toDel.size} đơn đã xong/hủy`);
  };
  $("mgr-csv").onclick=()=>{
    if(!allOrders.length){showToast("Chưa có đơn hàng nào để xuất");return}
    const esc=v=>'"'+String(v||"").replace(/"/g,'""')+'"';
    const rows=[["Ma don","Thoi gian","Khach hang","SDT","Dia chi","Thanh toan","Trang thai","Tong tien (VND)","Mon da dat"]];
    allOrders.forEach(o=>rows.push([o.code,o.createdAt?new Date(o.createdAt).toLocaleString("vi-VN"):"",o.name,o.phone,o.addr,o.payLabel||"",ST[ordStatus[o.id]||"cho"]||"",o.total||0,(o.items||[]).join(" | ")]));
    const csv="\uFEFF"+rows.map(r=>r.map(esc).join(",")).join("\n");
    const blob=new Blob([csv],{type:"text/csv;charset=utf-8"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="nong-tay-don-hang.csv";a.click();URL.revokeObjectURL(a.href);
    showToast("📥 Đã xuất báo cáo nong-tay-don-hang.csv");
  };
  db.collection("orders").onSnapshot(sn=>{
    mu.forEach(fn=>fn());mu=[];ordStatus={};
    const ol=$("ol");ol.innerHTML="";
    allOrders=sn.docs.flatMap(z=>z.data().list||[]).sort((a,b)=>b.createdAt-a.createdAt);
    if(!allOrders.length)ol.innerHTML="<p>Chưa có đơn. Bạn có thể bấm <b>➕ Tạo đơn mẫu</b> ở trên để chạy thử.</p>";
    allOrders.forEach(o=>{
      const x={id:o.id},d=document.createElement("div");d.className="card-panel";d.dataset.oid=o.id;
      d.innerHTML=`<div class="mgr-ord-top"><div><b>${E(o.code)}</b> · <span class="st">${o.total.toLocaleString("vi-VN")}đ</span>${o.payLabel?` <small>(${E(o.payLabel)})</small>`:""}</div><div style="display:flex;gap:6px"><button type="button" class="btn-ghost" data-rcpt="${E(o.id)}" style="min-height:30px;padding:3px 10px;font-size:12px">🖨️ Phiếu</button><button type="button" class="btn-ghost" data-delord="${E(o.id)}" style="min-height:30px;padding:3px 9px;font-size:12px;color:var(--red)" title="Xóa đơn này">🗑️ Xóa</button></div></div>${E(o.name)} · ${E(o.phone)}<br>${E(o.addr)}<br><small>${o.items.map(E).join(", ")}</small><div class="btns"></div>`;
      const b=d.querySelector(".btns"),bt={};
      d.querySelector("[data-rcpt]").onclick=()=>openReceipt(o,ordStatus[o.id]||"cho");
      d.querySelector("[data-delord]").onclick=async()=>{await deleteOrderIds(new Set([o.id]));showToast(`🗑️ Đã xóa đơn #${o.code}`)};
      Object.entries(ST).forEach(([k,v])=>{
        const t=document.createElement("button");t.textContent=v;
        t.onclick=()=>{stopSim(x.id);db.doc("status/"+x.id).set({status:k,code:o.code,at:Date.now()})};
        bt[k]=t;b.append(t);
      });
      ol.append(d);
      mu.push(db.doc("status/"+x.id).onSnapshot(z=>{
        const c=z.exists?z.data().status:"cho";
        ordStatus[x.id]=c;
        Object.entries(bt).forEach(([k,t])=>t.classList.toggle("on",k==c));
        refreshMgrStatsAndFilter();
      }));
    });
    refreshMgrStatsAndFilter();
  },()=>{$("ol").textContent="Không đọc được đơn."});
}

function route(){
  const ids=["thuc-don","gio-hang","thanh-toan","don-cua-toi","ho-tro","bao-mat","tai-khoan","quan-ly"];
  let h=location.hash.slice(1);if(!ids.includes(h))h=ids[0];
  ids.forEach(i=>$(i).hidden=i!=h);
  document.querySelectorAll(".nav-links a").forEach(a=>a.className=a.hash=="#"+h?"on":"");
  $("nav-cart").classList.toggle("on",h==="gio-hang");
  $("nava").classList.toggle("on",h==="tai-khoan");
  $("btn-ords").classList.toggle("on",h==="don-cua-toi");
  $("assist-pop").hidden=true;
  $("assist-btn").setAttribute("aria-expanded","false");
  if(!$("opt-modal").hidden)closeModal();
  updateMobileBar();
  scrollTo(0,0);
}

/* Auth: Login, Register & Demo Account */
const DEMO_USER={id:"demo",name:"Nguyễn Minh Anh",phone:"0912345678",email:"demo@nongtay.local",addr:"18 Nguyễn Đình Chiểu, P. Vĩnh Thọ, TP. Nha Trang (gần ĐH Nha Trang)",isDemo:true};
const hashPw=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(16)};
const readUsers=()=>{try{return JSON.parse(localStorage.getItem("nt_users")||"[]")}catch(e){return[]}};
const writeUsers=u=>{try{localStorage.setItem("nt_users",JSON.stringify(u))}catch(e){}};
const readSession=()=>{try{return JSON.parse(localStorage.getItem("nt_session")||"null")}catch(e){return null}};
const writeSession=u=>{try{if(u)localStorage.setItem("nt_session",JSON.stringify(u));else localStorage.removeItem("nt_session")}catch(e){}};

let curUser=readSession();
function fillCheckoutFromUser(force){
  if(!curUser)return;
  if(force||!$("name").value.trim())$("name").value=curUser.name||"";
  if(force||!$("phone").value.trim())$("phone").value=curUser.phone||"";
  if(force||!$("addr").value.trim())$("addr").value=curUser.addr||"";
}

function syncAuthUI(forceFill){
  const logged=!!curUser;
  $("auth-guest").hidden=logged;
  $("auth-user").hidden=!logged;
  if(logged){
    const shortName=curUser.name.trim().split(/\s+/).slice(-2).join(" ");
    $("nava").classList.add("logged");
    $("nava-lbl").textContent=shortName;
    $("p-avatar").textContent=(curUser.name.trim()[0]||"N").toUpperCase();
    $("p-name").textContent=curUser.name;
    $("p-badge").textContent=curUser.isDemo?"Tài khoản Demo":"Thành viên Nóng Tay";
    $("p-phone").value=curUser.phone||"";
    $("p-email").value=curUser.email||"";
    $("p-addr").value=curUser.addr||"";
    $("cart-auth-hint").innerHTML=`<span>✓ Đang đặt với TK: <b>${E(curUser.name)}</b></span><a href="#tai-khoan">Đổi tài khoản</a>`;
    fillCheckoutFromUser(forceFill);
  }else{
    $("nava").classList.remove("logged");
    $("nava-lbl").textContent="Đăng nhập";
    $("cart-auth-hint").innerHTML=`<span>Đặt nhanh hơn với tài khoản hoặc Demo</span><a href="#tai-khoan">Đăng nhập / Demo →</a>`;
  }
}

function switchAuthTab(mode){
  const isLogin=mode==="login";
  $("tab-login").classList.toggle("on",isLogin);
  $("tab-reg").classList.toggle("on",!isLogin);
  $("tab-login").setAttribute("aria-selected",String(isLogin));
  $("tab-reg").setAttribute("aria-selected",String(!isLogin));
  $("pane-login").hidden=!isLogin;
  $("pane-reg").hidden=isLogin;
  $("l-err").textContent="";$("r-err").textContent="";
}
$("tab-login").onclick=()=>switchAuthTab("login");
$("tab-reg").onclick=()=>switchAuthTab("reg");

$("btn-demo").onclick=()=>{
  curUser={...DEMO_USER};
  writeSession(curUser);
  syncAuthUI(true);
  $("p-msg").className="auth-msg ok";
  $("p-msg").textContent="Đã vào Tài khoản Demo! Thông tin giao hàng đã được điền sẵn.";
};

$("btn-login").onclick=()=>{
  const id=$("l-user").value.trim(),pw=$("l-pass").value;
  if(!id||!pw){$("l-err").textContent="Nhập đầy đủ số điện thoại/email và mật khẩu.";return}
  if((id.replace(/\s/g,"")===DEMO_USER.phone||id.toLowerCase()===DEMO_USER.email)&&pw==="123456"){
    curUser={...DEMO_USER};writeSession(curUser);$("l-err").textContent="";syncAuthUI(true);$("l-pass").value="";return;
  }
  const norm=id.replace(/\s/g,"").toLowerCase();
  const found=readUsers().find(u=>(u.phone===norm||(u.email&&u.email.toLowerCase()===norm))&&u.pw===hashPw(pw));
  if(!found){$("l-err").textContent="Sai thông tin đăng nhập hoặc mật khẩu.";return}
  curUser={id:found.id,name:found.name,phone:found.phone,email:found.email||"",addr:found.addr||"",isDemo:false};
  writeSession(curUser);$("l-pass").value="";$("l-err").textContent="";syncAuthUI(true);
};

$("btn-reg").onclick=()=>{
  const name=$("r-name").value.trim(),phone=$("r-phone").value.replace(/\s/g,""),email=$("r-email").value.trim(),addr=$("r-addr").value.trim(),pw=$("r-pass").value,pw2=$("r-pass2").value;
  if(!name||!/^0\d{9}$/.test(phone)||!addr){$("r-err").textContent="Nhập đủ họ tên, SĐT 10 số (bắt đầu bằng 0) và địa chỉ.";return}
  if(pw.length<6){$("r-err").textContent="Mật khẩu phải có ít nhất 6 ký tự.";return}
  if(pw!==pw2){$("r-err").textContent="Mật khẩu xác nhận chưa khớp.";return}
  if(!$("r-agree").checked){$("r-err").textContent="Vui lòng đồng ý Chính sách bảo mật thông tin.";return}
  const users=readUsers();
  if(phone===DEMO_USER.phone||users.some(u=>u.phone===phone||(email&&u.email&&u.email.toLowerCase()===email.toLowerCase()))){
    $("r-err").textContent="Số điện thoại hoặc email này đã được đăng ký.";return;
  }
  const nu={id:"u"+Date.now().toString(36),name,phone,email,addr,pw:hashPw(pw)};
  users.push(nu);writeUsers(users);
  curUser={id:nu.id,name,phone,email,addr,isDemo:false};
  writeSession(curUser);
  $("r-pass").value="";$("r-pass2").value="";$("r-err").textContent="";
  syncAuthUI(true);
  $("p-msg").className="auth-msg ok";
  $("p-msg").textContent="Tạo tài khoản thành công!";
};

$("btn-save-prof").onclick=()=>{
  if(!curUser)return;
  const phone=$("p-phone").value.replace(/\s/g,""),email=$("p-email").value.trim(),addr=$("p-addr").value.trim();
  if(!/^0\d{9}$/.test(phone)||!addr){$("p-msg").className="auth-msg";$("p-msg").textContent="SĐT phải đủ 10 số và địa chỉ không được trống.";return}
  curUser={...curUser,phone,email,addr};
  writeSession(curUser);
  if(!curUser.isDemo){
    const users=readUsers().map(u=>u.id===curUser.id?{...u,phone,email,addr}:u);
    writeUsers(users);
  }
  fillCheckoutFromUser(true);
  $("p-msg").className="auth-msg ok";
  $("p-msg").textContent="Đã lưu thông tin tài khoản.";
};

$("btn-logout").onclick=()=>{
  curUser=null;writeSession(null);
  $("p-msg").textContent="";
  syncAuthUI(false);
};

/* Support Tickets & Hotline Copy */
const readTickets=()=>{try{return JSON.parse(localStorage.getItem("nt_tickets")||"[]")}catch(e){return[]}};
const writeTickets=t=>{try{localStorage.setItem("nt_tickets",JSON.stringify(t.slice(0,8)))}catch(e){}};
function renderTickets(){
  const list=readTickets(),box=$("sup-list");
  if(box){
    box.innerHTML=list.length?"<small style='font-weight:700;color:var(--muted)'>Yêu cầu hỗ trợ gần đây:</small>"+list.map(tk=>`
      <div class="sup-ticket">
        <div class="sup-ticket-top"><b>#${E(tk.id)} · ${E(tk.orderCode||"Hỏi chung")}</b><span class="sup-badge">${tk.done?"✓ Đã xử lý":"Đã tiếp nhận"}</span></div>
        <div><b>${E(tk.type)}</b>${tk.desc?" — "+E(tk.desc):""}</div>
        <small style="color:var(--muted)">🕒 ${new Date(tk.at).toLocaleString("vi-VN")}</small>
      </div>`).join(""):"";
  }
  const mbox=$("mgr-tickets"),mcnt=$("mgr-tk-cnt");
  if(mcnt)mcnt.textContent=list.filter(t=>!t.done).length;
  if(mbox){
    mbox.innerHTML=list.length?list.map(tk=>`
      <div class="sup-ticket">
        <div class="sup-ticket-top">
          <b>#${E(tk.id)} · ${E(tk.orderCode||"Hỏi chung")}</b>
          ${tk.done?'<span class="sup-badge">✓ Đã xử lý</span>':`<button type="button" class="btn-ghost" data-tkdone="${E(tk.id)}" style="min-height:28px;padding:2px 10px;font-size:12px">✓ Đánh dấu đã xử lý</button>`}
        </div>
        <div><b>${E(tk.type)}</b>${tk.desc?" — "+E(tk.desc):""}</div>
        <small style="color:var(--muted)">🕒 ${new Date(tk.at).toLocaleString("vi-VN")}</small>
      </div>`).join(""):`<p style="margin:6px 0 0;font-size:13.5px;color:var(--muted)">Chưa có yêu cầu hỗ trợ nào từ khách hàng.</p>`;
  }
}
document.addEventListener("click",e=>{
  const td=e.target.closest("[data-tkdone]");if(!td)return;
  const list=readTickets().map(tk=>tk.id===td.dataset.tkdone?{...tk,done:true}:tk);
  writeTickets(list);renderTickets();
  showToast(`✓ Đã xử lý phiếu hỗ trợ #${td.dataset.tkdone}`);
});
$("cp-hotline").onclick=()=>copyText("0900000000","Hotline 0900 000 000");
$("btn-sup-send").onclick=()=>{
  const code=$("sup-code").value.trim().toUpperCase(),type=$("sup-type").value,desc=$("sup-desc").value.trim();
  if(!code&&!desc){$("sup-msg").className="auth-msg";$("sup-msg").textContent="Vui lòng nhập mã đơn hoặc mô tả ngắn để quán hỗ trợ.";return}
  const tk={id:"HT"+Math.floor(100+Math.random()*900),orderCode:code,type,desc,at:Date.now()};
  writeTickets([tk,...readTickets()]);
  $("sup-desc").value="";
  $("sup-msg").className="auth-msg ok";
  $("sup-msg").textContent=`✓ Đã gửi phiếu #${tk.id}. Quán sẽ liên hệ xử lý trong 2–5 phút!`;
  showToast(`✓ Đã gửi yêu cầu hỗ trợ #${tk.id}`);
  renderTickets();
};
addEventListener("hashchange",()=>{
  if(location.hash==="#ho-tro"){
    if(!$("sup-code").value.trim()&&cur&&cur.code)$("sup-code").value=cur.code;
    renderTickets();
  }
});

/* Toast Notification & Light/Dark Theme Toggle */
let toastTimer=null;
function showToast(msg){
  const t=$("toast");
  t.textContent=msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>t.classList.remove("show"),2200);
}
function applyTheme(mode,notify){
  const isDark=mode==="dark";
  document.documentElement.setAttribute("data-theme",isDark?"dark":"light");
  $("btn-theme").textContent=isDark?"☀️":"🌙";
  try{localStorage.setItem("nt_theme",isDark?"dark":"light")}catch(e){}
  if(notify)showToast(isDark?"🌙 Đã bật giao diện tối":"☀️ Đã bật giao diện sáng");
}
(()=>{
  let saved="";
  try{saved=localStorage.getItem("nt_theme")||""}catch(e){}
  if(saved==="dark"||saved==="light"){applyTheme(saved,false)}
  else{const pref=matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";$("btn-theme").textContent=pref==="dark"?"☀️":"🌙"}
})();
$("btn-theme").onclick=()=>{
  const curDark=document.documentElement.getAttribute("data-theme")==="dark"||(!document.documentElement.getAttribute("data-theme")&&matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);
  applyTheme(curDark?"light":"dark",true);
};

/* Demo Customer Reviews */
const readUserRevs=()=>{try{return JSON.parse(localStorage.getItem("nt_reviews")||"[]")}catch(e){return[]}};
const writeUserRevs=r=>{try{localStorage.setItem("nt_reviews",JSON.stringify(r.slice(0,10)))}catch(e){}};
let revPickStar=5;
function renderReviews(){
  const all=[...readUserRevs(),...DEMO_REVIEWS];
  const avg=(all.reduce((s,r)=>s+(r.stars||5),0)/all.length).toFixed(1);
  $("rev-avg").textContent=avg;
  $("rev-cnt").textContent=all.length+" đánh giá minh họa";
  $("rev-grid").innerHTML=all.map(r=>`
    <article class="rev-card">
      <div class="rev-card-top">
        <div><div class="rev-author">${E(r.name)}</div><div class="rev-time">${E(r.time)} · Demo</div></div>
        <span class="star" aria-label="${r.stars} sao">${"★".repeat(r.stars)}${"☆".repeat(5-r.stars)}</span>
      </div>
      ${r.dish?`<span class="rev-dish">🍽️ ${E(r.dish)}</span>`:""}
      <p>${E(r.text)}</p>
    </article>`).join("");
}
$("rev-stars-pick").onclick=e=>{
  const b=e.target.closest("[data-rstar]");if(!b)return;
  revPickStar=+b.dataset.rstar;
  document.querySelectorAll("#rev-stars-pick .rate-star").forEach(x=>x.classList.toggle("on",+x.dataset.rstar<=revPickStar));
};
$("btn-rev-post").onclick=()=>{
  const name=$("rev-name").value.trim()||(curUser?curUser.name:"Khách chạy thử");
  const dish=$("rev-dish").value.trim()||"Đơn hàng Nóng Tay";
  const text=$("rev-text").value.trim();
  if(!text){$("rev-msg").className="auth-msg";$("rev-msg").textContent="Nhập nhận xét ngắn trước khi đăng.";return}
  writeUserRevs([{name,stars:revPickStar,dish,time:"Vừa xong",text},...readUserRevs()]);
  $("rev-text").value="";$("rev-msg").className="auth-msg ok";$("rev-msg").textContent="✓ Đã đăng đánh giá chạy thử!";
  renderReviews();
  showToast("⭐ Cảm ơn bạn đã gửi đánh giá thử!");
};

$("close-ribbon").onclick=()=>{$("demo-ribbon").hidden=true};
addEventListener("hashchange",route);initDb();initMenu();draw();syncAuthUI(false);renderTickets();renderReviews();route();
