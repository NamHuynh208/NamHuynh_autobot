// Dữ liệu mẫu và mô phỏng các API trong web_app.py cho trang /demo.
(() => {
  const TZ = 'Asia/Ho_Chi_Minh';
  const TZ_OFFSET_MS = 7 * 3600 * 1000;
  const nowSec = () => Math.floor(Date.now() / 1000);
  const minsAgo = (m) => nowSec() - m * 60;
  const fail = (status, detail) => Demo.fail(status, { detail });

  // Neo theo ngày lịch UTC+7 để bộ lọc Từ ngày/Đến ngày luôn khớp với đồng hồ hiển thị.
  function vnDayStart(daysBack = 0) {
    const vn = new Date(Date.now() + TZ_OFFSET_MS);
    return Math.floor((Date.UTC(vn.getUTCFullYear(), vn.getUTCMonth(), vn.getUTCDate() - daysBack) - TZ_OFFSET_MS) / 1000);
  }
  const atDay = (daysBack, hour, minute) => vnDayStart(daysBack) + hour * 3600 + minute * 60;
  const dayEpoch = (iso) => Math.floor(Date.parse(`${iso}T00:00:00+07:00`) / 1000);
  const fmtHour = (sec) => new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit', timeZone: TZ }).format(sec * 1000);

  const ROOMS = {
    project: { platform: 'discord', id: '110000000000000101', label: '#do-an-web' },
    slides: { platform: 'discord', id: '110000000000000102', label: '#do-an-web › Nộp slide' },
    footballDc: { platform: 'discord', id: '110000000000000103', label: '#da-bong-tuan' },
    dalat: { platform: 'messenger', id: '!dalat2026demo001:matrix.example.com', label: 'Chuyến Đà Lạt cuối tuần' },
    footballFb: { platform: 'messenger', id: '!doibongdemo00002:matrix.example.com', label: 'Đội bóng chiều thứ 7' },
    classFb: { platform: 'messenger', id: '!lopk24demo000003:matrix.example.com', label: 'Nhóm lớp K24' },
  };

  function seed() {
    const settings = {
      automatic: true,
      discord_servers: ['110000000000000001'],
      discord_rooms: [ROOMS.project.id, ROOMS.slides.id, ROOMS.footballDc.id],
      discord_ignore: ['110000000000000199'],
      matrix_rooms: [ROOMS.dalat.id, ROOMS.footballFb.id, ROOMS.classFb.id],
      matrix_ignore: ['!raovatdemo000004:matrix.example.com'],
      system_prompt: 'Ưu tiên hạn chót, câu hỏi trực tiếp, thay đổi lịch và việc cần phản hồi.',
      interval_minutes: 120,
      morning_cron: '30 7 * * *',
      base_url: 'https://ai.example.com/v1',
      model: 'gpt-4o-mini',
    };

    // 50 tin đã tóm tắt trải đều 6 ngày gần đây + 12 tin chưa tóm tắt trong vài giờ qua (tổng 62 tin).
    const rawMessages = [
      // Ngày -6 (6 tin)
      [ROOMS.project, 'Hoàng Nam', atDay(6, 9, 10), 'Mọi người thống nhất đề tài web đặt phòng học nhóm nhé, tuần này dựng xong khung database.', 1],
      [ROOMS.project, 'Minh Anh', atDay(6, 9, 24), 'OK, mình nhận phần thiết kế giao diện và viết API lịch đặt phòng.', 1],
      [ROOMS.classFb, 'Thu Hà', atDay(6, 13, 5), 'Thầy vừa báo tuần sau nộp bản đề cương ngắn 2 trang trên LMS.', 1],
      [ROOMS.dalat, 'Khánh Linh', atDay(6, 19, 12), 'Cả nhóm có đi Đà Lạt cuối tuần tới không? Mình xem trước mấy căn homestay gần trung tâm.', 1],
      [ROOMS.dalat, 'Quốc Bảo', atDay(6, 19, 20), 'Mình đi nhé, xuất phát tối thứ 6 cho đỡ mất buổi sáng thứ 7.', 1],
      [ROOMS.footballDc, 'Đức Huy', atDay(6, 21, 5), 'Tuần này giữ lịch đá sân 7 cũ hay chuyển sang sân gần công viên?', 1],

      // Ngày -5 (8 tin)
      [ROOMS.project, 'Thảo Vy', atDay(5, 8, 42), 'Mình đẩy sơ đồ ERD lên nhánh feat/schema rồi, nhờ mọi người xem giúp bảng bookings.', 1],
      [ROOMS.project, 'Hoàng Nam', atDay(5, 9, 15), 'Bảng bookings thêm cột trạng thái cancelled với lý do hủy luôn cho dễ thống kê.', 1],
      [ROOMS.classFb, 'Tuấn Kiệt', atDay(5, 11, 2), 'Ai giữ bản ghi chép buổi học chương 4 hôm qua cho mình xin với.', 1],
      [ROOMS.classFb, 'Minh Anh', atDay(5, 11, 18), 'Mình gửi tóm tắt chương 4 lên thư mục chung rồi nha, mục 4.3 dễ ra kiểm tra.', 1],
      [ROOMS.dalat, 'Thu Hà', atDay(5, 15, 30), 'Xem 2 căn bên đường Hai Bà Trưng, căn có sân nướng giá ổn hơn mà đủ 4 phòng.', 1],
      [ROOMS.dalat, 'Khánh Linh', atDay(5, 15, 48), 'Chốt căn đó nha, mình hỏi chủ nhà xem có nhận giữ phòng trước không.', 1],
      [ROOMS.footballFb, 'Quốc Bảo', atDay(5, 18, 22), 'Tối thứ 7 tuần trước thủ môn nghỉ phút chót, tuần này điểm danh sớm cho chắc.', 1],
      [ROOMS.footballFb, 'Đức Huy', atDay(5, 18, 35), 'Mình đặt khung 17:00–18:30 sân số 3 rồi, mọi người thả tim xác nhận giúp.', 1],

      // Ngày -4 (8 tin)
      [ROOMS.slides, 'Minh Anh', atDay(4, 10, 5), 'Mẫu slide dùng tông xanh đậm cho dễ nhìn trên máy chiếu hội trường nhé.', 1],
      [ROOMS.slides, 'Thảo Vy', atDay(4, 10, 19), 'Mình làm phần bài toán, luồng người dùng và kiến trúc backend khoảng 6 trang.', 1],
      [ROOMS.project, 'Tuấn Kiệt', atDay(4, 14, 11), 'API đăng nhập bằng token test chạy ổn rồi, chiều nay ghép thử với form của Minh Anh.', 1],
      [ROOMS.project, 'Hoàng Nam', atDay(4, 14, 40), 'Nhớ kiểm tra trường hợp đặt trùng giờ giữa 2 nhóm nhé, đang thiếu ràng buộc đó.', 1],
      [ROOMS.dalat, 'Quốc Bảo', atDay(4, 19, 5), 'Mình xem vé xe giường nằm chuyến 22:30 thứ 6 còn đủ 8 ghế tầng trên.', 1],
      [ROOMS.dalat, 'Thảo Vy', atDay(4, 19, 17), 'Đặt sớm đi cả nhóm kẻo cuối tuần hết chuyến đẹp.', 1],
      [ROOMS.footballDc, 'Tuấn Kiệt', atDay(4, 21, 0), 'Mình mua thêm 2 quả bóng mới rồi, thứ 7 mang ra sân luôn.', 1],
      [ROOMS.footballDc, 'Đức Huy', atDay(4, 21, 12), 'Hay quá, nhớ bơm căng trước khi đi kẻo sân không có kim bơm.', 1],

      // Ngày -3 (8 tin)
      [ROOMS.classFb, 'Thu Hà', atDay(3, 8, 25), 'Nhắc nhẹ: hạn nộp đề cương môn Công nghệ Web là 23:59 thứ 5.', 1],
      [ROOMS.project, 'Minh Anh', atDay(3, 10, 50), 'Mình sửa xong giao diện trang danh sách phòng, trên điện thoại không còn bị tràn ngang.', 1],
      [ROOMS.project, 'Hoàng Nam', atDay(3, 11, 8), 'Mình vừa review PR #14, còn một chỗ chưa xử lý lỗi khi mạng chập chờn.', 1],
      [ROOMS.slides, 'Khánh Linh', atDay(3, 15, 22), 'Ảnh chụp màn hình bản demo để độ phân giải 2x cho nét khi chiếu nhé.', 1],
      [ROOMS.dalat, 'Khánh Linh', atDay(3, 17, 40), 'Đã cọc xong homestay, chủ nhà dặn gửi trước danh sách người ở để khai báo tạm trú.', 1],
      [ROOMS.dalat, 'Thu Hà', atDay(3, 18, 2), 'Ai dị ứng đồ nướng hoặc ăn chay báo trước để tối thứ 7 đặt quán hợp khẩu vị.', 1],
      [ROOMS.footballFb, 'Quốc Bảo', atDay(3, 20, 15), 'Hiện mới có 11 người xác nhận, cần thêm ít nhất 3 bạn nữa để chia 2 đội.', 1],
      [ROOMS.footballFb, 'Minh Anh', atDay(3, 20, 28), 'Em trai mình rảnh thứ 7, có thể ra bắt gôn nếu đội vẫn thiếu người.', 1],

      // Ngày -2 (10 tin)
      [ROOMS.project, 'Thảo Vy', atDay(2, 9, 12), 'Đã thêm ràng buộc chống đặt trùng khung giờ và viết 5 test case tự động.', 1],
      [ROOMS.project, 'Tuấn Kiệt', atDay(2, 9, 30), 'Chạy pytest bên mình pass hết 18/18 rồi nha.', 1],
      [ROOMS.slides, 'Hoàng Nam', atDay(2, 13, 45), 'Phần demo trực tiếp chỉ nên kéo dài 4 phút, còn lại dành trả lời câu hỏi của thầy.', 1],
      [ROOMS.classFb, 'Đức Huy', atDay(2, 15, 10), 'Có ai biết phòng thực hành buổi chiều thứ 6 có cần mang laptop riêng không?', 1],
      [ROOMS.classFb, 'Thu Hà', atDay(2, 15, 28), 'Có nha, máy ở phòng lab chưa cài sẵn Docker với Node bản mới.', 1],
      [ROOMS.dalat, 'Quốc Bảo', atDay(2, 18, 5), 'Chốt đặt vé xe chuyến 22:30 tối thứ 6 ở bến xe miền Đông mới nha mọi người.', 1],
      [ROOMS.dalat, 'Khánh Linh', atDay(2, 18, 22), 'Dự báo thời tiết báo chiều thứ 7 có mưa nhẹ, tối xuống 15 độ, nhớ mang áo ấm.', 1],
      [ROOMS.footballDc, 'Đức Huy', atDay(2, 20, 10), 'Đội áo xanh vs áo trắng nha, ai quên áo thì mặc áo tập màu cam của đội.', 1],
      [ROOMS.footballDc, 'Quốc Bảo', atDay(2, 20, 32), 'Mọi người có mặt lúc 16:40 khởi động cho kịp giờ nhận sân.', 1],
      [ROOMS.project, 'Minh Anh', atDay(2, 22, 1), 'Mình gộp PR #14 vào nhánh main rồi, sáng mai chốt danh sách lỗi còn lại.', 1],

      // Ngày -1 (10 tin)
      [ROOMS.project, 'Hoàng Nam', atDay(1, 8, 50), 'Đã nộp xong bản đề cương lên LMS trước hạn. Cảm ơn cả nhóm thức khuya làm kịp.', 1],
      [ROOMS.slides, 'Thảo Vy', atDay(1, 10, 15), 'Bản nháp slide đã xong 10/14 trang, còn thiếu số liệu kiểm thử và trang phân công.', 1],
      [ROOMS.slides, 'Minh Anh', atDay(1, 10, 35), 'Tối nay mình chụp lại ảnh giao diện mới rồi chèn vào trang 8 và 9.', 1],
      [ROOMS.classFb, 'Thu Hà', atDay(1, 13, 20), 'Khoa vừa gửi lịch thuyết trình dự kiến: nhóm mình vào ca 2 sáng thứ 4 tuần sau.', 1],
      [ROOMS.dalat, 'Thu Hà', atDay(1, 16, 40), 'Lịch trình ngày đầu: ăn sáng bánh mì xíu mại, trưa đi cà phê đồi chè, tối BBQ ở homestay.', 1],
      [ROOMS.dalat, 'Khánh Linh', atDay(1, 17, 2), 'Chủ nhà vừa nhắn: có thể gửi hành lý sớm từ 8:00 nhưng nhận phòng lúc 14:00.', 1],
      [ROOMS.footballFb, 'Đức Huy', atDay(1, 19, 15), 'Chốt danh sách đá thứ 7 được 14 người rồi, chia đều 2 đội 7 người.', 1],
      [ROOMS.footballFb, 'Tuấn Kiệt', atDay(1, 19, 30), 'Tiền sân chia đều mỗi người 55k, nước uống mình mua sẵn mang ra nhé.', 1],
      [ROOMS.footballDc, 'Quốc Bảo', atDay(1, 21, 5), 'Ai tới sớm nhớ qua quầy lấy chìa khóa tủ gửi đồ giúp cả đội.', 1],
      [ROOMS.project, 'Tuấn Kiệt', atDay(1, 22, 18), 'Phát hiện lỗi nhỏ khi lọc phòng theo sức chứa > 20 người bị trả rỗng, mai mình sửa.', 1],

      // Hôm nay — 12 tin CHƯA TÓM TẮT để nút "Quét & Tóm tắt ngay" tạo báo cáo mới có ý nghĩa
      [ROOMS.project, 'Tuấn Kiệt', minsAgo(168), 'Mình sửa xong lỗi lọc sức chứa rồi nhưng còn 1 bug khi người dùng bấm hủy lịch sát giờ.', 0],
      [ROOMS.project, 'Hoàng Nam', minsAgo(152), 'Tối nay 20:30 họp nhanh 20 phút chốt bản demo và phân người trình bày nhé, ai vướng báo sớm.', 0],
      [ROOMS.project, 'Minh Anh', minsAgo(141), 'Mình xác nhận tham gia được. Có nên thêm dữ liệu mẫu phòng họp lớn để thầy dễ kiểm tra không?', 0],
      [ROOMS.slides, 'Thảo Vy', minsAgo(118), 'Hạn nộp bản slide cuối là 18:00 ngày mai để nhóm còn tập nói thử một lượt.', 0],
      [ROOMS.slides, 'Khánh Linh', minsAgo(105), 'Mọi người kiểm tra lại giúp mình phần biểu đồ thời gian phản hồi ở trang 11 có cần chỉnh chữ to hơn không?', 0],
      [ROOMS.dalat, 'Khánh Linh', minsAgo(92), 'Chủ homestay báo đổi giờ nhận phòng sang 15:00 do đoàn trước trả trễ 1 tiếng, bù lại cho trả trễ hôm sau.', 0],
      [ROOMS.dalat, 'Quốc Bảo', minsAgo(79), 'Mình mang sẵn bếp nướng điện và 2 ô gấp; nhớ mang áo khoác dày vì tối mai có mưa nhẹ.', 0],
      [ROOMS.dalat, 'Thu Hà', minsAgo(64), 'Xe 22:30 tối nay tập trung ở cổng số 3 trước 22:00 nhé, ai cần đổi điểm đón báo mình chốt với nhà xe.', 0],
      [ROOMS.footballFb, 'Đức Huy', minsAgo(48), 'Bạn thủ môn bên đội cam vừa báo sốt, đội mình đang thiếu 1 người bắt gôn chiều thứ 7 lúc 17:00.', 0],
      [ROOMS.footballFb, 'Minh Anh', minsAgo(36), 'Mình hỏi em trai rồi, bạn ấy nhận bắt gôn hiệp 1 được; vẫn cần thêm người thay hiệp 2 nha.', 0],
      [ROOMS.footballDc, 'Tuấn Kiệt', minsAgo(24), 'Chiều mai giữ nguyên sân số 3 nhé, mình có mang bơm bóng và áo bib dự phòng.', 0],
      [ROOMS.classFb, 'Thu Hà', minsAgo(11), 'Lớp học môn Kiến trúc phần mềm sáng thứ 2 đổi từ phòng B204 sang phòng C105, mọi người lưu ý nhé.', 0],
    ];

    const messages = rawMessages.map(([room, who, ts, content, is_summarized], idx) => ({
      id: idx + 1,
      platform: room.platform,
      room: room.id,
      author: `${who} · ${room.label}`,
      content,
      ts,
      is_summarized,
    }));

    // 17 báo cáo để phân trang (limit 15) và bộ lọc nền tảng/ngày hoạt động rõ ràng.
    // Báo cáo #1 giữ định dạng cũ (urgent/important/casual) để tương thích lịch sử cũ của dashboard.js.
    const summaries = [
      {
        id: 1, kind: 'morning', created: atDay(9, 7, 30), discord_count: 6, messenger_count: 4, delivery: 'saved',
        body: {
          urgent: 'Chưa có việc khẩn cấp.',
          important: 'Hoàng Nam đề xuất chốt đề tài đồ án web trong tuần tới; Thu Hà nhắc cả lớp nộp danh sách nhóm.',
          casual: 'Đội bóng bàn chuyển lịch đá sang chiều thứ 7 cho đỡ kẹt giờ học.',
        },
      },
      {
        id: 2, kind: 'interval', created: atDay(9, 18, 0), discord_count: 5, messenger_count: 0, delivery: 'saved',
        body: {
          important: 'Hoàng Nam cần mọi người chọn 1 trong 3 ý tưởng đề tài trước sáng mai.',
          sources: [
            { name: '#do-an-web', summary: 'Cả nhóm so sánh đề tài web đặt phòng học nhóm và web quản lý chi tiêu CLB; tạm nghiêng về đặt phòng.' },
          ],
        },
      },
      {
        id: 3, kind: 'morning', created: atDay(8, 7, 30), discord_count: 4, messenger_count: 6, delivery: 'sent',
        body: {
          important: 'Thu Hà (#lop) nhắc điền form đăng ký đề tài trước 20:00 tối thứ 6.',
          sources: [
            { name: '#do-an-web', summary: 'Thống nhất phạm vi MVP gồm đăng nhập, lịch trống và duyệt đặt phòng.' },
            { name: 'Nhóm lớp K24', summary: 'Thu Hà chia sẻ link đăng ký đề tài và lịch gặp giảng viên hướng dẫn.' },
          ],
        },
      },
      {
        id: 4, kind: 'interval', created: atDay(8, 16, 0), discord_count: 0, messenger_count: 7, delivery: 'sent',
        body: {
          important: 'Khánh Linh hỏi ai tham gia chuyến Đà Lạt để kịp giữ phòng.',
          sources: [
            { name: 'Chuyến Đà Lạt cuối tuần', summary: 'Mọi người thống nhất đi cuối tuần, ưu tiên homestay gần trung tâm và có sân nướng.' },
          ],
        },
      },
      {
        id: 5, kind: 'morning', created: atDay(7, 7, 30), discord_count: 7, messenger_count: 5, delivery: 'sent',
        body: {
          important: 'Cần tạo repo và chia nhánh làm việc cho backend/frontend trong ngày.',
          sources: [
            { name: '#do-an-web', summary: 'Hoàng Nam dựng khung repo; Minh Anh nhận UI, Thảo Vy phụ trách schema cơ sở dữ liệu.' },
            { name: 'Đội bóng chiều thứ 7', summary: 'Đức Huy gợi ý đặt cố định sân số 3 hàng tuần để không bị trùng khung giờ.' },
          ],
        },
      },
      {
        id: 6, kind: 'interval', created: atDay(6, 14, 0), discord_count: 3, messenger_count: 4, delivery: 'sent',
        body: {
          important: 'Thu Hà (Nhóm lớp K24): thầy yêu cầu nộp bản đề cương 2 trang trên LMS vào tuần tới.',
          sources: [
            { name: '#do-an-web', summary: 'Hoàng Nam và Minh Anh chốt đề tài đặt phòng học nhóm và phân chia API lịch đặt.' },
            { name: 'Nhóm lớp K24', summary: 'Cập nhật yêu cầu nộp đề cương ngắn 2 trang trên hệ thống LMS.' },
          ],
        },
      },
      {
        id: 7, kind: 'interval', created: atDay(6, 22, 0), discord_count: 3, messenger_count: 5, delivery: 'sent',
        body: {
          important: 'Đức Huy (#da-bong-tuan) hỏi ý kiến cả đội có giữ sân 7 cũ hay đổi sang sân gần công viên.',
          sources: [
            { name: 'Chuyến Đà Lạt cuối tuần', summary: 'Khánh Linh rủ xem homestay trước; Quốc Bảo đề xuất đi từ tối thứ 6.' },
            { name: '#da-bong-tuan', summary: 'Bàn phương án chọn sân bóng cho cuối tuần.' },
          ],
        },
      },
      {
        id: 8, kind: 'morning', created: atDay(5, 7, 30), discord_count: 6, messenger_count: 3, delivery: 'sent',
        body: {
          important: 'Hoàng Nam cần xem review sơ đồ ERD của Thảo Vy trong buổi sáng.',
          sources: [
            { name: '#do-an-web', summary: 'Thảo Vy đẩy sơ đồ ERD nhánh feat/schema; Hoàng Nam góp ý thêm cột trạng thái hủy.' },
            { name: 'Nhóm lớp K24', summary: 'Tuấn Kiệt hỏi xin ghi chép chương 4, Minh Anh đã chia sẻ link tài liệu chung.' },
          ],
        },
      },
      {
        id: 9, kind: 'interval', created: atDay(5, 19, 30), discord_count: 2, messenger_count: 6, delivery: 'sent',
        body: {
          important: 'Đức Huy (Đội bóng chiều thứ 7) đã đặt sân 17:00–18:30 sân số 3, nhờ mọi người thả tim xác nhận.',
          sources: [
            { name: 'Chuyến Đà Lạt cuối tuần', summary: 'Chốt căn homestay 4 phòng có sân nướng trên đường Hai Bà Trưng, Khánh Linh liên hệ giữ phòng.' },
            { name: 'Đội bóng chiều thứ 7', summary: 'Điểm danh sớm tránh thiếu thủ môn như tuần trước.' },
          ],
        },
      },
      {
        id: 10, kind: 'morning', created: atDay(4, 7, 30), discord_count: 8, messenger_count: 2, delivery: 'sent',
        body: {
          important: 'Hoàng Nam (#do-an-web): còn thiếu kiểm tra trùng khung giờ đặt phòng.',
          sources: [
            { name: '#do-an-web › Nộp slide', summary: 'Minh Anh chọn tông xanh đậm; Thảo Vy nhận làm 6 trang kiến trúc và luồng người dùng.' },
            { name: '#do-an-web', summary: 'API đăng nhập chạy ổn, chiều ghép với giao diện; cần bổ sung kiểm tra trùng giờ.' },
          ],
        },
      },
      {
        id: 11, kind: 'manual', created: atDay(4, 21, 30), discord_count: 4, messenger_count: 5, delivery: 'sent',
        body: {
          important: 'Vé xe 22:30 tối thứ 6 còn 8 ghế tầng trên, cả nhóm cần chốt sớm.',
          sources: [
            { name: 'Chuyến Đà Lạt cuối tuần', summary: 'Quốc Bảo kiểm tra vé xe chuyến 22:30, Thảo Vy khuyên đặt sớm để khỏi hết chỗ.' },
            { name: '#da-bong-tuan', summary: 'Tuấn Kiệt đã mua 2 quả bóng mới, Đức Huy nhắc bơm căng trước giờ đá.' },
          ],
        },
      },
      {
        id: 12, kind: 'morning', created: atDay(3, 7, 30), discord_count: 5, messenger_count: 4, delivery: 'sent',
        body: {
          important: 'Thu Hà (Nhóm lớp K24) nhắc hạn nộp đề cương môn Công nghệ Web là 23:59 thứ 5.',
          sources: [
            { name: 'Nhóm lớp K24', summary: 'Nhắc lại hạn nộp đề cương trên LMS.' },
            { name: '#do-an-web', summary: 'Minh Anh sửa xong tràn ngang trên điện thoại; Hoàng Nam review PR #14 thấy thiếu xử lý lỗi mạng.' },
          ],
        },
      },
      {
        id: 13, kind: 'interval', created: atDay(3, 21, 0), discord_count: 2, messenger_count: 6, delivery: 'sent',
        body: {
          important: 'Khánh Linh (Chuyến Đà Lạt cuối tuần): cần gửi danh sách người ở để khai báo tạm trú. Đội bóng còn thiếu 3 người.',
          sources: [
            { name: 'Chuyến Đà Lạt cuối tuần', summary: 'Đã cọc homestay; Thu Hà hỏi ai ăn chay hoặc dị ứng đồ nướng.' },
            { name: 'Đội bóng chiều thứ 7', summary: 'Mới 11 người xác nhận, Minh Anh gợi ý em trai bắt gôn hỗ trợ.' },
          ],
        },
      },
      {
        id: 14, kind: 'morning', created: atDay(2, 10, 30), discord_count: 7, messenger_count: 0, delivery: 'sent',
        body: {
          important: '',
          sources: [
            { name: '#do-an-web', summary: 'Thảo Vy thêm ràng buộc chống trùng lịch và 5 test mới; Tuấn Kiệt xác nhận pytest đạt 18/18.' },
            { name: '#do-an-web › Nộp slide', summary: 'Hoàng Nam đề nghị giới hạn demo trực tiếp trong 4 phút để chừa giờ hỏi đáp.' },
          ],
        },
      },
      {
        id: 15, kind: 'interval', created: atDay(2, 22, 30), discord_count: 4, messenger_count: 5, delivery: 'saved',
        body: {
          important: 'Chuyến Đà Lạt chốt xe 22:30 tối thứ 6; chiều thứ 7 có mưa nhẹ, nhớ mang áo ấm. Đội bóng có mặt lúc 16:40.',
          sources: [
            { name: 'Nhóm lớp K24', summary: 'Thu Hà xác nhận buổi thực hành thứ 6 cần mang laptop riêng.' },
            { name: 'Chuyến Đà Lạt cuối tuần', summary: 'Chốt giờ xe 22:30 tại bến xe miền Đông mới và nhắc thời tiết lạnh 15 độ.' },
            { name: '#da-bong-tuan', summary: 'Phân màu áo xanh/trắng và dặn đến sớm 20 phút khởi động.' },
          ],
        },
      },
      {
        id: 16, kind: 'interval', created: atDay(1, 18, 0), discord_count: 4, messenger_count: 6, delivery: 'failed',
        body: {
          important: 'Khoa xếp nhóm thuyết trình vào ca 2 sáng thứ 4 tuần sau (Nhóm lớp K24).',
          sources: [
            { name: '#do-an-web', summary: 'Hoàng Nam đã nộp đề cương lên LMS kịp hạn.' },
            { name: '#do-an-web › Nộp slide', summary: 'Slide hoàn thiện 10/14 trang, Minh Anh sẽ chèn ảnh giao diện mới tối nay.' },
            { name: 'Chuyến Đà Lạt cuối tuần', summary: 'Thống nhất lịch ăn uống ngày đầu; có thể gửi đồ từ 8:00, nhận phòng lúc 14:00.' },
          ],
        },
      },
      {
        id: 17, kind: 'morning', created: minsAgo(210), discord_count: 4, messenger_count: 4, delivery: 'sent',
        body: {
          important: 'Tuấn Kiệt (#do-an-web) báo còn lỗi lọc phòng sức chứa > 20 người. Đội bóng đã chốt 14 người, 55k/người.',
          sources: [
            { name: '#do-an-web', summary: 'Phát hiện lỗi lọc sức chứa > 20 người trả rỗng, Tuấn Kiệt sẽ sửa hôm nay.' },
            { name: 'Đội bóng chiều thứ 7', summary: 'Chốt 14 người chia 2 đội, tiền sân 55k/người, Tuấn Kiệt lo nước uống.' },
            { name: '#da-bong-tuan', summary: 'Quốc Bảo nhờ ai đến sớm lấy chìa khóa tủ gửi đồ.' },
          ],
        },
      },
    ];

    return {
      settings,
      services: { discord: 'ready', matrix: 'ready', meta: 'TRANSIENT_DISCONNECT', scheduler: 'ready' },
      messages,
      summaries,
      job: { id: 17, kind: 'morning', state: 'done' },
      jobEndAt: 0,
      nextJobId: 18,
      nextSummaryId: 18,
    };
  }

  function groupSources(rows) {
    const groups = new Map();
    for (const row of rows) {
      const idx = row.author.indexOf(' · ');
      const who = idx >= 0 ? row.author.slice(0, idx) : row.author;
      const where = idx >= 0 ? row.author.slice(idx + 3) : '';
      const key = `${row.platform}\0${row.room}`;
      const label = where || (row.platform === 'discord' ? `Discord ${row.room}` : who);
      if (!groups.has(key)) groups.set(key, { name: label, items: [] });
      groups.get(key).items.push({ who, ts: row.ts, content: row.content });
    }
    return [...groups.values()];
  }

  const PRIORITY_RE = /hạn|nộp|deadline|đổi|dời|họp|lúc \d|\d{1,2}:\d{2}|thiếu|chốt|lưu ý|xác nhận|báo sớm|\?/i;
  const clip = (s, n) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

  function buildDigest(rows) {
    const groups = groupSources(rows);
    const important = [];
    const sources = groups.map((group) => {
      for (const item of group.items) {
        if (PRIORITY_RE.test(item.content) && important.length < 5) {
          important.push(`• [${group.name}] ${item.who} (${fmtHour(item.ts)}): ${clip(item.content, 130)}`);
        }
      }
      const bits = group.items.map((item) => `${item.who}: ${clip(item.content.replace(/[.!?]+$/, ''), 95)}`);
      return { name: group.name, summary: clip(bits.join('; ') + '.', 420) };
    });
    return { important: important.join('\n'), sources };
  }

  // Hoàn tất lượt đang chạy khi tới hạn để ngay cả khi tải lại trang giữa chừng vẫn chốt được báo cáo.
  function settleJob(state) {
    if (!state.job || state.job.state !== 'queued' || !state.jobEndAt || Date.now() < state.jobEndAt) return false;
    const pending = state.messages.filter((m) => !m.is_summarized);
    if (pending.length) {
      const discord_count = pending.filter((m) => m.platform === 'discord').length;
      const messenger_count = pending.length - discord_count;
      const summary = {
        id: state.nextSummaryId++,
        kind: state.job.kind,
        created: nowSec(),
        discord_count,
        messenger_count,
        body: buildDigest(pending),
        delivery: state.services.meta === 'CONNECTED' ? 'sent' : 'saved',
      };
      state.summaries.push(summary);
      for (const row of pending) row.is_summarized = 1;
    }
    state.job = { ...state.job, state: 'done' };
    state.jobEndAt = 0;
    state.services.scheduler = 'ready';
    Demo.save();
    return true;
  }

  function validateSettings(body, fallbackAutomatic) {
    const errors = [];
    const uniqSort = (arr) => [...new Set(arr)].sort();
    const out = { automatic: typeof body.automatic === 'boolean' ? body.automatic : fallbackAutomatic };

    for (const key of ['discord_servers', 'discord_rooms', 'discord_ignore']) {
      const list = Array.isArray(body[key]) ? body[key] : [];
      if (list.length > 200) errors.push(`${key}: Tối đa 200 mục.`);
      else if (list.some((item) => typeof item !== 'string' || !/^\d{15,22}$/.test(item))) {
        errors.push(`${key}: Discord ID phải gồm 15–22 chữ số.`);
      } else out[key] = uniqSort(list);
    }
    for (const key of ['matrix_rooms', 'matrix_ignore']) {
      const list = Array.isArray(body[key]) ? body[key] : [];
      if (list.length > 200) errors.push(`${key}: Tối đa 200 mục.`);
      else if (list.some((item) => typeof item !== 'string' || !item.startsWith('!') || item.length < 2 || item.length > 255 || /\s/.test(item))) {
        errors.push(`${key}: Matrix Room ID phải bắt đầu bằng !; không dùng tên hoặc alias #.`);
      } else out[key] = uniqSort(list);
    }
    const interval = Number(body.interval_minutes);
    if (!Number.isInteger(interval) || interval < 5 || interval > 1440) {
      errors.push('interval_minutes: Phải là số nguyên từ 5 đến 1440.');
    } else out.interval_minutes = interval;

    const cron = typeof body.morning_cron === 'string' ? body.morning_cron.trim() : '';
    const fields = cron.split(/\s+/);
    if (!cron || cron.length > 80 || fields.length !== 5 || fields.some((f) => !/^[\d*,/\-]+$/.test(f))) {
      errors.push('morning_cron: Lịch tổng hợp cần cron hợp lệ gồm 5 trường.');
    } else out.morning_cron = cron;

    const urlRaw = typeof body.base_url === 'string' ? body.base_url.trim() : '';
    try {
      const parsed = new URL(urlRaw);
      if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.search || parsed.hash || /[\s\\]/.test(urlRaw) || urlRaw.length < 8 || urlRaw.length > 500) {
        throw new Error('bad');
      }
      out.base_url = urlRaw.replace(/\/+$/, '');
    } catch {
      errors.push('base_url: URL AI phải là HTTPS, không có thông tin đăng nhập, query hoặc fragment.');
    }

    const model = typeof body.model === 'string' ? body.model.trim() : '';
    if (!model || model.length > 160) errors.push('model: Tên model bắt buộc (tối đa 160 ký tự).');
    else out.model = model;

    const prompt = typeof body.system_prompt === 'string' ? body.system_prompt : '';
    if (prompt.length > 4000) errors.push('system_prompt: Tối đa 4000 ký tự.');
    else out.system_prompt = prompt;

    if (errors.length) fail(422, errors);
    return out;
  }

  Demo.start({
    name: 'autobot',
    seed,
    where: 'bottom-right',
    note: 'Bấm "Quét & Tóm tắt ngay" để chạy thử với các tin chưa tóm tắt.',
    // dashboard.js đọc trường `detail` của response lỗi thay vì `error`.
    errorBody: (e) => (e.body && typeof e.body === 'object' && 'detail' in e.body ? e.body : { detail: e.body?.error || e.message }),
    routes: [
      ['GET', /^\/api\/overview$/, ({ state }) => {
        settleJob(state);
        const total = state.messages.length;
        const pending = state.messages.filter((m) => !m.is_summarized).length;
        const latest = state.summaries.length ? state.summaries[state.summaries.length - 1] : null;
        return {
          services: { ...state.services },
          stats: { total, pending },
          job: state.job ? { ...state.job } : null,
          latest,
          automatic: state.settings.automatic,
          timezone: TZ,
          checked: nowSec(),
        };
      }],
      ['POST', /^\/api\/summarize$/, ({ state }) => {
        settleJob(state);
        if (state.job && state.job.state === 'queued') {
          return { id: state.job.id, queued: false };
        }
        const id = state.nextJobId++;
        state.job = { id, kind: 'manual', state: 'queued' };
        state.jobEndAt = Date.now() + 3500;
        state.services.scheduler = 'running';
        return new Response(JSON.stringify({ id, queued: true }), {
          status: 202,
          headers: { 'Content-Type': 'application/json' },
        });
      }],
      ['GET', /^\/api\/summaries$/, ({ state, query }) => {
        settleJob(state);
        const platform = query.get('platform') || '';
        const start = query.get('start') || '';
        const end = query.get('end') || '';
        const before = query.get('before') ? Number(query.get('before')) : 0;
        const limit = Math.min(Math.max(parseInt(query.get('limit') || '15', 10) || 15, 1), 100);
        if (start && end && start > end) fail(422, 'Ngày bắt đầu phải trước hoặc bằng ngày kết thúc.');
        const startEpoch = start ? dayEpoch(start) : null;
        const endEpoch = end ? dayEpoch(end) + 86400 : null;
        return [...state.summaries]
          .sort((a, b) => b.id - a.id)
          .filter((row) => {
            if (platform === 'discord' && row.discord_count <= 0) return false;
            if (platform === 'messenger' && row.messenger_count <= 0) return false;
            if (startEpoch !== null && row.created < startEpoch) return false;
            if (endEpoch !== null && row.created >= endEpoch) return false;
            if (before && row.id >= before) return false;
            return true;
          })
          .slice(0, limit);
      }],
      ['GET', /^\/api\/messages$/, ({ state, query }) => {
        settleJob(state);
        const platform = query.get('platform') || '';
        const summarized = query.get('summarized') || '';
        const q = (query.get('q') || '').trim().toLowerCase();
        const before = query.get('before') ? Number(query.get('before')) : 0;
        const limit = Math.min(Math.max(parseInt(query.get('limit') || '25', 10) || 25, 1), 100);
        return [...state.messages]
          .sort((a, b) => b.id - a.id)
          .filter((row) => {
            if (platform && row.platform !== platform) return false;
            if (summarized === '0' && row.is_summarized !== 0) return false;
            if (summarized === '1' && row.is_summarized !== 1) return false;
            if (before && row.id >= before) return false;
            if (q && !(row.content.toLowerCase().includes(q) || row.author.toLowerCase().includes(q) || row.room.toLowerCase().includes(q))) {
              return false;
            }
            return true;
          })
          .slice(0, limit);
      }],
      ['GET', /^\/api\/settings$/, ({ state }) => ({ ...state.settings })],
      ['PUT', /^\/api\/settings$/, ({ state, body }) => {
        const next = validateSettings(body || {}, state.settings.automatic);
        state.settings = next;
        return { ...next };
      }],
      ['PUT', /^\/api\/automatic$/, ({ state, body }) => {
        if (typeof body?.automatic !== 'boolean') fail(422, 'automatic: Phải là true hoặc false.');
        state.settings.automatic = body.automatic;
        return { automatic: state.settings.automatic };
      }],
      // Trả 400 thay vì 401/200 để dashboard.js hiện thông báo thay vì chuyển hướng về trang đăng nhập thật.
      ['POST', /^\/api\/logout$/, () => fail(400, 'Bản demo không cần đăng nhập nên không đăng xuất được.')],
    ],
  });
})();
