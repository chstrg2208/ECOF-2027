import { Link } from 'react-router-dom';
import { ArrowRight, Coffee, ShieldCheck, SlidersHorizontal } from 'lucide-react';
import { useRoleDemo } from '../context/RoleDemoContext';
import LandingEcosystemAndVision from '../components/LandingEcosystemAndVision';
import LandingInteractiveSection from '../components/LandingInteractiveSection';

const STORE_FORMATS = [
  {
    code: 'M1',
    name: 'Mobile Coffee Cart',
    team: '1–2 nhân sự',
    space: 'Xe lưu động bán mang đi',
    capital: '40 – 80 triệu đ',
    scalePct: 14,
    highlight: 'Ưu tiên giai đoạn đầu · Hòa vốn ~62 ly/ngày',
  },
  {
    code: 'M2',
    name: 'Micro Coffee Kiosk',
    team: '2–4 nhân sự',
    space: '8 – 20 m²',
    capital: '100 – 200 triệu đ',
    scalePct: 34,
    highlight: 'Mở rộng khu văn phòng, đại học',
  },
  {
    code: 'M3',
    name: 'Community Coffee Store',
    team: '4–8 nhân sự',
    space: '40 – 80 m²',
    capital: '300 – 600 triệu đ',
    scalePct: 95,
    highlight: 'Điểm bán cộng đồng do Area Partner dẫn dắt',
  },
];

const CAP_ALLOCATION = [
  { label: 'ECOF Holding (Vốn, thương hiệu, công nghệ, kho)', pct: 60, color: 'bg-sky-500' },
  { label: 'Store Managing Partner (Quản lý trực tiếp)', pct: 20, color: 'bg-emerald-500' },
  { label: 'Barista Partners (Đội ngũ pha chế đồng sở hữu)', pct: 15, color: 'bg-amber-400' },
  { label: 'Quỹ Nhân Tài Kế Cận (Unallocated Pool)', pct: 5, color: 'bg-slate-400' },
];

export default function LandingPage() {
  const { isAuthenticated, activeProfile } = useRoleDemo();
  const entryRoute = isAuthenticated ? '/dashboard' : '/login';

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-900">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0A1628] text-sky-400">
              <Coffee className="h-5 w-5" />
            </div>
            <span className="text-base font-bold tracking-tight text-slate-900">ECOF OS</span>
          </Link>

          <nav aria-label="Điều hướng trang giới thiệu" className="hidden items-center gap-6 text-xs font-semibold text-slate-700 md:flex">
            <a href="#mo-hinh" className="hover:text-sky-700">Mô Hình M1–M3</a>
            <a href="#tai-chinh" className="hover:text-sky-700">Mô Phỏng Lợi Nhuận</a>
            <a href="#lo-trinh" className="hover:text-sky-700">Lộ Trình 6 Bậc</a>
            <a href="#quan-tri" className="hover:text-sky-700">Bảo Vệ Lao Động</a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            {isAuthenticated && (
              <span className="hidden rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 sm:inline-block">
                {activeProfile.fullName}
              </span>
            )}
            <Link
              to={entryRoute}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1628] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-sky-400" />
              <span>{isAuthenticated ? 'Vào Hệ Thống CRM' : 'Đăng Nhập'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <section className="border-b border-slate-800 bg-[#0A1628] py-14 text-white sm:py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="text-3xl font-bold leading-tight sm:text-5xl">
              Hệ Điều Hành Nhượng Quyền Đồng Sở Hữu Cùng Nhân Viên
            </h1>
            <p className="mt-4 max-w-[64ch] text-base leading-relaxed text-sky-100">
              <strong>Work Together – Own Together – Grow Together.</strong> Doanh nghiệp cung cấp vốn, thương hiệu, công nghệ và chuỗi cung ứng; nhân viên tích lũy quyền đồng sở hữu minh bạch ngay tại điểm bán mình trực tiếp vận hành.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={entryRoute}
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-sky-400"
              >
                {isAuthenticated ? 'Mở Bảng Điều Khiển CRM' : 'Đăng Nhập Hệ Thống'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#tai-chinh"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-sm font-semibold text-sky-100 transition hover:border-slate-400 hover:text-white"
              >
                <SlidersHorizontal className="h-4 w-4" /> Tính Thử Lợi Nhuận Xe M1
              </a>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-800 pt-4 text-xs text-slate-200">
              <span>12 điểm bán thí điểm (M1/M2/M3)</span>
              <span>Điểm hòa vốn M1: <strong className="num text-sky-300">62 ly/ngày</strong></span>
              <span>Bảo vệ lương cứng <strong className="num text-emerald-300">100%</strong></span>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-700 bg-slate-900 p-6 lg:col-span-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-sm font-bold text-white">Cấu Trúc Đồng Sở Hữu 1 Điểm Bán</h2>
              <span className="num text-xs font-semibold text-emerald-400">Tổng = 100,00%</span>
            </div>

            <div className="mt-4 flex h-3 overflow-hidden rounded-full bg-slate-800">
              {CAP_ALLOCATION.map((row) => (
                <div key={row.label} className={row.color} style={{ width: `${row.pct}%` }} title={`${row.label}: ${row.pct}%`} />
              ))}
            </div>

            <dl className="mt-4 space-y-2.5 text-xs">
              {CAP_ALLOCATION.map((row) => (
                <div key={row.label} className="flex items-center justify-between gap-2 text-slate-200">
                  <dt className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${row.color}`} />
                    <span>{row.label}</span>
                  </dt>
                  <dd className="num font-bold text-white">{row.pct}%</dd>
                </div>
              ))}
            </dl>

            <div className="mt-4 rounded-xl border border-emerald-800/70 bg-emerald-950/60 px-3.5 py-2.5 text-xs text-emerald-200">
              Kịch bản 100 ly/ngày: Nhóm quản lý & nhân viên (35% vốn) nhận thêm khoảng <strong className="num text-white">2,61 triệu đ/tháng</strong> ngoài lương.
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800 pt-4 text-center text-xs">
              <div>
                <div className="text-slate-300">Vốn xe M1</div>
                <div className="num mt-0.5 font-bold text-white">60 triệu</div>
              </div>
              <div>
                <div className="text-slate-300">Điểm hòa vốn</div>
                <div className="num mt-0.5 font-bold text-sky-300">62 ly/ngày</div>
              </div>
              <div>
                <div className="text-slate-300">Thác chia lời</div>
                <div className="num mt-0.5 font-bold text-emerald-400">30% / 70%</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="mo-hinh" className="mx-auto max-w-6xl px-4 pt-14 sm:px-6">
        <div className="max-w-[68ch]">
          <h2 className="text-2xl font-bold text-slate-900">Ba Mô Hình Điểm Bán & Lộ Trình 36 Tháng</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Khởi đầu tinh gọn từ xe cà phê M1 để kiểm chứng đơn vị kinh tế trước khi nhân bản lên Kiosk M2, Community Store M3 và mở rộng cụm 100 điểm bán trong 36 tháng.
          </p>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-5 py-3.5">Phân khúc</th>
                <th className="px-4 py-3.5">Quy mô nhân sự & diện tích</th>
                <th className="px-4 py-3.5">Vốn đầu tư giả định</th>
                <th className="px-5 py-3.5">Vai trò trong lộ trình mở rộng</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {STORE_FORMATS.map((fmt) => (
                <tr key={fmt.code} className="hover:bg-slate-50/70">
                  <td className="px-5 py-4">
                    <span className="font-mono font-bold text-sky-700">{fmt.code}</span> · <strong className="text-slate-900">{fmt.name}</strong>
                  </td>
                  <td className="px-4 py-4 text-slate-700">{fmt.team} · {fmt.space}</td>
                  <td className="px-4 py-4">
                    <div className="num font-bold text-slate-900">{fmt.capital}</div>
                    <div className="mt-1.5 h-1.5 w-28 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-sky-600" style={{ width: `${fmt.scalePct}%` }} />
                    </div>
                  </td>
                  <td className="px-5 py-4 text-slate-600">{fmt.highlight}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <LandingEcosystemAndVision />
      <LandingInteractiveSection isAuthenticated={isAuthenticated} />
    </div>
  );
}
