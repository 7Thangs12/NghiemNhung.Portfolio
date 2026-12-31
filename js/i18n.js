/* ==========================================================================
   TRILINGUAL UI & PORTFOLIO CONTENT (VIETNAMESE · ENGLISH · CHINESE)
   Student: Nghiêm Thị Hồng Nhung (MSSV: 26041541) · Lớp QH2026.C4 / QHF1
   Faculty: Khoa Ngôn ngữ & Văn hóa Trung Quốc — Trường ĐH Ngoại ngữ, ĐHQGHN (ULIS - VNU)
   Course: Nhập môn Công nghệ số & Ứng dụng Trí tuệ nhân tạo (VNU1001)
   ========================================================================== */

(function () {
  const I18N = {
    vi: {
      pageTitle: 'Văn Hiến Hán Lâm Các — Portfolio Cá Nhân Nghiêm Thị Hồng Nhung | Khoa Trung · ULIS – VNU',
      studentName: 'Nghiêm Thị Hồng Nhung',
      hudSubtitle: 'Khoa Trung · ULIS – VNU',
      splashGreeting: '✦ KÍNH CHÀO THẦY CÔ VÀ CÁC BẠN ✦',
      splashMeta: 'MSSV: 26041541 · Lớp QH2026.C4 / QHF1 · Ngành Ngôn ngữ Trung Quốc',
      splashFaculty: 'Khoa Ngôn ngữ và Văn hóa Trung Quốc · Trường Đại học Ngoại ngữ – ĐHQGHN (ULIS – VNU)',
      splashCourse: 'Học phần: Nhập môn Công nghệ số & Ứng dụng Trí tuệ nhân tạo (VNU1001)',
      enterBtn: 'KHAI MỞ HÁN VĂN CÁC',
      splashHint: 'Nhấn để bước vào không gian 3D Khoa Trung – ULIS · Hỗ trợ xoay 360°, 3 ngôn ngữ & chế độ Sáng/Tối',

      navAbout: 'Giới thiệu',
      navSkills: 'Công Pháp',
      navProjects: 'Trang Dự Án',
      navShowcase: 'Pháp Bảo',
      navReflection: 'Tổng kết',
      navContact: 'Truyền Âm',

      themeLight: 'Sáng',
      themeDark: 'Tối',
      exportPdf: 'Xuất PDF',
      showHud: 'Hiện giao diện (H)',
      atmoDawn: 'Bình Minh',
      atmoNight: 'Tinh Dạ',
      atmoInk: 'Thủy Mặc',
      resonanceBtn: 'Tinh Trận Cộng Hưởng',
      dockHints: 'Phím 1–6: Mở mục · Kéo chuột: Xoay 3D · Cuộn: Thu phóng · Space: Cộng hưởng · H: Ẩn UI',

      scrollOriginalPdf: 'PDF Gốc',
      scrollDownload: 'In / Lưu PDF',
      scrollClose: 'Cuộn lại',
      toastResonance: '✦ Tinh Trận Hán Lâm đã cộng hưởng! (Phím Space)',
      toastAudioOn: '🎵 Đang phát: Love Options — BESTie (연애의 조건)',
      toastAudioOff: '🔇 Đã tạm dừng nhạc nền Love Options',
      musicKicker: 'NHẠC NỀN PORTFOLIO',
      musicTitle: 'Love Options — BESTie (연애의 조건)',
      musicPlay: 'Phát / Tạm dừng',
      musicUploadBtn: 'Chọn file MP3 Love Options (tùy chọn)',
      musicHint: 'Mặc định phát bản hòa tấu Synth-Piano Love Options (BESTie). Bạn cũng có thể nạp file MP3 bản gốc từ máy.',
      toastSent: '✉ Truyền âm thành công! Cảm ơn thầy cô và các bạn đã gửi lời nhắn cho Hồng Nhung.',
      toastPdf: '📄 Đang chuẩn bị bản hồ sơ Portfolio PDF chuẩn nộp VNU-ULIS...',
      exitInterior: 'Bước ra ngoài sân',
      interiorHint: 'Nhấp trực tiếp vào từng Bia Đá hoặc Bảng Tường để xem chi tiết & mở file PDF · Kéo xoay 360°',
      enterHallBtn: '🚪 Bước vào gian điện (8 Bia)',
      stelePrev: 'Bia trước',
      steleNext: 'Bia tiếp',
      toastEnterHall: '🏛 Đang tiến vào không gian trưng bày 8 Bia bên trong...',
      toastClickBuilding: '💡 Mẹo: Nhấp vào tòa nhà 3D để vào phòng trưng bày 8 Bia (5 Rùa đá + 3 Bia trên tường)!',
      interiorHalls: {
        mainHall: 'Nội Điện Hán Văn Các · 8 Bia Hồ Sơ & Bài Tập VNU1001',
        library: 'Nội Điện Tàng Kinh Các · 8 Bia Đá & Kho PDF Bài Tập 1–6',
        showcase: 'Nội Điện Pháp Bảo Các · 8 Bia Trưng Bày & Sản Phẩm Số',
        reflection: 'Gian Vọng Nguyệt Đài · 8 Bia Tổng Hợp & Portfolio',
        contact: 'Gian Truyền Âm Đình · 8 Bia Tài Liệu Khoa Trung ULIS',
      },

      hotspots: {
        gate: 'Cổng ĐHQGHN · VNU',
        mainHall: 'Hán Văn Các · Giới Thiệu & Hồ Sơ',
        library: 'Tàng Kinh Các · 6 Bài Tập VNU1001',
        showcase: 'Pháp Bảo Các · Sản Phẩm Số & AI',
        reflection: 'Vọng Nguyệt Đài · Trang Tổng Kết',
        contact: 'Truyền Âm Đình · Liên Hệ',
      },

      landmarks: {
        gate: {
          emblem: '門',
          kicker: 'CỔNG TAM QUAN · ĐẠI HỌC QUỐC GIA HÀ NỘI (VNU)',
          title: 'Chào mừng đến với Portfolio Cá Nhân — Nghiêm Thị Hồng Nhung',
          desc: 'Bước qua Cổng Tam Quan Văn Hiến để khám phá hành trình học tập môn Nhập môn Công nghệ số & Ứng dụng AI của sinh viên Khoa Ngôn ngữ và Văn hóa Trung Quốc – ULIS.',
          actions: [
            { label: '🏛 Bước vào Hán Văn Các (ULIS)', type: 'focus', target: 'mainHall', primary: true },
            { label: '📜 Mở 6 Bài Tập', type: 'panel', target: 'projects' },
          ],
        },
        mainHall: {
          emblem: '中',
          kicker: 'CHÍNH ĐIỆN · KHOA NGÔN NGỮ & VĂN HÓA TRUNG QUỐC (NHÀ A5)',
          title: 'Hán Văn Các — Nghiêm Thị Hồng Nhung · Ngành Ngôn Ngữ Trung Quốc',
          desc: 'Sinh viên Lớp QH2026.C4 / QHF1 (MSSV: 26041541), Trường Đại học Ngoại ngữ – ĐHQGHN, với khát vọng trở thành giáo viên tiếng Trung vững chuyên môn và thành thạo công nghệ.',
          actions: [
            { label: '👤 Trang Giới Thiệu', type: 'panel', target: 'about', primary: true },
            { label: '📜 Trang Dự Án (6 Bài)', type: 'panel', target: 'projects' },
          ],
        },
        library: {
          emblem: '經',
          kicker: 'TÀNG KINH CÁC · TRANG DỰ ÁN VNU1001',
          title: 'Kho Cuộn Trúc — 6 Bài Tập Thực Hành Hoàn Thiện',
          desc: 'Lưu trữ trọn vẹn 6 báo cáo thực hành từ Bài 1 (File Explorer) đến Bài 6 (Sử dụng AI có trách nhiệm), kèm ảnh chụp minh chứng thực tế, bảng phân tích và file PDF gốc.',
          actions: [
            { label: '📜 Mở Trang Dự Án (6 Bài)', type: 'panel', target: 'projects', primary: true },
            { label: '📄 Xuất Hồ Sơ PDF', type: 'pdf' },
          ],
        },
        showcase: {
          emblem: '寶',
          kicker: 'PHÁP BẢO CÁC · TRIỂN LÃM SẢN PHẨM SỐ & AI',
          title: 'Infographic Học Thuật & Dự Án Hợp Tác Trực Tuyến',
          desc: 'Trưng bày Poster Infographic Ngữ pháp Bổ ngữ kết quả & Bổ ngữ khả năng (Bài 5), Infographic 7 Nguyên tắc AI có trách nhiệm (Bài 6) và dự án nhóm 汉语学习之旅 (Bài 4).',
          actions: [
            { label: '🏮 Xem Triển Lãm Pháp Bảo', type: 'panel', target: 'showcase', primary: true },
            { label: '☯ Xem Công Pháp', type: 'panel', target: 'skills' },
          ],
        },
        reflection: {
          emblem: '蓮',
          kicker: 'VỌNG NGUYỆT ĐÀI · TRANG TỔNG KẾT',
          title: 'Trải Nghiệm, Bài Học & Hành Trình Trở Thành Giáo Viên Tiếng Trung',
          desc: 'Ghi lại những cảm nhận chân thực trong quá trình xây dựng Portfolio, 6 nhóm năng lực số quan trọng nhất đã tích lũy, điều tâm đắc và thách thức đã vượt qua.',
          actions: [
            { label: '🪷 Đọc Trang Tổng Kết', type: 'panel', target: 'reflection', primary: true },
          ],
        },
        contact: {
          emblem: '音',
          kicker: 'TRUYỀN ÂM ĐÌNH · KẾT NỐI HỌC THUẬT',
          title: 'Liên Hệ & Góp Ý Cho Portfolio Cá Nhân',
          desc: 'Kết nối qua email sinh viên ĐHQGHN hoặc gửi nhận xét trực tiếp cho Nghiêm Thị Hồng Nhung – Khoa Ngôn ngữ và Văn hóa Trung Quốc (ULIS).',
          actions: [
            { label: '✉ Mở Truyền Âm', type: 'panel', target: 'contact', primary: true },
          ],
        },
      },

      panels: {
        about: {
          icon: '🏛',
          kicker: 'PHẦN 1 · TRANG GIỚI THIỆU BẢN THÂN',
          title: 'Đôi Nét Về Em — Nghiêm Thị Hồng Nhung',
          role: 'Sinh viên Ngành Ngôn ngữ Trung Quốc · Lớp QH2026.C4 / QHF1',
          facultyLine: 'Khoa Ngôn ngữ và Văn hóa Trung Quốc · Trường Đại học Ngoại ngữ – Đại học Quốc gia Hà Nội (ULIS – ĐHQGHN)',
          bio: 'Em yêu thích ngôn ngữ, nghệ thuật và những hoạt động năng động. Sách, âm nhạc và phim ảnh giúp em mở rộng hiểu biết, còn cầu lông rèn cho em sự bền bỉ và nhanh nhạy. Với học phần “Nhập môn Công nghệ số và Ứng dụng Trí tuệ nhân tạo” (VNU1001), em xây dựng Portfolio Kỹ thuật số này để tổng hợp toàn bộ 6 bài tập thực hành, lưu giữ chặng đường tiến bộ và chuẩn bị hành trang công nghệ cho ước mơ trở thành giáo viên tiếng Trung trong tương lai.',
          badges: ['MSSV: 26041541', 'Lớp QH2026.C4 · QHF1', 'Học phần: VNU1001', 'Định hướng: Giáo viên Tiếng Trung'],
          hobbiesTitle: '🏸 Sở thích & Năng lượng cá nhân',
          hobbies: [
            'Đọc sách, nghe nhạc và xem phim — giúp mở rộng vốn tri thức, cảm thụ văn hóa và ngôn ngữ.',
            'Ca hát, nhảy và học ngoại ngữ — nuôi dưỡng sự tự tin, khả năng biểu đạt sinh động trước tập thể.',
            'Chơi thể thao, đặc biệt là cầu lông — rèn luyện sức bền bỉ, phản xạ nhanh nhạy và tinh thần kỷ luật.',
          ],
          goalsTitle: '🎯 Mục tiêu học tập & Định hướng phát triển',
          goals: [
            'Mục tiêu học tập: Nắm vững kiến thức chuyên ngành, thành thạo bốn kỹ năng nghe, nói, đọc, viết tiếng Trung; trau dồi kỹ năng số; đạt kết quả cao và tốt nghiệp loại Giỏi hoặc Xuất sắc.',
            'Định hướng phát triển: Trở thành giáo viên tiếng Trung có chuyên môn vững, phương pháp giảng dạy sinh động, biết ứng dụng công nghệ để truyền cảm hứng cho người học.',
          ],
          portfolioGoalTitle: '📜 Mục tiêu của Portfolio cá nhân',
          portfolioGoals: [
            'Thể hiện các kỹ năng số em đã học và vận dụng qua 6 bài tập thành phần của học phần VNU1001.',
            'Lưu trữ sản phẩm cá nhân một cách khoa học, dễ truy cập, dễ theo dõi minh chứng và thuận tiện chia sẻ.',
            'Ghi lại quá trình tiến bộ qua từng chương học, từ đó tự đánh giá và không ngừng hoàn thiện bản thân.',
            'Xây dựng hồ sơ học tập bài bản phục vụ định hướng giảng dạy tiếng Trung ứng dụng công nghệ sau này.',
          ],
          facultyBannerTitle: 'Khoa Ngôn ngữ và Văn hóa Trung Quốc — Trường ĐH Ngoại ngữ, ĐHQGHN (1955 – Nay)',
          facultyBannerDesc: 'Thành lập từ năm 1955 tại Trường Đại học Ngoại ngữ – ĐHQGHN (Tầng 3 Nhà A5, số 2 Phạm Văn Đồng, Cầu Giấy, Hà Nội), Khoa là mái nhà học thuật nơi em rèn luyện chuyên môn tiếng Trung, văn hóa Trung Hoa và tư duy công nghệ số hiện đại.',
        },

        skills: {
          icon: '☯',
          kicker: 'CÔNG PHÁP & NĂNG LỰC SỐ VNU1001',
          title: 'Hệ Thống Kiến Thức, Kỹ Năng & Công Cụ Đã Thực Hành',
          groups: [
            {
              title: '💻 Quản Lý Thiết Bị & Khai Thác Thông Tin',
              bars: [
                { name: 'Quản lý tệp tin & thư mục (Windows File Explorer, MEGA)', pct: 95 },
                { name: 'Tìm kiếm học thuật (Google Scholar, Microsoft Academic, OECD/IMF)', pct: 92 },
                { name: 'Đánh giá độ tin cậy nguồn tin & Trích dẫn Harvard / APA 7', pct: 94 },
              ],
              desc: 'Thành thạo thao tác tổ chức tệp tin/thư mục, phân biệt Copy/Cut và Delete/Shift+Delete, tìm kiếm đa nguồn học thuật và lập bảng thẩm định độ tin cậy nguồn tin.',
            },
            {
              title: '🤖 Prompt Engineering & AI Có Trách Nhiệm',
              bars: [
                { name: 'Viết Prompt nâng cao (Role, CoT, Self-Verification, Minto SCQA)', pct: 96 },
                { name: 'Phối hợp đa công cụ AI sáng tạo Infographic (ChatGPT-4o · Gemini · Grok 2)', pct: 93 },
                { name: 'Liêm chính học thuật (Thông tư 49/2026/TT-BGDĐT · 7 Nguyên tắc AI)', pct: 98 },
              ],
              desc: 'Kiểm soát tốt chất lượng đầu ra AI (điểm thực nghiệm 4.84/5.0 ở Bài 3), giảm phụ thuộc AI xuống 41,5% ở Bài 5 và giữ vai trò chủ thể 80% khi dùng Google Gemini phản biện minh bạch ở Bài 6.',
            },
            {
              title: '🤝 Hợp Tác Trực Tuyến & Chuyên Môn Tiếng Trung',
              bars: [
                { name: 'Điều phối dự án nhóm trực tuyến (Jira · WPS Office · MEGA · Messenger)', pct: 94 },
                { name: 'Biên soạn & rà soát học liệu Hán – Pinyin – thanh điệu (HSK 1–3)', pct: 91 },
                { name: 'Ngữ pháp tiếng Hán hiện đại (Bổ ngữ kết quả · Bổ ngữ khả năng)', pct: 92 },
              ],
              desc: 'Điều phối nhóm 4 thành viên hoàn thành bộ tài liệu “汉语学习之旅” (120 từ vựng, 40 mẫu câu, 8 hội thoại, 10 điểm ngữ pháp) và trực quan hóa ngữ pháp tiếng Hán trên Canva.',
            },
            {
              title: '🛠 Hệ Sinh Thái Công Cụ Thực Chiến Trong 6 Bài Tập',
              chips: [
                'Windows File Explorer', 'Google Scholar', 'Microsoft Academic', 'Gemini Flash-Lite',
                'Gemini Advanced', 'ChatGPT-4o', 'Grok 2', 'Claude', 'Canva',
                'Jira', 'WPS Office', 'MEGA Cloud', 'Messenger', 'Harvard & APA 7th'
              ],
              desc: 'Mỗi công cụ đều gắn với minh chứng thực hành cụ thể, được kiểm chứng độ tin cậy và đánh giá ưu – nhược điểm rõ ràng.',
            },
          ],
        },

        projects: {
          icon: '📜',
          kicker: 'PHẦN 2 · TRANG DỰ ÁN (6 BÀI TẬP THÀNH PHẦN VNU1001)',
          title: 'Tàng Kinh Các — Hệ Thống 6 Bài Tập Đã Hoàn Thành',
          intro: 'Mỗi Cuộn Trúc dưới đây tổng hợp đầy đủ mục tiêu, quy trình thực hiện, bảng dữ liệu, hình ảnh chụp màn hình minh chứng thực tế và đường dẫn mở trực tiếp tệp PDF gốc của từng bài tập từ Bài 1 đến Bài 6.',
          openLabel: 'Khai mở cuộn trúc →',
          rubricTag: 'Hoàn thiện · Có PDF gốc',
        },

        showcase: {
          icon: '🏮',
          kicker: 'PHÁP BẢO CÁC · TRIỂN LÃM SẢN PHẨM NỔI BẬT',
          title: 'Các Sản Phẩm Nội Dung Số & Minh Chứng Tiêu Biểu',
          items: [
            {
              tier: 'BÀI TẬP 5 · FINAL INFOGRAPHIC POSTER',
              title: 'Poster Ngữ Pháp Tiếng Hán: Bổ Ngữ Kết Quả & Bổ Ngữ Khả Năng',
              desc: 'Sản phẩm Infographic học thuật khổ A4 trực quan hóa hệ thống 结果补语 và 可能补语 (V+C vs V+得/不+C), kết hợp ChatGPT-4o, Gemini Advanced, Grok 2 và thiết kế thủ công trên Canva (giảm AI từ 80% xuống 41,5%, sinh viên đóng góp 58,5%).',
              img: 'assets/evidence/b5_img6_1672x941.jpg',
              caption: 'Bài 5 — Hình 6: Sản phẩm cuối Final Infographic Poster trên Canva (AI 41,5% · Sinh viên 58,5%)',
              actionLabel: '📜 Xem báo cáo Bài 5',
              actionType: 'scroll:5',
            },
            {
              tier: 'BÀI TẬP 6 · INFOGRAPHIC ĐẠO ĐỨC AI',
              title: 'Infographic “Sử Dụng AI Có Trách Nhiệm Trong Học Thuật”',
              desc: 'Trực quan hóa Bộ 7 Nguyên Tắc Cá Nhân cùng bảng đối chiếu “Nên dùng AI để” và “Không nên dùng AI để” dành cho sinh viên đại học ngoại ngữ, gắn với Thông tư 49/2026/TT-BGDĐT và định hướng ĐHQGHN – ULIS.',
              img: 'assets/evidence/b6_img6_1529x2048.jpg',
              caption: 'Bài 6 — Hình 5: Infographic 7 nguyên tắc “Sử dụng AI có trách nhiệm trong học thuật”',
              actionLabel: '📜 Xem báo cáo Bài 6',
              actionType: 'scroll:6',
            },
            {
              tier: 'BÀI TẬP 4 · DỰ ÁN NHÓM HSK 1–3',
              title: 'Dự Án “汉语学习之旅 – Hành Trình Khám Phá Tiếng Trung”',
              desc: 'Điều phối nhóm 4 thành viên trong 7 ngày trên Jira (14 nhiệm vụ, 12/14 đúng hạn), WPS Office (17 góp ý), MEGA (8 thư mục, 36 tệp) và Messenger (16 thảo luận, 42 tương tác) tạo bộ học liệu 120 từ vựng, 40 mẫu câu, 8 hội thoại và 10 điểm ngữ pháp.',
              img: 'assets/evidence/b4_img1_1471x674.jpg',
              caption: 'Bài 4 — Minh chứng bảng quản lý công việc Jira (14 nhiệm vụ, 3 cột To Do / In Progress / Done)',
              actionLabel: '📜 Xem báo cáo Bài 4',
              actionType: 'scroll:4',
            },
          ],
        },

        reflection: {
          icon: '🪷',
          kicker: 'PHẦN 3 · TRANG TỔNG KẾT & ĐÁNH GIÁ BẢN THÂN',
          title: 'Tổng Kết Hành Trình Thực Hiện Portfolio Cá Nhân',
          sections: [
            {
              title: '1. Trải nghiệm và cảm nhận',
              body: 'Thực hiện portfolio là một hành trình thú vị và đáng trân trọng đối với em. Từ những bỡ ngỡ ban đầu khi sắp xếp nội dung, em dần biết cách chọn lọc, trình bày và kể câu chuyện học tập của chính mình. Mỗi bài tập không chỉ là một nhiệm vụ cần hoàn thành mà còn là một dấu mốc cho thấy em đã tiến bộ. Em vui vì học thêm được nhiều điều mới, tự tin hơn khi dùng công nghệ và nhận ra rằng sự kiên trì luôn mang lại những thành quả xứng đáng.',
            },
            {
              title: '2. Kiến thức và kỹ năng quan trọng nhất đã học được',
              bullets: [
                'Làm chủ thiết bị (Bài 1): Hiểu rõ chức năng của máy tính, thiết bị ngoại vi và thực hành thành thạo các thao tác quản lý tệp tin, thư mục trên Windows File Explorer (tạo, đổi tên, Copy/Cut, Delete/Shift+Delete và khôi phục từ Recycle Bin).',
                'Khai thác thông tin (Bài 2): Biết tìm kiếm đúng từ khóa trên Google Scholar, Microsoft Academic và các tổ chức quốc tế (IMF, World Bank, Deloitte, PwC, OECD, BIS), kiểm chứng độ tin cậy nguồn tin và trích dẫn chuẩn Harvard Style.',
                'Hiểu và dùng AI (Bài 3): Nắm vững kỹ thuật viết Prompt nâng cao (Role Prompting, Chain-of-Thought, Self-Verification, mô hình Minto SCQA & thang Bloom), xem AI là công cụ hỗ trợ tư duy, luôn kiểm tra lại kết quả và không phụ thuộc.',
                'Giao tiếp, hợp tác số (Bài 4): Ứng xử văn minh, phân công rõ ràng và phối hợp nhóm hiệu quả qua Jira, WPS Office, MEGA và Messenger trong dự án “汉语学习之旅” (HSK 1–3).',
                'Sáng tạo nội dung (Bài 5): Biết biến ý tưởng ngữ pháp trừu tượng (Bổ ngữ kết quả & Bổ ngữ khả năng) thành Poster Infographic rõ ràng, đẹp mắt, kiểm chứng giáo trình và giữ vai trò chủ thể thiết kế (58,5%).',
                'An toàn, liêm chính (Bài 6): Tuân thủ Thông tư 49/2026/TT-BGDĐT, bảo mật thông tin cá nhân, trích dẫn minh bạch theo APA 7, không đạo văn và giữ vững Bộ 7 nguyên tắc cá nhân về sử dụng AI có trách nhiệm.',
              ],
            },
            {
              title: '3. Điều tâm đắc nhất và thách thức đã vượt qua',
              bullets: [
                'Điều tâm đắc: Em thích nhất là portfolio rất đẹp và chỉn chu. Mọi sản phẩm từ 6 bài tập đều được gom về một nơi, bố cục rõ ràng, mang dấu ấn riêng của sinh viên Khoa Ngôn ngữ & Văn hóa Trung Quốc và dễ dàng chia sẻ trực tuyến cũng như xuất bản PDF lưu trữ. Nhìn lại thành quả, em thấy tự hào về công sức của mình.',
                'Thách thức: Em gặp khó khăn khi chọn nội dung tiêu biểu từ 6 báo cáo dày dặn, thiết kế bố cục hài hòa, làm quen với nhiều công cụ mới (Jira, MEGA, Canva, đa mô hình AI) và cân đối thời gian với các môn chuyên ngành khác. Nhờ chia nhỏ công việc, chủ động tìm hiểu, đối chiếu giáo trình và chỉnh sửa nhiều lần, em đã từng bước vượt qua.',
              ],
            },
            {
              title: '4. Động lực cho chặng đường tiếp theo',
              body: 'Portfolio khép lại một chặng học tập đáng nhớ của học phần VNU1001, nhưng đồng thời mở ra động lực mạnh mẽ để em tiếp tục rèn luyện, hướng tới mục tiêu tốt nghiệp loại Giỏi hoặc Xuất sắc và trở thành một giáo viên tiếng Trung vững chuyên môn, giảng dạy sinh động và thành thạo công nghệ.',
            },
          ],
          rubricSummaryTitle: 'Bảng Tự Đối Chiếu Chuẩn Rubric Đánh Giá Dự Án Cá Nhân (8 Tiêu Chí)',
          rubricRows: [
            ['1. Thiết kế & cấu trúc Portfolio (3đ)', 'Mức 4', 'Không gian 3D tương tác Khoa Trung ULIS, đủ 3 trang Giới thiệu – Dự án – Tổng kết, đa phương tiện, 3 ngôn ngữ VI–EN–ZH, Sáng/Tối, nhạc nền & xuất PDF A4.'],
            ['2. NV1: Quản lý tệp và thư mục (1đ)', 'Mức 4', 'Báo cáo 12 bước thực hành Windows File Explorer chi tiết, cấu trúc Thuchanh_nghiemthihongnhung/TaiLieu, phân biệt Copy/Cut & Delete/Shift+Delete kèm ảnh chụp & PDF gốc.'],
            ['3. NV2: Tìm kiếm & đánh giá thông tin (1đ)', 'Mức 4', 'Nghiên cứu chuyển đổi số ngân hàng 2019–2026: vận dụng 6 toán tử nâng cao ("...", AND/OR, site:, filetype:pdf, -, intitle:), 2 sơ đồ/biểu đồ CRAAP, 12 nguồn học thuật & danh mục Harvard Style.'],
            ['4. NV3: Viết Prompt hiệu quả (1đ)', 'Mức 4', 'Thử nghiệm 3 nhiệm vụ × 3 cấp độ trên Gemini Flash-Lite (Dunning-Kruger, Systems Thinking/Cobra Effect, Minto SCQA/Bloom), chấm điểm thực nghiệm 2.60 → 4.84/5.0 & phân tích 4 cơ chế LLM.'],
            ['5. NV4: Hợp tác trực tuyến (1đ)', 'Mức 4', 'Dự án nhóm 7 ngày “汉语学习之旅” trên Jira (14 task), WPS Office, MEGA (8 thư mục, 36 tệp, quy tắc đặt tên chuẩn) & Messenger kèm nhật ký hoạt động và 4 ảnh minh chứng thực tế.'],
            ['6. NV5: Sáng tạo nội dung với AI (1đ)', 'Mức 4', 'Poster Infographic ngữ pháp tiếng Hán (结果补语 · 可能补语) phối hợp ChatGPT-4o, Gemini Advanced, Grok 2 & Canva; giảm tỷ lệ AI từ 80% xuống 41,5% với 6 hình tiến hóa thực tế.'],
            ['7. NV6: AI có trách nhiệm (1đ)', 'Mức 4', 'Phân tích Thông tư 49/2026/TT-BGDĐT & chính sách ĐHQGHN/ULIS/UEH, nhật ký 4 lượt prompt minh bạch trên Google Gemini (AI 20%, APA 7, khớp 100% ảnh chụp), Bộ 7 nguyên tắc cá nhân & Infographic hoàn chỉnh.'],
            ['8. Tổng kết & đánh giá bản thân (1đ)', 'Mức 4', 'Đánh giá chân thực sự trưởng thành qua 6 nhóm kỹ năng số, chỉ rõ điều tâm đắc, thách thức vượt qua và định hướng ứng dụng công nghệ để trở thành giáo viên tiếng Trung.'],
          ],
        },

        contact: {
          icon: '✉',
          kicker: 'TRUYỀN ÂM ĐÌNH · LIÊN HỆ & GÓP Ý',
          title: 'Kết Nối Với Nghiêm Thị Hồng Nhung — Khoa Trung ULIS',
          channelsTitle: 'Thông Tin Sinh Viên & Học Thuật',
          channels: [
            { icon: '👤', label: 'Sinh viên thực hiện', value: 'Nghiêm Thị Hồng Nhung (MSSV: 26041541)' },
            { icon: '🎓', label: 'Lớp / Khóa / Học phần', value: 'QH2026.C4 · QHF1 · Học phần VNU1001' },
            { icon: '🏛', label: 'Đơn vị đào tạo', value: 'Khoa Ngôn ngữ và Văn hóa Trung Quốc · Trường ĐH Ngoại ngữ – ĐHQGHN' },
            { icon: '📧', label: 'Email sinh viên ĐHQGHN', value: '26041541@vnu.edu.vn' },
          ],
          formTitle: 'Phát Truyền Âm Phù (Gửi Nhận Xét / Góp Ý Portfolio)',
          nameLabel: 'Họ tên thầy/cô hoặc bạn học',
          namePlaceholder: 'Ví dụ: Giảng viên VNU1001 / Bạn học cùng lớp...',
          emailLabel: 'Email liên hệ',
          emailPlaceholder: 'name@vnu.edu.vn',
          msgLabel: 'Nội dung nhận xét hoặc trao đổi',
          msgPlaceholder: 'Nhập góp ý cho Portfolio Kỹ thuật số của Hồng Nhung...',
          submitBtn: '✦ Gửi Truyền Âm',
        },
      },
    },

    /* ======================================================================
       ENGLISH TRANSLATION
       ====================================================================== */
    en: {
      pageTitle: 'Hanlin Pavilion — Personal Digital Portfolio of Nghiem Thi Hong Nhung | ULIS – VNU',
      studentName: 'Nghiem Thi Hong Nhung',
      hudSubtitle: 'Chinese Faculty · ULIS – VNU',
      splashGreeting: '✦ WARM GREETINGS TO LECTURERS & PEERS ✦',
      splashMeta: 'Student ID: 26041541 · Class QH2026.C4 / QHF1 · Chinese Language Major',
      splashFaculty: 'Faculty of Chinese Language & Culture · VNU University of Languages & International Studies (ULIS)',
      splashCourse: 'Course: Introduction to Digital Technology & AI Applications (VNU1001)',
      enterBtn: 'ENTER THE HANLIN PAVILION',
      splashHint: 'Click to explore the 3D ULIS Chinese Faculty Realm · 360° Orbit, 3 Languages & Light/Dark Mode',

      navAbout: 'About',
      navSkills: 'Skills',
      navProjects: 'Projects',
      navShowcase: 'Showcase',
      navReflection: 'Summary',
      navContact: 'Contact',

      themeLight: 'Light',
      themeDark: 'Dark',
      exportPdf: 'Export PDF',
      showHud: 'Show UI (H)',
      atmoDawn: 'Golden Dawn',
      atmoNight: 'Starry Night',
      atmoInk: 'Ink Wash',
      resonanceBtn: 'Celestial Resonance',
      dockHints: 'Keys 1–6: Open Sections · Drag: Orbit 3D · Scroll: Zoom · Space: Resonance · H: Hide UI',

      scrollOriginalPdf: 'Original PDF',
      scrollDownload: 'Print / Save PDF',
      scrollClose: 'Roll Up',
      toastResonance: '✦ Celestial Armillary Resonance Activated! (Space)',
      toastAudioOn: '🎵 Now Playing: Love Options — BESTie (연애의 조건)',
      toastAudioOff: '🔇 Paused Love Options Soundtrack',
      musicKicker: 'PORTFOLIO SOUNDTRACK',
      musicTitle: 'Love Options — BESTie (연애의 조건)',
      musicPlay: 'Play / Pause',
      musicUploadBtn: 'Load Local Love Options MP3 (Optional)',
      musicHint: 'Plays our built-in Synth-Piano arrangement of Love Options by default. You may also pick a local MP3 file from your device.',
      toastSent: '✉ Message transmitted! Thank you for sharing your feedback with Hong Nhung.',
      toastPdf: '📄 Preparing formal A4 PDF archive for VNU-ULIS submission...',
      exitInterior: 'Step Outside',
      interiorHint: 'Click any Stone Stele or Upper Wall Board to inspect full details & open its PDF · Drag 360°',
      enterHallBtn: '🚪 Enter Hall (8 Steles)',
      stelePrev: 'Prev Stele',
      steleNext: 'Next Stele',
      toastEnterHall: '🏛 Entering the 3D Interior Exhibition Hall...',
      toastClickBuilding: '💡 Tip: Click directly on any 3D pavilion to zoom inside its exhibition hall!',
      interiorHalls: {
        mainHall: 'Inside Hanlin Hall · Nghiem Thi Hong Nhung Profile & Skills',
        library: 'Inside Scripture Pagoda · 6 Completed VNU1001 Assignments',
        showcase: 'Inside Artifact Hall · Infographics & Digital Creations',
        reflection: 'Inside Moon Pavilion · Summary & Self-Reflection',
        contact: 'Inside Messenger Pavilion · ULIS Contact Wall',
      },

      hotspots: {
        gate: 'VNU Hanoi Archway',
        mainHall: 'Main Hall · About & Student Profile',
        library: 'Scripture Pavilion · 6 VNU1001 Assignments',
        showcase: 'Artifact Hall · Digital & AI Products',
        reflection: 'Moon Pavilion · Conclusion & Reflection',
        contact: 'Messenger Pavilion · Contact',
      },

      landmarks: {
        gate: {
          emblem: '門',
          kicker: 'GRAND ARCHWAY · VIETNAM NATIONAL UNIVERSITY, HANOI (VNU)',
          title: 'Welcome to the Personal Portfolio of Nghiem Thi Hong Nhung',
          desc: 'Step through the classical archway into my digital learning archive for Introduction to Digital Technology & AI Applications at ULIS – VNU.',
          actions: [
            { label: '🏛 Visit Hanlin Hall (ULIS)', type: 'focus', target: 'mainHall', primary: true },
            { label: '📜 Open 6 Assignments', type: 'panel', target: 'projects' },
          ],
        },
        mainHall: {
          emblem: '中',
          kicker: 'MAIN HALL · FACULTY OF CHINESE LANGUAGE & CULTURE (BUILDING A5)',
          title: 'Hanlin Pavilion — Nghiem Thi Hong Nhung · Chinese Language Major',
          desc: 'Student of Class QH2026.C4 / QHF1 (ID: 26041541) at ULIS – VNU Hanoi, aspiring to become a tech-savvy, inspiring Chinese language teacher.',
          actions: [
            { label: '👤 About Me', type: 'panel', target: 'about', primary: true },
            { label: '📜 Projects Page (6 Tasks)', type: 'panel', target: 'projects' },
          ],
        },
        library: {
          emblem: '經',
          kicker: 'SCRIPTURE PAVILION · VNU1001 PROJECTS ARCHIVE',
          title: 'Scroll Repository — 6 Completed Practice Assignments',
          desc: 'Houses all 6 completed reports from Task 1 (Windows File Explorer) through Task 6 (Responsible AI), complete with real screenshots, tables, and original PDF links.',
          actions: [
            { label: '📜 Browse 6 Scrolls', type: 'panel', target: 'projects', primary: true },
            { label: '📄 Export Full PDF', type: 'pdf' },
          ],
        },
        showcase: {
          emblem: '寶',
          kicker: 'ARTIFACT PAVILION · DIGITAL PRODUCTS & AI EVIDENCE',
          title: 'Academic Infographics & Online Team Deliverables',
          desc: 'Features the Chinese Grammar Infographic Poster (Task 5), the 7 Principles of Responsible AI Infographic (Task 6), and the 汉语学习之旅 collaborative project (Task 4).',
          actions: [
            { label: '🏮 View Exhibition', type: 'panel', target: 'showcase', primary: true },
            { label: '☯ View Skills', type: 'panel', target: 'skills' },
          ],
        },
        reflection: {
          emblem: '蓮',
          kicker: 'MOON PAVILION · CONCLUSION & SELF-EVALUATION',
          title: 'Growth, Takeaways & Becoming a Tech-Empowered Chinese Teacher',
          desc: 'Reflections on creating this portfolio, the 6 core digital skill clusters mastered, proudest highlights, and challenges overcome.',
          actions: [
            { label: '🪷 Read Conclusion', type: 'panel', target: 'reflection', primary: true },
          ],
        },
        contact: {
          emblem: '音',
          kicker: 'MESSENGER PAVILION · ACADEMIC CONTACT',
          title: 'Connect & Portfolio Feedback',
          desc: 'Reach out via VNU student email or share feedback directly with Nghiem Thi Hong Nhung at ULIS Chinese Faculty.',
          actions: [
            { label: '✉ Open Contact Form', type: 'panel', target: 'contact', primary: true },
          ],
        },
      },

      panels: {
        about: {
          icon: '🏛',
          kicker: 'PART 1 · ABOUT ME',
          title: 'Introduction — Nghiem Thi Hong Nhung',
          role: 'Chinese Language Undergraduate · Class QH2026.C4 / QHF1',
          facultyLine: 'Faculty of Chinese Language & Culture · University of Languages & International Studies – VNU Hanoi',
          bio: 'I love languages, the arts, and active pursuits. Books, music, and cinema broaden my horizons, while badminton builds resilience and agility. Through the VNU1001 course “Introduction to Digital Technology & AI Applications”, I built this Digital Portfolio to present all 6 completed assignments, chronicle my academic growth, and prepare technological skills for my aspiration to become a Chinese language teacher.',
          badges: ['ID: 26041541', 'Class QH2026.C4 · QHF1', 'Course: VNU1001', 'Goal: Chinese Language Teacher'],
          hobbiesTitle: '🏸 Personal Interests & Energy',
          hobbies: [
            'Reading books, listening to music, and watching films — expanding cultural insight and linguistic sensitivity.',
            'Singing, dancing, and learning foreign languages — nurturing confidence and expressive communication.',
            'Playing sports, especially badminton — training endurance, quick reflexes, and discipline.',
          ],
          goalsTitle: '🎯 Learning Objectives & Career Direction',
          goals: [
            'Academic Goals: Master core Chinese linguistics knowledge and all four skills (listening, speaking, reading, writing); strengthen digital literacy; earn high grades and graduate with Very Good or Excellent honors.',
            'Career Direction: Become a Chinese language teacher with solid expertise, engaging pedagogy, and effective integration of technology to inspire learners.',
          ],
          portfolioGoalTitle: '📜 Objectives of This Personal Portfolio',
          portfolioGoals: [
            'Demonstrate the digital competencies acquired and applied across all 6 VNU1001 assignments.',
            'Organize personal academic artifacts systematically for effortless access, verification, and sharing.',
            'Document my learning progression to support ongoing self-assessment and continuous improvement.',
            'Build a structured academic dossier supporting my future Chinese-teaching career.',
          ],
          facultyBannerTitle: 'Faculty of Chinese Language & Culture — ULIS · VNU Hanoi (1955 – Present)',
          facultyBannerDesc: 'Established in 1955 at ULIS – VNU Hanoi (Floor 3, Building A5, No. 2 Pham Van Dong, Cau Giay, Hanoi), the Faculty is my academic home for mastering Chinese language, culture, and modern educational technology.',
        },

        skills: {
          icon: '☯',
          kicker: 'DIGITAL COMPETENCIES · VNU1001',
          title: 'Practiced Knowledge, Digital Skills & Toolchain',
          groups: [
            {
              title: '💻 Device Mastery & Academic Information Literacy',
              bars: [
                { name: 'File & Folder Management (Windows File Explorer, MEGA)', pct: 95 },
                { name: 'Academic Search (Google Scholar, Microsoft Academic, OECD/IMF)', pct: 92 },
                { name: 'Source Credibility Evaluation & Harvard / APA 7 Citations', pct: 94 },
              ],
              desc: 'Proficient in structured file operations, Copy/Cut vs. Delete/Shift+Delete workflows, multi-database academic search, and formal reliability assessment.',
            },
            {
              title: '🤖 Prompt Engineering & Responsible AI',
              bars: [
                { name: 'Advanced Prompting (Role, CoT, Self-Verification, Minto SCQA)', pct: 96 },
                { name: 'Multi-AI Infographic Creation (ChatGPT-4o · Gemini · Grok 2)', pct: 93 },
                { name: 'Academic Integrity (Circular 49/2026/TT-BGDĐT · 7 Principles)', pct: 98 },
              ],
              desc: 'Achieved 4.84/5.0 experimental quality in Task 3, reduced AI contribution from 80% to 41.5% in Task 5, and maintained 80% authorship while using Google Gemini as a transparent advisor in Task 6.',
            },
            {
              title: '🤝 Online Team Collaboration & Chinese Pedagogy',
              bars: [
                { name: 'Team Coordination (Jira · WPS Office · MEGA · Messenger)', pct: 94 },
                { name: 'Hanzi – Pinyin – Tone QA & Bilingual Glossary (HSK 1–3)', pct: 91 },
                { name: 'Modern Chinese Grammar Visualization (Resultative & Potential)', pct: 92 },
              ],
              desc: 'Coordinated a 4-member team to produce the “汉语学习之旅” HSK 1–3 package (120 words, 40 patterns, 8 dialogues, 10 grammar points) and designed an A4 grammar poster on Canva.',
            },
            {
              title: '🛠 Verified Toolchain Across All 6 Assignments',
              chips: [
                'Windows File Explorer', 'Google Scholar', 'Microsoft Academic', 'Gemini Flash-Lite',
                'Gemini Advanced', 'ChatGPT-4o', 'Grok 2', 'Claude', 'Canva',
                'Jira', 'WPS Office', 'MEGA Cloud', 'Messenger', 'Harvard & APA 7th'
              ],
              desc: 'Every listed tool is backed by authentic assignment evidence, metrics, and critical pros/cons evaluation.',
            },
          ],
        },

        projects: {
          icon: '📜',
          kicker: 'PART 2 · PROJECTS PAGE (6 COMPLETED VNU1001 TASKS)',
          title: 'Scripture Pavilion — Complete Archive of 6 Assignments',
          intro: 'Click any scroll below to unroll the complete report—including objectives, methodology, data tables, authentic screenshots extracted from my submissions, and direct links to the original PDF files.',
          openLabel: 'Unroll Scroll →',
          rubricTag: 'Complete · Original PDF Included',
        },

        showcase: {
          icon: '🏮',
          kicker: 'ARTIFACT PAVILION · FEATURED DIGITAL PRODUCTS',
          title: 'Flagship Infographics & Collaborative Deliverables',
          items: [
            {
              tier: 'TASK 5 · FINAL INFOGRAPHIC POSTER',
              title: 'Chinese Grammar Poster: Resultative & Potential Complements',
              desc: 'Vertical A4 academic infographic visualizing 结果补语 and 可能补语 (V+C vs V+得/不+C), coordinating ChatGPT-4o, Gemini Advanced, Grok 2, and manual Canva design (reducing AI share from 80% to 41.5%, student authorship 58.5%).',
              img: 'assets/evidence/b5_img6_1672x941.jpg',
              caption: 'Task 5 — Figure 6: Final Infographic Poster on Canva (AI 41.5% · Student 58.5%)',
              actionLabel: '📜 Open Task 5 Report',
              actionType: 'scroll:5',
            },
            {
              tier: 'TASK 6 · RESPONSIBLE AI INFOGRAPHIC',
              title: 'Infographic “Responsible Use of AI in Academia”',
              desc: 'Visualizes my 7 Personal Principles alongside a “Should Use AI For” vs. “Should Not Use AI For” guide tailored for foreign-language undergraduates, aligned with Circular 49/2026/TT-BGDĐT and VNU-ULIS policies.',
              img: 'assets/evidence/b6_img6_1529x2048.jpg',
              caption: 'Task 6 — Figure 5: 7-Principle Infographic “Responsible Use of AI in Academia”',
              actionLabel: '📜 Open Task 6 Report',
              actionType: 'scroll:6',
            },
            {
              tier: 'TASK 4 · HSK 1–3 TEAM PROJECT',
              title: 'Collaborative Project “汉语学习之旅 – Chinese Learning Journey”',
              desc: '7-day team coordination using Jira (14 tasks, 12/14 on time), WPS Office (17 review comments), MEGA (8 folders, 36 files), and Messenger (16 discussions, 42 interactions) delivering 120 vocabulary items, 40 patterns, 8 dialogues, and 10 grammar topics.',
              img: 'assets/evidence/b4_img1_1471x674.jpg',
              caption: 'Task 4 — Real Jira Board evidence (14 tasks across To Do / In Progress / Done)',
              actionLabel: '📜 Open Task 4 Report',
              actionType: 'scroll:4',
            },
          ],
        },

        reflection: {
          icon: '🪷',
          kicker: 'PART 3 · CONCLUSION & SELF-REFLECTION',
          title: 'Summary of My Personal Digital Portfolio Journey',
          sections: [
            {
              title: '1. Experience and Personal Reflections',
              body: 'Building this portfolio has been an exciting and deeply meaningful journey for me. Starting from initial hesitation about how to organize everything, I gradually learned to curate, structure, and tell my own learning story. Each assignment is not merely a task to complete but a milestone proving my growth. I am grateful to have learned so much, gained confidence using technology, and realized that persistence always yields worthy rewards.',
            },
            {
              title: '2. Most Important Knowledge and Skills Gained',
              bullets: [
                'Device Mastery (Task 1): Understanding computer & peripheral functions and fluently managing files/folders in Windows File Explorer (create, rename, Copy/Cut, Delete/Shift+Delete, and Recycle Bin recovery).',
                'Information Literacy (Task 2): Crafting targeted academic searches across Google Scholar, Microsoft Academic, IMF, World Bank, Deloitte, PwC, OECD, and BIS, verifying reliability, and citing in Harvard Style.',
                'Understanding & Using AI (Task 3): Mastering Role Prompting, Chain-of-Thought, Self-Verification, Minto SCQA, and Bloom’s Taxonomy—treating AI as an assistant while always verifying outputs independently.',
                'Digital Communication & Collaboration (Task 4): Practicing respectful online etiquette, clear delegation, and multi-tool teamwork across Jira, WPS Office, MEGA, and Messenger in “汉语学习之旅”.',
                'Digital Content Creation (Task 5): Turning abstract Chinese grammar rules (Resultative & Potential Complements) into clear, attractive infographics while preserving human verification and authorship (58.5%).',
                'Safety & Academic Integrity (Task 6): Protecting personal privacy, complying with Circular 49/2026/TT-BGDĐT, citing transparently in APA 7, avoiding plagiarism, and upholding 7 personal AI ethics principles.',
              ],
            },
            {
              title: '3. Proudest Highlights and Challenges Overcome',
              bullets: [
                'Proudest Highlight: How cohesive, polished, and distinctive this portfolio has become—gathering all 6 deliverables in one clear, shareable, print-ready space carrying my personal mark as a ULIS Chinese Language student.',
                'Challenges Overcome: Selecting representative content, designing balanced layouts, learning multiple new tools (Jira, MEGA, Canva, multi-LLM workflows), and balancing coursework deadlines. By breaking tasks into steps, researching proactively, and iterating carefully, I overcame each hurdle.',
              ],
            },
            {
              title: '4. Looking Forward',
              body: 'This portfolio closes a memorable learning chapter while igniting my motivation to keep growing toward graduating with honors and becoming a Chinese language teacher who combines strong subject mastery with modern educational technology.',
            },
          ],
          rubricSummaryTitle: 'Self-Assessment Against Course Rubric (All 8 Criteria)',
          rubricRows: [
            ['1. Portfolio Design & Structure (3 pts)', 'Level 4', 'Interactive 3D ULIS Chinese Faculty realm, full About / Projects / Summary pages, multimedia lightbox, VI–EN–ZH, Light/Dark, ballad audio & A4 PDF export.'],
            ['2. Task 1: File & Folder Management (1 pt)', 'Level 4', '12-step Windows File Explorer report, Thuchanh_nghiemthihongnhung/TaiLieu structure, Copy/Cut & Delete/Shift+Delete comparison + real screenshots & PDF.'],
            ['3. Task 2: Academic Search & Evaluation (1 pt)', 'Level 4', 'Digital banking transformation (2019–2026): 6 advanced operators ("...", AND/OR, site:, filetype:pdf, -, intitle:), 2 CRAAP/strategy visuals, 12 vetted sources & Harvard bibliography.'],
            ['4. Task 3: Effective Prompting (1 pt)', 'Level 4', '3 tasks × 3 tiers on Gemini Flash-Lite (Dunning-Kruger, Systems Thinking/Cobra Effect, Minto SCQA/Bloom), quantitative scoring 2.60 → 4.84/5.0 & 4 LLM mechanisms.'],
            ['5. Task 4: Online Collaboration (1 pt)', 'Level 4', '7-day “汉语学习之旅” team project using Jira (14 tasks), WPS Office, MEGA (8 folders, 36 files, naming rules) & Messenger + 7-day log & 4 screenshots.'],
            ['6. Task 5: Generative AI Content (1 pt)', 'Level 4', 'Chinese grammar infographic poster (结果补语 · 可能补语) coordinating ChatGPT-4o, Gemini Advanced, Grok 2 & Canva; AI reduced from 80% to 41.5% with 6 evolution screenshots.'],
            ['7. Task 6: Responsible AI (1 pt)', 'Level 4', 'Circular 49/2026/TT-BGDĐT & VNU/ULIS/UEH policy comparison, 4-turn transparent Google Gemini log aligned 100% with screenshots (20% AI, APA 7), 7 personal principles & infographic.'],
            ['8. Summary & Self-Evaluation (1 pt)', 'Level 4', 'Authentic reflection on 6 digital skill pillars, proudest highlights, challenges overcome, and roadmap toward becoming a tech-savvy Chinese teacher.'],
          ],
        },

        contact: {
          icon: '✉',
          kicker: 'MESSENGER PAVILION · CONTACT & FEEDBACK',
          title: 'Connect With Nghiem Thi Hong Nhung — ULIS Chinese Faculty',
          channelsTitle: 'Student & Academic Details',
          channels: [
            { icon: '👤', label: 'Student', value: 'Nghiem Thi Hong Nhung (ID: 26041541)' },
            { icon: '🎓', label: 'Class / Course', value: 'QH2026.C4 · QHF1 · Course VNU1001' },
            { icon: '🏛', label: 'Faculty & University', value: 'Faculty of Chinese Language & Culture · ULIS – VNU Hanoi' },
            { icon: '📧', label: 'VNU Student Email', value: '26041541@vnu.edu.vn' },
          ],
          formTitle: 'Send a Message / Portfolio Feedback',
          nameLabel: 'Your Name',
          namePlaceholder: 'e.g., VNU1001 Lecturer / Classmate...',
          emailLabel: 'Contact Email',
          emailPlaceholder: 'name@vnu.edu.vn',
          msgLabel: 'Feedback or Inquiry',
          msgPlaceholder: 'Share your comments or suggestions for Hong Nhung’s Portfolio...',
          submitBtn: '✦ Transmit Message',
        },
      },
    },

    /* ======================================================================
       CHINESE (SIMPLIFIED) TRANSLATION
       ====================================================================== */
    zh: {
      pageTitle: '文献翰林阁 — 严氏红绒个人数字作品集 | 河内国家大学下属外国语大学 · 中国语言文化系',
      studentName: '严氏红绒',
      hudSubtitle: '中文系 · ULIS – VNU',
      splashGreeting: '✦ 敬致各位老师与同学 ✦',
      splashMeta: '学号：26041541 · 班级：QH2026.C4 / QHF1 · 汉语专业',
      splashFaculty: '中国语言文化系 · 河内国家大学下属外国语大学（ULIS – VNU）',
      splashCourse: '课程：《数字技术导论与人工智能应用》（VNU1001）',
      enterBtn: '启封汉文阁',
      splashHint: '点击步入河内外国语大学中文系3D数字殿堂 · 支持360°漫游、越英中三语及明暗模式',

      navAbout: '个人简介',
      navSkills: '技能图谱',
      navProjects: '项目作业',
      navShowcase: '成果法宝',
      navReflection: '学习总结',
      navContact: '传音联系',

      themeLight: '浅色',
      themeDark: '深色',
      exportPdf: '导出PDF',
      showHud: '显示界面 (H)',
      atmoDawn: '晨曦',
      atmoNight: '星夜',
      atmoInk: '水墨',
      resonanceBtn: '浑天星阵共鸣',
      dockHints: '按键 1–6：切换栏目 · 拖拽：3D旋转 · 滚轮：缩放 · Space：星阵共鸣 · H：隐藏界面',

      scrollOriginalPdf: '原始PDF',
      scrollDownload: '打印 / 保存PDF',
      scrollClose: '收起卷轴',
      toastResonance: '✦ 浑天星阵已共鸣！（快捷键 Space）',
      toastAudioOn: '🎵 正在播放：《Love Options》（BESTie · 연애의 조건）',
      toastAudioOff: '🔇 已暂停背景音乐《Love Options》',
      musicKicker: '作品集背景音乐',
      musicTitle: 'Love Options — BESTie (연애의 조건)',
      musicPlay: '播放 / 暂停',
      musicUploadBtn: '选择本地 Love Options MP3 文件',
      musicHint: '默认播放内置轻快合成钢琴版《Love Options》，也可自行选取本地 MP3 原曲播放。',
      toastSent: '✉ 传音已送达！感谢老师与同学对红绒作品集的宝贵建议。',
      toastPdf: '📄 正在生成符合河内国家大学归档标准的A4 PDF作品集...',
      exitInterior: '走出殿外',
      interiorHint: '点击殿内任意石碑或展壁即可查阅详情并在线打开PDF · 拖拽360°环视',
      enterHallBtn: '🚪 步入殿内（8座展碑）',
      stelePrev: '上一石碑',
      steleNext: '下一石碑',
      toastEnterHall: '🏛 正在步入殿内石碑与展壁空间...',
      toastClickBuilding: '💡 提示：可直接点击任意3D建筑步入殿内参观！',
      interiorHalls: {
        mainHall: '汉文阁内殿 · 严氏红绒简介与技能图谱',
        library: '藏经阁内殿 · 六项VNU1001实践作业',
        showcase: '法宝阁内殿 · 信息图与数字成果展',
        reflection: '望月台内殿 · 学习总结与自我评价',
        contact: '传音亭内殿 · ULIS中文系学术联系墙',
      },

      hotspots: {
        gate: '河内国家大学牌坊 · VNU',
        mainHall: '汉文阁 · 个人简介与目标',
        library: '藏经阁 · 6项课程作业',
        showcase: '法宝阁 · 信息图与成果',
        reflection: '望月台 · 总结与反思',
        contact: '传音亭 · 联系方式',
      },

      landmarks: {
        gate: {
          emblem: '門',
          kicker: '文献牌坊 · 河内国家大学（VNU）',
          title: '欢迎步入严氏红绒个人数字作品集',
          desc: '穿过文献牌坊，走进河内外国语大学中国语言文化系学子的《数字技术导论与人工智能应用》（VNU1001）学习成果空间。',
          actions: [
            { label: '🏛 步入汉文阁（ULIS）', type: 'focus', target: 'mainHall', primary: true },
            { label: '📜 浏览6项作业', type: 'panel', target: 'projects' },
          ],
        },
        mainHall: {
          emblem: '中',
          kicker: '正殿 · 中国语言文化系（A5楼）',
          title: '汉文阁 — 严氏红绒 · 汉语专业本科生',
          desc: '河内外国语大学 QH2026.C4 / QHF1 班学生（学号 26041541），立志成为专业扎实、善用科技启发学生的优秀汉语教师。',
          actions: [
            { label: '👤 个人简介', type: 'panel', target: 'about', primary: true },
            { label: '📜 项目作业（6项）', type: 'panel', target: 'projects' },
          ],
        },
        library: {
          emblem: '經',
          kicker: '藏经阁 · VNU1001 作业典藏',
          title: '卷轴库 — 六项完整实践作业报告',
          desc: '系统汇集第1至第6项作业完整报告、真实操作截图、定量评估表格及原始PDF文件链接。',
          actions: [
            { label: '📜 打开项目作业', type: 'panel', target: 'projects', primary: true },
            { label: '📄 导出完整PDF', type: 'pdf' },
          ],
        },
        showcase: {
          emblem: '寶',
          kicker: '法宝阁 · 数字内容与AI成果展',
          title: '学术信息图海报与在线协作成果',
          desc: '集中展示《现代汉语结果补语与可能补语》信息图海报（作业五）、《学术场景负责任使用AI七大原则》信息图（作业六）及“汉语学习之旅”团队项目（作业四）。',
          actions: [
            { label: '🏮 参观成果展', type: 'panel', target: 'showcase', primary: true },
            { label: '☯ 查看技能图谱', type: 'panel', target: 'skills' },
          ],
        },
        reflection: {
          emblem: '蓮',
          kicker: '望月台 · 总结与自我评价',
          title: '数字素养成长与汉语教师梦想',
          desc: '回望作品集构建历程，凝练六大核心数字能力、最满意的收获与攻克挑战的经验。',
          actions: [
            { label: '🪷 阅读学习总结', type: 'panel', target: 'reflection', primary: true },
          ],
        },
        contact: {
          emblem: '音',
          kicker: '传音亭 · 学术交流联系',
          title: '联系严氏红绒 · 作品集意见反馈',
          desc: '欢迎老师与同学通过VNU校园邮箱或留言表单交流指导。',
          actions: [
            { label: '✉ 打开联系表单', type: 'panel', target: 'contact', primary: true },
          ],
        },
      },

      panels: {
        about: {
          icon: '🏛',
          kicker: '第一部分 · 个人简介',
          title: '走近我 — 严氏红绒',
          role: '汉语专业本科生 · QH2026.C4 / QHF1 班',
          facultyLine: '中国语言文化系 · 河内国家大学下属外国语大学（ULIS – VNU）',
          bio: '我热爱语言、艺术与充满活力的运动。阅读、音乐和电影帮助我拓宽视野，而羽毛球则锤炼了我的耐力与敏捷。通过《数字技术导论与人工智能应用》（VNU1001）课程，我精心打造本个人数字作品集，系统沉淀六项实践成果，记录成长轨迹，为未来成为一名善用现代教育技术的汉语教师奠定坚实基础。',
          badges: ['学号：26041541', '班级：QH2026.C4 · QHF1', '课程：VNU1001', '发展方向：汉语教师'],
          hobbiesTitle: '🏸 个人爱好与活力源泉',
          hobbies: [
            '阅读、听音乐、看电影——拓展知识视野与跨文化感受力。',
            '唱歌、跳舞、学习外语——涵养艺术气质与生动表达力。',
            '热爱体育运动，尤其是羽毛球——磨砺坚韧耐力与敏捷反应。',
          ],
          goalsTitle: '🎯 学习目标与发展规划',
          goals: [
            '学习目标：扎实掌握专业知识，熟练运用汉语听、说、读、写四项技能；不断提升数字素养；争取优异成绩，以优良或优秀等级毕业。',
            '发展方向：成为一名专业功底深厚、教学方法生动、善用数字科技激发学习热情的汉语教师。',
          ],
          portfolioGoalTitle: '📜 本数字作品集的目标',
          portfolioGoals: [
            '全面展示在课程中所学并实际运用的各项数字技能。',
            '科学归档个人学习成果，便于随时查阅、溯源与分享。',
            '记录阶段性成长历程，促进自我评估与持续精进。',
            '构建系统化学习档案，服务未来汉语教学职业发展。',
          ],
          facultyBannerTitle: '中国语言文化系 — 河内国家大学下属外国语大学（1955 – 至今）',
          facultyBannerDesc: '始建于1955年（河内市纸桥郡范文同路2号A5楼三层），中文系是我锤炼汉语专业功底、涵养中华文化底蕴与掌握数字技术的学术摇篮。',
        },

        skills: {
          icon: '☯',
          kicker: '数字技能图谱 · VNU1001',
          title: '核心知识技能与实战工具体系',
          groups: [
            {
              title: '💻 设备管理与学术信息检索',
              bars: [
                { name: '文件与目录管理（Windows File Explorer · MEGA）', pct: 95 },
                { name: '学术文献检索（Google Scholar · Microsoft Academic · OECD/IMF）', pct: 92 },
                { name: '信息源可信度评估与 Harvard / APA 7 规范引用', pct: 94 },
              ],
              desc: '熟练掌握文件操作、区分复制/剪切与常规删除/永久删除，能够跨数据库检索高质量学术文献并开展系统可信度评估。',
            },
            {
              title: '🤖 提示词工程与负责任使用AI',
              bars: [
                { name: '进阶提示词设计（角色设定 · 思维链 · 自检 · Minto SCQA）', pct: 96 },
                { name: '多AI协同创作信息图（ChatGPT-4o · Gemini · Grok 2）', pct: 93 },
                { name: '学术诚信规范（第49/2026号通告 · 个人七大原则）', pct: 98 },
              ],
              desc: '在作业三实测中进阶提示词达 4.84/5.0 高分；在作业五将AI贡献度从80%降至41.5%；在作业六以Google Gemini为透明学术顾问保持80%独立创作。',
            },
            {
              title: '🤝 在线团队协作与汉语教学应用',
              bars: [
                { name: '多工具项目统筹（Jira · WPS Office · MEGA · Messenger）', pct: 94 },
                { name: '汉字—拼音—声调交叉核验与HSK 1–3教学资料编撰', pct: 91 },
                { name: '现代汉语语法可视化（结果补语与可能补语）', pct: 92 },
              ],
              desc: '担任协调员带领4人小组在7天内完成《汉语学习之旅》初阶教材包，并在Canva上完成汉语补语系统信息图设计。',
            },
            {
              title: '🛠 六项作业实证工具生态',
              chips: [
                'Windows File Explorer', 'Google Scholar', 'Microsoft Academic', 'Gemini Flash-Lite',
                'Gemini Advanced', 'ChatGPT-4o', 'Grok 2', 'Claude', 'Canva',
                'Jira', 'WPS Office', 'MEGA Cloud', 'Messenger', 'Harvard & APA 7th'
              ],
              desc: '每项工具均配有真实实践数据、截图实证与优缺点客观评析。',
            },
          ],
        },

        projects: {
          icon: '📜',
          kicker: '第二部分 · 项目页面（6项VNU1001实践作业）',
          title: '藏经阁 — 六项完整作业成果汇编',
          intro: '点击下方任意卷轴即可展开完整作业报告，查阅目标、实施步骤、核心数据表格、真实操作截图以及原始PDF报告直达链接。',
          openLabel: '展开卷轴 →',
          rubricTag: '已完成 · 附原始PDF',
        },

        showcase: {
          icon: '🏮',
          kicker: '法宝阁 · 精选数字作品展',
          title: '代表性信息图海报与团队实践成果',
          items: [
            {
              tier: '作业五 · 最终信息图海报',
              title: '现代汉语语法信息图：结果补语与可能补语',
              desc: '竖版A4学术信息图，直观呈现结果补语（V+C）与可能补语（V+得/不+C），协同ChatGPT-4o、Gemini Advanced、Grok 2与Canva手工精修，将AI占比由80%降至41.5%（学生主导58.5%）。',
              img: 'assets/evidence/b5_img6_1672x941.jpg',
              caption: '作业五 — 图6：Canva最终学术信息图海报（AI 41.5% · 学生 58.5%）',
              actionLabel: '📜 查看作业五报告',
              actionType: 'scroll:5',
            },
            {
              tier: '作业六 · 负责任使用AI信息图',
              title: '信息图《学术场景中负责任地使用AI》',
              desc: '可视化呈现个人七大AI使用原则及“应该用AI做什么/不应该用AI做什么”对照清单，紧扣越南教育部第49/2026号通告与河内国家大学学术诚信指引。',
              img: 'assets/evidence/b6_img6_1529x2048.jpg',
              caption: '作业六 — 图5：《学术中负责任使用AI》七大原则信息图',
              actionLabel: '📜 查看作业六报告',
              actionType: 'scroll:6',
            },
            {
              tier: '作业四 · HSK 1–3 团队项目',
              title: '团队项目《汉语学习之旅》在线协作实景',
              desc: '7天统筹4人团队使用Jira（14项任务，12/14按期完成）、WPS Office（17条审校批注）、MEGA（8目录36文件）及Messenger完成120词、40句型、8段对话与10个语法点。',
              img: 'assets/evidence/b4_img1_1471x674.jpg',
              caption: '作业四 — Jira项目看板真实截图（14项任务 · 三栏进度追踪）',
              actionLabel: '📜 查看作业四报告',
              actionType: 'scroll:4',
            },
          ],
        },

        reflection: {
          icon: '🪷',
          kicker: '第三部分 · 总结与自我评价',
          title: '个人数字作品集建设总结与反思',
          sections: [
            {
              title: '1. 实践体验与个人感悟',
              body: '构建个人作品集对我而言是一段充满乐趣且弥足珍贵的旅程。从最初整理内容时的生疏与迷茫，我逐渐学会了如何精选材料、清晰呈现并讲述自己的学习故事。每一项作业不仅是一项需要完成的任务，更是见证我不断进步的里程碑。我很高兴学到了许多新知，运用科技更加自信，也深刻体会到坚持不懈终会收获值得骄傲的成果。',
            },
            {
              title: '2. 收获最重要的知识与技能',
              bullets: [
                '驾驭设备（作业一）：理解计算机与外设功能，熟练使用Windows File Explorer进行文件目录创建、重命名、复制/剪切、删除与回收站恢复。',
                '信息检索与评估（作业二）：精准提炼关键词，在Google Scholar、Microsoft Academic及权威国际机构报告中核验信源并按Harvard格式规范引用。',
                '理解并善用AI（作业三）：掌握角色设定、思维链、自检机制与Minto SCQA框架，将AI视为辅助工具，始终独立核查而不盲目依赖。',
                '数字沟通与协作（作业四）：文明开展线上沟通，在《汉语学习之旅》项目中统筹Jira、WPS Office、MEGA与Messenger高效分工协作。',
                '数字内容创作（作业五）：将抽象的汉语补语语法转化为清晰美观的A4学术信息图，坚持教材核校与学生主导设计（58.5%）。',
                '安全与学术诚信（作业六）：保护个人隐私，遵循第49/2026号通告，按APA 7透明声明AI使用情况，严守个人七大AI伦理原则。',
              ],
            },
            {
              title: '3. 最满意的亮点与克服的挑战',
              bullets: [
                '最满意之处：作品集精致美观、条理清晰。六项作业成果齐聚一堂，版面考究、彰显ULIS中文系学子独特风采，并支持在线分享与A4 PDF归档。回望成果，我为自己的努力倍感自豪。',
                '克服的挑战：面对筛选典型素材、打磨和谐版式、熟悉多项新工具（Jira、MEGA、Canva、多模型AI）以及平衡多门课程时间等难题，我通过拆分任务、主动钻研与反复打磨逐一化解。',
              ],
            },
            {
              title: '4. 面向未来的前行动力',
              body: '作品集为这一阶段的学习画上圆满句点，更为我注入持续精进的动力——激励我不断历练，朝着专业扎实、善用科技的优秀汉语教师梦想稳步迈进。',
            },
          ],
          rubricSummaryTitle: '课程评分标准（Rubric 八大维度）自我对标',
          rubricRows: [
            ['1. 作品集设计与结构（3分）', '四级', '3D交互式ULIS中文系殿堂，涵盖简介—项目—总结三大模块，支持三语切换、明暗主题、音乐播放与A4 PDF导出。'],
            ['2. 任务一：文件与目录管理（1分）', '四级', 'Windows File Explorer 12步实操报告、规范目录结构、复制/剪切与删除机制对比，附真实截图与原PDF。'],
            ['3. 任务二：学术检索与评估（1分）', '四级', '2019–2026商业银行数字化转型调研：灵活运用6大高级算子（""、AND/OR、site:、filetype:pdf、-、intitle:）、2张CRAAP可视化图、12篇文献及Harvard参考文献。'],
            ['4. 任务三：高效提示词编写（1分）', '四级', 'Gemini Flash-Lite三任务×三层级实证对比（Dunning-Kruger、系统思维、Minto SCQA），定量评分2.60→4.84/5.0。'],
            ['5. 任务四：在线团队协作（1分）', '四级', '7天《汉语学习之旅》团队项目，联动Jira、WPS、MEGA（8目录36文件）与Messenger，附7日日志与4张实景截图。'],
            ['6. 任务五：AI辅助内容创作（1分）', '四级', '协同ChatGPT-4o、Gemini、Grok 2与Canva制作汉语补语信息图，AI占比由80%降至41.5%，附6张迭代截图。'],
            ['7. 任务六：负责任使用AI（1分）', '四级', '解析第49/2026号通告与高校政策、4轮Google Gemini透明交互日志（AI占20%，APA 7与截图完全一致）、个人七大原则及完整信息图。'],
            ['8. 总结与自我评价（1分）', '四级', '深度总结六大数字能力成长、亮点与挑战，明确将技术融入未来汉语教学的清晰规划。'],
          ],
        },

        contact: {
          icon: '✉',
          kicker: '传音亭 · 联系方式与反馈',
          title: '联系严氏红绒 — ULIS 中国语言文化系',
          channelsTitle: '学生与学术信息',
          channels: [
            { icon: '👤', label: '学生姓名', value: '严氏红绒（Nghiêm Thị Hồng Nhung · 学号 26041541）' },
            { icon: '🎓', label: '班级 / 课程', value: 'QH2026.C4 · QHF1 · 课程 VNU1001' },
            { icon: '🏛', label: '所在院系', value: '中国语言文化系 · 河内国家大学下属外国语大学（ULIS – VNU）' },
            { icon: '📧', label: 'VNU 校园邮箱', value: '26041541@vnu.edu.vn' },
          ],
          formTitle: '发送传音符（留言 / 评审建议）',
          nameLabel: '您的姓名',
          namePlaceholder: '例如：VNU1001任课老师 / 同学...',
          emailLabel: '联系邮箱',
          emailPlaceholder: 'name@vnu.edu.vn',
          msgLabel: '意见或交流内容',
          msgPlaceholder: '欢迎为红绒的数字作品集留下宝贵点评与建议...',
          submitBtn: '✦ 发送传音',
        },
      },
    },
  };

  window.I18N = I18N;
})();
