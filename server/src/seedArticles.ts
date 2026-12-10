import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User';
import Article from './models/Article';

dotenv.config();

const newArticles = [
  {
    title: 'VinFast VF 3 Lập Kỷ Lục Gần 30.000 Đơn Đặt Cọc Chỉ Sau 66 Giờ Mở Bán',
    slug: 'vinfast-vf-3-lap-ky-luc-gan-30000-don-dat-coc',
    excerpt: 'Mẫu xe điện mini thông minh VinFast VF 3 đã tạo nên cơn sốt chưa từng có trong lịch sử ngành ô tô Việt Nam với con số kỷ lục gần 30.000 đơn đặt hàng.',
    content: `
      <h2>Cơn sốt xe điện mini đô thị tại Việt Nam</h2>
      <p>Ngay sau khi chính thức mở cổng đặt cọc trực tuyến, VinFast VF 3 đã nhận được sự quan tâm bùng nổ từ đông đảo người tiêu dùng, đặc biệt là thế hệ trẻ đô thị. Với mức giá hấp dẫn chỉ từ 240 triệu đồng (thuê pin) và 322 triệu đồng (kèm pin), VF 3 mở ra cơ hội sở hữu ô tô cho hàng triệu gia đình Việt.</p>
      
      <h3>Thiết kế cá tính và linh hoạt tối đa</h3>
      <p>VF 3 sở hữu thiết kế vuông vức đậm chất mini-SUV thể thao với khoảng sáng gầm xe lên tới 191 mm, giúp xe dễ dàng vượt qua các đoạn đường gồ ghề hay ngập nước trong đô thị. Khoang cabin 4 chỗ ngồi rộng rãi bất ngờ, trang bị màn hình giải trí cảm ứng 10 inch hiện đại.</p>

      <h3>Quãng đường di chuyển ấn tượng</h3>
      <p>Mỗi lần sạc đầy, VinFast VF 3 có thể di chuyển tới 210 km (theo chuẩn NEDC), thời gian nạp pin nhanh từ 10% đến 70% chỉ trong khoảng 36 phút, đáp ứng hoàn hảo nhu cầu đi lại cả tuần trong thành phố.</p>
      
      <blockquote>"VF 3 không chỉ là một phương tiện di chuyển, mà là một biểu tượng phong cách sống năng động, văn minh và bảo vệ môi trường." - Đại diện VinFast chia sẻ.</blockquote>
    `,
    coverImage: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80',
    category: 'tin-tuc',
    tags: ['VF 3', 'kỷ lục', 'xe điện mini', 'đặt cọc'],
    views: 8520,
    isPublished: true,
  },
  {
    title: 'Trải Nghiệm VinFast VF 7 Plus: Thiết Kế Tương Lai, Cảm Giác Lái Đầy Uy Lực',
    slug: 'trai-nghiem-vinfast-vf-7-plus-thiet-ke-tuong-lai',
    excerpt: 'VinFast VF 7 Plus là sự kết hợp hoàn mỹ giữa ngôn ngữ thiết kế vũ trụ của Torino Design và hệ dẫn động 2 cầu toàn thời gian mạnh mẽ 349 mã lực.',
    content: `
      <h2>Tuyệt phẩm thiết kế mang phong cách viễn tưởng</h2>
      <p>VinFast VF 7 là mẫu SUV điện phân khúc C nhận được nhiều lời khen ngợi nhất về mặt thẩm mỹ. Được chấp bút bởi studio danh tiếng thế giới Torino Design, VF 7 sở hữu dải đèn LED cánh chim đặc trưng, mui xe vuốt cong thể thao phong cách coupe và tay nắm cửa ẩn liền thân xe.</p>

      <h3>Hiệu năng bứt tốc dính lưng</h3>
      <p>Phiên bản Plus được trang bị 2 mô tơ điện đặt ở cả hai cầu, sản sinh công suất tối đa lên đến 349 mã lực và mô-men xoắn cực đại 500 Nm. Xe có khả năng tăng tốc từ 0 - 100 km/h chỉ trong 5.8 giây, mang lại cảm giác lái thể thao đầy phấn khích vượt xa các mẫu xe xăng cùng tầm giá.</p>

      <h3>Nội thất công nghệ tối giản sang trọng</h3>
      <p>Khoang lái của VF 7 hướng hoàn toàn về người lái với màn hình giải trí trung tâm 12.9 inch sắc nét, màn hình hiển thị kính lái HUD màu hiện đại, trần kính toàn cảnh panorama và hệ thống âm thanh vòm cao cấp.</p>
    `,
    coverImage: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
    category: 'danh-gia',
    tags: ['VF 7', 'đánh giá', 'Torino Design', 'SUV'],
    views: 6410,
    isPublished: true,
  },
  {
    title: 'Khám Phá Công Nghệ Trợ Lái ADAS Cấp Độ 2 Trên Xe Điện VinFast',
    slug: 'kham-pha-cong-nghe-tro-lai-adas-cap-do-2-vinfast',
    excerpt: 'Hệ thống an toàn chủ động ADAS trên các dòng xe VinFast trang bị hàng loạt cảm biến radar, camera thông minh giúp tự động giữ khoảng cách và phanh khẩn cấp.',
    content: `
      <h2>Hệ sinh thái an toàn đỉnh cao toàn cầu</h2>
      <p>Trên các dòng xe điện như VF 6, VF 7, VF 8 và VF 9, VinFast đã trang bị gói công nghệ hỗ trợ lái nâng cao ADAS cấp độ 2 phát triển cùng các đối tác hàng đầu thế giới.</p>

      <h3>Các tính năng nổi bật của hệ thống ADAS:</h3>
      <ul>
        <li><strong>Hỗ trợ di chuyển khi ùn tắc (Traffic Jam Assist):</strong> Xe tự động duy trì khoảng cách an toàn, bám theo xe phía trước ở dải tốc độ chậm trong đô thị.</li>
        <li><strong>Kiểm soát hành trình thích ứng (Adaptive Cruise Control):</strong> Tự động điều chỉnh vận tốc theo tình hình giao thông thực tế trên cao tốc.</li>
        <li><strong>Hỗ trợ giữ làn đường khẩn cấp (Emergency Lane Keeping):</strong> Can thiệp nhẹ vào vô-lăng nếu phát hiện xe vô tình chệch làn.</li>
        <li><strong>Phanh tự động khẩn cấp (AEB):</strong> Nhận diện người đi bộ, phương tiện cắt ngang và can thiệp phanh tự động để giảm thiểu va chạm.</li>
      </ul>

      <p>Tất cả dữ liệu được xử lý bởi chip điện tử tốc độ cao, đem lại sự yên tâm tuyệt đối cho người lái trên mọi cung đường.</p>
    `,
    coverImage: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&w=1200&q=80',
    category: 'cong-nghe',
    tags: ['ADAS', 'công nghệ', 'an toàn', 'tự lái'],
    views: 4230,
    isPublished: true,
  },
  {
    title: 'Chương Trình "Mãnh Liệt Tinh Thần Việt Nam": Miễn Phí Sạc Pin 1 Năm Và Ưu Đãi Lớn',
    slug: 'chuong-trinh-manh-liet-tinh-than-viet-nam-mien-phi-sac-pin',
    excerpt: 'VinFast tung gói đặc quyền quy mô lớn tri ân khách hàng Việt: Miễn phí sạc pin tại hệ thống trạm V-GREEN, gửi xe miễn phí và hỗ trợ trả góp lãi suất cực thấp.',
    content: `
      <h2>Đặc quyền chưa từng có dành cho chủ xe điện VinFast</h2>
      <p>Nhằm thúc đẩy mạnh mẽ quá trình chuyển đổi xanh trên toàn quốc, VinFast chính thức phát động chiến dịch "Mãnh liệt tinh thần Việt Nam" với những chính sách hỗ trợ tài chính và chăm sóc khách hàng hàng đầu:</p>

      <h3>Chi tiết các ưu đãi đặc quyền:</h3>
      <ol>
        <li><strong>Miễn phí sạc pin công cộng:</strong> Toàn bộ khách hàng mua xe điện VinFast được miễn phí sạc pin tại hệ thống trạm sạc V-GREEN trên toàn quốc trong thời gian quy định.</li>
        <li><strong>Gửi xe miễn phí:</strong> Miễn phí gửi xe dưới 5 tiếng tại tất cả các khu đô thị và trung tâm thương mại Vincom, Vinhomes trên cả nước.</li>
        <li><strong>Chính sách trả góp ưu đãi:</strong> Hỗ trợ vay vốn ngân hàng lên tới 80% giá trị xe với lãi suất cố định siêu ưu đãi trong những năm đầu.</li>
        <li><strong>Cam kết giá trị mua lại:</strong> VinFast cam kết giá trị bán lại sau 3 đến 5 năm sử dụng với mức khấu hao cực kỳ hấp dẫn.</li>
      </ol>
      <p>Chương trình đang nhận được sự ủng hộ nhiệt tình của hàng chục nghìn khách hàng trên khắp 63 tỉnh thành.</p>
    `,
    coverImage: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80',
    category: 'khuyen-mai',
    tags: ['khuyến mãi', 'miễn phí sạc', 'V-GREEN', 'ưu đãi'],
    views: 9810,
    isPublished: true,
  },
  {
    title: 'Mạng Lưới 150.000 Cổng Sạc V-GREEN: VinFast Xóa Bỏ Hoàn Toàn Nỗi Lo Hết Pin',
    slug: 'mang-luoi-150000-cong-sac-v-green-xoa-bo-noi-lo-pin',
    excerpt: 'Hạ tầng trạm sạc xe điện của VinFast tiếp tục phủ kín các tuyến quốc lộ, cao tốc, chung cư và trung tâm thương mại trên toàn lãnh thổ Việt Nam.',
    content: `
      <h2>Hạ tầng trạm sạc dẫn đầu khu vực Đông Nam Á</h2>
      <p>Với tầm nhìn chiến lược dài hạn, VinFast và công ty phát triển trạm sạc toàn cầu V-GREEN đã hoàn thành hơn 150.000 cổng sạc trên toàn bộ 63 tỉnh thành phố của Việt Nam. Khoảng cách trung bình giữa các trạm sạc trên các tuyến quốc lộ huyết mạch hiện chỉ còn khoảng 30 - 50 km.</p>

      <h3>Công nghệ sạc nhanh tiên tiến</h3>
      <p>Các trạm sạc siêu nhanh công suất từ 60 kW đến 250 kW cho phép người dùng nạp pin từ 10% đến 70% chỉ trong khoảng 20 - 30 phút, đủ thời gian để tài xế uống một ly cà phê hoặc nghỉ ngơi ngắn trước khi tiếp tục hành trình.</p>

      <h3>Tiện lợi thông qua ứng dụng VinFast</h3>
      <p>Chủ xe có thể dễ dàng tìm kiếm trạm sạc gần nhất, xem tình trạng cổng sạc còn trống theo thời gian thực và thanh toán tự động qua ví điện tử tích hợp trên điện thoại.</p>
    `,
    coverImage: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=1200&q=80',
    category: 'su-kien',
    tags: ['trạm sạc', 'V-GREEN', 'hạ tầng', 'sạc nhanh'],
    views: 5120,
    isPublished: true,
  },
  {
    title: 'So Sánh Chi Phí "Nuôi" Xe Điện VinFast VF 5 Plus Và Xe Xăng Cỡ A Sau 3 Năm',
    slug: 'so-sanh-chi-phi-nuoi-xe-dien-vf5-plus-va-xe-xang-co-a',
    excerpt: 'Bài toán kinh tế chi tiết cho thấy sử dụng xe điện VinFast VF 5 Plus giúp chủ xe tiết kiệm hàng chục triệu đồng tiền nhiên liệu và bảo dưỡng mỗi năm.',
    content: `
      <h2>Chi phí năng lượng: Xe điện thắng thế áp đảo</h2>
      <p>Với mức tiêu thụ điện trung bình khoảng 13 - 14 kWh/100km, chi phí sạc pin cho VF 5 Plus chỉ rơi vào khoảng 500 - 600 đồng cho mỗi km di chuyển. Trong khi đó, một mẫu xe xăng hạng A tiêu thụ khoảng 6.5 - 7 lít xăng/100km trong đô thị, tương đương 1.500 - 1.700 đồng/km.</p>

      <h3>Bảng so sánh chi phí sau 50.000 km di chuyển:</h3>
      <ul>
        <li><strong>Tiền nhiên liệu/điện:</strong> Xe điện tốn khoảng 27 triệu đồng vs Xe xăng tốn hơn 80 triệu đồng (tiết kiệm hơn 53 triệu đồng).</li>
        <li><strong>Bảo dưỡng định kỳ:</strong> Xe điện không cần thay dầu máy, lọc dầu, bugi, dây curoa... Chi phí bảo dưỡng xe điện chỉ bằng 1/3 so với xe xăng.</li>
        <li><strong>Lệ phí trước bạ:</strong> Xe điện được nhà nước miễn 100% lệ phí trước bạ khi đăng ký mới.</li>
      </ul>

      <p>Tổng kết lại, sau 3 năm sử dụng, chủ sở hữu xe điện VinFast VF 5 Plus có thể tiết kiệm từ 70 đến 100 triệu đồng so với việc sử dụng xe xăng truyền thống.</p>
    `,
    coverImage: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=80',
    category: 'danh-gia',
    tags: ['VF 5', 'tiết kiệm', 'so sánh xe', 'chi phí'],
    views: 7330,
    isPublished: true,
  },
  {
    title: 'Trợ Lý Ảo ViVi Trên Xe VinFast: Đỉnh Cao Nhận Diện Giọng Nói Đa Vùng Miền',
    slug: 'tro-ly-ao-vivi-nhan-dien-giong-noi-da-vung-mien',
    excerpt: 'Được phát triển bởi đội ngũ kỹ sư VinAI, trợ lý ảo ViVi có khả năng nghe hiểu chính xác giọng nói cả 3 miền Bắc - Trung - Nam với độ nhạy lên đến 98%.',
    content: `
      <h2>"Hey VinFast!" - Khởi đầu mọi trải nghiệm thông minh</h2>
      <p>Trợ lý ảo ViVi là một trong những niềm tự hào công nghệ lớn nhất của xe điện VinFast. Bằng câu lệnh đơn giản "Hey VinFast", người lái có thể điều khiển hàng trăm tính năng trên xe hoàn toàn rảnh tay mà không cần rời mắt khỏi mặt đường.</p>

      <h3>Những tác vụ thông minh ViVi hỗ trợ:</h3>
      <ul>
        <li>Điều chỉnh nhiệt độ điều hòa, quạt gió theo mong muốn: "Hey VinFast, tôi đang thấy nóng".</li>
        <li>Mở/đóng cửa sổ, trần kính toàn cảnh, cốp sau xe.</li>
        <li>Tìm đường đi ngắn nhất, gợi ý trạm sạc gần nhất trên tuyến lộ trình.</li>
        <li>Kể chuyện cười, tra cứu tin tức thời tiết, giá vàng, kết quả bóng đá trực tiếp.</li>
      </ul>

      <p>Hệ thống học máy AI liên tục cập nhật dữ liệu hàng tuần qua giao thức không dây OTA, giúp ViVi ngày càng thông minh và thấu hiểu thói quen của người dùng.</p>
    `,
    coverImage: 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80',
    category: 'cong-nghe',
    tags: ['ViVi', 'VinAI', 'trợ lý ảo', 'công nghệ'],
    views: 3890,
    isPublished: true,
  },
  {
    title: 'VinFast Vinh Danh Tại Triển Lãm Ô Tô Quốc Tế Bắc Mỹ Với Giải Thưởng Đột Phá',
    slug: 'vinfast-vinh-danh-trien-lam-o-to-quoc-te-bac-my',
    excerpt: 'Sự hiện diện ấn tượng của dàn xe điện VinFast tại triển lãm quốc tế khẳng định vị thế của thương hiệu ô tô Việt Nam trên bản đồ xe điện thế giới.',
    content: `
      <h2>Dấu ấn Việt Nam tại các triển lãm danh giá</h2>
      <p>Tại triển lãm ô tô quốc tế, gian hàng trưng bày của VinFast luôn là tâm điểm thu hút đông đảo báo giới quốc tế và các chuyên gia trong ngành công nghiệp ô tô. Dải sản phẩm hoàn chỉnh từ VF 3 đến VF 9 gây ấn tượng mạnh nhờ ngôn ngữ thiết kế hiện đại, chất lượng hoàn thiện cao cấp và mức giá cạnh tranh.</p>

      <h3>Mở rộng mạng lưới bán hàng tại thị trường quốc tế</h3>
      <p>Hiện nay, VinFast đã chính thức bàn giao xe tới khách hàng tại Mỹ, Canada, châu Âu và tiếp tục mở rộng mạnh mẽ sang các thị trường tiềm năng như Indonesia, Ấn Độ và Trung Đông. Đây là minh chứng rõ nét cho năng lực sản xuất và tầm nhìn toàn cầu của Tập đoàn Vingroup.</p>
    `,
    coverImage: 'https://images.unsplash.com/photo-1517524008697-84bbe3c3fd98?auto=format&fit=crop&w=1200&q=80',
    category: 'su-kien',
    tags: ['quốc tế', 'giải thưởng', 'triển lãm', 'toàn cầu'],
    views: 4560,
    isPublished: true,
  }
];

async function seedArticles() {
  try {
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/vinfast';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB:', mongoUri);

    // Get an admin user for author reference
    let admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      admin = await User.findOne();
    }

    if (!admin) {
      console.error('No user found to set as author. Please run main seed first.');
      process.exit(1);
    }

    console.log('Using author:', admin.name, '(', admin._id, ')');

    let insertedCount = 0;
    for (const art of newArticles) {
      // Check if article with slug already exists
      const existing = await Article.findOne({ slug: art.slug });
      if (!existing) {
        await Article.create({
          ...art,
          author: admin._id
        });
        console.log('✓ Added article:', art.title);
        insertedCount++;
      } else {
        // Update to published and fresh content
        await Article.updateOne({ slug: art.slug }, {
          ...art,
          author: admin._id,
          isPublished: true
        });
        console.log('~ Updated article:', art.title);
        insertedCount++;
      }
    }

    console.log(`\n🎉 Successfully processed ${insertedCount} articles!`);
    const total = await Article.countDocuments({ isPublished: true });
    console.log(`Total published articles in database: ${total}`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding articles:', error);
    process.exit(1);
  }
}

seedArticles();
