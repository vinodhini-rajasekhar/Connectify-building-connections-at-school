import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import BackdropWithSpinner from "@/components/ui/backdropwithspinner";
import backendClient from "@/backendClient";

interface Match {
  user_name: string;
  query: string;
  college?: string;
  similarity_percentage: number;
  created_at: string;
}

interface ResultsData {
  matches: Match[];
  current_user: string;
  current_query: string;
  current_college?: string;
  total_matches: number;
}

const Results = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState<ResultsData | null>(null);
  const [error, setError] = useState<string>("");

  useEffect(() => {
    const fetchSimilarities = async () => {
      // Get embedding_id from location state
      const embeddingId = location.state?.embedding_id;
      
      if (!embeddingId) {
        setError("No query data found. Please submit a query first.");
        setLoading(false);
        return;
      }

      try {
        const response = await backendClient.get("/similarity", {
          params: {
            embedding_id: embeddingId,
            min_similarity: 0.5  // 50% threshold
          }
        });
        setResults(response.data);
      } catch (err: any) {
        setError(err.response?.data?.detail || "Failed to find similar interests.");
      } finally {
        setLoading(false);
      }
    };

    fetchSimilarities();
  }, [location.state]);

  const getSimilarityColor = (percentage: number) => {
    if (percentage >= 80) return "from-green-400 to-emerald-500";
    if (percentage >= 70) return "from-blue-400 to-cyan-500";
    if (percentage >= 60) return "from-purple-400 to-pink-500";
    return "from-orange-400 to-yellow-500";
  };

  const getSimilarityEmoji = (percentage: number) => {
    if (percentage >= 80) return "🎯";
    if (percentage >= 70) return "✨";
    if (percentage >= 60) return "💫";
    return "🌟";
  };

  if (loading) {
    return <BackdropWithSpinner />;
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-pink-100 p-8">
        <Card className="p-8 max-w-2xl mx-auto">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-700">{error}</p>
          <Button 
            onClick={() => navigate("/")} 
            className="mt-6 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
          >
            Go Back
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-pink-50 to-blue-100 p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-extrabold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent mb-4">
            🎉 Your Interest Matches! 🎉
          </h1>
          <p className="text-xl text-gray-700 mb-2">
            Hey <span className="font-bold text-purple-600">{results?.current_user}</span>! 
            We found students from <span className="font-bold text-blue-600">{results?.current_college || "your college"}</span> who share your interests!
          </p>
          <p className="text-lg text-gray-600 italic mb-6">
            "{results?.current_query}"
          </p>
          
          {/* Memory Wall Button - Big and Prominent at Top */}
          <div className="flex justify-center mb-6">
            <Button 
              onClick={() => navigate("/memory-wall", {
                state: {
                  current_user: results?.current_user
                }
              })}
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-bold text-xl px-12 py-6 rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-105 flex items-center gap-3"
            >
              <span className="text-2xl">📸</span>
              <span>Memory Wall</span>
            </Button>
          </div>
        </div>

        {/* Stats Card */}
        <Card className="p-6 mb-8 bg-gradient-to-r from-indigo-500 to-purple-600 text-white shadow-2xl">
          <div className="flex justify-around items-center">
            <div className="text-center">
              <div className="text-4xl font-bold">{results?.total_matches || 0}</div>
              <div className="text-sm opacity-90">Total Matches</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold">50%+</div>
              <div className="text-sm opacity-90">Similarity Threshold</div>
            </div>
          </div>
        </Card>

        {/* Matches Grid */}
        {results && results.matches.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {results.matches.map((match, index) => (
              <Card 
                key={index}
                className="p-6 bg-white shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 border-2 border-transparent hover:border-purple-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center text-white text-xl font-bold">
                      {match.user_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{match.user_name}</h3>
                      {match.college && (
                        <p className="text-xs text-blue-600 font-medium">🎓 {match.college}</p>
                      )}
                      <p className="text-xs text-gray-500">
                        {new Date(match.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-3xl">{getSimilarityEmoji(match.similarity_percentage)}</div>
                </div>
                
                <div className="mb-4">
                  <p className="text-gray-700 italic text-sm mb-2">"{match.query}"</p>
                </div>

                <div className="flex items-center justify-between mb-4">
                  <div className="flex-1">
                    <div className="text-xs text-gray-600 mb-1">Match Score</div>
                    <div className={`h-3 rounded-full bg-gradient-to-r ${getSimilarityColor(match.similarity_percentage)}`} 
                         style={{ width: `${match.similarity_percentage}%` }}>
                    </div>
                  </div>
                  <div className="ml-4 text-right">
                    <div className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                      {match.similarity_percentage}%
                    </div>
                  </div>
                </div>
                
                {/* Connect Button */}
                <Button
                  onClick={() => navigate("/chat", {
                    state: {
                      current_user: results?.current_user,
                      current_query: results?.current_query,
                      friend_name: match.user_name,
                      friend_query: match.query,
                      similarity: match.similarity_percentage
                    }
                  })}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-2 rounded-lg transition-all duration-200 transform hover:scale-105"
                >
                  💬 Connect
                </Button>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center bg-gradient-to-br from-yellow-50 to-orange-50">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-bold text-gray-700 mb-2">No Matches Found Yet</h2>
            <p className="text-gray-600 mb-6">
              Be the first from your college to share your interests! Check back later to find students with similar feelings.
            </p>
            <Button 
              onClick={() => navigate("/")}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
            >
              Share Another Interest
            </Button>
          </Card>
        )}

        {/* Back Button */}
        <div className="mt-8 text-center">
          <Button 
            onClick={() => navigate("/")}
            variant="outline"
            className="bg-white hover:bg-gray-50 border-2 border-purple-300 text-purple-600 font-semibold px-8 py-3"
          >
            ← Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Results;

