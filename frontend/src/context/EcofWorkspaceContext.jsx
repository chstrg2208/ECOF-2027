import { createContext, useContext, useEffect, useState } from 'react';
import { CAREER_LEVELS, INITIAL_INVENTORY, INITIAL_STORES } from '../data/ecofSeedData';
import {
  INITIAL_APPROVALS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CAP_TABLES,
  INITIAL_CELL_REPLICATIONS,
  INITIAL_LEDGER_ENTRIES,
  INITIAL_SHIFT_LOGS,
  INITIAL_STAFF_ACADEMY,
} from '../data/ecofExtendedSeed';
import {
  INITIAL_COMM_MESSAGES,
  INITIAL_ENTITY_FILES,
  INITIAL_OPS_TASKS,
  INITIAL_PROPERTY_HISTORY,
} from '../data/ecofOpsSeed';
import {
  applyApprovedEquityEffects,
  buildAuditHash,
  buildNewStoreAndCapTable,
  closeStoreShiftSlot,
  downloadIndependentAuditBundle,
  ensureStoreShifts,
  nowTimestamp,
} from './ecofWorkspaceActions';
import {
  addEntityFileState,
  convertMessageToTaskState,
  createOpsTaskState,
  sendCommMessageState,
  togglePinNoteState,
  updateOpsTaskStatusState,
  updateStorePropertiesState,
} from './ecofOpsActions';

const STORAGE_KEY = 'ecof_2027_workspace_v5';

function createInitialState() {
  return {
    stores: INITIAL_STORES.map((s) => ensureStoreShifts(s)),
    inventory: INITIAL_INVENTORY,
    capTables: INITIAL_CAP_TABLES,
    ledgerEntries: INITIAL_LEDGER_ENTRIES,
    staffAcademy: INITIAL_STAFF_ACADEMY,
    cellReplications: INITIAL_CELL_REPLICATIONS,
    approvals: INITIAL_APPROVALS,
    auditLogs: INITIAL_AUDIT_LOGS,
    shiftLogs: INITIAL_SHIFT_LOGS,
    opsTasks: INITIAL_OPS_TASKS,
    entityFiles: INITIAL_ENTITY_FILES,
    commMessages: INITIAL_COMM_MESSAGES,
    propertyHistory: INITIAL_PROPERTY_HISTORY,
    customSavedViews: {},
    entityNotes: {
      'M1-HCM-001': [
        { id: 'n-1', pinned: true, author: 'Nguyễn Hoàng Nam', time: '2026-11-28 08:15', text: 'Xe M1 Nguyễn Huệ duy trì ổn định 100 ly/ngày, vượt mốc hòa vốn 62 ly/ngày.' },
      ],
      'apr-01': [
        { id: 'n-2', pinned: true, author: 'Trần Nhật Minh', time: '2026-11-30 09:16', text: 'Đã chuyển khoản VietQR 640.000đ, chờ Holding Admin kiểm tra sao kê và duyệt.' },
      ],
    },
  };
}

const EcofWorkspaceContext = createContext(null);

export function EcofWorkspaceProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : createInitialState();
    } catch {
      return createInitialState();
    }
  });
  const [apiOnline, setApiOnline] = useState(false);

  useEffect(() => {
    fetch('/api/v1/health')
      .then((res) => setApiOnline(res.ok))
      .catch(() => setApiOnline(false));
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota restrictions.
    }
  }, [state]);

  const nowStr = () => new Date().toISOString().slice(0, 16).replace('T', ' ');

  const resetDemoWorkspace = () => {
    setState(createInitialState());
    return { ok: true, message: 'Đã khôi phục bộ dữ liệu CRM mẫu (12 cửa hàng, 12 nhân sự).' };
  };

  const addEntityNote = (entityKey, text, authorName) => {
    if (!text || !text.trim()) return { ok: false, message: 'Nội dung ghi chú không được để trống.' };
    setState((prev) => {
      const existing = prev.entityNotes[entityKey] || [];
      return {
        ...prev,
        entityNotes: {
          ...prev.entityNotes,
          [entityKey]: [{ id: `note-${Date.now()}`, pinned: false, author: authorName, time: nowStr(), text: text.trim() }, ...existing],
        },
      };
    });
    return { ok: true, message: 'Đã lưu ghi chú vào hồ sơ.' };
  };

  const sellPosOrder = (storeCode, cartLines, shiftKey) => {
    const totalCups = cartLines.reduce((sum, l) => sum + l.qty, 0);
    if (totalCups <= 0) return { ok: false, message: 'Chưa có món nào trong đơn.' };
    const orderRevenue = cartLines.reduce((sum, l) => sum + l.item.priceVnd * l.qty, 0);
    const orderCogs = cartLines.reduce((sum, l) => sum + l.item.costVnd * l.qty, 0);

    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((inv) => {
        const used = cartLines.reduce((s, l) => s + (l.item.bom[inv.id] || 0) * l.qty, 0);
        return { ...inv, stockQty: Math.max(0, inv.stockQty - used) };
      }),
      stores: prev.stores.map((raw) => {
        if (raw.code !== storeCode) return raw;
        const st = ensureStoreShifts(raw);
        const targetKey = shiftKey || st.activeShiftKey || 'AFTERNOON';
        const curSlot = st.shiftsToday[targetKey];
        const nextSlot = {
          ...curSlot,
          status: curSlot.status === 'CLOSED' ? 'CLOSED' : 'OPEN',
          cups: curSlot.cups + totalCups,
          revenueVnd: curSlot.revenueVnd + orderRevenue,
          cogsVnd: (curSlot.cogsVnd || 0) + orderCogs,
        };
        return {
          ...st,
          activeShiftKey: targetKey,
          shiftsToday: { ...st.shiftsToday, [targetKey]: nextSlot },
          openShiftCups: nextSlot.cups,
          openShiftRevenueVnd: nextSlot.revenueVnd,
          openShiftCogsVnd: nextSlot.cogsVnd,
        };
      }),
    }));
    return { ok: true, message: `Đã thanh toán ${totalCups} ly (${orderRevenue.toLocaleString('vi-VN')} đ) và tự trừ kho BOM.` };
  };

  const selectPosShift = (storeCode, shiftKey) => {
    setState((prev) => ({
      ...prev,
      stores: prev.stores.map((raw) => {
        if (raw.code !== storeCode) return raw;
        const st = ensureStoreShifts(raw);
        const target = st.shiftsToday[shiftKey];
        if (!target) return st;
        const nextShifts = { ...st.shiftsToday };
        if (target.status === 'PENDING') {
          nextShifts[shiftKey] = { ...target, status: 'OPEN' };
        }
        const activeSlot = nextShifts[shiftKey];
        return {
          ...st,
          activeShiftKey: shiftKey,
          shiftsToday: nextShifts,
          openShiftCups: activeSlot.status === 'CLOSED' ? 0 : activeSlot.cups,
          openShiftRevenueVnd: activeSlot.status === 'CLOSED' ? 0 : activeSlot.revenueVnd,
          openShiftCogsVnd: activeSlot.status === 'CLOSED' ? 0 : activeSlot.cogsVnd,
        };
      }),
    }));
    return { ok: true, message: 'Đã chuyển ca bán hàng trên quầy POS.' };
  };

  const reopenPosShift = (storeCode, shiftKey, actorName) => {
    setState((prev) => ({
      ...prev,
      stores: prev.stores.map((raw) => {
        if (raw.code !== storeCode) return raw;
        const st = ensureStoreShifts(raw);
        const slot = st.shiftsToday[shiftKey];
        if (!slot) return st;
        const nextSlot = { ...slot, status: 'OPEN', closedAt: null, closedBy: null };
        return {
          ...st,
          activeShiftKey: shiftKey,
          shiftsToday: { ...st.shiftsToday, [shiftKey]: nextSlot },
          openShiftCups: nextSlot.cups,
          openShiftRevenueVnd: nextSlot.revenueVnd,
          openShiftCogsVnd: nextSlot.cogsVnd,
        };
      }),
      auditLogs: [
        { id: `aud-${Date.now()}`, timestamp: nowStr(), actor: actorName || 'Hệ thống', action: `Mở lại ca ${shiftKey} tại ${storeCode} để bán bổ sung`, evidenceRef: `REOPEN-${shiftKey}`, hash: buildAuditHash() },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: 'Đã mở lại ca để tiếp tục ghi nhận đơn hàng.' };
  };

  const closeShiftToMonthlyDraft = (storeCode, actorName, shiftKey) => {
    const result = closeStoreShiftSlot(state, storeCode, shiftKey, actorName);
    if (!result.ok) return { ok: false, message: result.message };
    setState((prev) => closeStoreShiftSlot(prev, storeCode, shiftKey, actorName).nextState);
    return { ok: true, message: result.message };
  };

  const restockFromHolding = (ingredientId, packCount, actorName) => {
    const item = state.inventory.find((i) => i.id === ingredientId);
    if (!item || packCount <= 0) return { ok: false, message: 'Số lượng nhập không hợp lệ.' };
    const totalCost = item.packPriceVnd * packCount;
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) => (i.id === ingredientId ? { ...i, stockQty: i.stockQty + i.packSize * packCount } : i)),
      auditLogs: [
        { id: `aud-${Date.now()}`, timestamp: nowStr(), actor: actorName, action: `Nhập Holding (${item.catalogVersion}): +${packCount} gói ${item.name} (${totalCost.toLocaleString('vi-VN')} đ)`, evidenceRef: `PO-HOLD-${Date.now().toString().slice(-4)}`, hash: `SHA256:${Math.random().toString(16).slice(2, 8)}...` },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: `Đã nhập +${packCount * item.packSize} ${item.unit} ${item.name} theo giá công khai.` };
  };

  const submitApprovalProposal = ({ storeCode, requestType, title, summary, makerProfile, evidenceRef, payload }) => {
    if (!evidenceRef || !evidenceRef.trim()) return { ok: false, message: 'Bắt buộc nhập mã chứng từ đính kèm (Mục 12).' };
    const codeNum = 2605 + state.approvals.length;
    const item = {
      id: `apr-${Date.now()}`,
      code: `TK-${codeNum}`,
      storeCode,
      requestType,
      title,
      summary,
      makerKey: makerProfile.key,
      makerName: `${makerProfile.fullName} (${makerProfile.roleLabel})`,
      evidenceRef: evidenceRef.trim(),
      status: 'PENDING',
      payload,
      createdAt: nowStr(),
    };
    setState((prev) => ({
      ...prev,
      approvals: [item, ...prev.approvals],
      auditLogs: [
        { id: `aud-${Date.now()}`, timestamp: nowStr(), actor: item.makerName, action: `Tạo hồ sơ ${item.code} (${requestType}): ${title}`, evidenceRef: item.evidenceRef, hash: `SHA256:${Math.random().toString(16).slice(2, 8)}...` },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: `Đã tạo hồ sơ ${item.code} sang hàng đợi Phê duyệt Maker–Checker.` };
  };

  const decideApproval = (approvalId, decision, checkerProfile) => {
    const target = state.approvals.find((a) => a.id === approvalId);
    if (!target || target.status !== 'PENDING') return { ok: false, message: 'Hồ sơ không ở trạng thái chờ duyệt.' };
    if (target.makerKey === checkerProfile.key) return { ok: false, message: 'Chặn Maker–Checker: Người tạo không được tự duyệt hồ sơ của mình.' };
    if (!checkerProfile.canApproveGovernance) return { ok: false, message: 'Chỉ ECOF Holding Admin mới có quyền phê duyệt chứng từ vốn & P&L.' };

    setState((prev) => {
      const { nextCapTables, nextStores, nextLedger } =
        decision === 'APPROVED'
          ? applyApprovedEquityEffects(prev, target)
          : { nextCapTables: prev.capTables, nextStores: prev.stores, nextLedger: prev.ledgerEntries };

      return {
        ...prev,
        stores: nextStores,
        capTables: nextCapTables,
        ledgerEntries: nextLedger,
        approvals: prev.approvals.map((a) => (a.id === approvalId ? { ...a, status: decision, checkerName: checkerProfile.fullName } : a)),
        auditLogs: [
          { id: `aud-${Date.now()}`, timestamp: nowStr(), actor: `${checkerProfile.fullName} (Admin)`, action: `${decision} ${target.code}: ${target.title}`, evidenceRef: target.evidenceRef, hash: buildAuditHash() },
          ...prev.auditLogs,
        ],
      };
    });
    return { ok: true, message: decision === 'APPROVED' ? `Đã duyệt ${target.code} và ghi Sổ cái bất biến.` : `Đã từ chối ${target.code}.` };
  };

  const toggleCompetencySignOff = (staffId, domainIdx, checkerProfile) => {
    if (!checkerProfile.canSignOffAcademy) return { ok: false, message: 'Chỉ Managing Partner hoặc Holding Admin mới được ký xác nhận.' };
    setState((prev) => ({
      ...prev,
      staffAcademy: prev.staffAcademy.map((st) =>
        st.id === staffId ? { ...st, signedOff: st.signedOff.map((v, i) => (i === domainIdx ? !v : v)) } : st,
      ),
    }));
    return { ok: true, message: 'Đã cập nhật đánh giá năng lực Academy.' };
  };

  const promoteStaffTier = (staffId, checkerProfile) => {
    if (!checkerProfile.canSignOffAcademy) return { ok: false, message: 'Cần quyền Quản lý hoặc Holding Admin.' };
    const person = state.staffAcademy.find((s) => s.id === staffId);
    if (!person) return { ok: false, message: 'Không tìm thấy nhân sự.' };
    const idx = CAREER_LEVELS.findIndex((c) => c.code === person.tierCode);
    if (idx < 0 || idx >= CAREER_LEVELS.length - 1) return { ok: false, message: 'Đã ở cấp bậc cao nhất.' };
    const nextTier = CAREER_LEVELS[idx + 1];
    const score = person.signedOff.filter(Boolean).length;
    if (score < nextTier.minScore) return { ok: false, message: `Chưa đủ chứng nhận Academy (${score}/${nextTier.minScore} để lên ${nextTier.title}).` };
    setState((prev) => ({
      ...prev,
      staffAcademy: prev.staffAcademy.map((s) => (s.id === staffId ? { ...s, tierCode: nextTier.code } : s)),
      auditLogs: [
        { id: `aud-${Date.now()}`, timestamp: nowStr(), actor: checkerProfile.fullName, action: `Thăng cấp ${person.fullName} -> ${nextTier.title} (${score}/8)`, evidenceRef: 'ACADEMY-PROMO', hash: `SHA256:${Math.random().toString(16).slice(2, 8)}...` },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: `Đã thăng cấp ${person.fullName} lên ${nextTier.title}.` };
  };

  const advanceCellStage = (cardId, actorProfile) => {
    const card = state.cellReplications.find((c) => c.id === cardId);
    if (!card) return { ok: false, message: 'Không tìm thấy hồ sơ nhân bản.' };
    if (card.stage === 'MOTHER_STORE_CHECK' && !card.successorReady) return { ok: false, message: 'Cửa hàng cũ chưa có Người kế nhiệm đạt chuẩn 8/8.' };
    if (card.stage === 'POST_SPLIT_KPI_TRACKING' && (!card.motherStoreProfitable || !card.successorReady)) return { ok: false, message: 'Chống đa cấp (Mục 10): Chỉ mở thưởng khi cả 2 xe đạt KPI thực tế.' };
    const nextMap = { MOTHER_STORE_CHECK: 'SITE_UNDERWRITING', SITE_UNDERWRITING: 'POST_SPLIT_KPI_TRACKING', POST_SPLIT_KPI_TRACKING: 'COMPLETED' };
    const nextStage = nextMap[card.stage];
    if (!nextStage) return { ok: false, message: 'Hồ sơ nhân bản đã hoàn tất.' };
    setState((prev) => ({
      ...prev,
      cellReplications: prev.cellReplications.map((c) =>
        c.id === cardId ? { ...c, stage: nextStage, newStoreKpiPassed: nextStage === 'COMPLETED' ? true : c.newStoreKpiPassed, mentorBonusUnlocked: nextStage === 'COMPLETED' } : c,
      ),
      auditLogs: [
        { id: `aud-${Date.now()}`, timestamp: nowStr(), actor: actorProfile.fullName, action: `Chuyển ${card.code} (${card.title}) -> ${nextStage}`, evidenceRef: card.code, hash: `SHA256:${Math.random().toString(16).slice(2, 8)}...` },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: `Đã chuyển ${card.code} sang bước ${nextStage}.` };
  };

  const createStore = (input, actorProfile) => {
    if (!actorProfile?.canApproveGovernance) {
      return { ok: false, message: 'Chỉ ECOF Holding Admin mới có quyền khởi tạo điểm bán mới.' };
    }
    const cleanCode = (input.code || '').trim().toUpperCase();
    if (!cleanCode || !input.name?.trim() || !input.district?.trim()) {
      return { ok: false, message: 'Vui lòng nhập đầy đủ Mã cửa hàng, Tên điểm bán và Quận/Huyện.' };
    }
    if (state.stores.some((s) => s.code === cleanCode)) {
      return { ok: false, message: `Mã cửa hàng ${cleanCode} đã tồn tại trên hệ thống.` };
    }
    const { store, accounts } = buildNewStoreAndCapTable(input);
    setState((prev) => ({
      ...prev,
      stores: [store, ...prev.stores],
      capTables: { ...prev.capTables, [store.code]: accounts },
      auditLogs: [
        { id: `aud-${Date.now()}`, timestamp: nowTimestamp(), actor: actorProfile.fullName, action: `Khởi tạo điểm bán ${store.code} (${store.storeFormat} · ${store.legalStage})`, evidenceRef: `OPEN-${store.code}`, hash: buildAuditHash() },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, storeCode: store.code, message: `Đã mở điểm bán ${store.code} (${store.name}) và khởi tạo Cap-Table 100%.` };
  };

  const recordInventoryWastage = (ingredientId, qty, reason, actorName) => {
    const item = state.inventory.find((i) => i.id === ingredientId);
    const numQty = Number(qty);
    if (!item || numQty <= 0) return { ok: false, message: 'Số lượng hao hụt phải lớn hơn 0.' };
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) => (i.id === ingredientId ? { ...i, stockQty: Math.max(0, i.stockQty - numQty) } : i)),
      auditLogs: [
        { id: `aud-${Date.now()}`, timestamp: nowTimestamp(), actor: actorName, action: `Ghi nhận hao hụt kho ${item.sku}: -${numQty} ${item.unit} (${reason || 'Hao hụt pha chế'})`, evidenceRef: `WASTE-${item.sku}`, hash: buildAuditHash() },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: `Đã ghi nhận hao hụt -${numQty} ${item.unit} ${item.name} vào Audit Log.` };
  };

  const submitAcademyQuizScore = (staffId, score, total, actorName) => {
    setState((prev) => ({
      ...prev,
      staffAcademy: prev.staffAcademy.map((st) => (st.id === staffId ? { ...st, quizScore: score, quizTotal: total } : st)),
      auditLogs: [
        { id: `aud-${Date.now()}`, timestamp: nowTimestamp(), actor: actorName, action: `Nộp bài sát hạch Ownership Academy: đạt ${score}/${total} câu`, evidenceRef: `ACADEMY-QUIZ-${score}OF${total}`, hash: buildAuditHash() },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: `Đã lưu kết quả sát hạch lý thuyết (${score}/${total} điểm).` };
  };

  const createCellReplicationProposal = (form, actorProfile) => {
    const mother = state.stores.find((s) => s.code === form.motherStoreCode);
    if (!mother) return { ok: false, message: 'Không tìm thấy cửa hàng mẹ.' };
    if (mother.avgCupsPerDay < 62) {
      return { ok: false, message: `Chặn chống đa cấp (Mục 10): Xe mẹ ${mother.code} mới đạt ${mother.avgCupsPerDay} ly/ngày (< 62 ly hòa vốn), chưa đủ điều kiện tách xe.` };
    }
    if (!form.title?.trim() || !form.successorName?.trim()) {
      return { ok: false, message: 'Vui lòng nhập Tên điểm mở mới và Người kế nhiệm.' };
    }
    const newCard = {
      id: `cell-${Date.now()}`,
      code: `CELL-00${state.cellReplications.length + 1}`,
      title: form.title.trim(),
      storeFormat: form.storeFormat || 'M1_CART',
      capitalVnd: Number(form.capitalVnd) || 60000000,
      mentorName: form.mentorName?.trim() || mother.managerName,
      successorName: form.successorName.trim(),
      stage: 'MOTHER_STORE_CHECK',
      expectedCupsPerDay: Number(form.expectedCupsPerDay) || 88,
      motherStoreProfitable: true,
      successorReady: true,
      newStoreKpiPassed: false,
      mentorBonusUnlocked: false,
    };
    setState((prev) => ({
      ...prev,
      cellReplications: [newCard, ...prev.cellReplications],
      auditLogs: [
        { id: `aud-${Date.now()}`, timestamp: nowTimestamp(), actor: actorProfile.fullName, action: `Đề xuất nhân bản ${newCard.code} (${newCard.title}) từ ${mother.code}`, evidenceRef: newCard.code, hash: buildAuditHash() },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: `Đã tạo hồ sơ ${newCard.code} (${newCard.title}) trên Pipeline Nhân Bản.` };
  };

  const exportStoreAuditBundle = (storeCode, actorName) => {
    const bundle = downloadIndependentAuditBundle(storeCode, state);
    setState((prev) => ({
      ...prev,
      auditLogs: [
        { id: `aud-${Date.now()}`, timestamp: nowTimestamp(), actor: actorName, action: `Xuất gói Kiểm toán Độc lập (Mục 13) cho ${bundle.store?.code}`, evidenceRef: `INDEP-AUDIT-${bundle.store?.code}`, hash: buildAuditHash() },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: `Đã tạo và tải gói kiểm toán độc lập ecof-independent-audit-${bundle.store?.code}.json (${bundle.ledgerEntries.length} bút toán).` };
  };

  const togglePinEntityNote = (entityKey, noteId) => {
    setState((prev) => togglePinNoteState(prev, entityKey, noteId));
    return { ok: true, message: 'Đã cập nhật trạng thái ghim ghi chú.' };
  };

  const updateStoreInline = (storeCode, patch, actorName) => {
    const res = updateStorePropertiesState(state, storeCode, patch, actorName);
    if (!res.ok) return { ok: false, message: res.message };
    setState((prev) => updateStorePropertiesState(prev, storeCode, patch, actorName).nextState);
    return { ok: true, message: res.message };
  };

  const createOpsTask = (input, actorName) => {
    const res = createOpsTaskState(state, input, actorName);
    if (!res.ok) return { ok: false, message: res.message };
    setState((prev) => createOpsTaskState(prev, input, actorName).nextState);
    return { ok: true, taskCode: res.taskCode, message: res.message };
  };

  const updateOpsTaskStatus = (taskId, nextStatus, actorName) => {
    const res = updateOpsTaskStatusState(state, taskId, nextStatus, actorName);
    if (!res.ok) return { ok: false, message: res.message };
    setState((prev) => updateOpsTaskStatusState(prev, taskId, nextStatus, actorName).nextState);
    return { ok: true, message: res.message };
  };

  const addEntityDocument = (input, actorName) => {
    const res = addEntityFileState(state, input, actorName);
    if (!res.ok) return { ok: false, message: res.message };
    setState((prev) => addEntityFileState(prev, input, actorName).nextState);
    return { ok: true, message: res.message };
  };

  const sendCommMessage = (payload, actorProfile) => {
    const res = sendCommMessageState(state, payload, actorProfile);
    if (!res.ok) return { ok: false, message: res.message };
    setState((prev) => sendCommMessageState(prev, payload, actorProfile).nextState);
    return { ok: true, message: res.message };
  };

  const convertCommMessageToTask = (messageId, actorProfile) => {
    const res = convertMessageToTaskState(state, messageId, actorProfile);
    if (!res.ok) return { ok: false, message: res.message, taskCode: res.taskCode };
    setState((prev) => convertMessageToTaskState(prev, messageId, actorProfile).nextState);
    return { ok: true, taskCode: res.taskCode, message: res.message };
  };

  const saveCustomView = (pageKey, label, snapshot) => {
    const clean = (label || '').trim();
    if (!clean) return { ok: false, message: 'Vui lòng nhập tên bộ lọc muốn lưu.' };
    const id = `cv-${Date.now()}`;
    setState((prev) => {
      const existing = prev.customSavedViews?.[pageKey] || [];
      return {
        ...prev,
        customSavedViews: {
          ...prev.customSavedViews,
          [pageKey]: [...existing, { id, label: clean, snapshot }],
        },
      };
    });
    return { ok: true, id, message: `Đã lưu View "${clean}".` };
  };

  const deleteCustomView = (pageKey, viewId) => {
    setState((prev) => {
      const existing = prev.customSavedViews?.[pageKey] || [];
      return {
        ...prev,
        customSavedViews: {
          ...prev.customSavedViews,
          [pageKey]: existing.filter((v) => v.id !== viewId),
        },
      };
    });
  };

  return (
    <EcofWorkspaceContext.Provider
      value={{
        ...state,
        apiOnline,
        resetDemoWorkspace,
        addEntityNote,
        togglePinEntityNote,
        updateStoreInline,
        createOpsTask,
        updateOpsTaskStatus,
        addEntityDocument,
        sendCommMessage,
        convertCommMessageToTask,
        saveCustomView,
        deleteCustomView,
        createStore,
        sellPosOrder,
        selectPosShift,
        reopenPosShift,
        closeShiftToMonthlyDraft,
        restockFromHolding,
        recordInventoryWastage,
        submitApprovalProposal,
        decideApproval,
        toggleCompetencySignOff,
        promoteStaffTier,
        submitAcademyQuizScore,
        advanceCellStage,
        createCellReplicationProposal,
        exportStoreAuditBundle,
      }}
    >
      {children}
    </EcofWorkspaceContext.Provider>
  );
}

export function useEcofWorkspace() {
  return useContext(EcofWorkspaceContext);
}
