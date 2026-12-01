import { useState } from 'react';
import { Award, CheckCircle2, GitBranch, X } from 'lucide-react';
import useModalEscape from '../hooks/useModalEscape';

const QUIZ_QUESTIONS = [
  {
    q: 'Mức sản lượng hòa vốn giả định của xe cà phê M1 (60 triệu) là bao nhiêu?',
    options: ['45 ly/ngày', '62 ly/ngày', '95 ly/ngày'],
    answerIdx: 1,
  },
  {
    q: 'Khi cuối tháng xe M1 có lãi sau thuế 10,66 triệu, hệ thống trích lập thế nào?',
    options: ['Giữ 30% vào Quỹ dự phòng xe, chia 70% theo tỷ lệ cổ phần', 'Chia hết 100% tiền mặt cuối tháng', 'Trích 50% cho Holding, 50% cho quản lý'],
    answerIdx: 0,
  },
  {
    q: 'Nếu cửa hàng bán dưới 62 ly/ngày và bị lỗ trong tháng, lương nhân viên xử lý ra sao?',
    options: ['Trừ vào lương cứng để bù lỗ xe', 'Tạm giữ 50% lương sang tháng sau', 'Nhận đủ 100% lương cứng độc lập, phần chia lời bằng 0đ'],
    answerIdx: 2,
  },
  {
    q: 'Cơ cấu cổ phần mục tiêu 100% tại một điểm bán ECOF chuẩn gồm:',
    options: ['70% Holding / 30% Quản lý', '60% Holding / 20% Quản lý / 15% Nhân viên / 5% Quỹ chung', '50% Holding / 50% Nhân viên'],
    answerIdx: 1,
  },
  {
    q: 'Nguyên tắc kiểm soát phê duyệt Maker–Checker trong ECOF OS quy định:',
    options: ['Người tạo đề xuất (Maker) không được tự bấm duyệt (Checker)', 'Quản lý xe tự tạo và tự giải ngân ngay', 'AI Advisor tự động duyệt thay Admin'],
    answerIdx: 0,
  },
];

export default function AcademyQuizAndCellModal({
  open,
  mode,
  onClose,
  selectedStaff,
  stores,
  actorProfile,
  onSubmitQuiz,
  onCreateCell,
}) {
  const [answers, setAnswers] = useState([1, 0, 2, 1, 0]);
  const [quizFeedback, setQuizFeedback] = useState(null);
  const [motherStoreCode, setMotherStoreCode] = useState(stores[0]?.code || 'M1-HCM-001');
  const [title, setTitle] = useState('Xe ECOF Nguyễn Thị Minh Khai Q1');
  const [successorName, setSuccessorName] = useState('Trần Nhật Minh');
  const [storeFormat, setStoreFormat] = useState('M1_CART');
  const [capitalVnd, setCapitalVnd] = useState(60000000);
  const [cellError, setCellError] = useState('');

  useModalEscape(open, () => onClose());

  if (!open) return null;

  const handleGradeQuiz = (e) => {
    e.preventDefault();
    const score = QUIZ_QUESTIONS.reduce((sum, item, idx) => sum + (answers[idx] === item.answerIdx ? 1 : 0), 0);
    const res = onSubmitQuiz(selectedStaff.id, score, QUIZ_QUESTIONS.length, actorProfile.fullName);
    setQuizFeedback({ ...res, score, total: QUIZ_QUESTIONS.length });
  };

  const handleCreateCellSubmit = (e) => {
    e.preventDefault();
    const res = onCreateCell({ motherStoreCode, title, successorName, storeFormat, capitalVnd, expectedCupsPerDay: 92 }, actorProfile);
    if (!res.ok) {
      setCellError(res.message);
      return;
    }
    setCellError('');
    onClose(res);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={() => onClose()}>
      <div className="animate-panel-in max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            {mode === 'quiz' ? <Award className="h-4 w-4 text-emerald-700" /> : <GitBranch className="h-4 w-4 text-sky-700" />}
            <h2 className="text-base font-bold text-slate-900">
              {mode === 'quiz' ? `Sát Hạch Lý Thuyết Academy — ${selectedStaff?.fullName}` : 'Đề Xuất Nhân Bản Tế Bào (Mở Xe Mới)'}
            </h2>
          </div>
          <button type="button" onClick={() => onClose()} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700">
            <X className="h-4 w-4" />
          </button>
        </div>

        {mode === 'quiz' ? (
          <form onSubmit={handleGradeQuiz} className="mt-4 space-y-4 text-xs">
            {QUIZ_QUESTIONS.map((item, qIdx) => (
              <div key={item.q} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                <div className="font-bold text-slate-900">Câu {qIdx + 1}: {item.q}</div>
                <div className="mt-2 space-y-1.5">
                  {item.options.map((opt, oIdx) => (
                    <label key={opt} className="flex cursor-pointer items-center gap-2 text-slate-700">
                      <input
                        type="radio"
                        name={`q-${qIdx}`}
                        checked={answers[qIdx] === oIdx}
                        onChange={() => setAnswers((prev) => prev.map((v, idx) => (idx === qIdx ? oIdx : v)))}
                        className="accent-sky-600"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
            {quizFeedback && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 font-semibold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> {quizFeedback.message}
              </div>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => onClose(quizFeedback)} className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">
                Đóng
              </button>
              <button type="submit" className="rounded-lg bg-[#0A1628] px-4 py-2 font-semibold text-white hover:bg-slate-800">
                Nộp Bài & Chấm Điểm Tự Động
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleCreateCellSubmit} className="mt-4 space-y-3 text-xs">
            <label className="block">
              <span className="font-medium text-slate-600">Cửa hàng mẹ đào tạo nhân sự *</span>
              <select value={motherStoreCode} onChange={(e) => setMotherStoreCode(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-medium text-slate-900">
                {stores.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} — {s.name} ({s.avgCupsPerDay} ly/ngày)
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="font-medium text-slate-600">Tên điểm mở mới *</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" required />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block">
                <span className="font-medium text-slate-600">Người kế nhiệm tại xe cũ *</span>
                <input value={successorName} onChange={(e) => setSuccessorName(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900" required />
              </label>
              <label className="block">
                <span className="font-medium text-slate-600">Vốn dự kiến (VNĐ)</span>
                <input type="number" step="5000000" value={capitalVnd} onChange={(e) => setCapitalVnd(Number(e.target.value) || 0)} className="num mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-bold text-slate-900" />
              </label>
            </div>
            <label className="block">
              <span className="font-medium text-slate-600">Mô hình điểm mới</span>
              <select value={storeFormat} onChange={(e) => setStoreFormat(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 font-medium text-slate-900">
                <option value="M1_CART">M1 — Mobile Coffee Cart</option>
                <option value="M2_KIOSK">M2 — Micro Coffee Kiosk</option>
                <option value="M3_STORE">M3 — Community Coffee Store</option>
              </select>
            </label>
            {cellError && <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-rose-800">{cellError}</div>}
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => onClose()} className="rounded-lg border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50">
                Hủy
              </button>
              <button type="submit" className="rounded-lg bg-[#0A1628] px-4 py-2 font-semibold text-white hover:bg-slate-800">
                Tạo Hồ Sơ Tách Xe Mới
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
