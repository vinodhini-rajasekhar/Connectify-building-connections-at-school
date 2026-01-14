import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import BackdropWithSpinner from "@/components/ui/backdropwithspinner";
import backendClient from "@/backendClient";
import { Heart, Sparkles } from "lucide-react";

interface Reflection {
  friend_name: string;
  reflection: string;
  friend_query: string;
}

interface MemoryWallData {
  reflections: Reflection[];
  user_name: string;
}

const MemoryWall = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<MemoryWallData | null>(null);
  const [error, setError] = useState<string>("");
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Get user data from location state or use defaults
  const currentUser = location.state?.current_user || "You";

  useEffect(() => {
    const fetchReflections = async () => {
      try {
        setLoading(true);
        
        // Get friends who have actually met (from localStorage)
        const metFriends = JSON.parse(localStorage.getItem('metFriends') || '[]');
        
        if (metFriends.length === 0) {
          // No friends met yet, show empty state
          setData({
            reflections: [],
            user_name: currentUser
          });
          setLoading(false);
          return;
        }

        // Extract friend names and queries from met friends
        const friendNames = metFriends.map((f: any) => f.friend_name);
        const friendQueries = metFriends.map((f: any) => f.friend_query);

        const response = await backendClient.post("/memory-wall", {
          user_name: currentUser,
          friend_names: friendNames,
          friend_queries: friendQueries
        });
        
        setData(response.data);
      } catch (err: any) {
        console.error("Error fetching reflections:", err);
        setError(err.response?.data?.detail || "Failed to load memory wall.");
      } finally {
        setLoading(false);
      }
    };

    fetchReflections();
  }, [currentUser]);

  // Pushpin colors
  const pushpinColors = [
    "bg-red-500",
    "bg-blue-500",
    "bg-green-500",
    "bg-yellow-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-orange-500",
    "bg-cyan-500",
  ];

  // Random rotation for polaroid effect
  const getRandomRotation = (index: number) => {
    const rotations = [-3, -2, -1, 0, 1, 2, 3, -2.5, 2.5, -1.5, 1.5];
    return rotations[index % rotations.length];
  };

  // Random position offsets for organic layout
  const getRandomOffset = (index: number) => {
    const offsets = [
      { top: "5%", left: "8%" },
      { top: "12%", left: "45%" },
      { top: "8%", right: "10%" },
      { top: "25%", left: "15%" },
      { top: "30%", right: "20%" },
      { top: "45%", left: "5%" },
      { top: "50%", right: "15%" },
      { top: "60%", left: "25%" },
      { top: "65%", right: "8%" },
      { top: "75%", left: "12%" },
      { top: "80%", right: "25%" },
      { top: "20%", left: "60%" },
    ];
    return offsets[index % offsets.length];
  };

  if (loading) {
    return <BackdropWithSpinner />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 p-8">
        <Card className="p-8 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-700">{error}</p>
          <Button 
            onClick={() => navigate(-1)} 
            className="mt-6 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
          >
            Go Back
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 relative overflow-hidden">
      {/* Cork Board Background */}
      <div 
        className="absolute inset-0"
        style={{
          backgroundColor: "#d4a574",
          backgroundImage: `
            radial-gradient(circle at 20% 30%, rgba(196, 154, 106, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 80% 70%, rgba(184, 138, 90, 0.3) 0%, transparent 50%),
            radial-gradient(circle at 50% 50%, rgba(212, 165, 116, 0.2) 0%, transparent 50%),
            repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px),
            repeating-linear-gradient(90deg, transparent, transparent 2px, rgba(0,0,0,0.03) 2px, rgba(0,0,0,0.03) 4px)
          `,
        }}
      />

      {/* String Lights - Multiple strands */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        <svg className="w-full h-full opacity-70" viewBox="0 0 1200 800">
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <radialGradient id="lightGradient">
              <stop offset="0%" stopColor="#fef3c7" stopOpacity="1"/>
              <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.3"/>
            </radialGradient>
          </defs>
          
          {/* String light paths - crisscrossing */}
          <path
            d="M 0 150 Q 200 100 400 120 T 800 100 T 1200 130"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.5"
            opacity="0.4"
            filter="url(#glow)"
          />
          <path
            d="M 0 250 Q 300 200 600 230 T 1200 250"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.5"
            opacity="0.4"
            filter="url(#glow)"
          />
          <path
            d="M 0 400 Q 250 350 500 380 T 1000 400 T 1200 420"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.5"
            opacity="0.4"
            filter="url(#glow)"
          />
          <path
            d="M 0 550 Q 200 500 400 530 T 800 520 T 1200 550"
            fill="none"
            stroke="#fbbf24"
            strokeWidth="1.5"
            opacity="0.4"
            filter="url(#glow)"
          />
          
          {/* Light bulbs along the strings */}
          {[0, 150, 300, 450, 600, 750, 900, 1050, 1200].map((x, i) => (
            <g key={i}>
              <circle
                cx={x}
                cy={120 + (i % 3) * 100}
                r="5"
                fill="url(#lightGradient)"
                className="animate-pulse"
                style={{ animationDelay: `${i * 0.15}s` }}
                filter="url(#glow)"
              />
              <circle
                cx={x}
                cy={120 + (i % 3) * 100}
                r="8"
                fill="#fef3c7"
                opacity="0.3"
                className="animate-pulse"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            </g>
          ))}
        </svg>
      </div>

      {/* Content */}
      <div className="relative z-20 p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-block">
            <h1 className="text-5xl md:text-6xl font-extrabold mb-4 text-amber-900 drop-shadow-lg">
              <span className="flex items-center justify-center gap-3">
                <Heart className="w-12 h-12 text-red-500 animate-pulse" />
                Memory Wall
                <Heart className="w-12 h-12 text-red-500 animate-pulse" style={{ animationDelay: '0.5s' }} />
              </span>
            </h1>
            <p className="text-xl text-amber-800 font-medium">
              Cherished reflections from people you've connected with
            </p>
            <p className="text-lg text-amber-700 mt-2">
              {currentUser}'s positive memories ✨
            </p>
          </div>
        </div>

        {/* Memory Wall Content */}
        {data && data.reflections.length > 0 ? (
          <div className="relative min-h-[600px] max-w-7xl mx-auto" id="memory-wall-container">
            {/* LED String Lights Connecting Memories - Dynamic */}
            <svg 
              className="absolute inset-0 w-full h-full pointer-events-none z-5"
              style={{ overflow: 'visible' }}
              id="led-strings-svg"
            >
              <defs>
                <filter id="ledGlow">
                  <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                  <feMerge>
                    <feMergeNode in="coloredBlur"/>
                    <feMergeNode in="SourceGraphic"/>
                  </feMerge>
                </filter>
                <radialGradient id="ledBulb">
                  <stop offset="0%" stopColor="#ffd700" stopOpacity="1"/>
                  <stop offset="50%" stopColor="#ffed4e" stopOpacity="0.9"/>
                  <stop offset="100%" stopColor="#ffa500" stopOpacity="0.5"/>
                </radialGradient>
                <linearGradient id="ledString" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ffd700" stopOpacity="0.8"/>
                  <stop offset="50%" stopColor="#ffed4e" stopOpacity="0.6"/>
                  <stop offset="100%" stopColor="#ffd700" stopOpacity="0.8"/>
                </linearGradient>
              </defs>
              
              {/* Connect memories with LED strings - will be drawn dynamically */}
              {data.reflections.map((_, index) => {
                if (index === data.reflections.length - 1) return null;
                
                const currentOffset = getRandomOffset(index);
                const nextOffset = getRandomOffset(index + 1);
                
                // Calculate approximate positions based on offsets
                const getApproxPosition = (offset: any, containerWidth: number = 1200, containerHeight: number = 800) => {
                  const left = offset.left ? parseFloat(offset.left.replace('%', '')) : (100 - parseFloat((offset.right || '0').replace('%', '')));
                  const top = parseFloat((offset.top || '0').replace('%', ''));
                  return {
                    x: (left / 100) * containerWidth + 140, // Card center (280px / 2)
                    y: (top / 100) * containerHeight + 20 // Pushpin position
                  };
                };
                
                const start = getApproxPosition(currentOffset);
                const end = getApproxPosition(nextOffset);
                const midX = (start.x + end.x) / 2;
                const midY = Math.min(start.y, end.y) - 80; // Curve upward
                
                return (
                  <g key={`connection-${index}`}>
                    {/* LED String Path - Curved */}
                    <path
                      d={`M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`}
                      fill="none"
                      stroke="url(#ledString)"
                      strokeWidth="3"
                      opacity="0.7"
                      filter="url(#ledGlow)"
                      className="animate-pulse"
                      style={{ animationDelay: `${index * 0.15}s` }}
                    />
                    {/* LED Bulbs along the string */}
                    {[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((t, i) => {
                      // Calculate position along curve
                      const t2 = t * t;
                      const x = (1 - t) * (1 - t) * start.x + 2 * (1 - t) * t * midX + t2 * end.x;
                      const y = (1 - t) * (1 - t) * start.y + 2 * (1 - t) * t * midY + t2 * end.y;
                      return (
                        <circle
                          key={`bulb-${index}-${i}`}
                          cx={x}
                          cy={y}
                          r="5"
                          fill="url(#ledBulb)"
                          filter="url(#ledGlow)"
                          className="animate-pulse"
                          style={{ 
                            animationDelay: `${(index * 0.15) + (i * 0.08)}s`,
                            animationDuration: '1.5s'
                          }}
                        />
                      );
                    })}
                  </g>
                );
              })}
            </svg>
            
            {/* Polaroid-style reflection cards */}
            {data.reflections.map((reflection, index) => {
              const rotation = getRandomRotation(index);
              const offset = getRandomOffset(index);
              const pushpinColor = pushpinColors[index % pushpinColors.length];
              
              return (
                <div
                  key={index}
                  ref={(el) => { cardRefs.current[index] = el; }}
                  className="absolute group"
                  style={{
                    ...offset,
                    transform: `rotate(${rotation}deg)`,
                    width: "280px",
                    zIndex: 10,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.zIndex = "50";
                    e.currentTarget.style.transform = `rotate(0deg) scale(1.15)`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.zIndex = "10";
                    e.currentTarget.style.transform = `rotate(${rotation}deg) scale(1)`;
                  }}
                >
                  {/* Pushpin */}
                  <div className="relative z-30 flex justify-center mb-2">
                    <div className={`w-4 h-4 ${pushpinColor} rounded-full shadow-lg border-2 border-white`} />
                    <div className={`absolute top-1 w-2 h-2 ${pushpinColor} rounded-full opacity-50`} />
                  </div>
                  
                  {/* Polaroid Card */}
                  <Card className="bg-white p-5 shadow-2xl border-8 border-white rounded-sm relative overflow-hidden transition-all duration-300 group-hover:shadow-3xl">
                    {/* Polaroid white border effect */}
                    <div className="absolute inset-0 border-4 border-white pointer-events-none rounded-sm" />
                    
                    {/* Friend name header with decorative underline */}
                    <div className="mb-3 pb-2 border-b-2 border-amber-200 relative">
                      <h3 className="font-bold text-base text-amber-900 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-yellow-500 animate-pulse" />
                        {reflection.friend_name}
                      </h3>
                      <div className="absolute bottom-0 left-0 w-8 h-0.5 bg-gradient-to-r from-yellow-400 to-amber-500"></div>
                    </div>
                    
                    {/* Reflection text - styled like handwritten note */}
                    <div className="text-sm text-gray-800 leading-relaxed font-serif italic mb-3 min-h-[140px] relative">
                      <div className="absolute top-0 left-0 w-6 h-6 opacity-10">
                        <svg viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                        </svg>
                      </div>
                      <p className="relative z-10">"{reflection.reflection}"</p>
                    </div>
                    
                    {/* Friend's interest tag - like a small note */}
                    <div className="text-xs text-amber-800 bg-gradient-to-br from-amber-50 to-yellow-50 px-3 py-2 rounded-sm border-l-4 border-amber-400 shadow-sm">
                      <span className="font-semibold">💭</span>{" "}
                      <span className="italic">{reflection.friend_query.substring(0, 55)}</span>
                      {reflection.friend_query.length > 55 ? "..." : ""}
                    </div>
                    
                    {/* Decorative corner elements */}
                    <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-amber-300 opacity-30"></div>
                    <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-amber-300 opacity-30"></div>
                  </Card>
                </div>
              );
            })}
          </div>
        ) : (
          <Card className="p-12 text-center bg-white/90 backdrop-blur-sm max-w-2xl mx-auto shadow-xl border-4 border-amber-200">
            <div className="text-6xl mb-4">📸</div>
            <h2 className="text-2xl font-bold text-amber-900 mb-2">Your Memory Wall is Empty</h2>
            <p className="text-amber-700 mb-6">
              Connect with people to start building your collection of positive memories!
            </p>
            <Button 
              onClick={() => navigate("/")}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white"
            >
              Start Connecting
            </Button>
          </Card>
        )}

        {/* Back Button */}
        <div className="mt-12 text-center">
          <Button 
            onClick={() => navigate(-1)}
            variant="outline"
            className="bg-white/90 hover:bg-white border-2 border-amber-300 text-amber-800 font-semibold px-8 py-3 shadow-lg"
          >
            ← Back
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MemoryWall;

