const CAREER_TIERS = [
  { step: 1, title: 'Associate', time: '0–3 tháng', detail: 'Học việc, nhận lương cứng & đánh giá năng lực' },
  { step: 2, title: 'Certified Barista', time: '3–6 tháng', detail: 'Đạt chứng nhận nội bộ, thưởng hiệu suất' },
  { step: 3, title: 'Barista Partner', time: '6–18 tháng', detail: 'Mở Ví cổ phần, tích lũy vốn cùng cửa hàng' },
  { step: 4, title: 'Store Managing Partner', time: '18–30 tháng', detail: 'Quản lý P&L, nhân sự, sở hữu đến 20%' },
  { step: 5, title: 'Franchise Partner', time: '30–48 tháng', detail: 'Hỗ trợ đồng đầu tư mở cửa hàng mới' },
  { step: 6, title: 'Area Development Partner', time: 'Sau 48 tháng', detail: 'Phát triển cụm cửa hàng & đào tạo kế cận' },
];

const COMPETENCIES = [
  '1. Kỹ năng pha chế',
  '2. Trải nghiệm khách hàng',
  '3. Vận hành & tồn kho',
  '4. Hiểu biết tài chính',
  '5. Quyền & nghĩa vụ sở hữu',
  '6. Quản lý nhân sự',
  '7. Marketing địa phương',
  '8. Quản lý & phát triển nhượng quyền',
];

const CELL_COLUMNS = [
  { stage: '1. Cửa hàng Mẹ đạt chuẩn lãi', cards: ['M1-HCM-001 (100 ly/ngày, lãi 10,66 tr/tháng)'] },
  { stage: '2. Đã có Người kế nhiệm đạt chuẩn', cards: ['Trần Nhật Minh — Đủ 8/8 năng lực Academy'] },
  { stage: '3. Thẩm định Điểm mở mới', cards: ['Mặt bằng Quận 3 (Ước tính > 85 ly/ngày)'] },
  { stage: '4. Kích hoạt Nhân bản & Thưởng Đào tạo', cards: ['Chỉ mở khóa thưởng khi CẢ 2 xe đạt KPI thực tế'] },
];

export default function AcademyAndCellPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold">Ownership Academy & Nhân Bản Cửa Hàng (Cell Replication)</h1>
        <p className="text-sm text-stone-500">
          Thăng cấp theo năng lực thực tế & hiệu quả vận hành — không tự động theo thâm niên, không trả thưởng theo đầu người.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-6">
        {CAREER_TIERS.map((tier) => (
          <div key={tier.step} className="rounded-xl border border-stone-200 bg-white p-3.5">
            <div className="text-xs font-bold text-amber-700">Bậc {tier.step} • {tier.time}</div>
            <div className="mt-1 text-sm font-bold">{tier.title}</div>
            <p className="mt-1 text-xs text-stone-600">{tier.detail}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-5">
        <h2 className="text-sm font-bold">8 Nhóm Năng Lực Bắt Buộc (Mục 11)</h2>
        <div className="mt-3 grid grid-cols-2 gap-2.5 md:grid-cols-4">
          {COMPETENCIES.map((c) => (
            <div key={c} className="rounded-lg border border-stone-100 bg-stone-50 px-3 py-2 text-xs font-medium">
              {c}
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-5">
        <h2 className="text-sm font-bold">Kanban Quy Trình Nhân Bản Tế Bào (Cell Replication — Mục 10)</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-4">
          {CELL_COLUMNS.map((col) => (
            <div key={col.stage} className="rounded-lg bg-stone-100 p-3">
              <div className="text-xs font-bold text-stone-700">{col.stage}</div>
              <div className="mt-2 space-y-2">
                {col.cards.map((card) => (
                  <div key={card} className="rounded-md border border-stone-200 bg-white p-2.5 text-xs shadow-xs">
                    {card}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
