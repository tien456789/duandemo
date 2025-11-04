const RedditIcon = ({ className = "", size = 32 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 216 216"
    xmlns="http://www.w3.org/2000/svg"
    className={`transition-transform duration-300 hover:scale-105 ${className}`}
  >
    <defs>
      <radialGradient
        id="snoo-radial-gradient"
        cx="169.75"
        cy="92.19"
        r="50.98"
        gradientTransform="matrix(1 0 0 .87 0 11.64)"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor="#feffff" />
        <stop offset=".4" stopColor="#feffff" />
        <stop offset=".7" stopColor="#dee9ec" />
        <stop offset=".9" stopColor="#ffebef" />
      </radialGradient>
      <radialGradient
        xlinkHref="#snoo-radial-gradient"
        id="snoo-radial-gradient-2"
        cx="47.31"
        r="50.98"
      />
      <radialGradient
        xlinkHref="#snoo-radial-gradient"
        id="snoo-radial-gradient-3"
        cx="109.61"
        cy="85.59"
        r="153.78"
        gradientTransform="matrix(1 0 0 .7 0 25.56)"
      />
      <radialGradient
        id="snoo-radial-gradient-4"
        cx="-6.01"
        cy="64.68"
        r="12.85"
        gradientTransform="matrix(1.07 0 0 1.55 81.08 27.26)"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor="#f60" />
        <stop offset=".5" stopColor="#ff4500" />
        <stop offset="1" stopColor="#d4301f" />
      </radialGradient>
      <radialGradient
        xlinkHref="#snoo-radial-gradient-4"
        id="snoo-radial-gradient-5"
        cx="-73.55"
        cy="64.68"
        r="12.85"
        gradientTransform="matrix(-1.07 0 0 1.55 62.87 27.26)"
      />
      <radialGradient
        id="snoo-radial-gradient-6"
        cx="107.93"
        cy="166.96"
        r="45.3"
        gradientTransform="matrix(1 0 0 .66 0 57.4)"
        gradientUnits="userSpaceOnUse"
      >
        <stop offset="0" stopColor="#172e35" />
        <stop offset="1" stopColor="#000" />
      </radialGradient>
    </defs>

    {/* Nền tròn Reddit */}
    <path
      d="M108 0C48.35 0 0 48.35 0 108c0 29.82 12.09 56.82 31.63 76.37l-20.57 20.57C6.98 209.02 9.87 216 15.64 216H108c59.65 0 108-48.35 108-108S167.65 0 108 0Z"
      fill="#ff4500"
    />

    {/* Đôi mắt và khuôn mặt */}
    <circle
      cx="169.22"
      cy="106.98"
      r="25.22"
      fill="url(#snoo-radial-gradient)"
    />
    <circle
      cx="46.78"
      cy="106.98"
      r="25.22"
      fill="url(#snoo-radial-gradient-2)"
    />
    <ellipse
      cx="108.06"
      cy="128.64"
      rx="72"
      ry="54"
      fill="url(#snoo-radial-gradient-3)"
    />

    {/* Mắt trái và phải */}
    <path
      d="M86.78 123.48c-.42 9.08-6.49 12.38-13.56 12.38s-12.46-4.93-12.04-14.01c.42-9.08 6.49-15.02 13.56-15.02s12.46 7.58 12.04 16.66Z"
      fill="url(#snoo-radial-gradient-4)"
    />
    <path
      d="M129.35 123.48c.42 9.08 6.49 12.38 13.56 12.38s12.46-4.93 12.04-14.01c-.42-9.08-6.49-15.02-13.56-15.02s-12.46 7.58-12.04 16.66Z"
      fill="url(#snoo-radial-gradient-5)"
    />

    {/* Má hồng */}
    <ellipse cx="79.63" cy="116.37" fill="#ffc49c" rx="2.8" ry="3.05" />
    <ellipse cx="146.21" cy="116.37" fill="#ffc49c" rx="2.8" ry="3.05" />

    {/* Miệng */}
    <path
      d="M108.06 142.92c-8.76 0-17.16.43-24.92 1.22-1.33.13-2.17 1.51-1.65 2.74 4.35 10.39 14.61 17.69 26.57 17.69s22.23-7.3 26.57-17.69c.52-1.23-.33-2.61-1.65-2.74-7.77-.79-16.16-1.22-24.92-1.22Z"
      fill="url(#snoo-radial-gradient-6)"
    />
  </svg>
);

export default RedditIcon;
