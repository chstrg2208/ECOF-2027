import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Bell,
  BookOpen,
  CheckCircle2,
  Compass,
  GraduationCap,
  HelpCircle,
  LayoutDashboard,
  PieChart,
  RotateCcw,
  Search,
  ShieldCheck,
  Store,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import SavedViewTabs from '../components/SavedViewTabs';
import { useRoleDemo } from '../context/RoleDemoContext';
import {
  FAQ_AND_GLOSSARY,
  MODULE_GUIDES,
  QUICKSTART_STEPS,
  ROLE_GUIDES,
  TOOLBAR_TIPS,
} from '../data/ecofGuideContent';

const ICON_MAP = {
  Activity,
  Bell,
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  PieChart,
  RotateCcw,
  Search,
  ShieldCheck,
  Store,
  TrendingUp,
  UserCheck,
};

function RenderIcon({ name, className }) {
  const Icon = ICON_MAP[name] || BookOpen;
  return <Icon className={className} />;
}

export default function OnboardingGuidePage() {
  const [activeTab, setActiveTab] = useState('quickstart');
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const { activeKey, setActiveKey, activeProfile } = useRoleDemo();
  const navigate = useNavigate();

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const matchesRoleText = (text) => {
    if (roleFilter === 'ALL') return true;
    const t = String(text || '').toLowerCase();
    if (roleFilter === 'HOLDING_ADMIN') return t.includes('holding') || t.includes('tất cả') || t.includes('admin');
    if (roleFilter === 'STORE_MP') return t.includes('mp') || t.includes('quản lý') || t.includes('tất cả');
    if (roleFilter === 'BARISTA_PARTNER') return t.includes('barista') || t.includes('partner') || t.includes('tất cả');
    if (roleFilter === 'ASSOCIATE') return t.includes('associate') || t.includes('học việc') || t.includes('tất cả');
    return true;
  };

  const filteredSteps = useMemo(() => {
    return QUICKSTART_STEPS.filter((s) => {
      const okQ = !normalizedQuery || s.title.toLowerCase().includes(normalizedQuery) || s.summary.toLowerCase().includes(normalizedQuery);
      return okQ && matchesRoleText(`${s.title} ${s.summary}`);
    });
  }, [normalizedQuery, roleFilter]);

  const filteredModules = useMemo(() => {
    return MODULE_GUIDES.filter((m) => {
      const okQ =
        !normalizedQuery ||
        m.title.toLowerCase().includes(normalizedQuery) ||
        m.purpose.toLowerCase().includes(normalizedQuery) ||
        m.whoUses.toLowerCase().includes(normalizedQuery) ||
        m.actions.some((a) => a.toLowerCase().includes(normalizedQuery));
      return okQ && matchesRoleText(`${m.whoUses} ${m.purpose}`);
    });
  }, [normalizedQuery, roleFilter]);

  const filteredRoles = useMemo(() => {
    return ROLE_GUIDES.filter((r) => {
      const okQ =
        !normalizedQuery ||
        r.title.toLowerCase().includes(normalizedQuery) ||
        r.description.toLowerCase().includes(normalizedQuery) ||
        r.canDo.toLowerCase().includes(normalizedQuery);
      const okRole = roleFilter === 'ALL' || r.key === roleFilter;
      return okQ && okRole;
    });
  }, [normalizedQuery, roleFilter]);

  const filteredFaq = useMemo(() => {
    return FAQ_AND_GLOSSARY.filter((f) => {
      const okQ = !normalizedQuery || f.term.toLowerCase().includes(normalizedQuery) || f.answer.toLowerCase().includes(normalizedQuery);
      return okQ && matchesRoleText(`${f.term} ${f.answer}`);
    });
  }, [normalizedQuery, roleFilter]);

  const tabs = [
    { key: 'quickstart', label: 'Bắt Đầu Nhanh', count: filteredSteps.length },
    { key: 'modules', label: 'Chi Tiết Từng Phân Hệ', count: filteredModules.length },
    { key: 'roles', label: 'Phân Quyền 4 Vai Trò', count: filteredRoles.length },
    { key: 'faq', label: 'Thuật Ngữ & Hỏi Đáp', count: filteredFaq.length },
  ];

  const activeResultCount =
    activeTab === 'quickstart'
      ? filteredSteps.length
      : activeTab === 'modules'
        ? filteredModules.length
        : activeTab === 'roles'
          ? filteredRoles.length
          : filteredFaq.length;

  const activeTotalCount =
    activeTab === 'quickstart'
      ? QUICKSTART_STEPS.length
      : activeTab === 'modules'
        ? MODULE_GUIDES.length
        : activeTab === 'roles'
          ? ROLE_GUIDES.length
          : FAQ_AND_GLOSSARY.length;

  const handleActivateRole = (roleKey, destination) => {
    setActiveKey(roleKey);
    if (destination) navigate(destination);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Hướng Dẫn Sử Dụng ECOF OS Cho Người Mới</h1>
          <p className="mt-0.5 max-w-[72ch] text-sm text-slate-600">
            Giải thích chi tiết từng phân hệ, ý nghĩa các con số tài chính (62 ly/ngày, 30/70, 60/20/15/5) và cách thao tác theo đúng vai trò.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700">
            <Users className="h-3.5 w-3.5 text-emerald-700" />
            Vai trò hiện tại: <strong className="font-semibold text-slate-900">{activeProfile?.roleLabel}</strong>
          </span>
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0A1628] px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Compass className="h-3.5 w-3.5" /> Về Tổng Quan Chuỗi
          </Link>
        </div>
      </div>

      <SavedViewTabs
        views={tabs}
        activeView={activeTab}
        onSelectView={setActiveTab}
        filters={[
          {
            key: 'role',
            label: 'Vai trò liên quan',
            value: roleFilter,
            onChange: setRoleFilter,
            options: [
              { value: 'ALL', label: 'Tất cả vai trò' },
              { value: 'HOLDING_ADMIN', label: 'Holding Admin' },
              { value: 'STORE_MP', label: 'Managing Partner' },
              { value: 'BARISTA_PARTNER', label: 'Barista Partner' },
              { value: 'ASSOCIATE', label: 'Associate (Học việc)' },
            ],
          },
        ]}
        onResetFilters={() => {
          setSearchQuery('');
          setRoleFilter('ALL');
        }}
        resultCount={activeResultCount}
        totalCount={activeTotalCount}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Tìm hướng dẫn: POS, 62 ly, cổ phần, Maker-Checker..."
      />

      {activeTab === 'quickstart' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="space-y-3 lg:col-span-2">
            {filteredSteps.map((item) => (
              <div key={item.step} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0A1628] text-xs font-bold text-white">
                      {item.step}
                    </span>
                    <div className="max-w-[72ch]">
                      <h2 className="text-sm font-bold text-slate-900">{item.title}</h2>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.summary}</p>
                    </div>
                  </div>
                  {item.step === 1 ? (
                    <button
                      type="button"
                      onClick={() => setActiveTab('roles')}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      {item.cta} <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <Link
                      to={item.route}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                    >
                      {item.cta} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <BookOpen className="h-4 w-4 text-emerald-700" />
              <h2 className="text-sm font-bold text-slate-900">Thanh Công Cụ Trên Cùng</h2>
            </div>
            <div className="mt-3 space-y-3">
              {TOOLBAR_TIPS.map((tip) => (
                <div key={tip.name} className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                    <RenderIcon name={tip.iconName} className="h-3.5 w-3.5 text-slate-700" />
                    <span>{tip.name}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{tip.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'modules' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredModules.map((mod) => (
            <div key={mod.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-800">
                      <RenderIcon name={mod.iconName} className="h-4 w-4" />
                    </div>
                    <h2 className="text-base font-bold text-slate-900">{mod.title}</h2>
                  </div>
                  <Link
                    to={mod.route}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#0A1628] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    Mở trang <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
                <p className="mt-2.5 max-w-[72ch] text-sm leading-relaxed text-slate-700">{mod.purpose}</p>
                <p className="mt-2 text-xs text-slate-500">
                  <strong className="font-semibold text-slate-700">Ai dùng:</strong> {mod.whoUses}
                </p>
                <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3">
                  {mod.actions.map((act) => (
                    <li key={act} className="flex items-start gap-2 text-xs leading-relaxed text-slate-600">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-900">
                <strong className="font-semibold">Kết quả nhìn thấy:</strong> {mod.expectedResult}
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredRoles.map((role) => {
            const isCurrent = activeKey === role.key;
            return (
              <div key={role.key} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-slate-900">{role.title}</h2>
                    <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                      {role.badge}
                    </span>
                  </div>
                  <p className="mt-2 max-w-[72ch] text-sm leading-relaxed text-slate-600">{role.description}</p>
                  <p className="mt-2.5 rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-xs leading-relaxed text-slate-700">
                    <strong className="font-semibold text-slate-900">Thao tác chính:</strong> {role.canDo}
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleActivateRole(role.key)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                      isCurrent
                        ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {isCurrent ? 'Đang kích hoạt vai trò này' : 'Chuyển sang vai trò này'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleActivateRole(role.key, role.tryPage)}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#0A1628] px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                  >
                    {role.tryLabel} <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === 'faq' && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filteredFaq.map((item) => (
            <div key={item.term} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex items-start gap-2.5">
                <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <div className="max-w-[72ch]">
                  <h2 className="text-sm font-bold text-slate-900">{item.term}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.answer}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {normalizedQuery &&
        ((activeTab === 'quickstart' && filteredSteps.length === 0) ||
          (activeTab === 'modules' && filteredModules.length === 0) ||
          (activeTab === 'roles' && filteredRoles.length === 0) ||
          (activeTab === 'faq' && filteredFaq.length === 0)) && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-600">
            Không tìm thấy mục nào khớp từ khóa <strong className="text-slate-900">"{searchQuery}"</strong> trong tab này.{' '}
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="font-semibold text-emerald-700 underline"
            >
              Xóa bộ lọc
            </button>
          </div>
        )}
    </div>
  );
}
