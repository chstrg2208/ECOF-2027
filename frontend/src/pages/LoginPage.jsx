import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Coffee, Eye, EyeOff, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useEcofWorkspace } from '../context/EcofWorkspaceContext';
import { useRoleDemo } from '../context/RoleDemoContext';

const GUARANTEES = [
  'Không bắt buộc nhân viên góp vốn tiền túi để được nhận việc (Mục 1).',
  'Lương cứng độc lập 100%, không tự ý trừ lương khi cửa hàng dưới 62 ly/ngày.',
  'Giữ lại 30% quỹ dự phòng xe trước khi chia 70% lợi nhuận theo tỷ lệ Vested.',
  'Mọi giao dịch vốn và chốt P&L đều đi qua phê duyệt 2 lớp Maker != Checker.',
];

export default function LoginPage() {
  const { profiles, loginByEmail, quickSwitchRole, activeKey, isAuthenticated } = useRoleDemo();
  const { apiOnline } = useEcofWorkspace();
  const navigate = useNavigate();
  const [email, setEmail] = useState('admin@ecof.vn');
  const [password, setPassword] = useState('Ecof@2027');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = await loginByEmail(email, password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.message);
      return;
    }
    navigate('/dashboard');
  };

  const handleQuickLogin = async (profile) => {
    setError('');
    setSubmitting(true);
    const res = await loginByEmail(profile.email, 'Ecof@2027');
    setSubmitting(false);
    if (!res.ok) {
      quickSwitchRole(profile.key);
    }
    navigate('/dashboard');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F6F9] px-4 py-8">
      <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-2xl border border-slate-200 bg-white md:grid-cols-5">
        <div className="flex flex-col justify-between bg-[#0A1628] p-7 text-white md:col-span-2">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-600 text-white">
                <Coffee className="h-5 w-5" />
              </div>
              <span className="text-base font-bold tracking-tight">ECOF OS</span>
            </div>
            <h1 className="mt-5 text-xl font-bold leading-snug">
              Nền Tảng Nhượng Quyền Đồng Sở Hữu Chuỗi Cà Phê
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              Work Together – Own Together – Grow Together. Đăng nhập bằng tài khoản JWT hoặc chọn nhanh vai trò để trải nghiệm vận hành.
            </p>

            <ul className="mt-6 space-y-2.5">
              {GUARANTEES.map((g) => (
                <li key={g} className="flex items-start gap-2 text-xs leading-relaxed text-slate-200">
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>{g}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-6 flex items-center gap-3 border-t border-slate-800 pt-4 text-xs">
            <Link to="/" className="inline-flex items-center gap-1.5 text-sky-200 hover:text-white">
              <ArrowLeft className="h-3.5 w-3.5" /> Trang Chủ Giới Thiệu
            </Link>
            {isAuthenticated && (
              <Link to="/dashboard" className="ml-auto text-emerald-300 hover:text-white">
                Vào CRM →
              </Link>
            )}
          </div>
        </div>

        <div className="p-7 md:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-slate-900">Đăng Nhập Hệ Thống Quản Trị</h2>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                apiOnline ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-50 text-slate-600'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${apiOnline ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              {apiOnline ? 'API :8080 Sẵn sàng (JWT)' : 'Offline CRM · Mật khẩu mẫu: Ecof@2027'}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Hỗ trợ xác thực JWT qua Spring Boot (`/api/v1/auth/login`) hoặc chế độ trình diễn nội bộ khi offline.
          </p>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <label className="block text-xs font-medium text-slate-700">
              Email tài khoản ECOF
              <div className="relative mt-1">
                <KeyRound className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 py-2 pr-3 pl-9 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />
              </div>
            </label>

            <label className="block text-xs font-medium text-slate-700">
              Mật khẩu
              <div className="relative mt-1">
                <Lock className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 py-2 pr-10 pl-9 text-sm text-slate-900 focus:border-sky-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute top-1.5 right-2 rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">{error}</div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0A1628] px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              <ShieldCheck className="h-4 w-4" />
              {submitting ? 'Đang xác thực...' : 'Đăng Nhập & Mở Không Gian Làm Việc'}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-100 pt-5">
            <div className="mb-2.5 text-xs font-semibold text-slate-700">Hoặc chọn nhanh 1 trong 4 vai trò mẫu để demo:</div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {profiles.map((p) => {
                const isSelected = activeKey === p.key;
                return (
                  <button
                    key={p.key}
                    type="button"
                    onClick={() => handleQuickLogin(p)}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-xs transition ${
                      isSelected ? 'border-sky-500 bg-sky-50/70' : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate font-bold text-slate-900">{p.roleLabel}</div>
                      <div className="truncate text-[11px] text-slate-500">{p.fullName} · {p.email}</div>
                    </div>
                    <ArrowRight className="ml-2 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
