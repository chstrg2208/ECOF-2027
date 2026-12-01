import { ArrowRight, CheckCircle2, Layers } from 'lucide-react';

const ECOSYSTEM_PILLARS = [
  {
    name: 'ECOF Holding',
    role: 'Thương hiệu, vốn đầu tư, tiêu chuẩn SOP, công nghệ và chuỗi cung ứng nội bộ.',
  },
  {
    name: 'Ownership Academy',
    role: 'Đào tạo pha chế, quản trị tài chính P&L, nhân sự và kỹ năng phát triển cửa hàng.',
  },
  {
    name: 'Ownership Program',
    role: 'Quản lý quyền nhận vốn, góp vốn, lịch mở khóa Vesting, chia lợi nhuận và chuyển nhượng.',
  },
  {
    name: 'ECOF Stores',
    role: 'Đơn vị kinh doanh trực tiếp M1, M2, M3 do đội ngũ vận hành và có thể đồng sở hữu.',
  },
];

const COMPARISON_ROWS = [
  ['Lương và thưởng hiệu suất cố định', 'Lương, thưởng và cơ hội đồng sở hữu vốn tại cửa hàng'],
  ['Tuyển quản lý hoàn toàn từ thị trường bên ngoài', 'Đào tạo Managing Partner & đội ngũ kế cận từ nhân viên nội bộ'],
  ['Mở rộng chuỗi bằng nhà đầu tư tài chính bên ngoài', 'Mở rộng chuỗi bằng vốn đối ứng và đội ngũ kế cận đã chuẩn hóa'],
  ['Nhân viên chỉ vận hành thuê ngắn hạn', 'Nhân viên có lộ trình sở hữu cổ phần và chia 70% lợi nhuận ròng'],
];

const EXPANSION_VERTICALS = [
  { stage: 'Giai đoạn khởi đầu', title: 'Cà phê chuẩn hóa (M1 – M3)', detail: 'Xe lưu động, Kiosk và Store cộng đồng kiểm chứng 62 ly/ngày.' },
  { stage: 'Mở rộng ngành 2', title: 'Tiệm bánh tươi tinh gọn', detail: 'Tận dụng chuỗi cung ứng Holding và mô hình 60/20/15/5.' },
  { stage: 'Mở rộng ngành 3', title: 'Điểm bán đồ ăn sáng chuẩn hóa', detail: 'Khung giờ cao điểm buổi sáng kết hợp cà phê mang đi.' },
  { stage: 'Mở rộng ngành 4', title: 'Cửa hàng tiện lợi & dịch vụ', detail: 'Nhân bản tế bào bằng các Managing Partner trưởng thành từ hệ thống.' },
];

export default function LandingEcosystemAndVision() {
  return (
    <div className="space-y-14">
      <section className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="max-w-[68ch]">
          <h2 className="text-2xl font-bold text-slate-900">Bốn Cấu Phần Trong Hệ Sinh Thái ECOF</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Công ty mẹ giữ vai trò bệ đỡ chuẩn hóa; cửa hàng và chương trình sở hữu vận hành minh bạch theo cùng một sổ cái.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white md:grid-cols-4 md:divide-x md:divide-y-0">
          {ECOSYSTEM_PILLARS.map((pillar) => (
            <div key={pillar.name} className="p-5">
              <div className="text-sm font-bold text-slate-900">{pillar.name}</div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{pillar.role}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-[68ch]">
          <h2 className="text-2xl font-bold text-slate-900">Điểm Khác Biệt Giữa Chuỗi Truyền Thống Và Chuỗi ECOF</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Mô hình tham chiếu tinh thần Managing Partner của Texas Roadhouse và lộ trình nhân viên trở thành franchisee của Domino’s như nguồn cảm hứng thiết kế.
          </p>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="w-1/2 px-5 py-3.5">Chuỗi nhượng quyền truyền thống</th>
                <th className="w-1/2 bg-sky-50/70 px-5 py-3.5 text-sky-900">Chuỗi đồng sở hữu ECOF OS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {COMPARISON_ROWS.map(([trad, ecof]) => (
                <tr key={trad} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3.5 text-slate-600">{trad}</td>
                  <td className="bg-sky-50/30 px-5 py-3.5 font-medium text-slate-900">
                    <span className="inline-flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                      <span>{ecof}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2.5 text-[11px] text-slate-500">
          Lưu ý tham chiếu: Các thương hiệu nêu trên là nguồn cảm hứng thiết kế mô hình vận hành, không khẳng định áp dụng cùng một cấu trúc pháp lý hoặc tỷ lệ vốn.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="max-w-[68ch]">
              <h2 className="flex items-center gap-2 text-xl font-bold text-slate-900 sm:text-2xl">
                <Layers className="h-5 w-5 text-sky-700" /> Tầm Nhìn Dài Hạn: Hệ Sinh Thái Khởi Nghiệp Đa Ngành
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Doanh nghiệp không chỉ mở thêm cửa hàng mà còn tạo ra thêm những người chủ cửa hàng cho các ngành bán lẻ chuẩn hóa cao.
              </p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {EXPANSION_VERTICALS.map((v, idx) => (
              <div key={v.title} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4">
                <div className="flex items-center justify-between text-[11px] font-semibold text-sky-800">
                  <span>{v.stage}</span>
                  {idx < EXPANSION_VERTICALS.length - 1 && <ArrowRight className="h-3.5 w-3.5 text-slate-400" />}
                </div>
                <div className="mt-1.5 text-sm font-bold text-slate-900">{v.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{v.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
