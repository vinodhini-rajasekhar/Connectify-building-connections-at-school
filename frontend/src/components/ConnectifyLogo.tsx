import './ConnectifyLogo.css';

const ConnectifyLogo = () => {
  return (
    <div className="connectify-logo-container">
      {/* Left Friend - Professional Design */}
      <div className="friend-left">
        <svg
          width="70"
          height="70"
          viewBox="0 0 100 100"
          className="friend-svg professional"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="leftGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
            <filter id="shadow">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3"/>
            </filter>
          </defs>
          {/* Head */}
          <circle cx="50" cy="30" r="14" fill="url(#leftGradient)" filter="url(#shadow)" />
          {/* Body */}
          <ellipse cx="50" cy="65" rx="18" ry="22" fill="url(#leftGradient)" filter="url(#shadow)" />
          {/* Left Arm (hugging) */}
          <path
            d="M 32 58 Q 20 65 15 72 L 18 78 Q 25 70 32 63 Z"
            fill="#6D28D9"
            filter="url(#shadow)"
          />
          {/* Right Arm (waving) */}
          <g className="wave-arm-left">
            <path
              d="M 68 58 Q 80 50 88 40 Q 85 35 80 40 Q 75 45 68 50 Z"
              fill="#6D28D9"
              filter="url(#shadow)"
            />
            {/* Hand */}
            <circle cx="84" cy="38" r="5" fill="#6D28D9" filter="url(#shadow)" />
          </g>
          {/* Face - Professional smile */}
          <circle cx="44" cy="28" r="2.5" fill="#FFFFFF" />
          <circle cx="56" cy="28" r="2.5" fill="#FFFFFF" />
          <path
            d="M 38 36 Q 50 42 62 36"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* CONNECTIFY Text - Single Line */}
      <h1 className="connectify-title-logo" style={{ color: '#FFFFFF', whiteSpace: 'nowrap' }}>
        CONNECTIFY
      </h1>

      {/* Right Friend - Professional Design */}
      <div className="friend-right">
        <svg
          width="70"
          height="70"
          viewBox="0 0 100 100"
          className="friend-svg professional"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="rightGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#DB2777" />
            </linearGradient>
            <filter id="shadow2">
              <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3"/>
            </filter>
          </defs>
          {/* Head */}
          <circle cx="50" cy="30" r="14" fill="url(#rightGradient)" filter="url(#shadow2)" />
          {/* Body */}
          <ellipse cx="50" cy="65" rx="18" ry="22" fill="url(#rightGradient)" filter="url(#shadow2)" />
          {/* Left Arm (waving) */}
          <g className="wave-arm-right">
            <path
              d="M 32 58 Q 20 50 12 40 Q 15 35 20 40 Q 25 45 32 50 Z"
              fill="#BE185D"
              filter="url(#shadow2)"
            />
            {/* Hand */}
            <circle cx="16" cy="38" r="5" fill="#BE185D" filter="url(#shadow2)" />
          </g>
          {/* Right Arm (hugging) */}
          <path
            d="M 68 58 Q 80 65 85 72 L 82 78 Q 75 70 68 63 Z"
            fill="#BE185D"
            filter="url(#shadow2)"
          />
          {/* Face - Professional smile */}
          <circle cx="44" cy="28" r="2.5" fill="#FFFFFF" />
          <circle cx="56" cy="28" r="2.5" fill="#FFFFFF" />
          <path
            d="M 38 36 Q 50 42 62 36"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
};

export default ConnectifyLogo;

