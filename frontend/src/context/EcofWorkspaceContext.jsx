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

const STORAGE_KEY = 'ecof_2027_workspace_v2';

function createInitialState() {
  return {
    stores: INITIAL_STORES,
    inventory: INITIAL_INVENTORY,
    capTables: INITIAL_CAP_TABLES,
    ledgerEntries: INITIAL_LEDGER_ENTRIES,
    staffAcademy: INITIAL_STAFF_ACADEMY,
    cellReplications: INITIAL_CELL_REPLICATIONS,
    approvals: INITIAL_APPROVALS,
    auditLogs: INITIAL_AUDIT_LOGS,
    shiftLogs: INITIAL_SHIFT_LOGS,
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

  const sellPosOrder = (storeCode, cartLines) => {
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
      stores: prev.stores.map((st) =>
        st.code === storeCode
          ? { ...st, openShiftCups: st.openShiftCups + totalCups, openShiftRevenueVnd: st.openShiftRevenueVnd + orderRevenue, openShiftCogsVnd: st.openShiftCogsVnd + orderCogs }
          : st,
      ),
    }));
    return { ok: true, message: `Đã thanh toán ${totalCups} ly (${orderRevenue.toLocaleString('vi-VN')} đ) và tự trừ kho BOM.` };
  };

  const closeShiftToMonthlyDraft = (storeCode, actorName) => {
    const store = state.stores.find((s) => s.code === storeCode);
    if (!store || store.openShiftCups <= 0) return { ok: false, message: 'Ca hiện tại chưa có doanh thu để chốt.' };
    const shiftRev = store.openShiftRevenueVnd;
    const shiftCups = store.openShiftCups;

    setState((prev) => ({
      ...prev,
      stores: prev.stores.map((s) =>
        s.code === storeCode
          ? { ...s, accumulatedCups: s.accumulatedCups + s.openShiftCups, accumulatedRevenueVnd: s.accumulatedRevenueVnd + s.openShiftRevenueVnd, openShiftCups: 0, openShiftRevenueVnd: 0, openShiftCogsVnd: 0 }
          : s,
      ),
      shiftLogs: [
        { id: `sh-${Date.now()}`, storeCode, shiftName: `Chốt ca ${nowStr().slice(11)}`, staffName: actorName, cups: shiftCups, revenueVnd: shiftRev, status: 'CLOSED', closedAt: nowStr() },
        ...prev.shiftLogs,
      ],
      auditLogs: [
        { id: `aud-${Date.now()}`, timestamp: nowStr(), actor: actorName, action: `Chốt ca POS ${storeCode}: +${shiftCups} ly (${shiftRev.toLocaleString('vi-VN')} đ) vào P&L tháng`, evidenceRef: `SHIFT-${storeCode}`, hash: `SHA256:${Math.random().toString(16).slice(2, 8)}...` },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: `Đã chốt ca ${shiftCups} ly (${shiftRev.toLocaleString('vi-VN')} đ) sang P&L ${storeCode}.` };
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
      let nextCapTables = prev.capTables;
      let nextStores = prev.stores;
      let nextLedger = prev.ledgerEntries;

      if (decision === 'APPROVED') {
        if (target.requestType === 'PNL_CLOSING' && target.payload?.reserveAddVnd) {
          const accs = prev.capTables[target.storeCode] || [];
          const dist = target.payload.distributableVnd || 0;
          nextCapTables = {
            ...prev.capTables,
            [target.storeCode]: accs.map((a) => ({ ...a, totalProfitReceivedVnd: a.totalProfitReceivedVnd + Math.round((dist * a.vestedPercentage) / 100) })),
          };
          nextStores = prev.stores.map((s) => (s.code === target.storeCode ? { ...s, reserveFundBalanceVnd: s.reserveFundBalanceVnd + target.payload.reserveAddVnd } : s));
        } else if (target.requestType === 'LEAVER_BUYBACK' && target.payload?.targetUserKey) {
          const accs = prev.capTables[target.storeCode] || [];
          const found = accs.find((a) => a.userKey === target.payload.targetUserKey);
          const pct = found ? found.vestedPercentage : 0;
          nextCapTables = {
            ...prev.capTables,
            [target.storeCode]: accs.map((a) => {
              if (a.holderType === 'HOLDING_COMPANY') return { ...a, vestedPercentage: Number((a.vestedPercentage + pct).toFixed(4)) };
              if (a.userKey === target.payload.targetUserKey) return { ...a, vestedPercentage: 0, unvestedPercentage: 0 };
              return a;
            }),
          };
          nextLedger = [
            { id: `led-${Date.now()}`, storeCode: target.storeCode, mechanism: 'GOOD_LEAVER_BUYBACK', actor: found?.holderLabel || target.makerName, deltaVestedPct: -pct, deltaUnvestedPct: -(found?.unvestedPercentage || 0), cashVnd: target.payload.cashVnd || 0, date: nowStr().slice(0, 10), evidenceRef: target.evidenceRef },
            ...prev.ledgerEntries,
          ];
        } else if (target.payload?.pctDelta && target.payload?.targetUserKey) {
          const accs = prev.capTables[target.storeCode] || [];
          const delta = Number(target.payload.pctDelta);
          nextCapTables = {
            ...prev.capTables,
            [target.storeCode]: accs.map((a) => {
              if (a.holderType === 'HOLDING_COMPANY') return { ...a, vestedPercentage: Math.max(0, Number((a.vestedPercentage - delta).toFixed(4))) };
              if (a.userKey === target.payload.targetUserKey) return { ...a, vestedPercentage: Number((a.vestedPercentage + delta).toFixed(4)) };
              return a;
            }),
          };
          nextLedger = [
            { id: `led-${Date.now()}`, storeCode: target.storeCode, mechanism: target.payload.mechanism || 'DIRECT_INVESTMENT', actor: target.makerName, deltaVestedPct: delta, deltaUnvestedPct: 0, cashVnd: target.payload.cashVnd || 0, date: nowStr().slice(0, 10), evidenceRef: target.evidenceRef },
            ...prev.ledgerEntries,
          ];
        }
      }

      return {
        ...prev,
        stores: nextStores,
        capTables: nextCapTables,
        ledgerEntries: nextLedger,
        approvals: prev.approvals.map((a) => (a.id === approvalId ? { ...a, status: decision, checkerName: checkerProfile.fullName } : a)),
        auditLogs: [
          { id: `aud-${Date.now()}`, timestamp: nowStr(), actor: `${checkerProfile.fullName} (Admin)`, action: `${decision} ${target.code}: ${target.title}`, evidenceRef: target.evidenceRef, hash: `SHA256:${Math.random().toString(16).slice(2, 8)}...` },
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

  return (
    <EcofWorkspaceContext.Provider
      value={{
        ...state,
        apiOnline,
        resetDemoWorkspace,
        addEntityNote,
        sellPosOrder,
        closeShiftToMonthlyDraft,
        restockFromHolding,
        submitApprovalProposal,
        decideApproval,
        toggleCompetencySignOff,
        promoteStaffTier,
        advanceCellStage,
      }}
    >
      {children}
    </EcofWorkspaceContext.Provider>
  );
}

export function useEcofWorkspace() {
  return useContext(EcofWorkspaceContext);
}
