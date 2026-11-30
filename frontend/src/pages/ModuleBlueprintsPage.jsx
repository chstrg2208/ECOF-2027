const BLUEPRINTS = {
  'pos-supply': {
    title: 'POS Lite & Chuỗi Cung Ứng Minh Bạch (Sprint 1 — BE 1)',
    owner: '@Kian1011-C (BE 1) + @chstrg2208 (FE)',
    points: [
      'Màn hình POS Lite 1 chạm cho xe cà phê M1/M2 — chốt ca cuối ngày tự đẩy doanh thu sang module P&L.',
      'Định mức công thức (Recipe BOM) tự động trừ tồn kho hạt cà phê, sữa, ly nắp theo từng đơn bán.',
      'Bảng giá nguyên liệu & thiết bị công bố công khai từ ECOF Holding (Transfer Pricing Versioned — Mục 9).',
    ],
  },
  governance: {
    title: 'Quản Trị Phê Duyệt Maker–Checker & Nhật Ký Kiểm Toán (Sprint 2 — BE 1)',
    owner: '@Kian1011-C (BE 1) + @duykhoiSD (BE 2)',
    points: [
      'Mọi thay đổi cổ phần, mua lại vốn (Buyback) và chi trả lợi nhuận bắt buộc đính kèm chứng từ hợp lệ.',
      'Chặn cứng Maker == Checker: Người tạo đề xuất không thể tự bấm duyệt hồ sơ của chính mình.',
      'Lưu Immutable Audit Log cho mọi giao dịch nội bộ và bảo vệ quyền lợi nhân viên khi tranh chấp/đóng cửa (Mục 13).',
    ],
  },
  'ai-advisor': {
    title: 'AI Business Advisor — Chỉ Tham Mưu, Không Tự Ý Đổi Vốn (Sprint 3 — BE 3)',
    owner: '@Tindo39851 (BE 3) + @chstrg2208 (FE)',
    points: [
      'Dự báo sản lượng ly bán tuần tới theo thời tiết & ngày trong tuần, cảnh báo vượt/dưới mốc hòa vốn 62 ly/ngày.',
      'Đề xuất lượng nhập nguyên liệu tối ưu để giảm hao hụt tồn kho và gợi ý xếp lịch ca sáng/chiều.',
      'Chốt chặn kiến trúc: Service chạy @Transactional(readOnly = true), không bao giờ ghi thẳng vào sổ cổ phần.',
    ],
  },
};

export default function ModuleBlueprintsPage({ section }) {
  const cfg = BLUEPRINTS[section] || BLUEPRINTS['pos-supply'];

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-stone-200 bg-white p-6">
        <div className="text-xs font-semibold uppercase tracking-wide text-amber-700">Khung Sprint Tiếp Theo</div>
        <h1 className="mt-1 text-xl font-bold">{cfg.title}</h1>
        <div className="mt-1 text-xs text-stone-500">Phụ trách module: {cfg.owner}</div>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-stone-700">
          {cfg.points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
