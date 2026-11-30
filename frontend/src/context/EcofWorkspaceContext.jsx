import { createContext, useContext, useEffect, useState } from 'react';
import {
  CAREER_LEVELS,
  INITIAL_APPROVALS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CAP_TABLES,
  INITIAL_CELL_REPLICATIONS,
  INITIAL_INVENTORY,
  INITIAL_LEDGER_ENTRIES,
  INITIAL_STAFF_ACADEMY,
  INITIAL_STORES,
} from '../data/ecofSeedData';

const STORAGE_KEY = 'ecof_2027_workspace_v1';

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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsers.
    }
  }, [state]);

  const nowStr = () => new Date().toISOString().slice(0, 16).replace('T', ' ');

  const resetDemoWorkspace = () => {
    const fresh = createInitialState();
    setState(fresh);
    return { ok: true, message: 'Đã khôi phục toàn bộ dữ liệu demo ECOF về trạng thái chuẩn ban đầu.' };
  };

  const sellPosOrder = (storeCode, cartLines) => {
    const totalCups = cartLines.reduce((sum, l) => sum + l.qty, 0);
    if (totalCups <= 0) return { ok: false, message: 'Chưa có món nào trong đơn.' };
    const orderRevenue = cartLines.reduce((sum, l) => sum + l.item.priceVnd * l.qty, 0);
    const orderCogs = cartLines.reduce((sum, l) => sum + l.item.costVnd * l.qty, 0);

    setState((prev) => {
      const nextInventory = prev.inventory.map((inv) => {
        const used = cartLines.reduce((s, l) => s + (l.item.bom[inv.id] || 0) * l.qty, 0);
        return { ...inv, stockQty: Math.max(0, inv.stockQty - used) };
      });
      const nextStores = prev.stores.map((st) =>
        st.code === storeCode
          ? {
              ...st,
              openShiftCups: st.openShiftCups + totalCups,
              openShiftRevenueVnd: st.openShiftRevenueVnd + orderRevenue,
              openShiftCogsVnd: st.openShiftCogsVnd + orderCogs,
            }
          : st,
      );
      return { ...prev, inventory: nextInventory, stores: nextStores };
    });
    return { ok: true, message: `Đã thanh toán ${totalCups} ly (${orderRevenue.toLocaleString('vi-VN')} đ) và tự động trừ kho BOM.` };
  };

  const closeShiftToMonthlyDraft = (storeCode, actorName) => {
    const store = state.stores.find((s) => s.code === storeCode);
    if (!store || store.openShiftCups <= 0) {
      return { ok: false, message: 'Ca hiện tại chưa có doanh thu để chốt.' };
    }
    const shiftRev = store.openShiftRevenueVnd;
    const shiftCups = store.openShiftCups;
    setState((prev) => ({
      ...prev,
      stores: prev.stores.map((s) =>
        s.code === storeCode
          ? {
              ...s,
              accumulatedCups: s.accumulatedCups + s.openShiftCups,
              accumulatedRevenueVnd: s.accumulatedRevenueVnd + s.openShiftRevenueVnd,
              openShiftCups: 0,
              openShiftRevenueVnd: 0,
              openShiftCogsVnd: 0,
            }
          : s,
      ),
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowStr(),
          actor: actorName,
          action: `Chốt ca POS ${storeCode}: +${shiftCups} ly (+${shiftRev.toLocaleString('vi-VN')} đ) vào P&L tháng`,
          evidenceRef: `SHIFT-${storeCode}-${Date.now().toString().slice(-4)}`,
          hash: `SHA256:${Math.random().toString(16).slice(2, 8)}...`,
        },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: `Đã đẩy ${shiftCups} ly (${shiftRev.toLocaleString('vi-VN')} đ) từ ca bán vào P&L tháng ${storeCode}.` };
  };

  const restockFromHolding = (ingredientId, packCount, actorName) => {
    const item = state.inventory.find((i) => i.id === ingredientId);
    if (!item || packCount <= 0) return { ok: false, message: 'Số lượng nhập không hợp lệ.' };
    const totalCost = item.packPriceVnd * packCount;
    setState((prev) => ({
      ...prev,
      inventory: prev.inventory.map((i) =>
        i.id === ingredientId ? { ...i, stockQty: i.stockQty + i.packSize * packCount } : i,
      ),
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowStr(),
          actor: actorName,
          action: `Đặt hàng Holding (${item.catalogVersion}): +${packCount} gói ${item.name} (${totalCost.toLocaleString('vi-VN')} đ)`,
          evidenceRef: `PO-HOLD-${Date.now().toString().slice(-4)}`,
          hash: `SHA256:${Math.random().toString(16).slice(2, 8)}...`,
        },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: `Đã nhập +${packCount * item.packSize} ${item.unit} ${item.name} theo giá công khai Holding.` };
  };

  const submitApprovalProposal = ({ storeCode, requestType, title, summary, makerProfile, evidenceRef, payload }) => {
    if (!evidenceRef || !evidenceRef.trim()) {
      return { ok: false, message: 'Bắt buộc đính kèm mã chứng từ / hợp đồng trước khi gửi duyệt (Mục 12).' };
    }
    const newItem = {
      id: `apr-${Date.now()}`,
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
      approvals: [newItem, ...prev.approvals],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowStr(),
          actor: newItem.makerName,
          action: `Tạo đề xuất ${requestType}: ${title}`,
          evidenceRef: newItem.evidenceRef,
          hash: `SHA256:${Math.random().toString(16).slice(2, 8)}...`,
        },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: 'Đã gửi hồ sơ sang Trung tâm Phê duyệt Maker–Checker.' };
  };

  const decideApproval = (approvalId, decision, checkerProfile) => {
    const target = state.approvals.find((a) => a.id === approvalId);
    if (!target || target.status !== 'PENDING') {
      return { ok: false, message: 'Hồ sơ không ở trạng thái chờ duyệt.' };
    }
    if (target.makerKey === checkerProfile.key) {
      return { ok: false, message: 'Chốt chặn Maker–Checker: Người tạo đề xuất không được tự duyệt hồ sơ của mình!' };
    }
    if (!checkerProfile.canApproveGovernance) {
      return { ok: false, message: 'Chỉ ECOF Holding Admin mới có quyền phê duyệt cuối cùng với chứng từ vốn & P&L.' };
    }

    setState((prev) => {
      let nextCapTables = prev.capTables;
      let nextStores = prev.stores;
      let nextLedger = prev.ledgerEntries;

      if (decision === 'APPROVED') {
        if (target.requestType === 'PNL_CLOSING' && target.payload?.reserveAddVnd) {
          const accounts = prev.capTables[target.storeCode] || [];
          const dist = target.payload.distributableVnd || 0;
          nextCapTables = {
            ...prev.capTables,
            [target.storeCode]: accounts.map((acc) => ({
              ...acc,
              totalProfitReceivedVnd: acc.totalProfitReceivedVnd + Math.round((dist * acc.vestedPercentage) / 100),
            })),
          };
          nextStores = prev.stores.map((s) =>
            s.code === target.storeCode
              ? { ...s, reserveFundBalanceVnd: s.reserveFundBalanceVnd + target.payload.reserveAddVnd }
              : s,
          );
        }

        if (target.requestType === 'LEAVER_BUYBACK' && target.payload?.targetUserKey) {
          const accounts = prev.capTables[target.storeCode] || [];
          const targetAcc = accounts.find((a) => a.userKey === target.payload.targetUserKey);
          const buybackPct = targetAcc ? targetAcc.vestedPercentage : 0;
          nextCapTables = {
            ...prev.capTables,
            [target.storeCode]: accounts.map((acc) => {
              if (acc.holderType === 'HOLDING_COMPANY') {
                return { ...acc, vestedPercentage: Number((acc.vestedPercentage + buybackPct).toFixed(4)) };
              }
              if (acc.userKey === target.payload.targetUserKey) {
                return { ...acc, vestedPercentage: 0, unvestedPercentage: 0 };
              }
              return acc;
            }),
          };
          nextLedger = [
            {
              id: `led-${Date.now()}`,
              storeCode: target.storeCode,
              mechanism: 'GOOD_LEAVER_BUYBACK',
              actor: targetAcc?.holderLabel || target.makerName,
              deltaVestedPct: -buybackPct,
              deltaUnvestedPct: -(targetAcc?.unvestedPercentage || 0),
              cashVnd: target.payload.cashVnd || 0,
              date: nowStr().slice(0, 10),
              evidenceRef: target.evidenceRef,
            },
            ...prev.ledgerEntries,
          ];
        } else if (target.payload?.pctDelta && target.payload?.targetUserKey) {
          const accounts = prev.capTables[target.storeCode] || [];
          const delta = Number(target.payload.pctDelta);
          nextCapTables = {
            ...prev.capTables,
            [target.storeCode]: accounts.map((acc) => {
              if (acc.holderType === 'HOLDING_COMPANY') {
                return { ...acc, vestedPercentage: Math.max(0, Number((acc.vestedPercentage - delta).toFixed(4))) };
              }
              if (acc.userKey === target.payload.targetUserKey) {
                return { ...acc, vestedPercentage: Number((acc.vestedPercentage + delta).toFixed(4)) };
              }
              return acc;
            }),
          };
          nextLedger = [
            {
              id: `led-${Date.now()}`,
              storeCode: target.storeCode,
              mechanism: target.payload.mechanism || 'DIRECT_INVESTMENT',
              actor: target.makerName,
              deltaVestedPct: delta,
              deltaUnvestedPct: 0,
              cashVnd: target.payload.cashVnd || 0,
              date: nowStr().slice(0, 10),
              evidenceRef: target.evidenceRef,
            },
            ...prev.ledgerEntries,
          ];
        }
      }

      return {
        ...prev,
        stores: nextStores,
        capTables: nextCapTables,
        ledgerEntries: nextLedger,
        approvals: prev.approvals.map((a) =>
          a.id === approvalId ? { ...a, status: decision, checkerName: checkerProfile.fullName } : a,
        ),
        auditLogs: [
          {
            id: `aud-${Date.now()}`,
            timestamp: nowStr(),
            actor: `${checkerProfile.fullName} (${checkerProfile.roleLabel})`,
            action: `${decision} hồ sơ "${target.title}"`,
            evidenceRef: target.evidenceRef,
            hash: `SHA256:${Math.random().toString(16).slice(2, 8)}...`,
          },
          ...prev.auditLogs,
        ],
      };
    });

    return { ok: true, message: decision === 'APPROVED' ? 'Đã phê duyệt và ghi nhận vào Sổ cái bất biến.' : 'Đã từ chối hồ sơ.' };
  };

  const toggleCompetencySignOff = (staffId, domainIdx, checkerProfile) => {
    if (!checkerProfile.canSignOffAcademy) {
      return { ok: false, message: 'Chỉ Managing Partner hoặc Holding Admin mới được ký xác nhận thực hành.' };
    }
    setState((prev) => ({
      ...prev,
      staffAcademy: prev.staffAcademy.map((st) => {
        if (st.id !== staffId) return st;
        const nextSigned = st.signedOff.map((val, idx) => (idx === domainIdx ? !val : val));
        return { ...st, signedOff: nextSigned };
      }),
    }));
    return { ok: true, message: 'Đã cập nhật chứng nhận năng lực.' };
  };

  const promoteStaffTier = (staffId, checkerProfile) => {
    if (!checkerProfile.canSignOffAcademy) {
      return { ok: false, message: 'Cần quyền Quản lý hoặc Holding Admin để duyệt thăng cấp.' };
    }
    const person = state.staffAcademy.find((s) => s.id === staffId);
    if (!person) return { ok: false, message: 'Không tìm thấy nhân sự.' };
    const idx = CAREER_LEVELS.findIndex((c) => c.code === person.tierCode);
    if (idx < 0 || idx >= CAREER_LEVELS.length - 1) {
      return { ok: false, message: 'Đã ở cấp bậc cao nhất.' };
    }
    const nextTier = CAREER_LEVELS[idx + 1];
    const score = person.signedOff.filter(Boolean).length;
    if (score < nextTier.minScore) {
      return { ok: false, message: `Chưa đủ năng lực thực tế (${score}/${nextTier.minScore} chứng nhận Academy để lên ${nextTier.title}).` };
    }
    setState((prev) => ({
      ...prev,
      staffAcademy: prev.staffAcademy.map((s) => (s.id === staffId ? { ...s, tierCode: nextTier.code } : s)),
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowStr(),
          actor: checkerProfile.fullName,
          action: `Thăng cấp ${person.fullName} -> ${nextTier.title} (${score}/8 năng lực)`,
          evidenceRef: `ACADEMY-PROMO-${Date.now().toString().slice(-4)}`,
          hash: `SHA256:${Math.random().toString(16).slice(2, 8)}...`,
        },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: `Đã thăng cấp ${person.fullName} lên ${nextTier.title}!` };
  };

  const advanceCellStage = (cardId, actorProfile) => {
    const card = state.cellReplications.find((c) => c.id === cardId);
    if (!card) return { ok: false, message: 'Không tìm thấy hồ sơ nhân bản.' };
    if (card.stage === 'MOTHER_STORE_CHECK' && !card.successorReady) {
      return { ok: false, message: 'Chưa thể nhân bản: Cửa hàng cũ chưa có Người kế nhiệm đạt chuẩn 8/8 năng lực!' };
    }
    if (card.stage === 'POST_SPLIT_KPI_TRACKING' && (!card.motherStoreProfitable || !card.newStoreKpiPassed)) {
      return { ok: false, message: 'Chống đa cấp (Mục 10): Chỉ giải ngân thưởng đào tạo khi CẢ 2 cửa hàng đạt KPI thực tế.' };
    }
    const nextStageMap = {
      MOTHER_STORE_CHECK: 'SITE_UNDERWRITING',
      SITE_UNDERWRITING: 'POST_SPLIT_KPI_TRACKING',
      POST_SPLIT_KPI_TRACKING: 'COMPLETED',
    };
    const nextStage = nextStageMap[card.stage];
    if (!nextStage) return { ok: false, message: 'Hồ sơ nhân bản đã hoàn tất.' };

    setState((prev) => ({
      ...prev,
      cellReplications: prev.cellReplications.map((c) =>
        c.id === cardId
          ? {
              ...c,
              stage: nextStage,
              newStoreKpiPassed: nextStage === 'COMPLETED' ? true : c.newStoreKpiPassed,
              mentorBonusUnlocked: nextStage === 'COMPLETED',
            }
          : c,
      ),
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: nowStr(),
          actor: actorProfile.fullName,
          action: `Cập nhật Cell Replication "${card.title}" -> ${nextStage}`,
          evidenceRef: `CELL-${card.id.toUpperCase()}`,
          hash: `SHA256:${Math.random().toString(16).slice(2, 8)}...`,
        },
        ...prev.auditLogs,
      ],
    }));
    return { ok: true, message: `Đã chuyển "${card.title}" sang giai đoạn ${nextStage}.` };
  };

  return (
    <EcofWorkspaceContext.Provider
      value={{
        ...state,
        resetDemoWorkspace,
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
