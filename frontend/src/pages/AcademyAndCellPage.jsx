import { useState } from 'react';
import { ArrowUpRight, CheckCircle2, Lock, Unlock } from 'lucide-react';
import { ACADEMY_COMPETENCIES, CAREER_LEVELS } from '../data/ecofSeedData';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';

const CELL_STAGES = [
  { key: 'MOTHER_STORE_CHECK', label: '1. Kiểm tra Lãi Cửa Hàng Mẹ' },
  { key: 'SITE_UNDERWRITING', label: '2. Thẩm định Điểm Mở Mới' },
  { key: 'POST_SPLIT_KPI_TRACKING', label: '3. Theo dõi Vận hành 2 Xe' },
  { key: 'COMPLETED', label: '4. Đạt Chuẩn & Mở Khóa Thưởng' },
];

export default function AcademyAndCellPage() {
  const { activeProfile } = useRoleDemo();
  const { staffAcademy, cellReplications, toggleCompetencySignOff, promoteStaffTier, advanceCellStage } = useEcofWorkspace();

  const [tab, setTab] = useState('academy');
  const [selectedStaffId, setSelectedStaffId] = useState(staffAcademy[0]?.id || 'staff-lan');
  const [toast, setToast] = useState(null);

  const selectedStaff = staffAcademy.find((s) => s.id === selectedStaffId) || staffAcademy[0];
  const score = selectedStaff.signedOff.filter(Boolean).length;
  const currentTier = CAREER_LEVELS.find((c) => c.code === selectedStaff.tierCode) || CAREER_LEVELS[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold">Luồng 4: Academy 8 Năng Lực, 6 Bậc & Nhân Bản Tế Bào (Mục 7, 10, 11)</h1>
          <p className="text-sm text-stone-500">
            Thăng cấp phi tự động theo năng lực thực tế; thưởng đào tạo chỉ mở khóa khi cả Cửa hàng Mẹ và Cửa hàng Mới đạt KPI (chống đa cấp).
          </p>
        </div>
        <div className="flex rounded-lg border border-stone-200 bg-white p-1">
          <button
            type="button"
            onClick={() => setTab('academy')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${tab === 'academy' ? 'bg-stone-900 text-white' : 'text-stone-600'}`}
          >
            Academy & Thăng Cấp 6 Bậc
          </button>
          <button
            type="button"
            onClick={() => setTab('cell')}
            className={`rounded-md px-3.5 py-1.5 text-xs font-semibold ${tab === 'cell' ? 'bg-stone-900 text-white' : 'text-stone-600'}`}
          >
            Kanban Nhân Bản Cửa Hàng
          </button>
        </div>
      </div>

      {toast && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${toast.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
          {toast.message}
        </div>
      )}

      {tab === 'academy' ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
            {CAREER_LEVELS.map((tier) => {
              const active = tier.code === selectedStaff.tierCode;
              return (
                <div
                  key={tier.code}
                  className={`rounded-xl border p-3.5 ${active ? 'border-amber-600 bg-amber-50' : 'border-stone-200 bg-white'}`}
                >
                  <div className="text-[11px] font-bold text-amber-700">Bậc {tier.order} • {tier.timeRange}</div>
                  <div className="mt-1 text-sm font-bold">{tier.title}</div>
                  <p className="mt-1 text-xs text-stone-600">{tier.detail}</p>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-stone-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
              <div className="flex items-center gap-3">
                <span className="text-xs font-semibold text-stone-500">Chọn nhân sự đánh giá:</span>
                <select
                  value={selectedStaff.id}
                  onChange={(e) => setSelectedStaffId(e.target.value)}
                  className="rounded-lg border border-stone-300 px-3 py-1.5 text-sm font-semibold"
                >
                  {staffAcademy.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.fullName} ({st.signedOff.filter(Boolean).length}/8)
                    </option>
                  ))}
                </select>
                <span className="rounded bg-stone-100 px-2.5 py-1 text-xs font-medium">
                  Cấp hiện tại: <strong>{currentTier.title}</strong>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setToast(promoteStaffTier(selectedStaff.id, activeProfile))}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <ArrowUpRight className="h-4 w-4" /> Xét Thăng Cấp ({score}/8 năng lực)
              </button>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
              {ACADEMY_COMPETENCIES.map((label, idx) => {
                const passed = selectedStaff.signedOff[idx];
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setToast(toggleCompetencySignOff(selectedStaff.id, idx, activeProfile))}
                    className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-left text-xs font-semibold transition ${
                      passed ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-stone-200 bg-stone-50 text-stone-600 hover:border-amber-400'
                    }`}
                  >
                    <span>{label}</span>
                    {passed ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> : <Lock className="h-3.5 w-3.5 shrink-0 text-stone-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {CELL_STAGES.map((col) => {
            const cards = cellReplications.filter((c) => c.stage === col.key);
            return (
              <div key={col.key} className="rounded-xl bg-stone-100 p-3.5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-bold text-stone-800">{col.label}</span>
                  <span className="rounded-full bg-stone-200 px-2 py-0.5 text-[10px] font-bold">{cards.length}</span>
                </div>
                <div className="space-y-3">
                  {cards.map((card) => (
                    <div key={card.id} className="rounded-lg border border-stone-200 bg-white p-3.5 shadow-xs">
                      <div className="text-sm font-bold text-stone-900">{card.title}</div>
                      <div className="mt-1 text-xs text-stone-600">Mentor: {card.mentorName}</div>
                      <div className="text-xs text-stone-600">Kế nhiệm: <strong>{card.successorName}</strong></div>
                      <div className="mt-2 flex items-center gap-1.5 text-[11px]">
                        {card.mentorBonusUnlocked ? (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 font-semibold text-emerald-800">
                            <Unlock className="h-3 w-3" /> Đã mở thưởng Đào tạo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-800">
                            <Lock className="h-3 w-3" /> Khóa thưởng (chờ KPI 2 xe)
                          </span>
                        )}
                      </div>
                      {card.stage !== 'COMPLETED' && (
                        <button
                          type="button"
                          onClick={() => setToast(advanceCellStage(card.id, activeProfile))}
                          className="mt-3 w-full rounded-md bg-stone-900 py-1.5 text-xs font-semibold text-white hover:bg-stone-800"
                        >
                          Chuyển Bước Tiếp Theo
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
