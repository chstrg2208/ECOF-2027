export const QUICKSTART_STEPS = [
  {
    step: 1,
    title: 'Chọn vai trò ở thanh trên cùng',
    summary: 'Nhấn vào ô chọn vai trò góc phải (Holding Admin, Store MP, Barista Partner hoặc Associate) để xem giao diện đúng quyền hạn của từng người.',
    route: '/guide',
    cta: 'Thử chuyển vai trò ngay ở tab Vai trò',
    iconName: 'UserCheck',
  },
  {
    step: 2,
    title: 'Xem sức khỏe 12 xe cà phê',
    summary: 'Mở Tổng Quan Chuỗi để theo dõi doanh thu toàn chuỗi, điểm hòa vốn 62 ly/ngày và bấm vào từng xe để mở bảng chi tiết bên phải.',
    route: '/dashboard',
    cta: 'Mở Tổng Quan Chuỗi',
    iconName: 'LayoutDashboard',
  },
  {
    step: 3,
    title: 'Mở ca, bán hàng và đặt nguyên liệu',
    summary: 'Vào POS Lite & Kho Holding để thực hành bán 4 món (Cà phê Sữa, Americano, Trà Đào, Cold Brew), chốt ca và tạo phiếu nhập hạt/sữa.',
    route: '/pos-supply',
    cta: 'Vào POS Lite & Kho',
    iconName: 'Store',
  },
  {
    step: 4,
    title: 'Kiểm tra P&L và thác chia lời 30/70',
    summary: 'Vào P&L & Thác Lợi Nhuận để xem hệ thống giữ 30% vào Quỹ dự phòng của xe và chia 70% còn lại theo tỷ lệ cổ phần (60/20/15/5).',
    route: '/pnl-waterfall',
    cta: 'Xem Thác Lợi Nhuận',
    iconName: 'TrendingUp',
  },
  {
    step: 5,
    title: 'Theo dõi cổ phần, đào tạo & phê duyệt',
    summary: 'Kiểm tra ví cổ phần Vested/Unvested ở Cap-Table, xem lộ trình nhân bản xe mới ở Academy và duyệt chi ở Phê Duyệt (Maker != Checker).',
    route: '/governance-ai',
    cta: 'Mở Phê Duyệt & AI',
    iconName: 'ShieldCheck',
  },
];

export const TOOLBAR_TIPS = [
  {
    name: 'Tìm nhanh (Ctrl+K)',
    detail: 'Mở hộp tìm kiếm nhanh mọi xe cà phê, nhân sự hoặc phân hệ chỉ bằng 1 phím tắt hoặc nút ở góc trái thanh trên.',
    iconName: 'Search',
  },
  {
    name: 'Chỉ báo API Live',
    detail: 'Hiển thị trạng thái kết nối máy chủ Java Spring Boot. Nếu backend chưa bật, phần mềm vẫn dùng dữ liệu mẫu mượt mà.',
    iconName: 'Activity',
  },
  {
    name: 'Chuông thông báo',
    detail: 'Báo số lượng nguyên liệu sắp hết ở các xe và các phiếu chi đang chờ Manager/Admin ký duyệt.',
    iconName: 'Bell',
  },
  {
    name: 'Nút Reset dữ liệu',
    detail: 'Đưa toàn bộ đơn POS, tồn kho, phiếu duyệt và sổ cổ phần thử nghiệm về trạng thái ban đầu để trình diễn lại.',
    iconName: 'RotateCcw',
  },
];

export const MODULE_GUIDES = [
  {
    id: 'overview',
    title: 'Tổng Quan Chuỗi',
    route: '/dashboard',
    iconName: 'LayoutDashboard',
    purpose: 'Bảng điều hành trung tâm giúp bạn nhìn ngay xe nào đang vượt hòa vốn 62 ly/ngày và xe nào cần hỗ trợ.',
    whoUses: 'Tất cả thành viên (Holding Admin xem 12 xe; Barista xem xe mình).',
    actions: [
      'Bấm vào nút Đăng nhập trên thanh công cụ để xem màn hình xác thực JWT / 4 vai trò mẫu.',
      'Lọc các xe vượt hòa vốn hoặc bấm + Mở Điểm Bán để tạo xe M1/M2/M3 mới kèm Cap-Table 100%.',
      'Mở tab Lộ Trình 36 Tháng & KPI Chuỗi để xem tiến độ 3 -> 10 -> 30 -> 100 cửa hàng.',
    ],
    expectedResult: 'Phát hiện sớm xe dưới 62 ly/ngày và kiểm tra tỷ lệ quỹ dự phòng 30% theo thời gian thực.',
  },
  {
    id: 'pos',
    title: 'POS Lite & Kho Holding',
    route: '/pos-supply',
    iconName: 'Store',
    purpose: 'Màn hình bán hàng tại quầy xe cà phê và đặt nguyên liệu chuẩn từ kho trung tâm Holding.',
    whoUses: 'Barista Partner, Associate bán hàng và Store MP quản lý tồn kho.',
    actions: [
      'Chọn xe đang trực ca, bấm từng món để thanh toán và tự động trừ nguyên liệu theo công thức BOM.',
      'Chốt ca để đẩy doanh thu vào báo cáo P&L tháng của xe.',
      'Ở tab Kho Holding, nhập hàng theo giá niêm yết hoặc bấm Báo hao hụt để ghi nhận vào Audit Log.',
    ],
    expectedResult: 'Doanh thu cập nhật ngay sang báo cáo P&L và tồn kho nguyên liệu tự động trừ/cộng minh bạch.',
  },
  {
    id: 'pnl',
    title: 'P&L & Thác Lợi Nhuận',
    route: '/pnl-waterfall',
    iconName: 'TrendingUp',
    purpose: 'Tính lãi/lỗ hàng tháng và chạy thác chia tiền 30/70 minh bạch theo mô hình đồng sở hữu.',
    whoUses: 'Holding Admin, Store MP và Barista Partner theo dõi thu nhập ngoài lương.',
    actions: [
      'Kéo thanh trượt ly/ngày (mặc định 100 ly) để xem thác chia 30% Quỹ dự phòng và 70% cổ đông.',
      'Thử kéo xuống dưới 62 ly/ngày: xe lỗ nhưng lương cứng nhân sự vẫn được bảo vệ 100%.',
      'Bấm Xuất Phiếu PDF để in hoặc lưu biên bản quyết toán P&L hàng tháng.',
    ],
    expectedResult: 'Chứng minh công thức chia thưởng công bằng: 70% lợi nhuận ròng chuyển về đúng ví cổ phần.',
  },
  {
    id: 'ownership',
    title: 'Cap-Table & Ví Cổ Phần',
    route: '/ownership',
    iconName: 'PieChart',
    purpose: 'Sổ cổ phần minh bạch ghi nhận tỷ lệ sở hữu 60% Holding, 20% Quản lý xe, 15% Nhân viên và 5% Quỹ chung.',
    whoUses: 'Mọi nhân viên muốn kiểm tra cổ phần đã mở khóa (Vested) và cổ phần chờ đạt mốc (Unvested).',
    actions: [
      'Tạo đề xuất góp vốn / tái đầu tư (+Matching 25%) kèm nút Tạo Mã VietQR xác nhận PayOS.',
      'Vào tab Vesting, Mua Lại & Chống Pha Loãng để mở khóa Unvested -> Vested hoặc tính quyền mua Pro-rata.',
      'Bấm Xuất Xác Nhận Vốn PDF để xem bản đối chiếu số dư sổ cổ phần nội bộ.',
    ],
    expectedResult: 'Mỗi nhân viên biết chính xác mình đang giữ bao nhiêu phần trăm xe và đã mở khóa bao nhiêu.',
  },
  {
    id: 'academy',
    title: 'Academy & Nhân Bản Xe',
    route: '/academy-cell',
    iconName: 'GraduationCap',
    purpose: 'Lộ trình thăng tiến 6 cấp bậc nghề nghiệp và bảng Kanban quy trình tách tế bào mở xe cà phê mới.',
    whoUses: 'Associate, Barista muốn lên Quản lý xe (MP) và Holding Admin duyệt mở điểm mới.',
    actions: [
      'Chấm 8 chứng nhận thực hành và bấm Thi Sát Hạch Lý Thuyết (5 câu) trước khi xét thăng cấp.',
      'Bấm + Đề Xuất Tách Xe Mới để tạo hồ sơ nhân bản (chặn xe mẹ dưới 62 ly/ngày).',
      'Theo dõi cột mở thưởng trên Kanban — thưởng đào tạo chỉ mở khi cả 2 xe vận hành đạt chuẩn.',
    ],
    expectedResult: 'Biết rõ học gì và đạt doanh số nào để từ thợ pha chế trở thành Quản lý đồng sở hữu xe mới.',
  },
  {
    id: 'governance',
    title: 'Phê Duyệt & AI Advisor',
    route: '/governance-ai',
    iconName: 'ShieldCheck',
    purpose: 'Kiểm soát nội bộ Maker != Checker (người lập phiếu không được tự duyệt) và trợ lý AI giải đáp số liệu.',
    whoUses: 'Store MP, Holding Admin xử lý duyệt chi; người mới hỏi AI về cách vận hành.',
    actions: [
      'Dùng vai trò khác với Maker để bấm Duyệt / Từ chối phiếu P&L, góp vốn, Vesting hoặc gọi vốn.',
      'Xem Nhật Ký Kiểm Toán Hash bất biến cho mọi giao dịch kho, nhân sự và sổ cái.',
      'Vào tab AI Business Advisor để đặt câu hỏi trực tiếp bằng tiếng Việt trên số liệu 12 xe.',
    ],
    expectedResult: 'Chống gian lận tài chính (tự lập tự duyệt bị khóa) và có trợ lý giải thích tức thì.',
  },
];

export const ROLE_GUIDES = [
  {
    key: 'HOLDING_ADMIN',
    title: 'Holding Admin (Ban Điều Hành)',
    badge: '60% cổ phần chuỗi',
    description: 'Quản trị toàn bộ 12 xe cà phê, chuỗi cung ứng Holding, phê duyệt chi tiêu lớn và quyết định nhân bản tế bào mới.',
    canDo: 'Xem P&L tất cả xe, duyệt phiếu Maker–Checker, điều phối kho tổng và mở xe mới.',
    tryPage: '/dashboard',
    tryLabel: 'Xem với quyền Holding Admin',
  },
  {
    key: 'STORE_MP',
    title: 'Store MP (Quản Lý Đồng Sở Hữu Xe)',
    badge: '20% cổ phần xe',
    description: 'Quản lý vận hành một xe cụ thể như M1-HCM-001, chịu trách nhiệm đạt mốc 62 ly/ngày và lập đề xuất chi.',
    canDo: 'Mở/chốt ca xe phụ trách, đặt hàng Kho Holding, lập đề xuất chi (Maker) và theo dõi quỹ 30%.',
    tryPage: '/pnl-waterfall',
    tryLabel: 'Xem với quyền Store MP',
  },
  {
    key: 'BARISTA_PARTNER',
    title: 'Barista Partner (Pha Chế Đồng Sở Hữu)',
    badge: 'Nhóm 15% cổ phần xe',
    description: 'Nhân viên pha chế đã gắn bó và mở khóa cổ phần Vested. Vừa nhận lương cứng hàng tháng, vừa được chia 70% lợi nhuận.',
    canDo: 'Bán hàng trên POS Lite, xem ví cổ phần Vested/Unvested và cổ tức tiền mặt cuối tháng.',
    tryPage: '/ownership',
    tryLabel: 'Xem với quyền Barista Partner',
  },
  {
    key: 'ASSOCIATE',
    title: 'Associate (Nhân Viên Mới)',
    badge: 'Lộ trình 6 cấp Academy',
    description: 'Người mới gia nhập chưa cần góp vốn tiền mặt. Tập trung bán POS chuẩn, học Academy để tích lũy cổ phần gắn bó.',
    canDo: 'Thao tác POS Lite, xem tiến độ học tập Academy và lộ trình lên Barista Partner.',
    tryPage: '/academy-cell',
    tryLabel: 'Xem với quyền Associate',
  },
];

export const FAQ_AND_GLOSSARY = [
  {
    term: 'Điểm hòa vốn 62 ly/ngày',
    answer: 'Mức bán tối thiểu mỗi ngày để xe đủ trả tiền nguyên liệu, thuê chỗ, điện nước và lương cứng. Từ ly thứ 63 trở đi xe bắt đầu sinh lãi ròng.',
  },
  {
    term: 'Quỹ dự phòng 30% / Chia lời 70%',
    answer: 'Cuối tháng khi xe có lãi ròng, hệ thống giữ 30% vào Quỹ dự phòng riêng của xe (mua máy mới, sửa chữa), còn 70% đem chia cho cổ đông.',
  },
  {
    term: 'Cơ cấu cổ phần 60 / 20 / 15 / 5',
    answer: 'Holding giữ 60% (thương hiệu, kho, công nghệ), Quản lý xe (MP) giữ 20%, đội ngũ nhân viên giữ 15% và Quỹ phúc lợi chung giữ 5%.',
  },
  {
    term: 'Nếu cuối tháng xe lỗ thì có trừ lương nhân viên không?',
    answer: 'Không. Lương cứng là chi phí vận hành cố định, nhân viên luôn nhận đủ 100% lương. Chỉ phần chia lời 70% mới bằng 0 khi xe chưa có lãi.',
  },
  {
    term: 'Nhân viên mới có phải đóng tiền mua cổ phần không?',
    answer: 'Không bắt buộc. Cổ phần đến từ lộ trình thăng tiến Academy và thời gian gắn bó; khi có tiền lời hàng tháng bạn có thể chọn rút tiền mặt hoặc tái đầu tư.',
  },
  {
    term: 'Vested và Unvested khác nhau thế nào?',
    answer: 'Vested là cổ phần đã chính thức mở khóa và được nhận tiền chia lời. Unvested là cổ phần đã hứa cấp nhưng cần hoàn thành đủ thời gian hoặc KPI.',
  },
  {
    term: 'Quy tắc Maker != Checker là gì?',
    answer: 'Người tạo phiếu đề xuất chi tiêu (Maker) không thể tự bấm nút duyệt (Checker). Bắt buộc phải có người giữ vai trò khác vào kiểm tra mới giải ngân.',
  },
  {
    term: 'Dữ liệu thử nghiệm có bị mất hay hỏng dữ liệu thật không?',
    answer: 'Mọi thao tác bán POS hay duyệt phiếu hiện tại chạy an toàn trên dữ liệu demo. Bạn có thể bấm nút Reset ở thanh trên cùng bất cứ lúc nào.',
  },
];
