import { Backdrop } from "./backdrop";

const BackdropWithSpinner = () => {
    return (
        <div>
            <Backdrop 
                open={true} 
                variant="blur" >
                <div className="flex flex-col items-center justify-center gap-6">
                    {/* Two Dancing Friends - Using Logo SVG */}
                    <div className="flex items-center gap-12 relative">
                        {/* Left Friend - Professional Design */}
                        <div 
                            className="friend-left-loader"
                            style={{
                                animation: 'danceLoader 1.5s ease-in-out infinite',
                            }}
                        >
                            <svg
                                width="100"
                                height="100"
                                viewBox="0 0 100 100"
                                className="friend-svg-loader"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <defs>
                                    <linearGradient id="leftGradientLoader" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#8B5CF6" />
                                        <stop offset="100%" stopColor="#7C3AED" />
                                    </linearGradient>
                                    <filter id="shadowLoader">
                                        <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3"/>
                                    </filter>
                                </defs>
                                {/* Head */}
                                <circle cx="50" cy="30" r="14" fill="url(#leftGradientLoader)" filter="url(#shadowLoader)" />
                                {/* Body */}
                                <ellipse cx="50" cy="65" rx="18" ry="22" fill="url(#leftGradientLoader)" filter="url(#shadowLoader)" />
                                {/* Left Arm (hugging) */}
                                <path
                                    d="M 32 58 Q 20 65 15 72 L 18 78 Q 25 70 32 63 Z"
                                    fill="#6D28D9"
                                    filter="url(#shadowLoader)"
                                />
                                {/* Right Arm (waving) */}
                                <g className="wave-arm-left-loader">
                                    <path
                                        d="M 68 58 Q 80 50 88 40 Q 85 35 80 40 Q 75 45 68 50 Z"
                                        fill="#6D28D9"
                                        filter="url(#shadowLoader)"
                                    />
                                    {/* Hand */}
                                    <circle cx="84" cy="38" r="5" fill="#6D28D9" filter="url(#shadowLoader)" />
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
                        
                        {/* Right Friend - Professional Design */}
                        <div 
                            className="friend-right-loader"
                            style={{
                                animation: 'danceLoader 1.5s ease-in-out infinite',
                                animationDelay: '0.3s'
                            }}
                        >
                            <svg
                                width="100"
                                height="100"
                                viewBox="0 0 100 100"
                                className="friend-svg-loader"
                                xmlns="http://www.w3.org/2000/svg"
                            >
                                <defs>
                                    <linearGradient id="rightGradientLoader" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#EC4899" />
                                        <stop offset="100%" stopColor="#DB2777" />
                                    </linearGradient>
                                    <filter id="shadow2Loader">
                                        <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.3"/>
                                    </filter>
                                </defs>
                                {/* Head */}
                                <circle cx="50" cy="30" r="14" fill="url(#rightGradientLoader)" filter="url(#shadow2Loader)" />
                                {/* Body */}
                                <ellipse cx="50" cy="65" rx="18" ry="22" fill="url(#rightGradientLoader)" filter="url(#shadow2Loader)" />
                                {/* Left Arm (waving) */}
                                <g className="wave-arm-right-loader">
                                    <path
                                        d="M 32 58 Q 20 50 12 40 Q 15 35 20 40 Q 25 45 32 50 Z"
                                        fill="#BE185D"
                                        filter="url(#shadow2Loader)"
                                    />
                                    {/* Hand */}
                                    <circle cx="16" cy="38" r="5" fill="#BE185D" filter="url(#shadow2Loader)" />
                                </g>
                                {/* Right Arm (hugging) */}
                                <path
                                    d="M 68 58 Q 80 65 85 72 L 82 78 Q 75 70 68 63 Z"
                                    fill="#BE185D"
                                    filter="url(#shadow2Loader)"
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
                    
                    {/* Loading Text */}
                    <p className="text-lg font-semibold text-gray-700 mt-2 animate-pulse">
                        Connecting friends...
                    </p>
                </div>
                
                {/* CSS Animations */}
                <style>{`
                    .friend-left-loader,
                    .friend-right-loader {
                        display: flex;
                        align-items: center;
                        flex-shrink: 0;
                    }
                    
                    .friend-svg-loader {
                        transition: transform 0.3s ease;
                        filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.15));
                    }
                    
                    @keyframes danceLoader {
                        0%, 100% {
                            transform: translateY(0) translateX(0) scale(1);
                        }
                        25% {
                            transform: translateY(-15px) translateX(-5px) scale(1.05);
                        }
                        50% {
                            transform: translateY(0) translateX(0) scale(1);
                        }
                        75% {
                            transform: translateY(-15px) translateX(5px) scale(1.05);
                        }
                    }
                    
                    @keyframes waveLoader {
                        0%, 100% {
                            transform: rotate(0deg);
                            transform-origin: 68px 58px;
                        }
                        25% {
                            transform: rotate(-20deg);
                            transform-origin: 68px 58px;
                        }
                        50% {
                            transform: rotate(15deg);
                            transform-origin: 68px 58px;
                        }
                        75% {
                            transform: rotate(-15deg);
                            transform-origin: 68px 58px;
                        }
                    }
                    
                    @keyframes waveReverseLoader {
                        0%, 100% {
                            transform: rotate(0deg);
                            transform-origin: 32px 58px;
                        }
                        25% {
                            transform: rotate(20deg);
                            transform-origin: 32px 58px;
                        }
                        50% {
                            transform: rotate(-15deg);
                            transform-origin: 32px 58px;
                        }
                        75% {
                            transform: rotate(15deg);
                            transform-origin: 32px 58px;
                        }
                    }
                    
                    .wave-arm-left-loader {
                        animation: waveLoader 1.2s ease-in-out infinite;
                    }
                    
                    .wave-arm-right-loader {
                        animation: waveReverseLoader 1.2s ease-in-out infinite;
                        animation-delay: 0.2s;
                    }
                `}</style>
            </Backdrop> 
        </div>
    );
};

export default BackdropWithSpinner;