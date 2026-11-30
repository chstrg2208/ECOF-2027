import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Coffee, ShieldCheck, Users } from 'lucide-react';
import { fetchStores, formatVnd, SEED_STORES } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';

const ECOSYSTEM_PILLARS = [
  { title: 'ECOF Holding', desc: 'Thương hiệu, vốn, tiêu chuẩn, công nghệ & chuỗi cung ứng minh bạch giá.' },
  { title: 'Ownership Academy', desc: 'Đào tạo 8 năng lực cốt lõi, chấm thực hành & chứng nhận kế nhiệm.' },
  { title: 'Ownership Program', desc: 'Sổ vốn bất biến, 5 cơ chế tích lũy, vesting & chia lời 30/70.' },
  { title: 'ECOF Stores', desc: 'Đơn vị kinh doanh M1/M2/M3 — nhân viên đồng sở hữu trực tiếp.' },
];

export default function OverviewDashboardPage() {
  const { activeProfile } = useRoleDemo();
  const [stores, setStores] = useState(SEED_STORES);
  const [source, setSource] = useState('offline-seed');

  useEffect(() => {
    fetchStores().then(({ data, source: src }) => {
      if (Array.isArray(data) && data.length > 0) setStores(data);
      setSource(src);
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-200 bg-gradient-to-r from-[#1C1917] to-[#292524] p-6 text-white">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
            Xin chào, {activeProfile.fullName} ({activeProfile.roleLabel})
          </div>
          <h1 className="mt-1 text-2xl font-bold">Hệ Điều Hành Nhượng Quyền Đồng Sở Hữu ECOF OS</h1>
          <p className="mt-1 max-w-2xl text-sm text-stone-300">
            Nhân viên nhận đủ lương cứng độc lập và từng bước tích lũy quyền sở hữu chính cửa hàng mình vận hành.
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <span className="rounded-full bg-stone-800 px-3 py-1 text-xs text-stone-300">
            Data source: <strong className="text-emerald-400">{source}</strong>
          </span>
          <Link
            to="/pnl-waterfall"
            className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-500"
          >
            Mở Mô Phỏng P&L Xe M1 <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Cửa hàng hoạt động</span>
            <Coffee className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-bold">{stores.length} điểm bán</div>
          <div className="mt-1 text-xs text-stone-500">Mục tiêu Tháng 1–6: 3 xe kiểm chứng</div>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Lương cứng của bạn</span>
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">
            {activeProfile.baseSalaryVnd > 0 ? formatVnd(activeProfile.baseSalaryVnd) : 'Holding Pool'}
          </div>
          <div className="mt-1 text-xs text-stone-500">Độc lập tuyệt đối, không bị trừ khi lỗ</div>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Tỷ lệ Vested hiện tại</span>
            <Building2 className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-bold">{activeProfile.equityPct}%</div>
          <div className="mt-1 text-xs text-stone-500">Tại cửa hàng {activeProfile.storeCode}</div>
        </div>
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="flex items-center justify-between text-xs font-medium text-stone-500">
            <span>Điểm hòa vốn xe M1</span>
            <Users className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-bold">62 ly / ngày</div>
          <div className="mt-1 text-xs text-stone-500">Kịch bản chuẩn: 100 ly/ngày × 22.000đ</div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="text-base font-bold">3 Mô Hình Cửa Hàng Chuẩn Hóa</h2>
          <div className="mt-3 space-y-3">
            {stores.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-lg border border-stone-100 bg-stone-50 p-3">
                <div>
                  <div className="text-sm font-semibold">
                    {s.code} — {s.name}
                  </div>
                  <div className="mt-0.5 text-xs text-stone-500">
                    Loại: {s.storeFormat} • Pháp lý: {s.legalStage}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-amber-700">{formatVnd(s.investedCapitalVnd)}</div>
                  <div className="text-[11px] text-stone-500">Dự phòng: {formatVnd(s.reserveFundBalanceVnd)}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-5">
          <h2 className="text-base font-bold">4 Cấu Phần Hệ Sinh Thái ECOF</h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {ECOSYSTEM_PILLARS.map((item) => (
              <div key={item.title} className="rounded-lg border border-stone-100 bg-stone-50 p-3">
                <div className="text-sm font-semibold text-amber-800">{item.title}</div>
                <p className="mt-1 text-xs leading-relaxed text-stone-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
