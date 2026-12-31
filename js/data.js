/* Dữ liệu thực đơn 40 món, tùy chọn khẩu phần/topping và mã giảm giá – Nóng Tay */
const M={
  "Combo tiết kiệm":[["Combo 1 người: burger gà, khoai, Coca",65],["Combo 2 người: 3 gà, khoai, 2 trà đào",149],["Combo nhóm: 6 gà, 2 khoai, phô mai que, 4 Coca",279],["Combo Sinh viên NTU: cơm gà xối mỡ, trà tắc mật ong",59],["Combo Cặp đôi Mì Ý: 2 mì Ý bò bằm, khoai lắc, 2 trà đào",149],["Combo Tiệc Gà & Burger: 2 burger bò, 4 cánh gà mắm tỏi, 2 khoai, 2 Coca",229]],
  "🍔 Burger":[["Burger bò phô mai",45],["Burger gà giòn",39],["Burger bò 2 tầng BBQ",65],["Burger tôm giòn",49]],
  "🥪 Sandwich":[["Sandwich trứng xúc xích",25],["Sandwich gà nướng phô mai",35],["Sandwich cá ngừ sốt mayo",32],["Sandwich bò bằm phô mai nướng",38]],
  "🍗 Gà rán":[["Gà rán giòn 1 miếng",35],["Gà rán giòn 3 miếng",99],["Gà sốt cay Hàn Quốc 3 miếng",115],["Gà viên lắc phô mai",39],["Cánh gà chiên nước mắm tỏi (3 cánh)",75],["Gà giòn sốt mật ong tỏi (3 miếng)",109]],
  "🍝 Mì Ý":[["Mì Ý sốt bò bằm",49],["Mì Ý sốt kem nấm thịt xông khói",55],["Mì Ý hải sản sốt cà chua cay",59],["Mì Ý gà giòn sốt phô mai",55]],
  "🍚 Cơm gà":[["Cơm gà xối mỡ giòn rụm",45],["Cơm gà sốt Teriyaki",49],["Cơm gà sốt tiêu đen",49],["Cơm gà sốt cay Hàn Quốc",49]],
  "🍟 Ăn vặt":[["Khoai tây chiên",20],["Phô mai que 4 que",25],["Xúc xích chiên 2 cây",20],["Bánh tráng trộn",20],["Khoai tây lắc phô mai",28],["Cá viên & Bò viên chiên thập cẩm",30]],
  "🥤 Đồ uống":[["Coca-Cola",15],["Trà đào",25],["Trà sữa trân châu",30],["Trà tắc mật ong sả",22],["Trà chanh dây tươi",25],["Matcha đá xay kem cheese",35]]
};
const DETAILS=[
  {img:0,kind:"combo",rating:"4.9",sold:"620+",tags:["Bán chạy","Tiết kiệm"],desc:"Burger gà giòn kèm khoai tây chiên vàng rụm và Coca-Cola mát lạnh.",kcal:"~780 kcal",prep:"Chế biến 10–12 phút",allergen:"Chứa: Gluten, Sữa"},
  {img:1,kind:"combo",rating:"4.9",sold:"540+",tags:["Combo nhóm","Tiết kiệm"],desc:"3 miếng gà rán giòn, khoai tây chiên lớn cùng 2 ly trà đào thanh mát.",kcal:"~1.420 kcal",prep:"Chế biến 12–15 phút",allergen:"Chứa: Gluten, Đậu nành"},
  {img:2,kind:"combo",rating:"4.8",sold:"310+",tags:["Siêu tiết kiệm","Tiệc nhỏ"],desc:"6 miếng gà giòn, 2 phần khoai lớn, phô mai que béo ngậy và 4 lon Coca.",kcal:"~2.850 kcal",prep:"Chế biến 15–18 phút",allergen:"Chứa: Gluten, Phô mai"},
  {img:30,kind:"combo",rating:"4.9",sold:"680+",tags:["Sinh viên NTU","Bán chạy"],desc:"Cơm gà xối mỡ giòn rụm ăn kèm ly trà tắc mật ong sả mát lạnh, siêu no giá sinh viên.",kcal:"~870 kcal",prep:"Chế biến 10–12 phút",allergen:"Đậu nành"},
  {img:31,kind:"combo",rating:"4.9",sold:"450+",tags:["Cặp đôi","Tiết kiệm"],desc:"2 phần mì Ý sốt bò bằm đậm đà, 1 khoai tây lắc phô mai và 2 ly trà đào thanh mát.",kcal:"~1.680 kcal",prep:"Chế biến 12–15 phút",allergen:"Bột mì, Sữa"},
  {img:32,kind:"combo",rating:"4.9",sold:"340+",tags:["Tiệc 3–4 người","Đủ món"],desc:"2 burger bò phô mai, 4 cánh gà chiên nước mắm tỏi, 2 khoai tây chiên và 2 Coca mát lạnh.",kcal:"~2.450 kcal",prep:"Chế biến 15–18 phút",allergen:"Bột mì, Sữa"},
  {img:3,kind:"burger",rating:"4.9",sold:"590+",tags:["Best seller","Bò Mỹ"],desc:"Thịt bò nướng mọng nước phủ phô mai Cheddar tan chảy và sốt đặc biệt.",kcal:"~580 kcal",prep:"Chế biến 8–10 phút",allergen:"Chứa: Gluten, Phô mai"},
  {img:4,kind:"burger",rating:"4.9",sold:"410+",tags:["Giòn tan","Ưa chuộng"],desc:"Phi-lê gà tẩm bột giòn rụm, kẹp xà lách giòn mát và sốt bơ tỏi béo thơm.",kcal:"510 kcal",prep:"7–9 phút",allergen:"Bột mì, Trứng"},
  {img:16,kind:"burger",rating:"4.9",sold:"380+",tags:["Mới","2 tầng bò"],desc:"Hai lớp bò nướng lửa hồng, phô mai Cheddar tan chảy, hành phi giòn và sốt BBQ khói.",kcal:"~760 kcal",prep:"10–12 phút",allergen:"Bột mì, Sữa"},
  {img:17,kind:"burger",rating:"4.8",sold:"340+",tags:["Hải sản","Giòn rụm"],desc:"Chả tôm nguyên con tẩm bột panko chiên vàng cùng sốt tartar béo nhẹ và xà lách.",kcal:"~490 kcal",prep:"8–10 phút",allergen:"Hải sản, Trứng, Bột mì"},
  {img:5,kind:"burger",rating:"4.7",sold:"290+",tags:["Bữa nhanh","Tiện lợi"],desc:"Bánh mì sandwich mềm kẹp trứng ốp la vàng ươm và xúc xích đậm vị.",kcal:"~410 kcal",prep:"Chế biến 5–7 phút",allergen:"Chứa: Gluten, Trứng"},
  {img:18,kind:"burger",rating:"4.8",sold:"260+",tags:["Ít dầu","Bữa sáng"],desc:"Sandwich áp chảo kẹp ức gà nướng mật ong, phô mai lát và cà chua tươi.",kcal:"~430 kcal",prep:"6–8 phút",allergen:"Bột mì, Sữa"},
  {img:33,kind:"burger",rating:"4.9",sold:"310+",tags:["Mới","Thanh nhẹ"],desc:"Sandwich nướng giòn kẹp cá ngừ trộn sốt mayo béo nhẹ, bắp ngọt, xà lách và cà chua.",kcal:"~390 kcal",prep:"5–7 phút",allergen:"Cá, Bột mì, Trứng"},
  {img:37,kind:"burger",rating:"4.9",sold:"350+",tags:["Béo ngậy","Nướng giòn"],desc:"Sandwich nướng vàng kẹp thịt bò bằm đậm vị, hành tây caramel và phô mai Cheddar tan chảy.",kcal:"~470 kcal",prep:"6–8 phút",allergen:"Bột mì, Sữa"},
  {img:6,kind:"chicken",rating:"4.8",sold:"710+",tags:["Giòn rụm","Nóng hổi"],desc:"Đùi hoặc má đùi gà tẩm bột gia truyền chiên giòn rụm bên ngoài, mềm ngọt bên trong.",kcal:"~340 kcal",prep:"Chế biến 8–10 phút",allergen:"Chứa: Gluten"},
  {img:7,kind:"chicken",rating:"4.9",sold:"460+",tags:["Bán chạy","Chia sẻ"],desc:"3 miếng gà rán giòn vàng ươm, ăn kèm tương ớt và tương cà.",kcal:"~980 kcal",prep:"Chế biến 10–12 phút",allergen:"Chứa: Gluten"},
  {img:8,kind:"chicken",rating:"4.9",sold:"530+",tags:["Cay ngon","Chuẩn vị Hàn"],desc:"3 miếng gà giòn áo sốt cay ngọt Hàn Quốc và mè rang thơm lừng.",kcal:"~1.050 kcal",prep:"Chế biến 10–12 phút",allergen:"Chứa: Gluten, Mè"},
  {img:19,kind:"chicken",rating:"4.9",sold:"490+",tags:["Sinh viên","Lắc phô mai"],desc:"Gà viên không xương chiên giòn rụm phủ bột phô mai Cheddar đậm đà dễ ăn.",kcal:"~460 kcal",prep:"7–9 phút",allergen:"Bột mì, Sữa"},
  {img:20,kind:"chicken",rating:"4.9",sold:"420+",tags:["Đậm vị Việt","Thơm tỏi"],desc:"3 cánh gà chiên giòn áo nước mắm tỏi phi thơm nức và hành lá.",kcal:"~680 kcal",prep:"10–12 phút",allergen:"Bột mì"},
  {img:21,kind:"chicken",rating:"4.8",sold:"350+",tags:["Ngọt dịu","Không xương"],desc:"3 miếng gà giòn không xương áo sốt mật ong tỏi sánh bóng rắc mè rang.",kcal:"~650 kcal",prep:"9–11 phút",allergen:"Bột mì, Mè"},
  {img:22,kind:"rice",rating:"4.9",sold:"520+",tags:["Bán chạy","No bụng"],desc:"Sợi mì Ý dai vừa quyện sốt cà chua thịt bò bằm đậm đà và phô mai Parmesan.",kcal:"~620 kcal",prep:"8–10 phút",allergen:"Bột mì, Sữa"},
  {img:34,kind:"rice",rating:"4.9",sold:"370+",tags:["Béo thơm","Carbonara"],desc:"Mì Ý áo sốt kem tươi béo mịn cùng thịt xông khói áp chảo, nấm xào và phô mai Parmesan.",kcal:"~680 kcal",prep:"9–11 phút",allergen:"Bột mì, Sữa"},
  {img:35,kind:"rice",rating:"4.8",sold:"320+",tags:["Cay ngon","Hải sản"],desc:"Mì Ý sốt cà chua cay nồng kết hợp tôm tươi, mực khoanh giòn ngọt và lá húng quế.",kcal:"~610 kcal",prep:"10–12 phút",allergen:"Hải sản, Bột mì"},
  {img:38,kind:"rice",rating:"4.9",sold:"440+",tags:["Bán chạy","Phô mai béo"],desc:"Mì Ý sốt phô mai Cheddar sánh mịn phủ gà chiên giòn cắt lát và rau mùi tây thơm lừng.",kcal:"~720 kcal",prep:"9–11 phút",allergen:"Bột mì, Sữa"},
  {img:23,kind:"rice",rating:"4.9",sold:"610+",tags:["Đặc sản quán","Giòn da"],desc:"Cơm chiên tỏi dẻo thơm ăn kèm má đùi gà xối mỡ da giòn rụm và đồ chua.",kcal:"~740 kcal",prep:"10–12 phút",allergen:"Đậu nành"},
  {img:24,kind:"rice",rating:"4.8",sold:"390+",tags:["Ít ngấy","Sốt Nhật"],desc:"Gà nướng mềm mọng phủ sốt Teriyaki ngọt thanh kèm cơm trắng, mè rang và bông cải.",kcal:"~640 kcal",prep:"9–11 phút",allergen:"Đậu nành, Mè"},
  {img:36,kind:"rice",rating:"4.9",sold:"410+",tags:["Mới","Đậm đà"],desc:"Cơm trắng nóng hổi ăn kèm gà áp chảo sốt tiêu đen thơm nồng, trứng ốp la và dưa leo.",kcal:"~690 kcal",prep:"9–11 phút",allergen:"Đậu nành, Trứng"},
  {img:39,kind:"rice",rating:"4.9",sold:"470+",tags:["Cay ngọt","Chuẩn Hàn"],desc:"Cơm trắng nóng kèm gà giòn không xương áo sốt cay ngọt Hàn Quốc, mè rang và củ cải muối.",kcal:"~710 kcal",prep:"9–11 phút",allergen:"Bột mì, Mè"},
  {img:9,kind:"snack",rating:"4.8",sold:"820+",tags:["Ăn vặt","Giòn lâu"],desc:"Khoai tây cắt sợi chiên vàng giòn, thơm bơ nhẹ, ăn kèm tương cà.",kcal:"~310 kcal",prep:"Chế biến 5–7 phút",allergen:"Không dị ứng phổ biến"},
  {img:10,kind:"snack",rating:"4.8",sold:"440+",tags:["Kéo sợi","Yêu thích"],desc:"4 que phô mai Mozzarella bọc bột chiên xù giòn tan, kéo sợi hấp dẫn.",kcal:"~390 kcal",prep:"Chế biến 5–7 phút",allergen:"Chứa: Phô mai, Gluten"},
  {img:11,kind:"snack",rating:"4.7",sold:"360+",tags:["Nhanh gọn"],desc:"2 cây xúc xích chiên thơm lừng, vỏ giòn nhẹ chấm tương ớt cay.",kcal:"~280 kcal",prep:"Chế biến 5 phút",allergen:"Chứa: Đậu nành"},
  {img:12,kind:"snack",rating:"4.8",sold:"640+",tags:["Đậm vị","Ăn vặt"],desc:"Bánh tráng dẻo trộn khô bò, trứng cút, xoài xanh, rau răm và sốt tắc.",kcal:"~330 kcal",prep:"Chuẩn bị 4–5 phút",allergen:"Chứa: Đậu phộng, Trứng"},
  {img:25,kind:"snack",rating:"4.9",sold:"570+",tags:["Ăn vặt hot","Lắc phô mai"],desc:"Khoai tây chiên giòn lắc đều bột phô mai béo thơm kèm chén sốt chấm.",kcal:"~360 kcal",prep:"5–7 phút",allergen:"Sữa"},
  {img:26,kind:"snack",rating:"4.8",sold:"480+",tags:["Món quen","Đủ loại"],desc:"Đĩa chiên thập cẩm gồm cá viên, bò viên, đậu hũ cá kèm dưa leo và tương đen ớt.",kcal:"~410 kcal",prep:"6–8 phút",allergen:"Cá, Đậu nành"},
  {img:13,kind:"drink",rating:"4.8",sold:"910+",tags:["Mát lạnh"],desc:"Coca-Cola ướp lạnh sảng khoái kèm đá viên tinh khiết.",kcal:"~140 kcal",prep:"Chuẩn bị 2 phút",allergen:"Không dị ứng phổ biến"},
  {img:14,kind:"drink",rating:"4.9",sold:"670+",tags:["Thanh mát","Bán chạy"],desc:"Trà đen ủ mới thơm dịu kết hợp đào miếng giòn ngọt tự nhiên.",kcal:"~160 kcal",prep:"Chuẩn bị 3 phút",allergen:"Không dị ứng phổ biến"},
  {img:15,kind:"drink",rating:"4.9",sold:"750+",tags:["Yêu thích","Trân châu"],desc:"Hồng trà sữa béo dịu hòa quyện cùng trân châu đen dẻo dai.",kcal:"~290 kcal",prep:"Chuẩn bị 3–4 phút",allergen:"Chứa: Sữa"},
  {img:27,kind:"drink",rating:"4.9",sold:"510+",tags:["Giải nhiệt","Thơm sả"],desc:"Trà ủ kết hợp tắc tươi, mật ong nguyên chất và sả thơm mát dịu.",kcal:"~130 kcal",prep:"3 phút",allergen:"Không dị ứng phổ biến"},
  {img:28,kind:"drink",rating:"4.8",sold:"430+",tags:["Chua ngọt","Vitamin C"],desc:"Trà xanh thanh mát pha cùng cốt chanh dây tươi giòn hạt.",kcal:"~150 kcal",prep:"3 phút",allergen:"Không dị ứng phổ biến"},
  {img:29,kind:"drink",rating:"4.9",sold:"390+",tags:["Mới","Kem cheese"],desc:"Matcha Nhật xay mịn mát lạnh phủ lớp kem phô mai mặn béo ngậy.",kcal:"~320 kcal",prep:"4–5 phút",allergen:"Sữa"}
];
const SIZES={
  combo:[["Suất Chuẩn Quán",0],["Suất Đầy Đặn (+Khoai & Ly Lớn)",20]],
  burger:[["Phần Tiêu chuẩn",0],["Thêm Nhân & Phô mai",18]],
  chicken:[["Gọi lẻ (Chỉ gà)",0],["Phần Kèm Bánh Mì & Nước",22]],
  rice:[["Suất Tiêu chuẩn",0],["Suất Thêm Đùi / Thêm Thịt",20]],
  snack:[["Hộp Nhỏ (1 người)",0],["Hộp Lớn (Chia sẻ)",14]],
  drink:[["Ly 500ml",0],["Ly Khổng Lồ 750ml",9]]
};
const TOPPINGS={
  combo:[["Thêm 1 đùi gà giòn",30],["Thêm 2 cá viên chiên",10],["Sốt mù tạt mật ong",6],["Đổi sang Trà sữa",12]],
  burger:[["Trứng ốp la lòng đào",8],["Xúc xích xông khói thái lát",12],["Bắp cải trộn sốt mè rang",9],["Sốt BBQ khói chấm thêm",5]],
  chicken:[["Sốt tỏi bơ mật ong",7],["Sốt tiêu đen thơm nồng",6],["Củ cải muối chua ngọt",6],["Khoai lắc rong biển nhỏ",15]],
  rice:[["Trứng ốp la lòng đào",8],["Canh rong biển nóng",10],["Củ cải & đồ chua thêm",6],["Thêm phô mai Parmesan / Cheddar",10]],
  snack:[["Lắc rong biển muối mè",6],["Lắc xí muội chua ngọt",5],["Thêm 2 trứng cút chiên",8],["Sốt me chua ngọt",5]],
  drink:[["Thạch dừa giòn sần sật",7],["Trân châu trắng giòn",8],["Pudding trứng béo mịn",10],["Đào miếng ngâm thêm",9]]
};
const NOTE_CHIPS={
  food:["Không cay","Cay nhiều","Để sốt riêng","Không rau/hành"],
  drink:["Ít đá","Không đá","Ít ngọt","Đá để riêng"]
};
const VOUCHERS={
  NONGTAY15K:{min:100,calc:(s,sh)=>15,desc:"Giảm 15.000đ cho đơn từ 100.000đ"},
  SINHVIEN10:{min:60,calc:(s,sh)=>Math.min(20,Math.round(s*0.1)),desc:"Giảm 10% (tối đa 20.000đ) cho đơn từ 60.000đ"},
  FREESHIP:{min:50,calc:(s,sh)=>sh,desc:"Miễn phí giao hàng cho đơn từ 50.000đ"}
};
const DEMO_REVIEWS=[
  {name:"Minh Thư (KTX ĐH Nha Trang)",stars:5,dish:"Combo Sinh viên NTU",time:"Hôm qua",text:"Giao siêu nhanh tầm 15 phút là tới cổng KTX, cơm gà xối mỡ da vẫn giòn rụm. Quét VietQR trên điện thoại rất tiện!"},
  {name:"Hoàng Nam (P. Vĩnh Thọ)",stars:5,dish:"Burger bò 2 tầng BBQ",time:"2 ngày trước",text:"Burger 2 tầng thịt dày, sốt BBQ thơm. Thích nhất là bấm Tùy chọn thêm trứng ốp la với bỏ hành cực nhanh."},
  {name:"Ngọc Hân (P. Vĩnh Phước)",stars:5,dish:"Mì Ý gà giòn sốt phô mai",time:"3 ngày trước",text:"Đặt trưa cho nhóm bạn áp mã NONGTAY15K được giảm 15k lại còn freeship dưới 2 km. Sốt phô mai béo vừa, không bị ngấy."},
  {name:"Quốc Bảo (Đường 2/4)",stars:4,dish:"Cánh gà chiên nước mắm tỏi (3 cánh)",time:"4 ngày trước",text:"Cánh gà thấm vị tỏi phi thơm nức, gói trong túi giữ nhiệt nên mở ra còn nóng hổi. Sẽ đặt lại cuối tuần!"},
  {name:"Thanh Trúc (P. Vĩnh Hải)",stars:5,dish:"Matcha đá xay kem cheese",time:"5 ngày trước",text:"Đồ uống đóng gói kỹ không bị đổ, kem cheese béo mặn rất hợp. Có thể tải mã QR về máy chuyển khoản nhanh gọn."},
  {name:"Đức Anh (Gần ĐH Nha Trang)",stars:5,dish:"Combo Cặp đôi Mì Ý",time:"1 tuần trước",text:"2 người ăn no căng, khoai lắc phô mai vẫn giòn. Giao diện điện thoại dễ bấm, xem tiến độ đơn hàng rõ ràng."}
];
