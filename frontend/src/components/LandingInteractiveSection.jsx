import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { CAREER_LEVELS } from '../data/ecofSeedData';
import { calculatePnlFallback, formatVnd } from '../services/ecofApi';

const DEFAULT_M1_SIM = {
  cupsPerDay: 100,
  pricePerCupVnd: 22000,
  operatingDays: 26,
  cogsRate: 0.35,
  laborCostVnd: 12000000,
  fixedOperatingCostVnd: 9000000,
  systemFeeRate: 0.05,
  taxRate: 0.2,
  reserveRate: 0.3,
  holdingPct: 60,
  managingPartnerPct: 20,
  employeePoolPct: 15,
  unallocatedPoolPct: 5,
};

const SAFEGUARDS = [
  {
    title: 'Không bắt buộc góp vốn để làm việc',
    detail: 'Nhân sự mới nhận đủ lương cứng hàng tháng. Cổ phần đến từ lộ trình năng lực tại Academy hoặc tái đầu tư tự nguyện từ tiền lời.',
  },
  {
    title: '5 cơ chế tích lũy & mở khóa Vesting',
    detail: 'Direct Investment, Sweat Equity, Profit Reinvestment, Matching Contribution và lịch mở khóa Unvested sang Vested minh bạch.',
  },
  {
    title: 'Nhân bản tế bào chống biến tướng đa cấp',
    detail: 'Không thu phí tuyển người. Thưởng đào tạo của cửa hàng mẹ chỉ mở khóa khi cả xe cũ và xe mới đều vận hành đạt KPI thực tế.',
  },
  {
    title: 'Phê duyệt 2 lớp Maker != Checker & AI Read-Only',
    detail: 'Người lập phiếu không thể tự bấm duyệt; AI Business Advisor chỉ đọc dữ liệu để gợi ý tồn kho, ca làm và dự báo sản lượng.',
  },
];

export default function LandingInteractiveSection({ isAuthenticated }) {
  const [cupsPerDay, setCupsPerDay] = useState(100);
  const [selectedRole, setSelectedRole] = useState('BARISTA_PARTNER');

  const sim = calculatePnlFallback({ ...DEFAULT_M1_SIM, cupsPerDay });
  const roleShare = selectedRole === 'STORE_MP' ? sim.managingPartnerPayoutVnd : sim.employeePoolPayoutVnd;
  const rolePct = selectedRole === 'STORE_MP' ? 20 : 15;
  const targetAppRoute = isAuthenticated ? '/dashboard' : '/login';

  return (
    <>
      <section id="tai-chinh" className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-[68ch]">
          <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Tính Thử Lợi Nhuận Xe Cà Phê M1 & Bảo Vệ Lương Nhân Viên
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Kéo thanh sản lượng bán mỗi ngày để kiểm chứng điểm hòa vốn 62 ly/ngày và nguyên tắc: lỗ không trừ lương cứng, lãi giữ 30% dự phòng rồi mới chia 70%.
          </p>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div>
              <div className="flex items-baseline justify-between gap-2">
                <label htmlFor="landing-cups-slider" className="text-sm font-semibold text-slate-800">
                  Sản lượng bán trung bình mỗi ngày
                </label>
                <span className="num text-2xl font-bold text-sky-700">{cupsPerDay} ly/ngày</span>
              </div>
              <input
                id="landing-cups-slider"
                type="range"
                min="30"
                max="180"
                value={cupsPerDay}
                onChange={(e) => setCupsPerDay(Number(e.target.value))}
                className="mt-4 w-full accent-sky-600"
              />
              <div className="mt-1.5 flex justify-between text-xs text-slate-500">
                <span>30 ly (Lỗ)</span>
                <span className="font-semibold text-slate-800">Hòa vốn: {sim.breakEvenCupsPerDay} ly/ngày</span>
                <span>180 ly</span>
              </div>

              <div className="mt-6">
                <div className="text-xs font-semibold text-slate-700">Xem góc nhìn chia lợi nhuận theo vai trò:</div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedRole('BARISTA_PARTNER')}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      selectedRole === 'BARISTA_PARTNER' ? 'border-sky-600 bg-sky-50 text-sky-800' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Nhóm Barista (15%)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRole('STORE_MP')}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                      selectedRole === 'STORE_MP' ? 'border-sky-600 bg-sky-50 text-sky-800' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    Store MP (20%)
                  </button>
                </div>
              </div>
            </div>

            <div className={`mt-6 rounded-xl border p-4 text-xs leading-relaxed ${sim.profitable ? 'border-emerald-200 bg-emerald-50 text-emerald-950' : 'border-rose-200 bg-rose-50 text-rose-950'}`}>
              <div className="font-bold">
                {sim.profitable
                  ? 'Xe có lãi dương: Quỹ dự phòng 30% hoạt động, 70% còn lại chia cổ tức.'
                  : 'Xe đang dưới điểm hòa vốn 62 ly/ngày: Cổ tức bằng 0 đ, lương cứng vẫn trả đủ 100%.'}
              </div>
              <div className="mt-1 opacity-90">
                Mô phỏng minh họa chuẩn xe M1 vốn đầu tư 60.000.000 đ · giá bán 22.000 đ/ly × 26 ngày/tháng.
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <h3 className="text-base font-bold text-slate-900">Dòng Chảy Tài Chính Tháng & Phân Phối 30 / 70</h3>
            <dl className="mt-4 divide-y divide-slate-100 text-sm">
              <div className="flex justify-between py-2.5 font-semibold text-slate-900"><dt>Doanh thu tháng ({cupsPerDay} ly × 22.000 đ × 26 ngày)</dt><dd className="num">{formatVnd(sim.revenueVnd)}</dd></div>
              <div className="flex justify-between py-2.5 text-slate-600"><dt>Nguyên liệu & bao bì chuẩn BOM (35%)</dt><dd className="num">- {formatVnd(sim.cogsVnd)}</dd></div>
              <div className="flex justify-between py-2.5 font-medium text-emerald-700"><dt>Quỹ lương nhân sự (Bảo vệ 100% độc lập)</dt><dd className="num">- {formatVnd(sim.laborCostVnd)}</dd></div>
              <div className="flex justify-between py-2.5 text-slate-600"><dt>Mặt bằng, điện nước, khấu hao xe M1</dt><dd className="num">- {formatVnd(sim.fixedOperatingCostVnd)}</dd></div>
              <div className="flex justify-between py-2.5 text-slate-600"><dt>Phí hệ thống (5%) + Thuế ước tính (20%)</dt><dd className="num">- {formatVnd(sim.systemFeeVnd + sim.taxVnd)}</dd></div>
              <div className="flex justify-between py-2.5 font-bold text-slate-900"><dt>Lợi nhuận ròng sau thuế</dt><dd className="num">{formatVnd(sim.netProfitAfterTaxVnd)}</dd></div>
              <div className="flex justify-between py-2.5 text-slate-700"><dt>Trích Quỹ dự phòng riêng của xe (30%)</dt><dd className="num font-semibold">{formatVnd(sim.retainedReserveVnd)}</dd></div>
              <div className="flex justify-between py-2.5 font-bold text-sky-700"><dt>Tổng lợi nhuận chia cổ đông (70%)</dt><dd className="num">{formatVnd(sim.distributableProfitVnd)}</dd></div>
            </dl>
            <div className="mt-4 space-y-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs sm:text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-slate-700">
                  Phần chia cho <strong>{selectedRole === 'STORE_MP' ? 'Store Managing Partner' : 'Nhóm Barista'} ({rolePct}%)</strong>:
                </span>
                <strong className="num text-lg text-emerald-700">{formatVnd(roleShare)}</strong>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2 text-xs text-slate-600">
                <span>Tổng phần đội ngũ quản lý & nhân viên (35% vốn):</span>
                <strong className="num text-slate-900">{formatVnd(sim.managingPartnerPayoutVnd + sim.employeePoolPayoutVnd)} / tháng</strong>
              </div>
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
              Đây là mô phỏng minh họa, không phải dự báo; chưa tính đầy đủ VAT, vốn lưu động, biến động nhu cầu và nghĩa vụ thuế thực tế. Không cam kết lợi nhuận hoặc hoàn vốn.
            </p>
          </div>
        </div>
      </section>

      <section id="lo-trinh" className="border-t border-slate-200 bg-white py-14">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h2 className="text-2xl font-bold text-slate-900">Lộ Trình 6 Cấp Bậc Ownership Academy</h2>
            <p className="mt-2 max-w-[65ch] text-sm text-slate-600">
              Thăng cấp dựa trên 8 nhóm năng lực thực tế, KPI cửa hàng và khả năng đào tạo người kế nhiệm — không tự động theo thâm niên.
            </p>
            <ol className="mt-5 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
              {CAREER_LEVELS.map((tier) => (
                <li key={tier.code} className="flex items-start justify-between gap-3 px-4 py-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">Bậc {tier.order}: {tier.title}</div>
                    <div className="mt-0.5 text-slate-600">{tier.detail}</div>
                  </div>
                  <span className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 font-semibold text-slate-700">
                    {tier.timeRange} · {tier.minScore}/8
                  </span>
                </li>
              ))}
            </ol>
          </div>

          <div id="quan-tri" className="lg:col-span-6">
            <h2 className="text-2xl font-bold text-slate-900">Nguyên Tắc Quản Trị & Bảo Vệ Lao Động</h2>
            <p className="mt-2 max-w-[65ch] text-sm text-slate-600">
              Mọi số liệu vốn nội bộ đều đối chiếu chứng từ thực tế và kiểm soát chặt chẽ chống rủi ro vận hành.
            </p>
            <div className="mt-5 space-y-4">
              {SAFEGUARDS.map((item) => (
                <div key={item.title} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                  <div className="max-w-[65ch]">
                    <h3 className="text-sm font-bold text-slate-900">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-[#0A1628] p-7 text-white sm:p-9">
          <div className="max-w-[62ch]">
            <h2 className="text-xl font-bold sm:text-2xl">Sẵn Sàng Vận Hành Cùng Đội Ngũ Trên ECOF CRM</h2>
            <p className="mt-2 text-sm leading-relaxed text-sky-100">
              Đăng nhập bằng tài khoản Holding Admin, Store Managing Partner, Barista Partner hoặc Associate để thao tác đầy đủ POS Lite, P&L 30/70, VietQR và Maker–Checker.
            </p>
          </div>
          <Link
            to={targetAppRoute}
            className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-sky-400"
          >
            <ShieldCheck className="h-4 w-4" />
            {isAuthenticated ? 'Vào Bảng Điều Khiển CRM' : 'Đăng Nhập Để Bắt Đầu'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-600">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="max-w-[75ch]">
            <strong>Ghi chú pháp lý:</strong> Employee Ownership Account là sổ theo dõi nội bộ; dữ liệu trên hệ thống hỗ trợ minh bạch vận hành và không thay thế hồ sơ pháp lý chứng minh quyền sở hữu.
          </p>
          <span className="shrink-0 font-medium text-slate-700">ECOF OS · Capstone Demo 2027</span>
        </div>
      </footer>
    </>
  );
}
