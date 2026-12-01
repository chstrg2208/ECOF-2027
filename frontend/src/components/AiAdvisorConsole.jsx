import { useState } from 'react';
import { Bot, Send, ShieldAlert } from 'lucide-react';
import { formatVnd } from '../services/ecofApi';

const PRESET_PROMPTS = [
  'Xe nào đang dưới mốc hòa vốn 62 ly/ngày?',
  'Tồn kho nguyên liệu nào cần nhập gấp?',
  'Thống kê quỹ dự phòng 30% trên toàn chuỗi?',
  'Cửa hàng nào đủ điều kiện nhân bản tế bào?',
];

export default function AiAdvisorConsole({
  activeStore,
  stores,
  inventory,
  cellReplications,
  activeProfile,
  onRestock,
  onToast,
}) {
  const lowStockItems = inventory.filter((i) => i.stockQty <= i.minAlertQty);
  const forecastedCups = Math.max(70, Math.round(activeStore.avgCupsPerDay * 1.12));

  const buildReply = (question) => {
    const q = question.toLowerCase();
    if (q.includes('62') || q.includes('hòa vốn') || q.includes('lỗ')) {
      const below = stores.filter((s) => s.avgCupsPerDay < 62);
      if (below.length === 0) return 'Tất cả cửa hàng hiện tại đều đang đạt từ 62 ly/ngày trở lên.';
      return `Có ${below.length} điểm dưới 62 ly/ngày: ${below.map((s) => `${s.code} (${s.avgCupsPerDay} ly/ngày)`).join(', ')}. Theo quy định bảo vệ lao động, lương cứng tại các xe này vẫn trả đủ 100%, cổ tức chia 0đ.`;
    }
    if (q.includes('tồn kho') || q.includes('nhập')) {
      if (lowStockItems.length === 0) return 'Tồn kho 8 SKU Holding hiện an toàn cho 5 ngày vận hành tiếp theo.';
      return `Cảnh báo ${lowStockItems.length} SKU chạm ngưỡng tối thiểu: ${lowStockItems.map((i) => `${i.name} (còn ${i.stockQty} ${i.unit})`).join('; ')}. Bạn có thể bấm Nhập +1 gói ngay ở thẻ bên trên.`;
    }
    if (q.includes('nhân bản') || q.includes('tách')) {
      const eligible = stores.filter((s) => s.avgCupsPerDay >= 95);
      return `Có ${eligible.length} cửa hàng mẹ đạt >= 95 ly/ngày sẵn sàng tách tế bào (tiêu biểu ${eligible.slice(0, 3).map((s) => s.code).join(', ')}). Hiện Pipeline có ${cellReplications.length} dự án nhân bản đang theo dõi KPI kép.`;
    }
    const totalReserve = stores.reduce((sum, s) => sum + s.reserveFundBalanceVnd, 0);
    return `Tổng Quỹ dự phòng 30% tích lũy trên ${stores.length} điểm bán hiện đạt ${formatVnd(totalReserve)}. Riêng ${activeStore.code} đang dự báo ${forecastedCups} ly/ngày cho tuần tới.`;
  };

  const [promptInput, setPromptInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: `Chào ${activeProfile.fullName}. Tôi là ECOF AI Business Advisor (chế độ chỉ đọc Read-Only). Hiện tại ${activeStore.code} đạt ${activeStore.avgCupsPerDay} ly/ngày và có ${lowStockItems.length} mã nguyên liệu sắp chạm ngưỡng.`,
    },
  ]);

  const askQuestion = (text) => {
    const clean = text.trim();
    if (!clean) return;
    const reply = buildReply(clean);
    setMessages((prev) => [...prev, { role: 'user', text: clean }, { role: 'assistant', text: reply }]);
    setPromptInput('');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
        <span>
          <strong>Chốt chặn AI Read-Only (Mục 12):</strong> AI Business Advisor chỉ đọc dữ liệu POS/Kho để dự báo nhu cầu, gợi ý nhập kho và ca làm — không có quyền tự ý thay đổi tỷ lệ vốn hay phân phối lợi nhuận.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-sky-700">
            <Bot className="h-4 w-4" /> Dự báo nhu cầu tuần tới ({activeStore.code})
          </div>
          <div className="num mt-2 text-2xl font-bold text-slate-900">{forecastedCups} ly / ngày</div>
          <p className="mt-1 text-xs text-slate-600">Cao hơn mốc hòa vốn 62 ly/ngày (+{forecastedCups - 62} ly). Khung giờ cao điểm: 07:00–10:30.</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-bold text-sky-700">Gợi ý xếp lịch ca làm việc</div>
          <div className="mt-2 text-2xl font-bold text-slate-900">2 Barista ca sáng</div>
          <p className="mt-1 text-xs text-slate-600">Giữ tổng quỹ lương trong mức {formatVnd(activeStore.laborCostVnd)}/tháng.</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-bold text-sky-700">Đề xuất nhập kho ({lowStockItems.length} SKU thấp)</div>
          <div className="mt-2 space-y-2">
            {lowStockItems.length === 0 ? (
              <p className="text-xs text-emerald-700">Tồn kho hiện tại an toàn cho 5 ngày tới.</p>
            ) : (
              lowStockItems.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between text-xs">
                  <span>{inv.name} ({inv.stockQty} {inv.unit})</span>
                  <button
                    type="button"
                    onClick={() => onToast(onRestock(inv.id, 1, `${activeProfile.fullName} (Theo AI)`))}
                    className="rounded bg-[#0A1628] px-2 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
                  >
                    Nhập +1 gói
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Bot className="h-4 w-4 text-sky-700" /> Hỏi Đáp Trợ Lý Vận Hành ECOF AI
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_PROMPTS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => askQuestion(preset)}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-sky-300 hover:bg-sky-50"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 max-h-60 space-y-2.5 overflow-y-auto pr-1">
          {messages.map((m, idx) => (
            <div key={`${m.role}-${idx}`} className={`rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${m.role === 'user' ? 'ml-auto max-w-[85%] bg-[#0A1628] text-white' : 'max-w-[90%] border border-slate-200 bg-slate-50 text-slate-800'}`}>
              {m.text}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            askQuestion(promptInput);
          }}
          className="mt-3 flex gap-2"
        >
          <input
            value={promptInput}
            onChange={(e) => setPromptInput(e.target.value)}
            placeholder="Đặt câu hỏi về 62 ly hòa vốn, tồn kho, quỹ 30% hoặc tách tế bào..."
            className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-sky-500 focus:outline-none"
          />
          <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1628] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
            <Send className="h-3.5 w-3.5" /> Hỏi AI
          </button>
        </form>
      </div>
    </div>
  );
}
