# Nóng Tay – Website Đặt Đồ Ăn Nhanh Giao Tận Nơi (Food Delivery Local)

Website tĩnh **Mobile-First & Responsive Desktop**, không cần cài Node.js hay backend.

### Cấu trúc thư mục
```text
nong-tay-static/
├── index.html       (bố cục HTML các trang và hộp thoại)
├── css/
│   └── style.css    (giao diện Mobile-First, Responsive Desktop & Dark Mode)
├── js/
│   ├── data.js      (dữ liệu 40 món, khẩu phần, topping, mã giảm giá)
│   └── app.js       (logic giỏ hàng, VietQR/MoMo/ZaloPay/COD, chatbot, tài khoản, quản lý quán)
├── images/          (logo, favicon và 40 ảnh món m00.jpg–m39.jpg)
└── README.md
```

- **Địa chỉ quán (mẫu):** `18 Nguyễn Đình Chiểu, P. Vĩnh Thọ, TP. Nha Trang` (Gần cổng ĐH Nha Trang).
- **Giờ phục vụ:** `10:00 – 22:00 hằng ngày` · Phạm vi giao hàng `5 km`.

---

## Các tính năng chính

1. **Giao diện ưu tiên di động (Mobile-First) & tương thích Desktop/Tablet**
   - Thanh điều hướng 3 vùng trên Desktop, thanh điều hướng cạnh dưới + thanh giỏ hàng nổi trên Mobile.
   - Hỗ trợ chuyển đổi nhanh chế độ **Sáng / Tối (`☀️ / 🌙`)** và thông báo **Toast** khi thao tác.
   - Khung **Món đặc trưng tự động chuyển** ở đầu trang + thanh **Kiểm tra khu vực giao & phí ship** nhanh.

2. **Thực đơn 40 món (8 nhóm, 6 combo) & Tùy chỉnh món**
   - 8 nhóm tách biệt để chọn nhanh: *Combo tiết kiệm (6)*, *Burger (4)*, *Sandwich (4)*, *Gà rán (6)*, *Mì Ý (4)*, *Cơm gà (4)*, *Ăn vặt (6)*, *Đồ uống (6)*.
   - Thanh tìm kiếm hiển thị sẵn + bộ lọc nhanh (*Tất cả*, *Dưới 40K*, *Bán chạy*, *Yêu thích*).
   - Hộp thoại **Tùy chọn món**: chọn khẩu phần, món kèm/sốt chấm, gợi ý ghi chú nhanh cho bếp.

3. **Thanh toán 3 bước, Mã giảm giá & QR động trên Mobile**
   - Quy trình 3 bước rõ ràng: *Thông tin giao nhận* → *Khung giờ giao nóng* → *Phương thức thanh toán* (**VietQR MB Bank**, **VietQR Vietcombank**, **Ví MoMo**, **VNPAY-QR**, **Ví ZaloPay**, **Tiền mặt COD**).
   - Màn hình QR động có sẵn tài khoản minh họa chạy thử, cho phép **đổi cổng nhận tiền ngay tại trang QR**, đồng hồ đếm ngược 15 phút, nút **Tải ảnh QR** & **Sao chép** từng dòng.
   - **3 mã giảm giá chạy thử:**
     - `NONGTAY15K`: Giảm `15.000đ` cho đơn từ `100.000đ`.
     - `SINHVIEN10`: Giảm `10%` (tối đa `20.000đ`) cho đơn từ `60.000đ`.
     - `FREESHIP`: Miễn phí giao hàng cho đơn từ `50.000đ`.

4. **Theo dõi đơn hàng, Tài khoản Demo, Hỗ trợ tức thì & Quản lý quán**
   - **Đơn của tôi:** Lộ trình 4 bước trực quan, chế độ **Tự động chạy thử tiến độ đơn (Demo)** mỗi 3 giây, nút **Chạy lại demo** và **Đặt lại đơn này**.
   - **Tài khoản khách hàng:** Đăng ký / Đăng nhập hoặc bấm 1 chạm **Dùng ngay Tài khoản Demo** (`0912345678` / `123456`) để tự điền thông tin giao hàng.
   - **Hỗ trợ tức thì:** Trang Hỗ trợ (Hotline, Zalo) + **Chatbot Trợ lý Nóng Tay** gợi ý món, thêm món trực tiếp vào giỏ và giải đáp phí ship / VietQR / mã giảm giá / bảo mật.
   - **Quản lý đơn (Quán):** Cài đặt STK VietQR thật hoặc dùng QR minh họa, thống kê đơn & doanh thu tạm tính, lọc trạng thái và **In phiếu tóm tắt đơn hàng**.

5. **Chính sách bảo mật thông tin & Quyền dữ liệu (Luật 91/2025/QH15)**
   - Biên soạn đầy đủ 6 nội dung cam kết bảo vệ địa chỉ nhà riêng, số điện thoại và lịch sử đặt món.
   - Tích hợp bảng thao tác quyền dữ liệu trực tiếp: **Xem dữ liệu đang lưu**, **Tải bản sao JSON**, **Xóa lịch sử đơn** và **Xóa toàn bộ dữ liệu**.

---

## Cách chạy thử trong VS Code
1. Mở thư mục `nong-tay-static` bằng VS Code (**File > Open Folder**).
2. Cài tiện ích **Live Server** (Ritwick Dey).
3. Chuột phải `index.html` > **Open with Live Server**.
4. Có thể bấm **Đăng nhập > Dùng ngay Tài khoản Demo**, chọn món, áp mã `NONGTAY15K` và bấm **Tạo đơn & Sinh mã VietQR động** để trải nghiệm toàn bộ luồng.

## Đưa lên mạng bằng Netlify (nhanh nhất)
1. Vào [app.netlify.com](https://app.netlify.com) và đăng nhập.
2. Chọn **Add new site > Deploy manually**.
3. Kéo thả toàn bộ thư mục `nong-tay-static` vào khung tải lên để nhận link công khai.

## Lưu ý bản demo tĩnh
- Tài khoản, đơn hàng và cài đặt lưu trong `localStorage` của trình duyệt trên máy đang mở.
- Cần có kết nối mạng để tải thư viện tạo mã QR (`qrcode-generator`) và font chữ Google Fonts.
- Mặc định dùng tài khoản VietQR minh họa; nếu nhập số tài khoản ngân hàng thật ở mục **Quán**, quét QR sẽ chuyển tiền thật.
