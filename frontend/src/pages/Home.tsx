import Mean from '../model-cards/mean'
import { Card } from "@/components/ui/card"

function Home() {
    return (
        <div className="relative min-h-screen">
            {/* Background Image with Overlay */}
            <div 
                className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: `url('https://images.unsplash.com/photo-1529156069898-49953e39b3ac?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1932&q=80')`,
                }}
            >
                {/* Gradient Overlay for better text readability */}
                <div className="absolute inset-0 bg-gradient-to-br from-purple-900/80 via-pink-900/70 to-blue-900/80"></div>
                <div className="absolute inset-0 bg-black/20"></div>
            </div>

            {/* Content */}
            <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-12">
                {/* Hero Section */}
                <div className="text-center mb-12 max-w-4xl">
                    <h1 className="text-5xl md:text-7xl font-extrabold mb-6 text-white drop-shadow-2xl">
                        <span className="bg-gradient-to-r from-yellow-300 via-pink-300 to-purple-300 bg-clip-text text-transparent">
                            Find Your Tribe,
                        </span>
                        <br />
                        <span className="bg-gradient-to-r from-blue-300 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
                            Share Your Vibe!
                        </span>
                        <span className="text-6xl ml-4">✨</span>
                    </h1>
                    <p className="text-xl md:text-2xl text-white/95 font-medium mb-4 drop-shadow-lg leading-relaxed">
                        Connect with fellow students who truly get you!
                    </p>
                    <p className="text-lg md:text-xl text-white/90 drop-shadow-md max-w-2xl mx-auto">
                        Share your thoughts, feelings, and interests, and discover amazing friends 
                        who share your passions. Every connection starts with a single thought.
                    </p>
                </div>

                {/* Input Card */}
                <div className="w-full max-w-3xl">
                    <Card className="p-8 md:p-12 bg-white/95 backdrop-blur-sm shadow-2xl border-2 border-white/20 rounded-3xl">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-100/50 via-pink-100/50 to-blue-100/50 rounded-3xl -z-10"></div>
                        <Mean />
                    </Card>
                </div>

                {/* Decorative Elements */}
                <div className="absolute top-20 left-10 w-20 h-20 bg-purple-400/30 rounded-full blur-2xl animate-pulse"></div>
                <div className="absolute bottom-20 right-10 w-32 h-32 bg-pink-400/30 rounded-full blur-3xl animate-pulse delay-1000"></div>
                <div className="absolute top-1/2 left-20 w-24 h-24 bg-blue-400/30 rounded-full blur-2xl animate-pulse delay-500"></div>
            </div>
        </div>
    );
  }
  
  export default Home;