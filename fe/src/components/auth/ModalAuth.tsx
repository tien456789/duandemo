import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  login as loginApi,
  register as registerApi,
  requestPasswordReset,
  resetPassword,
} from "../../api/auth";

type TabKey = "login" | "register" | "forgot";

const tabs: { key: TabKey; label: string }[] = [
  { key: "login", label: "Đăng nhập" },
  { key: "register", label: "Đăng ký" },
  { key: "forgot", label: "Quên mật khẩu" },
];

interface ModalAuthProps {
  open: boolean;
  onClose: () => void;
  onLoginSuccess?: () => void;
}

export default function ModalAuth({
  open,
  onClose,
  onLoginSuccess,
}: ModalAuthProps) {
  const [tab, setTab] = useState<TabKey>("login");
  const [forgotStep, setForgotStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) {
      setTab("login");
      setForgotStep(1);
      setError("");
      setSuccess("");
    }
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center">
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/40"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />

          {/* Modal card */}
          <motion.div
            className="relative m-auto w-full max-w-[520px] flex flex-col items-center bg-layout rounded-2xl shadow-xl border border-layout max-h-[90vh] overflow-y-auto"
            initial={{ opacity: 0, scale: 0.9, y: -50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -50 }}
            transition={{
              duration: 0.3,
              ease: [0.25, 0.46, 0.45, 0.94],
            }}
          >
            {/* Header */}
            <div className="px-6 pt-6 pb-2 text-center w-full">
              <div className="flex justify-end">
                <button
                  onClick={onClose}
                  className="p-2 px-3 rounded-full bg-tab-hover"
                  aria-label="Close"
                >
                  ✕
                </button>
              </div>
              <h2 className="text-2xl font-bold text-primary">
                {tabs.find((t) => t.key === tab)?.label}
              </h2>
              <p className="text-secondary text-sm mt-2">
                Bằng việc tiếp tục, bạn đồng ý với{" "}
                <span className="hover:underline text-[#115BCA]">
                  Thỏa thuận người dùng
                </span>{" "}
                của chúng tôi, đồng thời xác nhận rằng bạn hiểu{" "}
                <span className="hover:underline text-[#115BCA]">
                  Chính sách quyền riêng tư
                </span>{" "}
                của chúng tôi.
              </p>
            </div>

            {/* Body */}
            <div className="px-6 py-6 w-full">
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div
                    className="mb-4 p-3 rounded-lg bg-red-100 text-red-700 text-sm"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {error}
                  </motion.div>
                )}
                {success && (
                  <motion.div
                    className="mb-4 p-3 rounded-lg bg-green-100 text-green-700 text-sm"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.2 }}
                  >
                    {success}
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence mode="wait">
                {tab === "login" && (
                  <motion.div
                    key="login"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <LoginForm
                      onForgot={() => setTab("forgot")}
                      onRegister={() => setTab("register")}
                      onLoginSuccess={onLoginSuccess}
                      onClose={onClose}
                      loading={loading}
                      setLoading={setLoading}
                      setError={setError}
                    />
                  </motion.div>
                )}
                {tab === "register" && (
                  <motion.div
                    key="register"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <RegisterForm
                      onLogin={() => setTab("login")}
                      loading={loading}
                      setLoading={setLoading}
                      setError={setError}
                      setSuccess={setSuccess}
                    />
                  </motion.div>
                )}
                {tab === "forgot" && (
                  <motion.div
                    key="forgot"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                  >
                    <ForgotForm
                      step={forgotStep}
                      setStep={setForgotStep}
                      loading={loading}
                      setLoading={setLoading}
                      setError={setError}
                      setSuccess={setSuccess}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function Field({
  id,
  label,
  type = "text",
  value,
  onChange,
  disabled = false,
}: {
  id: string;
  label: string;
  type?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  disabled?: boolean;
}) {
  return (
    <label htmlFor={id} className="block relative">
      <input
        id={id}
        type={type}
        placeholder=" "
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="peer w-full h-[56px] px-4 rounded-3xl bg-[#e5ebee] outline-none disabled:opacity-50"
      />
      <span
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 px-2 text-secondary transition-all duration-150 
      peer-placeholder-shown:top-1/2 
      peer-placeholder-shown:text-base 
      peer-focus:top-2 
      peer-focus:-translate-y-1/2 
      peer-focus:text-xs 
      peer-placeholder-shown:text-secondary rounded"
      >
        {label}
      </span>
    </label>
  );
}

interface LoginFormProps {
  onForgot: () => void;
  onRegister: () => void;
  onLoginSuccess?: () => void;
  onClose: () => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  setError: (error: string) => void;
}

function LoginForm({
  onForgot,
  onRegister,
  onLoginSuccess,
  onClose,
  loading,
  setLoading,
  setError,
}: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await loginApi({ email, password });
      if (response.success) {
        localStorage.setItem("token", response.data.accessToken);
        localStorage.setItem("refreshToken", response.data.refreshToken);
        localStorage.setItem("username", response.data.user.username);
        onLoginSuccess?.();
        onClose();
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Field
        id="login-email"
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={loading}
      />
      <Field
        id="login-password"
        label="Mật khẩu"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={loading}
      />
      <div className="flex flex-col gap-2 items-start">
        <button
          type="button"
          className="text-[#115BCA] cursor-pointer text-sm"
          onClick={onForgot}
        >
          Quên mật khẩu?
        </button>
        <button
          type="button"
          className="cursor-pointer text-sm"
          onClick={onRegister}
        >
          Bạn mới làm quen?{" "}
          <span className="hover:underline text-[#115BCA]">Đăng ký</span>
        </button>
      </div>
      <motion.button
        type="submit"
        disabled={loading}
        className="w-full h-11 rounded-full bg-[#d93900] text-white font-semibold disabled:opacity-50"
        whileHover={{ scale: loading ? 1 : 1.02 }}
        whileTap={{ scale: loading ? 1 : 0.98 }}
        transition={{ duration: 0.1 }}
      >
        {loading ? (
          <motion.div
            className="flex items-center justify-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
            Đang đăng nhập...
          </motion.div>
        ) : (
          "Đăng nhập"
        )}
      </motion.button>
    </form>
  );
}

interface RegisterFormProps {
  onLogin: () => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  setError: (error: string) => void;
  setSuccess: (message: string) => void;
}

function RegisterForm({
  onLogin,
  loading,
  setLoading,
  setError,
  setSuccess,
}: RegisterFormProps) {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await registerApi({
        email,
        username,
        firstName,
        lastName,
        password,
      });
      if (response.success) {
        setSuccess("Đăng ký thành công!");
        localStorage.setItem("token", response.data.accessToken);
        localStorage.setItem("refreshToken", response.data.refreshToken);
        localStorage.setItem("username", response.data.user.username);
        setTimeout(() => {
          window.location.href = "/";
        }, 1000);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Đăng ký thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      <Field
        id="reg-email"
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        disabled={loading}
      />
      <Field
        id="reg-username"
        label="Tên người dùng"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        disabled={loading}
      />
      <Field
        id="reg-firstname"
        label="Tên"
        value={firstName}
        onChange={(e) => setFirstName(e.target.value)}
        disabled={loading}
      />
      <Field
        id="reg-lastname"
        label="Họ"
        value={lastName}
        onChange={(e) => setLastName(e.target.value)}
        disabled={loading}
      />
      <Field
        id="reg-password"
        label="Mật khẩu"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        disabled={loading}
      />
      <button type="button" className="text-sm" onClick={onLogin}>
        Đã có tài khoản?{" "}
        <span className="hover:underline text-[#115BCA]">Đăng nhập</span>
      </button>
      <motion.button
        type="submit"
        disabled={loading}
        className="w-full h-11 rounded-full bg-[#d93900] text-white font-semibold disabled:opacity-50"
        whileHover={{ scale: loading ? 1 : 1.02 }}
        whileTap={{ scale: loading ? 1 : 0.98 }}
        transition={{ duration: 0.1 }}
      >
        {loading ? (
          <motion.div
            className="flex items-center justify-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            />
            Đang đăng ký...
          </motion.div>
        ) : (
          "Tạo tài khoản"
        )}
      </motion.button>
    </form>
  );
}

function ForgotForm({
  step,
  setStep,
  loading,
  setLoading,
  setError,
  setSuccess,
}: {
  step: 1 | 2 | 3;
  setStep: (s: 1 | 2 | 3) => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
  setError: (error: string) => void;
  setSuccess: (message: string) => void;
}) {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await requestPasswordReset({ email });
      setSuccess("Mã xác nhận đã được gửi đến email của bạn");
      setStep(2);
    } catch (err: any) {
      setError(err.response?.data?.message || "Gửi mã thất bại");
    } finally {
      setLoading(false);
    }
  };

  const handleStep2 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) {
      setError("Vui lòng nhập mã xác nhận");
      return;
    }
    setError("");
    setStep(3);
  };

  const handleStep3 = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("Mật khẩu không khớp");
      return;
    }
    setError("");
    setLoading(true);

    try {
      await resetPassword({
        email,
        code,
        newPassword,
      });
      setSuccess("Đặt lại mật khẩu thành công!");
      setTimeout(() => {
        window.location.href = "/login";
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.message || "Đặt lại mật khẩu thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      {step === 1 && (
        <form onSubmit={handleStep1}>
          <Field
            id="fg-email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
          <motion.button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-full bg-[#d93900] text-white font-semibold disabled:opacity-50 mt-4"
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            transition={{ duration: 0.1 }}
          >
            {loading ? (
              <motion.div
                className="flex items-center justify-center gap-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                <motion.div
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                Đang gửi...
              </motion.div>
            ) : (
              "Gửi mã"
            )}
          </motion.button>
        </form>
      )}
      {step === 2 && (
        <form onSubmit={handleStep2}>
          <Field
            id="fg-code"
            label="Mã xác nhận"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={loading}
          />
          <motion.button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-full bg-[#d93900] text-white font-semibold disabled:opacity-50 mt-4"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.1 }}
          >
            Xác nhận
          </motion.button>
        </form>
      )}
      {step === 3 && (
        <form onSubmit={handleStep3}>
          <Field
            id="fg-newpass"
            label="Mật khẩu mới"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            disabled={loading}
          />
          <Field
            id="fg-newpass2"
            label="Nhập lại mật khẩu"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            disabled={loading}
          />
          <motion.button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-full bg-[#d93900] text-white font-semibold disabled:opacity-50"
            whileHover={{ scale: loading ? 1 : 1.02 }}
            whileTap={{ scale: loading ? 1 : 0.98 }}
            transition={{ duration: 0.1 }}
          >
            {loading ? (
              <motion.div
                className="flex items-center justify-center gap-2"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                <motion.div
                  className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
                Đang đặt lại...
              </motion.div>
            ) : (
              "Đặt lại mật khẩu"
            )}
          </motion.button>
        </form>
      )}
    </div>
  );
}
