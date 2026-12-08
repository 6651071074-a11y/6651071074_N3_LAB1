/* =====================================================
   SPORTZONE - Dữ liệu mẫu (sản phẩm, danh mục, bài viết)
   Sửa tên / giá / mô tả / ảnh tại đây, toàn bộ website tự cập nhật.
   ===================================================== */

const SHOP = {
  name: "SPORTZONE",
  phone: "0901 234 567",
  email: "support@sportzone.vn",
  address: "123 Đường Thể Thao, Quận 1, TP. Hồ Chí Minh",
  open: "08:00 - 21:30 (mỗi ngày)",
  freeShipFrom: 1000000,
  shipFee: 30000
};

const CATEGORIES = [
  { slug: "giay-da-bong",  name: "Giày đá bóng" },
  { slug: "vot-cau-long",  name: "Vợt cầu lông" },
  { slug: "giay-cau-long", name: "Giày cầu lông" },
  { slug: "ao-cau-long",   name: "Áo cầu lông" }
];

const COLORS = [
  { key: "white", name: "Trắng" },
  { key: "gray",  name: "Xám" },
  { key: "red",   name: "Đỏ" },
  { key: "black", name: "Đen" },
  { key: "blue",  name: "Xanh dương" },
  { key: "green", name: "Xanh lá" }
];

const BRANDS = ["Yonex", "Li-Ning", "Kamito", "Wika", "ANTA", "Khác"];

const SIZES_SHOE_FB = ["38", "39", "40", "41", "42", "43", "44"];
const SIZES_SHOE_BD = ["36", "37", "38", "39", "40", "41", "42", "43"];
const SIZES_SHIRT   = ["S", "M", "L", "XL", "XXL"];

/* image = chỉ cần 1 ảnh; muốn thêm ảnh phụ cho gallery thì thêm vào mảng images */
const PRODUCTS = [
  { id: 1, name: "Giày đá bóng ANTA 9126B2201-1", cat: "giay-da-bong", brand: "ANTA", price: 1290000, oldPrice: 1590000, color: "black", img: "Images/products/anta-9126b2201-1.webp", featured: true,
    desc: "Giày đá bóng đế FG dành cho sân cỏ tự nhiên, phối màu đen cá tính, ôm chân và bám sân tốt khi tăng tốc.",
    specs: { "Thương hiệu": "ANTA", "Loại đế": "FG (sân cỏ tự nhiên)", "Màu sắc": "Đen", "Phù hợp": "Thi đấu, tập luyện" }, sizes: SIZES_SHOE_FB },
  { id: 2, name: "Giày đá bóng Alphax TF", cat: "giay-da-bong", brand: "Khác", price: 690000, color: "blue", img: "Images/products/alphax-tf.jpg",
    desc: "Giày đá bóng đế TF dành cho sân cỏ nhân tạo, tông xanh dương nổi bật, trọng lượng nhẹ.",
    specs: { "Thương hiệu": "Alphax", "Loại đế": "TF (sân cỏ nhân tạo)", "Màu sắc": "Xanh dương", "Phù hợp": "Sân 5, sân 7" }, sizes: SIZES_SHOE_FB },
  { id: 3, name: "Giày đá bóng Kamito Artista Pro TF", cat: "giay-da-bong", brand: "Kamito", price: 739000, color: "red", img: "Images/products/kamito-artista-pro-tf.jpg", featured: true,
    desc: "Giày đá bóng Kamito Artista Pro TF màu đỏ, đế TF êm chân, thích hợp chơi sân cỏ nhân tạo thường xuyên.",
    specs: { "Thương hiệu": "Kamito", "Mã sản phẩm": "KMTF260213", "Loại đế": "TF (sân cỏ nhân tạo)", "Màu sắc": "Đỏ" }, sizes: SIZES_SHOE_FB },
  { id: 4, name: "Giày đá bóng Li-Ning TF Trắng Cam", cat: "giay-da-bong", brand: "Li-Ning", price: 1150000, oldPrice: 1350000, color: "white", img: "Images/products/li-ning-tf-trang-cam.jpg", featured: true,
    desc: "Giày Li-Ning phối màu trắng - cam, đế TF, upper mềm giúp cảm giác bóng tốt khi rê dắt và chuyền.",
    specs: { "Thương hiệu": "Li-Ning", "Loại đế": "TF (sân cỏ nhân tạo)", "Màu sắc": "Trắng - cam", "Phù hợp": "Sân 5, sân 7" }, sizes: SIZES_SHOE_FB },
  { id: 5, name: "Giày đá bóng Vapor 17 Elite Xanh Ngọc", cat: "giay-da-bong", brand: "Khác", price: 890000, color: "blue", img: "Images/products/vapor-17-elite-xanh-ngoc.webp",
    desc: "Giày đá bóng đế TF màu xanh ngọc, form thon gọn, thiết kế thiên về tốc độ.",
    specs: { "Thương hiệu": "DLS Soccer", "Loại đế": "TF (sân cỏ nhân tạo)", "Màu sắc": "Xanh ngọc", "Phù hợp": "Sân 5, sân 7" }, sizes: SIZES_SHOE_FB },
  { id: 6, name: "Giày đá bóng Wika Flash Trắng", cat: "giay-da-bong", brand: "Wika", price: 399000, color: "white", img: "Images/products/wika-flash-trang.jpg", featured: true,
    desc: "Giày đá bóng Wika Flash màu trắng, đế TF, mức giá dễ tiếp cận cho người mới chơi bóng phủi.",
    specs: { "Thương hiệu": "Wika", "Loại đế": "TF (sân cỏ nhân tạo)", "Màu sắc": "Trắng", "Size": "35 - 44" }, sizes: SIZES_SHOE_FB },

  { id: 7, name: "Vợt cầu lông BR160", cat: "vot-cau-long", brand: "Khác", price: 350000, color: "black", img: "Images/products/vot-br160.jpg",
    desc: "Vợt cầu lông trọng lượng 100g, phù hợp người mới bắt đầu từ 10 tuổi trở lên, dễ làm quen và điều khiển.",
    specs: { "Mã sản phẩm": "BR160", "Trọng lượng": "100g", "Trình độ": "Mới bắt đầu", "Độ tuổi": "Từ 10 tuổi" } },
  { id: 8, name: "Vợt cầu lông Fly Power Black Pear", cat: "vot-cau-long", brand: "Khác", price: 1450000, color: "black", img: "Images/products/vot-fly-power-black-pear.jpg", featured: true,
    desc: "Vợt cầu lông tông đen - xám, khung thanh thoát, phù hợp người chơi phong trào muốn nâng cấp thiết bị.",
    specs: { "Thương hiệu": "Fly Power", "Màu sắc": "Đen - xám", "Trình độ": "Phong trào", "Phụ kiện": "Kèm bao vợt" } },
  { id: 9, name: "Vợt cầu lông Vicleo Turbo 7700", cat: "vot-cau-long", brand: "Khác", price: 590000, oldPrice: 690000, color: "red", img: "Images/products/vot-vicleo-turbo-7700.png", featured: true,
    desc: "Vợt cầu lông Vicleo Turbo 7700 màu đỏ nổi bật, thiết kế nhẹ, thích hợp luyện tập hằng ngày.",
    specs: { "Thương hiệu": "Vicleo", "Model": "Turbo 7700", "Màu sắc": "Đỏ", "Trình độ": "Mới chơi - phong trào" } },
  { id: 10, name: "Vợt cầu lông Yonex Voltric Lite", cat: "vot-cau-long", brand: "Yonex", price: 1850000, oldPrice: 2100000, color: "blue", img: "Images/products/vot-yonex-voltric-lite.jpg", featured: true,
    desc: "Vợt Yonex Voltric Lite sơn xanh - đỏ, thân vợt nhẹ giúp vung vợt nhanh, hỗ trợ lối đánh linh hoạt.",
    specs: { "Thương hiệu": "Yonex", "Dòng vợt": "Voltric Lite", "Màu sắc": "Xanh - đỏ", "Trình độ": "Phong trào - bán chuyên" } },

  { id: 11, name: "Giày cầu lông Jogarbola Paru", cat: "giay-cau-long", brand: "Khác", price: 1090000, color: "blue", img: "Images/products/giay-jogarbola-paru.jpg",
    desc: "Giày cầu lông xanh navy, thân giày ôm chân, đế cao su bám sân gỗ và sân PU.",
    specs: { "Thương hiệu": "Jogarbola", "Màu sắc": "Xanh navy", "Mặt sân": "Gỗ, PU", "Phù hợp": "Cầu lông" }, sizes: SIZES_SHOE_BD },
  { id: 12, name: "Giày cầu lông Lefus L018", cat: "giay-cau-long", brand: "Khác", price: 890000, color: "blue", img: "Images/products/giay-lefus-l018.jpg", featured: true,
    desc: "Giày cầu lông Lefus L018 phối xanh - trắng, nhẹ và thoáng, hỗ trợ di chuyển nhanh trên sân.",
    specs: { "Thương hiệu": "Lefus", "Mã sản phẩm": "L018", "Màu sắc": "Xanh - trắng", "Mặt sân": "Gỗ, PU" }, sizes: SIZES_SHOE_BD },
  { id: 13, name: "Giày cầu lông VS6000W", cat: "giay-cau-long", brand: "Khác", price: 1290000, color: "white", img: "Images/products/giay-vs6000w.jpg",
    desc: "Giày cầu lông VS6000W màu trắng điểm xanh - hồng, thiết kế thể thao hiện đại và êm khi bật nhảy.",
    specs: { "Mã sản phẩm": "VS6000W", "Màu sắc": "Trắng - xanh - hồng", "Mặt sân": "Gỗ, PU", "Phù hợp": "Cầu lông" }, sizes: SIZES_SHOE_BD },
  { id: 14, name: "Giày cầu lông Yonex Floga", cat: "giay-cau-long", brand: "Yonex", price: 1590000, oldPrice: 1790000, color: "white", img: "Images/products/giay-yonex-floga.jpg", featured: true,
    desc: "Giày cầu lông Yonex Floga trắng - xanh tím, thân giày thoáng khí và hỗ trợ bước chân linh hoạt.",
    specs: { "Thương hiệu": "Yonex", "Dòng giày": "Floga", "Màu sắc": "Trắng - xanh tím", "Mặt sân": "Gỗ, PU" }, sizes: SIZES_SHOE_BD },
  { id: 15, name: "Giày cầu lông Yonex Zaptor", cat: "giay-cau-long", brand: "Yonex", price: 1390000, color: "white", img: "Images/products/giay-yonex-zaptor.jpg", featured: true,
    desc: "Giày cầu lông Yonex Zaptor màu trắng - đen, kiểu dáng gọn, phù hợp tập luyện và thi đấu phong trào.",
    specs: { "Thương hiệu": "Yonex", "Dòng giày": "Zaptor", "Màu sắc": "Trắng - đen", "Mặt sân": "Gỗ, PU" }, sizes: SIZES_SHOE_BD },
  { id: 16, name: "Giày cầu lông Hundred Phenom Black Aqua Blue", cat: "giay-cau-long", brand: "Khác", price: 1190000, color: "black", img: "Images/products/giay-hundred-phenom.jpg",
    desc: "Giày cầu lông Hundred Phenom tông đen - xanh aqua, đế bám sân tốt, đệm êm cho các pha di chuyển liên tục.",
    specs: { "Thương hiệu": "Hundred", "Dòng giày": "Phenom", "Màu sắc": "Đen - xanh aqua", "Mặt sân": "Gỗ, PU" }, sizes: SIZES_SHOE_BD },

  { id: 17, name: "Áo polo cầu lông Yonex 10628", cat: "ao-cau-long", brand: "Yonex", price: 650000, oldPrice: 790000, color: "red", img: "Images/products/ao-yonex-10628.jpg", featured: true,
    desc: "Áo polo Yonex 10628 màu đỏ cam, vải thoáng nhanh khô, phù hợp thi đấu và mặc hằng ngày.",
    specs: { "Thương hiệu": "Yonex", "Mã sản phẩm": "10628", "Màu sắc": "Đỏ cam", "Kiểu áo": "Polo" }, sizes: SIZES_SHIRT },
  { id: 18, name: "Áo cầu lông Yonex AHV06", cat: "ao-cau-long", brand: "Yonex", price: 520000, color: "blue", img: "Images/products/ao-yonex-ahv06.jpg", featured: true,
    desc: "Áo thi đấu Yonex AHV06 phối màu xanh tím loang, form thể thao, thấm hút mồ hôi tốt.",
    specs: { "Thương hiệu": "Yonex", "Mã sản phẩm": "AHV06", "Màu sắc": "Xanh tím", "Kiểu áo": "Cổ tròn" }, sizes: SIZES_SHIRT },
  { id: 19, name: "Áo cầu lông Yonex Đội Tuyển Nhật Trắng", cat: "ao-cau-long", brand: "Yonex", price: 580000, color: "white", img: "Images/products/ao-yonex-doi-tuyen-nhat.jpg",
    desc: "Áo thi đấu mẫu đội tuyển Nhật Bản màu trắng, họa tiết hiện đại, chất vải nhẹ và co giãn.",
    specs: { "Thương hiệu": "Yonex", "Mẫu": "Đội tuyển Nhật Bản", "Màu sắc": "Trắng", "Kiểu áo": "Cổ tròn" }, sizes: SIZES_SHIRT }
];

const POSTS = [
  { id: 1, title: "Cách chọn giày đá bóng phù hợp với từng mặt sân", cat: "Bóng đá", date: "2026-11-28", comments: 4, img: "Images/products/kamito-artista-pro-tf.jpg",
    tags: ["Giày đá bóng", "Sân cỏ nhân tạo", "Kinh nghiệm"],
    excerpt: "FG, TF hay IC? Hiểu đúng loại đế giúp bạn chơi bóng an toàn và thoải mái hơn.",
    body: [
      "Chọn giày đá bóng không chỉ là chọn màu đẹp. Điều quan trọng nhất là loại đế phải hợp với mặt sân bạn thường chơi. Đi sai loại đế sẽ dễ trượt, đau chân và nhanh hỏng giày.",
      "## Đế FG dành cho sân cỏ tự nhiên",
      "Giày FG có các đinh dài hơn, cắm xuống nền cỏ để tạo độ bám khi chạy nước rút và đổi hướng. Loại này không nên dùng trên sân cỏ nhân tạo vì đinh dài làm tăng áp lực lên bàn chân.",
      "## Đế TF cho sân cỏ nhân tạo",
      "Giày TF có nhiều đinh nhỏ, thấp và dày, phân tán lực đều hơn. Đây là lựa chọn phổ biến nhất cho các sân 5 và sân 7 người ở thành phố.",
      "Khi thử giày, hãy chừa khoảng 0,5 cm ở mũi, thử vào cuối ngày khi chân hơi nở và chạy thử vài bước để kiểm tra độ ôm chân."
    ] },
  { id: 2, title: "Chọn vợt cầu lông theo trình độ và lối chơi", cat: "Cầu lông", date: "2026-11-24", comments: 7, img: "Images/products/vot-yonex-voltric-lite.jpg",
    tags: ["Vợt cầu lông", "Người mới", "Kinh nghiệm"],
    excerpt: "Trọng lượng, điểm cân bằng và độ cứng của thân vợt ảnh hưởng thế nào đến cách đánh?",
    body: [
      "Một cây vợt phù hợp giúp bạn tiến bộ nhanh hơn và hạn chế chấn thương cổ tay, khuỷu tay. Trước khi mua, hãy xác định trình độ và lối chơi của mình.",
      "## Người mới bắt đầu",
      "Nên chọn vợt nhẹ (khoảng 80-90g tùy ký hiệu), thân vợt dẻo và điểm cân bằng nhẹ đầu hoặc cân bằng. Những cây vợt này dễ vung, dễ đưa cầu qua lưới.",
      "## Người chơi phong trào lâu năm",
      "Bạn có thể cân nhắc vợt nặng đầu hơn để tăng lực đập cầu, hoặc vợt nhẹ đầu nếu thiên về phòng thủ và đôi nam nữ. Hãy thử cầm vợt tại cửa hàng nếu có thể.",
      "Đừng quên chọn đúng kích thước cán vợt, quấn thêm grip để tay không bị trượt khi ra mồ hôi."
    ] },
  { id: 3, title: "5 lưu ý khi chọn giày cầu lông để tránh chấn thương", cat: "Cầu lông", date: "2026-11-20", comments: 3, img: "Images/products/giay-yonex-floga.jpg",
    tags: ["Giày cầu lông", "Chấn thương", "Kinh nghiệm"],
    excerpt: "Giày chạy bộ không thay được giày cầu lông. Đây là những điều cần kiểm tra trước khi mua.",
    body: [
      "Cầu lông có nhiều chuyển động ngang, bước chân đột ngột và tiếp đất mạnh. Giày chuyên dụng giúp giữ ổn định cổ chân và bám sân tốt hơn.",
      "## Những điều cần kiểm tra",
      "Thứ nhất, đế giày phải có độ bám tốt trên sân gỗ hoặc sân PU. Thứ hai, phần đệm gót giúp giảm lực khi tiếp đất. Thứ ba, thân giày cần ôm chân nhưng vẫn thoáng. Thứ tư, mũi giày đủ rộng để ngón chân không bị chèn. Cuối cùng, chọn size vừa vặn, đi cùng tất thể thao mà bạn hay dùng.",
      "Hãy thay giày khi đế mòn nhẵn hoặc phần đệm xẹp, vì đây là lúc nguy cơ trượt ngã tăng lên."
    ] },
  { id: 4, title: "Cách bảo quản giày thể thao luôn bền đẹp", cat: "Mẹo hay", date: "2026-11-15", comments: 2, img: "Images/products/giay-hundred-phenom.jpg",
    tags: ["Bảo quản", "Giày thể thao", "Mẹo hay"],
    excerpt: "Vài thói quen đơn giản sau mỗi buổi tập giúp giày bền hơn nhiều tháng.",
    body: [
      "Giày thể thao dùng thường xuyên sẽ nhanh xuống cấp nếu không được chăm sóc đúng cách. Chỉ cần vài thói quen nhỏ là bạn đã kéo dài tuổi thọ cho đôi giày yêu thích.",
      "## Sau mỗi buổi tập",
      "Tháo dây, lấy lót giày ra và để giày nơi thoáng gió. Không phơi giày dưới nắng gắt vì keo dán và phần đệm dễ bị chai cứng.",
      "## Vệ sinh định kỳ",
      "Dùng bàn chải mềm và xà phòng loãng để làm sạch thân giày, lau khô bằng khăn. Tránh ngâm giày quá lâu hoặc cho vào máy giặt vì có thể làm biến dạng form.",
      "Nếu chơi nhiều, hãy luân phiên hai đôi giày để mỗi đôi có đủ thời gian khô hoàn toàn."
    ] },
  { id: 5, title: "Đọc thông số vợt cầu lông: 3U, 4U và điểm cân bằng", cat: "Cầu lông", date: "2026-11-10", comments: 5, img: "Images/products/vot-fly-power-black-pear.jpg",
    tags: ["Vợt cầu lông", "Thông số", "Kinh nghiệm"],
    excerpt: "Hiểu các ký hiệu trên thân vợt để chọn đúng cây vợt cho tay mình.",
    body: [
      "Trên thân vợt cầu lông thường in các ký hiệu như 3U, 4U, 5U. Đây là ký hiệu trọng lượng: số U càng lớn thì vợt càng nhẹ.",
      "## Trọng lượng",
      "Vợt nặng hơn cho lực đập mạnh nhưng dễ mỏi tay. Vợt nhẹ cho tốc độ vung nhanh, phù hợp người mới hoặc người chơi đôi.",
      "## Điểm cân bằng",
      "Vợt nặng đầu giúp đập cầu uy lực, vợt nhẹ đầu linh hoạt khi phòng thủ và đổi nhịp. Vợt cân bằng là lựa chọn trung hòa, dễ dùng cho đa số người chơi.",
      "Hãy kết hợp thông số với cảm giác thực tế khi cầm, vì mỗi người sẽ có thói quen và sức tay khác nhau."
    ] },
  { id: 6, title: "Chọn áo thi đấu cầu lông thoáng mát, thoải mái vận động", cat: "Mẹo hay", date: "2026-11-05", comments: 1, img: "Images/products/ao-yonex-ahv06.jpg",
    tags: ["Áo cầu lông", "Trang phục", "Mẹo hay"],
    excerpt: "Chất liệu, form áo và size ảnh hưởng thế nào đến cảm giác khi thi đấu?",
    body: [
      "Cầu lông là môn vận động liên tục, người chơi ra nhiều mồ hôi nên trang phục có vai trò lớn đối với sự thoải mái.",
      "## Chất liệu",
      "Ưu tiên vải thun lạnh hoặc polyester thoáng khí, thấm hút và nhanh khô. Hạn chế áo cotton dày vì giữ ẩm, bết dính khi ra mồ hôi.",
      "## Form áo và size",
      "Chọn form vừa người, không quá chật ở vai và nách để dễ vung vợt. Nếu giữa hai size, bạn có thể chọn size lớn hơn để thoải mái hơn.",
      "Nên mang theo một chiếc áo dự phòng để thay giữa các hiệp, tránh bị lạnh khi nghỉ."
    ] }
];
