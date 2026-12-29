/* ==========================================================================
   8-BIA INTERIOR EXHIBITION HALL DATA (5 STONE TURTLES + 3 UPPER WALL BOARDS)
   Layout & Numbering:
   - Bia 1 (Index 0 · Rùa chính giữa)    : Trường ĐH Ngoại ngữ – ĐHQGHN (ULIS)
   - Bia 2 (Index 1 · Rùa bên phải 1)    : Nghiêm Thị Hồng Nhung
   - Bia 3 (Index 2 · Rùa bên phải 2 mới): Nội dung Bài 1 (chi tiết Bài 1 bên trong + PDF)
   - Bia 4 (Index 3 · Rùa bên trái 1)    : Nội dung Bài 2 (chi tiết Bài 2 bên trong + PDF)
   - Bia 5 (Index 4 · Rùa bên trái 2 mới): Nội dung Bài 3 (chi tiết Bài 3 bên trong + PDF)
   - Bia 6 (Index 5 · Tường trên trái)   : Nội dung Bài 4 (chi tiết Bài 4 bên trong + PDF)
   - Bia 7 (Index 6 · Tường trên giữa)   : Nội dung Bài 5 (chi tiết Bài 5 bên trong + PDF)
   - Bia 8 (Index 7 · Tường trên phải)   : Nội dung Bài 6 (chi tiết Bài 6 bên trong + PDF)
   Full Trilingual Support: VI / EN / ZH
   ========================================================================== */

(function () {
  function getHallExhibits(buildingId, lang) {
    const L = lang || 'vi';
    const dict = window.I18N[L] || window.I18N.vi;
    const about = dict.panels.about;
    const refl = dict.panels.reflection;
    const tasks = window.ASSIGNMENTS || [];
    const tObj = (idx) => tasks[idx] || { id: idx + 1, pdfUrl: '' };
    const tLoc = (idx) => (tasks[idx] && (tasks[idx][L] || tasks[idx].vi)) || { title: '', shortDesc: '', objective: '', subtitle: '', kicker: '', rubricNote: '' };

    const ui = {
      vi: {
        viewPdf: '📄 Xem file PDF',
        openScroll: '📜 Mở báo cáo chi tiết',
        downloadDocx: '📥 Tải file .docx',
        openAbout: '👤 Xem Trang Giới thiệu',
        openSummary: '🪷 Xem Trang Tổng kết',
        exportFull: '🖨 Xuất toàn bộ PDF',
        ctaPdf: 'Nhấp xem thông tin & PDF →',
        ctaSchool: 'Nhấp xem thông tin Trường →',

        bia1Title: 'Trường Đại Học Ngoại Ngữ – ĐHQGHN (ULIS)',
        bia1Pin: 'Trường ĐH Ngoại ngữ – ĐHQGHN',
        bia1Bullets: [
          'Đại học Quốc gia Hà Nội (VNU) — Trường Đại học Ngoại ngữ (ULIS).',
          'Khoa Ngôn ngữ và Văn hóa Trung Quốc (thành lập năm 1955 · Nhà A5).',
          'Học phần: Nhập môn Công nghệ số & Ứng dụng Trí tuệ nhân tạo (VNU1001).',
        ],
        bia1Paras: [
          'Trường Đại học Ngoại ngữ – Đại học Quốc gia Hà Nội (ULIS – VNU) cùng Khoa Ngôn ngữ và Văn hóa Trung Quốc là mái nhà học thuật nơi em theo học chuyên ngành Ngôn ngữ Trung Quốc.',
          'Địa chỉ: Số 2 Phạm Văn Đồng, Cầu Giấy, Hà Nội · Tầng 3, Nhà A5.',
        ],
        bia1GalleryTitle: '📸 Khuôn Viên Trường ĐH Ngoại Ngữ (ULIS) & Kỷ Niệm Lớp Học',
        bia1GalleryGroups: [
          {
            title: '🏛 Khuôn Viên & Giảng Đường ULIS – ĐHQGHN',
            photos: [
              { src: 'assets/images/ulis-banner-real.jpg', caption: 'Biểu tượng “I ❤ ULIS” trước giảng đường gạch đỏ' },
              { src: 'assets/images/ulis-campus-12.jpg', caption: 'Trung tâm CNTT – Truyền thông & Học liệu · “ULIS Tự hào về bạn”' },
              { src: 'assets/images/ulis-campus-10.jpg', caption: 'Giảng đường B2 — HOMIES B2: ULIS Co-working Space' },
              { src: 'assets/images/ulis-campus-7.jpg', caption: 'Hành lang mái vòm bê tông lượn sóng dưới nắng chiều ULIS' },
              { src: 'assets/images/ulis-campus-9.jpg', caption: 'Khuôn viên hồ nước, hoa sứ hồng & bầu trời xanh ULIS' },
              { src: 'assets/images/ulis-campus-6.jpg', caption: 'Hồ nước xanh mát & công trình giảng đường ULIS' },
              { src: 'assets/images/ulis-campus-1.jpg', caption: 'Dãy giảng đường gạch đỏ & tán phượng xanh dưới nắng' },
              { src: 'assets/images/ulis-campus-2.jpg', caption: 'Góc cầu thang tràn ngập nắng và dây leo xanh ở giảng đường' },
              { src: 'assets/images/ulis-campus-8.jpg', caption: 'Con đường hàng đèn vàng ấm áp dọc khuôn viên ULIS lúc hoàng hôn' },
              { src: 'assets/images/ulis-campus-11.jpg', caption: 'Hành lang mái vòm ULIS lung linh ánh đèn buổi tối' },
            ],
          },
          {
            title: '🎓 Kỷ Niệm Lớp Học Khoa Ngôn Ngữ & Văn Hóa Trung Quốc',
            photos: [
              { src: 'assets/images/ulis-campus-4.jpg', caption: 'Giờ trải nghiệm thư pháp viết chữ Phúc (福) & chữ Học (学) trên lớp' },
              { src: 'assets/images/ulis-campus-3.jpg', caption: 'Khoảnh khắc ấm áp của tập thể lớp Khoa Trung cùng giảng viên' },
              { src: 'assets/images/ulis-campus-5.jpg', caption: 'Kỷ niệm rạng rỡ của lớp Ngôn ngữ Trung Quốc tại giảng đường ULIS' },
            ],
          },
        ],
        bia1PdfSub: 'Hồ sơ giới thiệu Trường ĐH Ngoại ngữ – ĐHQGHN (ULIS) & Khoa Trung',

        bia2Title: 'Nghiêm Thị Hồng Nhung',
        bia2Pin: 'Nghiêm Thị Hồng Nhung',
        bia2Kicker: 'NGÀNH NGÔN NGỮ TRUNG QUỐC · MSSV: 26041541 · LỚP QH2026.C4 / QHF1',
        bia2Bullets: [
          'Họ và tên: Nghiêm Thị Hồng Nhung · Ngành Ngôn ngữ Trung Quốc.',
          'Sở thích: Đọc sách, nghe nhạc, xem phim, ca hát, nhảy, học ngoại ngữ và chơi cầu lông.',
          'Mục tiêu học tập: Thành thạo 4 kỹ năng tiếng Trung, trau dồi kỹ năng số, tốt nghiệp loại Giỏi hoặc Xuất sắc.',
          'Định hướng: Trở thành giáo viên tiếng Trung chuyên môn vững, ứng dụng công nghệ truyền cảm hứng.',
        ],
        bia2Sub: 'Hồ sơ cá nhân Nghiêm Thị Hồng Nhung (Phần 1–3)',
        bia2HeroCaption: 'Nghiêm Thị Hồng Nhung — Sinh viên Ngành Ngôn ngữ Trung Quốc, Khoa Ngôn ngữ & Văn hóa Trung Quốc (ULIS – ĐHQGHN).',
        bia2GalleryGroups: [
          {
            title: '🎓 Dấu Ấn Sinh Viên Khoa Trung · ULIS – VNU',
            photos: [
              { src: 'assets/images/nhung-1.jpg', caption: 'Bên tác phẩm thư pháp chữ Hán trên tranh thủy mặc sơn thủy' },
              { src: 'assets/images/nhung-2.jpg', caption: 'Tự hào khoác áo đồng phục Đại học Quốc gia Hà Nội (ĐHQGHN)' },
            ],
          },
          {
            title: '📚 Góc Đọc Sách, Nghệ Thuật & Bạn Bè',
            photos: [
              { src: 'assets/images/nhung-4.jpg', caption: 'Khoảnh khắc đọc sách và tự học bên kệ sách thư viện ấm cúng' },
              { src: 'assets/images/nhung-5.jpg', caption: 'Cùng bạn thân học bài và chia sẻ niềm vui đọc sách' },
              { src: 'assets/images/nhung-6.jpg', caption: 'Tham quan bảo tàng mỹ thuật — mở rộng hiểu biết văn hóa & nghệ thuật' },
              { src: 'assets/images/nhung-7.jpg', caption: 'Góc thư giãn dịu dàng sau những giờ học tập căng thẳng' },
            ],
          },
          {
            title: '🌿 Năng Lượng Tươi Trẻ & Đời Thường',
            photos: [
              { src: 'assets/images/nhung-3.jpg', caption: 'Nụ cười rạng rỡ giữa không gian công viên xanh mát' },
              { src: 'assets/images/nhung-8.jpg', caption: 'Khoảnh khắc tươi tắn trên con đường rợp bóng cây xanh' },
            ],
          },
        ],

        // Tiêu đề bên ngoài chỉ nêu NỘI DUNG từng bài; bên trong mới nêu cụ thể Bài 1..6
        topicTitles: [
          'Thao Tác Cơ Bản Với Tệp Tin & Thư Mục',
          'Tìm Kiếm & Đánh Giá Thông Tin Học Thuật',
          'Phát Triển Kỹ Năng Viết Prompt AI',
          'Kỹ Năng Hợp Tác Trực Tuyến Trong Dự Án Nhóm',
          'Sáng Tạo Nội Dung Số Với AI Tạo Sinh',
          'Sử Dụng AI Có Trách Nhiệm Trong Học Thuật',
        ],
        topicPins: [
          'Quản lý tệp tin & thư mục',
          'Tìm kiếm & đánh giá thông tin',
          'Kỹ năng viết Prompt AI',
          'Hợp tác trực tuyến · 汉语学习之旅',
          'Sáng tạo nội dung số với AI',
          'Sử dụng AI có trách nhiệm',
        ],
        detailLabels: [
          'Bài 1 (Mục 1.4) · Máy tính và các thiết bị ngoại vi',
          'Bài 2 (Mục 2.4) · Khai thác dữ liệu và thông tin',
          'Bài 3 (Mục 3.4) · Tổng quan về trí tuệ nhân tạo',
          'Bài 4 (Mục 4.4) · Giao tiếp và hợp tác trong môi trường số',
          'Bài 5 (Mục 5.4) · Sáng tạo nội dung số',
          'Bài 6 (Mục 6.4) · An toàn và liêm chính học thuật trong môi trường số',
        ],
      },
      en: {
        viewPdf: '📄 View PDF File',
        openScroll: '📜 Open Full Report',
        downloadDocx: '📥 Download .docx',
        openAbout: '👤 About Me Page',
        openSummary: '🪷 Summary Page',
        exportFull: '🖨 Export Full PDF',
        ctaPdf: 'Click for Info & PDF →',
        ctaSchool: 'Click for University Info →',

        bia1Title: 'ULIS – Vietnam National University, Hanoi',
        bia1Pin: 'ULIS – VNU Hanoi',
        bia1Bullets: [
          'Vietnam National University, Hanoi (VNU) — University of Languages & International Studies (ULIS).',
          'Faculty of Chinese Language & Culture (Founded 1955 · Building A5).',
          'Course: Introduction to Digital Technology & AI Applications (VNU1001).',
        ],
        bia1Paras: [
          'University of Languages & International Studies – VNU Hanoi (ULIS) and the Faculty of Chinese Language & Culture are my academic home.',
          'Campus: No. 2 Pham Van Dong, Cau Giay, Hanoi · Floor 3, Building A5.',
        ],
        bia1GalleryTitle: '📸 ULIS Campus & Chinese Faculty Class Memories',
        bia1GalleryGroups: [
          {
            title: '🏛 ULIS – VNU Campus & Lecture Halls',
            photos: [
              { src: 'assets/images/ulis-banner-real.jpg', caption: 'Iconic “I ❤ ULIS” landmark in front of the red-brick hall' },
              { src: 'assets/images/ulis-campus-12.jpg', caption: 'Center for IT, Communication & Learning Resources — “ULIS Proud of You”' },
              { src: 'assets/images/ulis-campus-10.jpg', caption: 'Lecture Hall B2 — HOMIES B2: ULIS Co-working Space' },
              { src: 'assets/images/ulis-campus-7.jpg', caption: 'Signature wavy-roof colonnade in golden afternoon sunlight' },
              { src: 'assets/images/ulis-campus-9.jpg', caption: 'Campus pond, pink frangipani trees, and clear blue skies' },
              { src: 'assets/images/ulis-campus-6.jpg', caption: 'Peaceful lotus pond and leafy campus pavilion at ULIS' },
              { src: 'assets/images/ulis-campus-1.jpg', caption: 'Iconic brick lecture hall and sunlit greenery at ULIS' },
              { src: 'assets/images/ulis-campus-2.jpg', caption: 'Sunlit stairwell framed with green vines' },
              { src: 'assets/images/ulis-campus-8.jpg', caption: 'Warm glowing lanterns lining the ULIS pathway at dusk' },
              { src: 'assets/images/ulis-campus-11.jpg', caption: 'ULIS colonnade glowing serenely at night' },
            ],
          },
          {
            title: '🎓 Chinese Faculty Class Memories',
            photos: [
              { src: 'assets/images/ulis-campus-4.jpg', caption: 'Chinese calligraphy session writing 福 (Fortune) & 学 (Study)' },
              { src: 'assets/images/ulis-campus-3.jpg', caption: 'Warm classroom celebration with our lecturer and classmates' },
              { src: 'assets/images/ulis-campus-5.jpg', caption: 'Joyful group memory of our Chinese Language class at ULIS' },
            ],
          },
        ],
        bia1PdfSub: 'ULIS – VNU Hanoi & Faculty of Chinese Language & Culture Brochure',

        bia2Title: 'Nghiem Thi Hong Nhung',
        bia2Pin: 'Nghiem Thi Hong Nhung',
        bia2Kicker: 'CHINESE LANGUAGE MAJOR · ID: 26041541 · CLASS QH2026.C4 / QHF1',
        bia2Bullets: [
          'Student: Nghiem Thi Hong Nhung · Chinese Language Major.',
          'Interests: Reading, music, films, singing, dancing, foreign languages, and badminton.',
          'Learning Goal: Master all 4 Chinese skills & digital literacy; graduate with honors.',
          'Career Direction: Become an inspiring, tech-savvy Chinese language teacher.',
        ],
        bia2Sub: 'Personal Dossier — Nghiem Thi Hong Nhung (Parts 1–3)',
        bia2HeroCaption: 'Nghiem Thi Hong Nhung — Chinese Language Major, ULIS – Vietnam National University, Hanoi.',
        bia2GalleryGroups: [
          {
            title: '🎓 ULIS – VNU Chinese Studies Identity',
            photos: [
              { src: 'assets/images/nhung-1.jpg', caption: 'Holding Chinese calligraphy artwork on ink-wash landscape paper' },
              { src: 'assets/images/nhung-2.jpg', caption: 'Proudly wearing the VNU Hanoi university jacket' },
            ],
          },
          {
            title: '📚 Reading, Art Museums & Study Friends',
            photos: [
              { src: 'assets/images/nhung-4.jpg', caption: 'Quiet reading and self-study moment by the library bookshelves' },
              { src: 'assets/images/nhung-5.jpg', caption: 'Studying and reading together with a close friend' },
              { src: 'assets/images/nhung-6.jpg', caption: 'Visiting an art museum to broaden cultural and artistic insight' },
              { src: 'assets/images/nhung-7.jpg', caption: 'Warm evening moment unwinding after classes' },
            ],
          },
          {
            title: '🌿 Bright Everyday Moments',
            photos: [
              { src: 'assets/images/nhung-3.jpg', caption: 'Bright smile outdoors in a lush green park' },
              { src: 'assets/images/nhung-8.jpg', caption: 'Cheerful stroll along tree-lined paths' },
            ],
          },
        ],

        topicTitles: [
          'Basic File & Folder Operations',
          'Academic Search & Source Evaluation',
          'Effective AI Prompt Engineering',
          'Online Team Collaboration',
          'Generative AI Digital Content Creation',
          'Responsible Use of AI in Academia',
        ],
        topicPins: [
          'File & Folder Operations',
          'Academic Search & Evaluation',
          'AI Prompt Engineering',
          'Online Team Collaboration',
          'AI Digital Content Creation',
          'Responsible Use of AI',
        ],
        detailLabels: [
          'Assignment 1 (Unit 1.4) · Computers & Peripherals',
          'Assignment 2 (Unit 2.4) · Data & Information Literacy',
          'Assignment 3 (Unit 3.4) · Artificial Intelligence Overview',
          'Assignment 4 (Unit 4.4) · Digital Communication & Collaboration',
          'Assignment 5 (Unit 5.4) · Digital Content Creation',
          'Assignment 6 (Unit 6.4) · Digital Safety & Academic Integrity',
        ],
      },
      zh: {
        viewPdf: '📄 在线查看 PDF',
        openScroll: '📜 展开完整报告',
        downloadDocx: '📥 下载 .docx 原件',
        openAbout: '👤 打开个人简介',
        openSummary: '🪷 打开学习总结',
        exportFull: '🖨 导出完整PDF',
        ctaPdf: '点击查阅详情与PDF →',
        ctaSchool: '点击查阅校院信息 →',

        bia1Title: '河内国家大学下属外国语大学（ULIS）',
        bia1Pin: '河内国家大学 · 外国语大学',
        bia1Bullets: [
          '河内国家大学（VNU）下属外国语大学（ULIS）。',
          '中国语言文化系（始建于1955年 · A5教学楼）。',
          '课程：《数字技术导论与人工智能应用》（VNU1001）。',
        ],
        bia1Paras: [
          '河内国家大学下属外国语大学（ULIS – VNU）与中国语言文化系是我攻读汉语专业的学术殿堂。',
          '地址：越南河内市纸桥郡范文同路2号 · A5教学楼三层。',
        ],
        bia1GalleryTitle: '📸 ULIS 校园风光与中文系课堂留影',
        bia1GalleryGroups: [
          {
            title: '🏛 河内外国语大学（ULIS）校园与教学楼',
            photos: [
              { src: 'assets/images/ulis-banner-real.jpg', caption: '红砖教学楼前的标志性“I ❤ ULIS”景观' },
              { src: 'assets/images/ulis-campus-12.jpg', caption: '信息技术与学习资源中心 · “ULIS为你骄傲”' },
              { src: 'assets/images/ulis-campus-10.jpg', caption: 'B2教学楼 — HOMIES B2: ULIS 共享学习空间' },
              { src: 'assets/images/ulis-campus-7.jpg', caption: '夕阳余晖下的ULIS标志性波浪形连廊' },
              { src: 'assets/images/ulis-campus-9.jpg', caption: '蓝天白云、鸡蛋花与静谧校园水池' },
              { src: 'assets/images/ulis-campus-6.jpg', caption: '宁静雅致的ULIS校园水池与教学楼一隅' },
              { src: 'assets/images/ulis-campus-1.jpg', caption: '阳光与绿树掩映下的ULIS红砖教学楼' },
              { src: 'assets/images/ulis-campus-2.jpg', caption: '充满绿意与暖阳的教学楼楼梯转角' },
              { src: 'assets/images/ulis-campus-8.jpg', caption: '傍晚暖灯初上的ULIS校园林荫道' },
              { src: 'assets/images/ulis-campus-11.jpg', caption: '夜色灯光映照下的ULIS宁静连廊' },
            ],
          },
          {
            title: '🎓 中国语言文化系课堂留影',
            photos: [
              { src: 'assets/images/ulis-campus-4.jpg', caption: '中文系课堂书写红纸“福”字与“学”字书法体验' },
              { src: 'assets/images/ulis-campus-3.jpg', caption: '班级师生欢聚庆生的温馨课堂瞬间' },
              { src: 'assets/images/ulis-campus-5.jpg', caption: 'ULIS汉语专业班级师生灿烂合影留念' },
            ],
          },
        ],
        bia1PdfSub: '河内外国语大学（ULIS – VNU）与中国语言文化系简介手册',

        bia2Title: '严氏红绒',
        bia2Pin: '严氏红绒',
        bia2Kicker: '汉语专业 · 学号：26041541 · 班级 QH2026.C4 / QHF1',
        bia2Bullets: [
          '姓名：严氏红绒 · 汉语专业本科生。',
          '爱好：阅读、听音乐、看电影、唱歌、跳舞、学习外语与羽毛球。',
          '学习目标：精通汉语听说读写四项技能与数字能力，以优良或优秀等级毕业。',
          '职业理想：成为专业扎实、善用科技启发学生的优秀汉语教师。',
        ],
        bia2Sub: '严氏红绒个人档案（第一至三部分）',
        bia2HeroCaption: '严氏红绒 — 河内国家大学下属外国语大学中国语言文化系汉语专业学生。',
        bia2GalleryGroups: [
          {
            title: '🎓 ULIS 中文系学子风采',
            photos: [
              { src: 'assets/images/nhung-1.jpg', caption: '手持山水宣纸汉字书法作品留影' },
              { src: 'assets/images/nhung-2.jpg', caption: '身着河内国家大学（VNU）校服外套' },
            ],
          },
          {
            title: '📚 书香、艺术展览与挚友时光',
            photos: [
              { src: 'assets/images/nhung-4.jpg', caption: '在温暖书架旁静心阅读与自习' },
              { src: 'assets/images/nhung-5.jpg', caption: '与好友在书屋共同学习打卡' },
              { src: 'assets/images/nhung-6.jpg', caption: '参观美术馆，在艺术中拓宽视野' },
              { src: 'assets/images/nhung-7.jpg', caption: '课余温柔惬意的晚间时光' },
            ],
          },
          {
            title: '🌿 活力满满的日常瞬间',
            photos: [
              { src: 'assets/images/nhung-3.jpg', caption: '在绿意盎然的公园里灿烂微笑' },
              { src: 'assets/images/nhung-8.jpg', caption: '林荫小道上的明媚日常留影' },
            ],
          },
        ],

        topicTitles: [
          '文件与文件夹基础管理',
          '学术信息检索与可信度评估',
          'AI提示词编写与评估技能',
          '在线团队协作实战',
          '生成式AI数字内容创作',
          '学术中负责任地使用AI',
        ],
        topicPins: [
          '文件与文件夹管理',
          '学术信息检索与评估',
          'AI提示词编写技能',
          '在线团队协作 · 汉语学习之旅',
          '生成式AI内容创作',
          '负责任地使用AI',
        ],
        detailLabels: [
          '作业一（第1.4节）· 计算机与外部设备',
          '作业二（第2.4节）· 数据挖掘与信息评估',
          '作业三（第3.4节）· 人工智能概论',
          '作业四（第4.4节）· 数字沟通与在线协作',
          '作业五（第5.4节）· 数字内容创作',
          '作业六（第6.4节）· 数字安全与学术诚信',
        ],
      },
    }[L] || {};

    /* ======================================================================
       8 EXHIBITS IN EXACT ORDER:
       0: Bia 1 (Center Turtle)   -> Trường ĐH Ngoại ngữ – ĐHQGHN (ULIS)
       1: Bia 2 (Right Turtle 1)  -> Nghiêm Thị Hồng Nhung
       2: Bia 3 (Right Turtle 2)  -> Nội dung Bài 1 (bên trong cụ thể Bài 1)
       3: Bia 4 (Left Turtle 1)   -> Nội dung Bài 2 (bên trong cụ thể Bài 2)
       4: Bia 5 (Left Turtle 2)   -> Nội dung Bài 3 (bên trong cụ thể Bài 3)
       5: Bia 6 (Upper Left Wall) -> Nội dung Bài 4 (bên trong cụ thể Bài 4)
       6: Bia 7 (Upper Mid Wall)  -> Nội dung Bài 5 (bên trong cụ thể Bài 5)
       7: Bia 8 (Upper Right Wall)-> Nội dung Bài 6 (bên trong cụ thể Bài 6)
       ====================================================================== */
    const exhibits = [
      // BIA 1 (Index 0 — Center Stone Turtle): Trường (VNU & ULIS) + PDF
      {
        seal: '1',
        isSchoolLogo: true,
        isLandscapeGallery: true,
        kicker: dict.splashFaculty,
        title: ui.bia1Title,
        pinLabel: ui.bia1Pin,
        bullets: ui.bia1Bullets,
        fullParagraphs: ui.bia1Paras,
        galleryGroups: ui.bia1GalleryGroups,
        extraListTitle: about.facultyBannerTitle,
        extraList: [about.facultyBannerDesc],
        cta: ui.ctaPdf,
        pdfUrl: 'assets/docs/Gioi_Thieu_ULIS_Khoa_Trung.pdf',
        pdfTitle: ui.bia1Title,
        pdfSub: ui.bia1PdfSub,
        quickActions: [
          {
            label: ui.viewPdf,
            type: 'pdfView',
            url: 'assets/docs/Gioi_Thieu_ULIS_Khoa_Trung.pdf',
            title: ui.bia1Title,
            sub: ui.bia1PdfSub,
            seal: '1',
          },
          { label: ui.openAbout, type: 'panel', target: 'about' },
          { label: ui.exportFull, type: 'pdf' },
        ],
      },

      // BIA 2 (Index 1 — Right Stone Turtle 1): Nghiêm Thị Hồng Nhung
      {
        seal: '2',
        isPersonalProfile: true,
        heroPhoto: 'assets/images/nhung-1.jpg',
        heroCaption: ui.bia2HeroCaption,
        galleryGroups: ui.bia2GalleryGroups,
        kicker: ui.bia2Kicker,
        detailHeading: ui.bia2Kicker,
        title: ui.bia2Title,
        pinLabel: ui.bia2Pin,
        bullets: ui.bia2Bullets,
        fullParagraphs: [about.bio, refl.sections[0].body],
        extraListTitle: about.portfolioGoalTitle,
        extraList: about.portfolioGoals,
        cta: ui.ctaPdf,
        pdfUrl: 'assets/docs/Portfolio_Hong_Nhung.pdf',
        pdfTitle: ui.bia2Title,
        pdfSub: ui.bia2Sub,
        quickActions: [
          {
            label: ui.viewPdf,
            type: 'pdfView',
            url: 'assets/docs/Portfolio_Hong_Nhung.pdf',
            title: ui.bia2Title,
            sub: ui.bia2Sub,
            seal: '2',
          },
          {
            label: ui.downloadDocx,
            type: 'download',
            url: 'assets/docs/Portfolio_Hong_Nhung.docx',
          },
          { label: ui.openSummary, type: 'panel', target: 'reflection' },
        ],
      },
    ];

    // BIA 3..8 (Indices 2..7): Tiêu đề là NỘI DUNG bài, bên trong chi tiết cụ thể Bài 1..6 + PDF
    for (let i = 0; i < 6; i++) {
      const biaNum = i + 3; // 3, 4, 5, 6, 7, 8
      const task = tObj(i);
      const loc = tLoc(i);

      exhibits.push({
        seal: String(biaNum),
        kicker: ui.detailLabels[i],
        detailHeading: `${ui.detailLabels[i]} — ${loc.title}`,
        title: ui.topicTitles[i],
        pinLabel: ui.topicPins[i],
        bullets: [
          loc.shortDesc,
          loc.subtitle,
          loc.rubricNote,
        ],
        fullParagraphs: [loc.objective],
        cta: ui.ctaPdf,
        pdfUrl: task.pdfUrl,
        pdfTitle: `${ui.detailLabels[i]} — ${ui.topicTitles[i]}`,
        pdfSub: loc.subtitle,
        quickActions: [
          {
            label: `${ui.viewPdf} (Bài ${task.id})`,
            type: 'pdfView',
            url: task.pdfUrl,
            title: `${ui.detailLabels[i]} — ${ui.topicTitles[i]}`,
            sub: loc.subtitle,
            seal: String(biaNum),
          },
          {
            label: `${ui.openScroll} (Bài ${task.id})`,
            type: 'scroll',
            id: task.id,
          },
        ],
      });
    }

    return exhibits;
  }

  window.getHallExhibits = getHallExhibits;
})();
