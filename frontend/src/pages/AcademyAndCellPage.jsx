import { useState } from 'react';
import { ArrowUpRight, Award, CheckCircle2, ChevronLeft, ChevronRight, Columns3, GitBranch, List, Lock, Unlock } from 'lucide-react';
import { ACADEMY_COMPETENCIES, CAREER_LEVELS } from '../data/ecofSeedData';
import { formatVnd } from '../services/ecofApi';
import { useRoleDemo } from '../context/RoleDemoContext';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import AcademyQuizAndCellModal from '../components/AcademyQuizAndCellModal';
import SavedViewTabs from '../components/SavedViewTabs';
import SlideOverDrawer from '../components/SlideOverDrawer';

const CELL_COLUMNS = [
  { key: 'MOTHER_STORE_CHECK', label: 'KIỂM TRA CỬA HÀNG MẸ' },
  { key: 'SITE_UNDERWRITING', label: 'THẨM ĐỊNH ĐIỂM MỞ MỚI' },
  { key: 'POST_SPLIT_KPI_TRACKING', label: 'THEO DÕI VẬN HÀNH 2 XE' },
  { key: 'COMPLETED', label: 'ĐẠT CHUẨN & MỞ THƯỞNG' },
];

export default function AcademyAndCellPage() {
  const { activeProfile } = useRoleDemo();
  const { stores, staffAcademy, cellReplications, toggleCompetencySignOff, promoteStaffTier, advanceCellStage, submitAcademyQuizScore, createCellReplicationProposal } = useEcofWorkspace();

  const [view, setView] = useState('cell-kanban');
  const [search, setSearch] = useState('');
  const [collapsedCols, setCollapsedCols] = useState({});
  const [selectedStaffId, setSelectedStaffId] = useState(staffAcademy[0]?.id || 'staff-01');
  const [drawerCard, setDrawerCard] = useState(null);
  const [modalMode, setModalMode] = useState(null);
  const [toast, setToast] = useState(null);

  const q = search.trim().toLowerCase();
  const filteredCells = cellReplications.filter(
    (c) => !q || `${c.code} ${c.title} ${c.mentorName} ${c.successorName}`.toLowerCase().includes(q),
  );
  const filteredStaff = staffAcademy.filter(
    (s) => !q || `${s.fullName} ${s.storeCode} ${s.tierCode}`.toLowerCase().includes(q),
  );

  const selectedStaff = staffAcademy.find((s) => s.id === selectedStaffId) || staffAcademy[0];
  const selectedScore = selectedStaff.signedOff.filter(Boolean).length;

  const toggleCol = (key) => setCollapsedCols((prev) => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Academy 8 Năng Lực, 6 Bậc & Kanban Nhân Bản Cửa Hàng</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            Thăng cấp phi tự động dựa trên năng lực thực tế; thưởng đào tạo chỉ mở khóa khi cả 2 xe vận hành đạt chuẩn (chống đa cấp).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setModalMode('cell')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1628] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <GitBranch className="h-3.5 w-3.5" /> + Đề Xuất Tách Xe Mới
          </button>
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
            <button
              type="button"
              onClick={() => setView('cell-kanban')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${view === 'cell-kanban' ? 'bg-sky-50 text-sky-700' : 'text-slate-600'}`}
            >
              <Columns3 className="h-3.5 w-3.5" /> Kanban Nhân Bản
            </button>
            <button
              type="button"
              onClick={() => setView('cell-list')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold ${view === 'cell-list' ? 'bg-sky-50 text-sky-700' : 'text-slate-600'}`}
            >
              <List className="h-3.5 w-3.5" /> List Nhân Bản
            </button>
          </div>
        </div>
      </div>

      <SavedViewTabs
        views={[
          { key: 'cell-kanban', label: 'Pipeline Nhân Bản (Cell Replication)', count: cellReplications.length },
          { key: 'academy-matrix', label: 'Ma Trận 12 Nhân Sự Academy', count: staffAcademy.length },
          { key: 'competency-eval', label: 'Chấm Điểm 8 Năng Lực & Thăng Cấp' },
        ]}
        activeView={view === 'cell-list' ? 'cell-kanban' : view}
        onSelectView={setView}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Tìm hồ sơ nhân bản, mentor, nhân sự..."
      />

      {toast && (
        <div className={`rounded-xl border px-4 py-3 text-sm ${toast.ok ? 'border-emerald-200 bg-emerald-50 text-emerald-900' : 'border-rose-200 bg-rose-50 text-rose-900'}`}>
          {toast.message}
        </div>
      )}

      {view === 'cell-kanban' && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {CELL_COLUMNS.map((col) => {
            const cards = filteredCells.filter((c) => c.stage === col.key);
            const totalCap = cards.reduce((s, c) => s + c.capitalVnd, 0);
            const collapsed = collapsedCols[col.key];
            if (collapsed) {
              return (
                <div key={col.key} className="flex w-11 shrink-0 flex-col items-center rounded-xl border border-slate-200 bg-slate-100 py-3">
                  <button type="button" onClick={() => toggleCol(col.key)} aria-label={`Mở rộng ${col.label}`} className="text-slate-500 hover:text-slate-900">
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <span className="mt-4 [writing-mode:vertical-rl] rotate-180 text-[11px] font-bold tracking-wide text-slate-600">
                    {col.label} ({cards.length})
                  </span>
                </div>
              );
            }
            return (
              <div key={col.key} className="flex w-80 shrink-0 flex-col rounded-xl border border-slate-200 bg-[#EEF2F6] p-2.5">
                <div className="mb-2.5 flex items-center justify-between px-1">
                  <div>
                    <div className="text-[11px] font-bold tracking-wide text-slate-700">{col.label}</div>
                    <div className="num text-[11px] text-slate-500">{cards.length} hồ sơ · {formatVnd(totalCap)}</div>
                  </div>
                  <button type="button" onClick={() => toggleCol(col.key)} aria-label={`Thu gọn ${col.label}`} className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700">
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {cards.map((card) => (
                    <div
                      key={card.id}
                      onClick={() => setDrawerCard(card)}
                      className="cursor-pointer rounded-lg border border-slate-200 bg-white p-3.5 transition hover:border-sky-400"
                    >
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono font-bold text-sky-700">{card.code}</span>
                        <span className="num font-semibold text-slate-600">{card.expectedCupsPerDay} ly/ngày</span>
                      </div>
                      <div className="mt-1 text-sm font-bold text-slate-900">{card.title}</div>
                      <div className="mt-2 space-y-1 text-xs text-slate-600">
                        <div>Vốn dự kiến: <strong className="num text-slate-800">{formatVnd(card.capitalVnd)}</strong></div>
                        <div>Mentor: <strong>{card.mentorName}</strong></div>
                        <div>Kế nhiệm: <strong>{card.successorName}</strong></div>
                      </div>
                      <div className="mt-2.5 flex items-center justify-between border-t border-slate-100 pt-2">
                        {card.mentorBonusUnlocked ? (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                            <Unlock className="h-3 w-3" /> Mở thưởng Đào tạo
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                            <Lock className="h-3 w-3" /> Khóa thưởng
                          </span>
                        )}
                        {card.stage !== 'COMPLETED' && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setToast(advanceCellStage(card.id, activeProfile));
                            }}
                            className="rounded bg-[#0A1628] px-2 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
                          >
                            Bước tiếp
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {view === 'cell-list' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Mã</th>
                <th className="px-4 py-3">Điểm Mở Mới</th>
                <th className="px-4 py-3">Mentor</th>
                <th className="px-4 py-3">Kế Nhiệm</th>
                <th className="px-4 py-3 text-right">Vốn</th>
                <th className="px-4 py-3">Giai Đoạn</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredCells.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-4 py-8 text-center text-xs text-slate-500">
                    Không có hồ sơ nhân bản khớp từ khóa.{' '}
                    <button type="button" onClick={() => setSearch('')} className="font-semibold text-sky-700 underline">
                      Xóa bộ lọc
                    </button>
                  </td>
                </tr>
              ) : (
                filteredCells.map((c) => (
                  <tr key={c.id} onClick={() => setDrawerCard(c)} className="cursor-pointer hover:bg-sky-50/40">
                    <td className="px-4 py-3 font-mono font-bold text-sky-700">{c.code}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{c.title}</td>
                    <td className="px-4 py-3">{c.mentorName}</td>
                    <td className="px-4 py-3">{c.successorName}</td>
                    <td className="px-4 py-3 text-right font-semibold">{formatVnd(c.capitalVnd)}</td>
                    <td className="px-4 py-3 font-medium text-slate-700">{c.stage}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {view === 'academy-matrix' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Nhân sự</th>
                <th className="px-4 py-3">Cửa hàng</th>
                <th className="px-4 py-3">Cấp bậc hiện tại</th>
                <th className="px-4 py-3">Chứng chỉ 8 năng lực</th>
                <th className="px-4 py-3 text-right">Lương cứng</th>
                <th className="px-4 py-3 text-right">Cổ phần</th>
                <th className="px-4 py-3 text-right">Chấm điểm</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-xs text-slate-500">
                    Không tìm thấy nhân sự khớp từ khóa.{' '}
                    <button type="button" onClick={() => setSearch('')} className="font-semibold text-sky-700 underline">
                      Xóa bộ lọc
                    </button>
                  </td>
                </tr>
              ) : (
                filteredStaff.map((st) => {
                  const count = st.signedOff.filter(Boolean).length;
                  return (
                    <tr key={st.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        <div>{st.fullName}</div>
                        {st.quizScore !== undefined && (
                          <span className="mt-0.5 inline-block rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                            Lý thuyết: {st.quizScore}/{st.quizTotal || 5}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-sky-700">{st.storeCode}</td>
                      <td className="px-4 py-3"><span className="rounded bg-slate-100 px-2 py-0.5 font-semibold">{st.tierCode}</span></td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          {st.signedOff.map((ok, i) => (
                            <span key={`${st.id}-${i}`} className={`h-2 w-2 rounded-full ${ok ? 'bg-emerald-500' : 'bg-slate-200'}`} />
                          ))}
                          <span className="num ml-1.5 font-bold text-slate-700">{count}/8</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-emerald-700">{st.salaryVnd > 0 ? formatVnd(st.salaryVnd) : 'Holding'}</td>
                      <td className="px-4 py-3 text-right font-bold">{st.equityPct}%</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedStaffId(st.id);
                            setView('competency-eval');
                          }}
                          className="rounded border border-slate-200 px-2.5 py-1 text-xs font-semibold text-sky-700 hover:bg-sky-50"
                        >
                          Đánh giá
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {view === 'competency-eval' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
            {CAREER_LEVELS.map((tier) => (
              <div key={tier.code} className={`rounded-xl border p-3 ${tier.code === selectedStaff.tierCode ? 'border-sky-600 bg-sky-50' : 'border-slate-200 bg-white'}`}>
                <div className="text-[11px] font-bold text-sky-700">Bậc {tier.order} · {tier.timeRange}</div>
                <div className="mt-0.5 text-sm font-bold text-slate-900">{tier.title}</div>
                <p className="mt-1 text-[11px] text-slate-600">{tier.detail}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <select value={selectedStaff.id} onChange={(e) => setSelectedStaffId(e.target.value)} className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold">
                  {staffAcademy.map((st) => (
                    <option key={st.id} value={st.id}>{st.fullName} ({st.signedOff.filter(Boolean).length}/8)</option>
                  ))}
                </select>
                <span className="text-xs text-slate-500">Cấp hiện tại: <strong className="text-slate-900">{selectedStaff.tierCode}</strong></span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalMode('quiz')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800 hover:bg-sky-100"
                >
                  <Award className="h-4 w-4" /> Thi Sát Hạch Lý Thuyết (5 Câu)
                </button>
                <button
                  type="button"
                  onClick={() => setToast(promoteStaffTier(selectedStaff.id, activeProfile))}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
                >
                  <ArrowUpRight className="h-4 w-4" /> Xét Thăng Cấp ({selectedScore}/8)
                </button>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
              {ACADEMY_COMPETENCIES.map((label, idx) => {
                const passed = selectedStaff.signedOff[idx];
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setToast(toggleCompetencySignOff(selectedStaff.id, idx, activeProfile))}
                    className={`flex items-center justify-between rounded-lg border px-3.5 py-3 text-left text-xs font-semibold ${
                      passed ? 'border-emerald-300 bg-emerald-50 text-emerald-900' : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-sky-400'
                    }`}
                  >
                    <span>{label}</span>
                    {passed ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> : <Lock className="h-3.5 w-3.5 shrink-0 text-slate-400" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <AcademyQuizAndCellModal
        open={Boolean(modalMode)}
        mode={modalMode}
        onClose={(res) => {
          setModalMode(null);
          if (res?.message) setToast(res);
        }}
        selectedStaff={selectedStaff}
        stores={stores}
        actorProfile={activeProfile}
        onSubmitQuiz={submitAcademyQuizScore}
        onCreateCell={createCellReplicationProposal}
      />

      <SlideOverDrawer
        open={Boolean(drawerCard)}
        onClose={() => setDrawerCard(null)}
        title={drawerCard ? `${drawerCard.code} — ${drawerCard.title}` : ''}
        subtitle={drawerCard ? `Mentor: ${drawerCard.mentorName} · Kế nhiệm: ${drawerCard.successorName}` : ''}
        badge={drawerCard?.stage}
        entityKey={drawerCard?.code || ''}
        fields={
          drawerCard
            ? [
                { label: 'Mô hình cửa hàng mới', value: drawerCard.storeFormat },
                { label: 'Vốn đầu tư dự kiến', value: formatVnd(drawerCard.capitalVnd) },
                { label: 'Sản lượng kỳ vọng', value: `${drawerCard.expectedCupsPerDay} ly/ngày` },
                { label: 'Cửa hàng mẹ có lãi ổn định', value: drawerCard.motherStoreProfitable ? 'Đạt chuẩn' : 'Chưa đạt' },
                { label: 'Người kế nhiệm sẵn sàng', value: drawerCard.successorReady ? 'Đã đủ 8/8 năng lực' : 'Đang đào tạo' },
                { label: 'Thưởng đào tạo (Chống đa cấp)', value: drawerCard.mentorBonusUnlocked ? 'Đã mở khóa' : 'Đang khóa chờ KPI 2 xe' },
              ]
            : []
        }
      />
    </div>
  );
}
