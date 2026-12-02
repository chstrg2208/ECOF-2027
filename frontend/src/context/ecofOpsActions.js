import { buildAuditHash, nowTimestamp } from './ecofWorkspaceActions.js';

export function togglePinNoteState(prevState, entityKey, noteId) {
  const existing = prevState.entityNotes?.[entityKey] || [];
  const nextList = existing
    .map((n) => (n.id === noteId ? { ...n, pinned: !n.pinned } : n))
    .sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));

  return {
    ...prevState,
    entityNotes: {
      ...prevState.entityNotes,
      [entityKey]: nextList,
    },
  };
}

export function updateStorePropertiesState(prevState, storeCode, patch, actorName) {
  const target = prevState.stores.find((s) => s.code === storeCode);
  if (!target) return { ok: false, message: 'Không tìm thấy điểm bán để cập nhật.', nextState: prevState };

  const changes = [];
  const nextManager = patch.managerName !== undefined ? String(patch.managerName).trim() : target.managerName;
  const nextDistrict = patch.district !== undefined ? String(patch.district).trim() : target.district;
  const nextCups =
    patch.avgCupsPerDay !== undefined ? Math.max(10, Number(patch.avgCupsPerDay) || target.avgCupsPerDay) : target.avgCupsPerDay;

  if (!nextManager || !nextDistrict) {
    return { ok: false, message: 'Tên Quản lý và Khu vực không được để trống.', nextState: prevState };
  }

  const ts = nowTimestamp();
  if (nextManager !== target.managerName) {
    changes.push({
      id: `ph-${Date.now()}-1`,
      fieldLabel: 'Quản lý phụ trách',
      oldValue: target.managerName,
      newValue: nextManager,
      actor: actorName,
      time: ts,
    });
  }
  if (nextDistrict !== target.district) {
    changes.push({
      id: `ph-${Date.now()}-2`,
      fieldLabel: 'Khu vực / Địa bàn',
      oldValue: target.district,
      newValue: nextDistrict,
      actor: actorName,
      time: ts,
    });
  }
  if (nextCups !== target.avgCupsPerDay) {
    changes.push({
      id: `ph-${Date.now()}-3`,
      fieldLabel: 'Công suất TB (ly/ngày)',
      oldValue: `${target.avgCupsPerDay} ly/ngày`,
      newValue: `${nextCups} ly/ngày`,
      actor: actorName,
      time: ts,
    });
  }

  if (changes.length === 0) {
    return { ok: false, message: 'Không có thay đổi nào so với dữ liệu hiện tại.', nextState: prevState };
  }

  const prevHistory = prevState.propertyHistory?.[storeCode] || [];
  const summaryText = changes.map((c) => `${c.fieldLabel}: ${c.oldValue} -> ${c.newValue}`).join('; ');

  return {
    ok: true,
    message: `Đã cập nhật thông tin ${storeCode} và lưu ${changes.length} lịch sử sửa trường.`,
    nextState: {
      ...prevState,
      stores: prevState.stores.map((s) =>
        s.code === storeCode
          ? { ...s, managerName: nextManager, district: nextDistrict, avgCupsPerDay: nextCups }
          : s,
      ),
      propertyHistory: {
        ...prevState.propertyHistory,
        [storeCode]: [...changes, ...prevHistory],
      },
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: ts,
          actor: actorName,
          action: `Sửa thông tin ${storeCode}: ${summaryText}`,
          evidenceRef: `PROP-${storeCode}`,
          hash: buildAuditHash(),
        },
        ...prevState.auditLogs,
      ],
    },
  };
}

export function createOpsTaskState(prevState, input, actorName) {
  const title = (input?.title || '').trim();
  if (!title) {
    return { ok: false, message: 'Vui lòng nhập tiêu đề công việc.', nextState: prevState };
  }

  const ts = nowTimestamp();
  const num = 2701 + (prevState.opsTasks?.length || 0);
  const task = {
    id: `tsk-${Date.now()}`,
    code: `TSK-${num}`,
    title,
    taskType: input.taskType || 'STORE_OPS',
    priority: input.priority || 'MEDIUM',
    status: 'NOT_STARTED',
    dueDate: input.dueDate || ts.slice(0, 10),
    assigneeName: (input.assigneeName || '').trim() || actorName,
    storeCode: input.storeCode || 'M1-HCM-001',
    relatedEntityCode: input.relatedEntityCode || null,
    autoRuleLabel: input.autoRuleLabel || 'Tạo thủ công từ CRM',
    createdAt: ts,
  };

  return {
    ok: true,
    taskCode: task.code,
    message: `Đã tạo công việc ${task.code}: ${task.title}`,
    nextState: {
      ...prevState,
      opsTasks: [task, ...(prevState.opsTasks || [])],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: ts,
          actor: actorName,
          action: `Giao việc ${task.code} (${task.storeCode}): ${task.title}`,
          evidenceRef: task.code,
          hash: buildAuditHash(),
        },
        ...(prevState.auditLogs || []),
      ],
    },
  };
}

export function updateOpsTaskStatusState(prevState, taskId, nextStatus, actorName) {
  const target = (prevState.opsTasks || []).find((t) => t.id === taskId);
  if (!target) return { ok: false, message: 'Không tìm thấy công việc.', nextState: prevState };

  const ts = nowTimestamp();
  return {
    ok: true,
    message: `Đã cập nhật trạng thái ${target.code} -> ${nextStatus}.`,
    nextState: {
      ...prevState,
      opsTasks: prevState.opsTasks.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t)),
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: ts,
          actor: actorName,
          action: `Cập nhật công việc ${target.code} sang ${nextStatus}`,
          evidenceRef: target.code,
          hash: buildAuditHash(),
        },
        ...(prevState.auditLogs || []),
      ],
    },
  };
}

export function addEntityFileState(prevState, input, actorName) {
  const fileName = (input?.fileName || '').trim();
  if (!fileName) {
    return { ok: false, message: 'Vui lòng nhập tên tệp chứng từ.', nextState: prevState };
  }

  const ts = nowTimestamp();
  const nextNum = String((prevState.entityFiles?.length || 0) + 1).padStart(2, '0');
  const expiryDate = (input.expiryDate || '').trim() || 'Không giới hạn';
  const doc = {
    id: `doc-${Date.now()}`,
    code: `DOC-${nextNum}`,
    fileName,
    category: input.category || 'LEGAL_CONTRACT',
    storeCode: input.storeCode || 'M1-HCM-001',
    expiryDate,
    validityStatus: expiryDate === 'Không giới hạn' ? 'PERMANENT' : 'VALID',
    sizeLabel: input.sizeLabel || '1.1 MB',
    uploadedBy: actorName,
    uploadedAt: ts.slice(0, 10),
  };

  return {
    ok: true,
    message: `Đã lưu chứng từ ${doc.code} (${doc.fileName}).`,
    nextState: {
      ...prevState,
      entityFiles: [doc, ...(prevState.entityFiles || [])],
      auditLogs: [
        {
          id: `aud-${Date.now()}`,
          timestamp: ts,
          actor: actorName,
          action: `Đính kèm chứng từ ${doc.code} (${doc.storeCode}): ${doc.fileName}`,
          evidenceRef: doc.code,
          hash: buildAuditHash(),
        },
        ...(prevState.auditLogs || []),
      ],
    },
  };
}

export function sendCommMessageState(prevState, { channel, text }, actorProfile) {
  const cleanText = (text || '').trim();
  if (!cleanText) {
    return { ok: false, message: 'Vui lòng nhập nội dung trao đổi.', nextState: prevState };
  }

  const ts = nowTimestamp();
  const msg = {
    id: `msg-${Date.now()}`,
    channel: channel || 'dieu-hanh-chuoi',
    authorName: actorProfile?.fullName || 'Thành viên ECOF',
    authorRole: actorProfile?.roleLabel || 'Vận hành',
    time: ts.slice(11),
    text: cleanText,
    convertedTaskCode: null,
  };

  return {
    ok: true,
    message: 'Đã gửi tin nhắn vào kênh điều hành CommHub.',
    nextState: {
      ...prevState,
      commMessages: [msg, ...(prevState.commMessages || [])],
    },
  };
}

export function convertMessageToTaskState(prevState, messageId, actorProfile) {
  const msg = (prevState.commMessages || []).find((m) => m.id === messageId);
  if (!msg) return { ok: false, message: 'Không tìm thấy tin nhắn.', nextState: prevState };
  if (msg.convertedTaskCode) {
    return {
      ok: false,
      taskCode: msg.convertedTaskCode,
      message: `Tin nhắn này đã được chuyển thành công việc ${msg.convertedTaskCode}.`,
      nextState: prevState,
    };
  }

  const storeMatch = msg.text.match(/@(M\d-HCM-\d+)/i);
  const ticketMatch = msg.text.match(/@(TK-\d+)/i);
  const storeCode = storeMatch ? storeMatch[1].toUpperCase() : 'M1-HCM-001';
  const relatedEntityCode = ticketMatch ? ticketMatch[1].toUpperCase() : null;
  const actorName = actorProfile?.fullName || msg.authorName;

  const created = createOpsTaskState(
    prevState,
    {
      title: msg.text.length > 88 ? `${msg.text.slice(0, 88)}...` : msg.text,
      taskType: relatedEntityCode ? 'EQUITY_OPS' : 'STORE_OPS',
      priority: 'HIGH',
      dueDate: nowTimestamp().slice(0, 10),
      assigneeName: msg.authorName,
      storeCode,
      relatedEntityCode,
      autoRuleLabel: 'Chuyển từ CommHub',
    },
    actorName,
  );

  if (!created.ok) return created;

  return {
    ok: true,
    taskCode: created.taskCode,
    message: `Đã chuyển tin nhắn thành công việc ${created.taskCode} (${storeCode}).`,
    nextState: {
      ...created.nextState,
      commMessages: (created.nextState.commMessages || []).map((m) =>
        m.id === messageId ? { ...m, convertedTaskCode: created.taskCode } : m,
      ),
    },
  };
}
