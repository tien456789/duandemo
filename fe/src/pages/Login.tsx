export default function Login() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-primary mb-2">Đăng nhập</h1>
        <p className="text-secondary">Chào mừng bạn quay trở lại!</p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="block text-primary text-sm font-medium mb-2">
            Email
          </label>
          <input
            type="email"
            className="w-full p-3 bg-input text-input border border-content rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange"
            placeholder="Nhập email của bạn"
          />
        </div>

        <div>
          <label className="block text-primary text-sm font-medium mb-2">
            Mật khẩu
          </label>
          <input
            type="password"
            className="w-full p-3 bg-input text-input border border-content rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange"
            placeholder="Nhập mật khẩu"
          />
        </div>

        <button className="w-full bg-btn-join text-white py-3 rounded-lg font-medium hover:opacity-90 transition-opacity">
          Đăng nhập
        </button>

        <div className="text-center">
          <p className="text-secondary text-sm">
            Chưa có tài khoản?{" "}
            <a href="#" className="text-brand-orange hover:underline">
              Đăng ký ngay
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
