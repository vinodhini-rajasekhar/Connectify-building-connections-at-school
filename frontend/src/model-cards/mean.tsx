import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import BackdropWithSpinner from "@/components/ui/backdropwithspinner";
import backendClient from "@/backendClient";


const Mean = () => {
    const navigate = useNavigate();
    const [isLoading, setLoading] = useState(false);
    const [userName, setUserName] = useState("");
    const [query, setQuery] = useState("");
    const [college, setCollege] = useState("");
    const [response, setResponse] = useState("");

    // List of popular US colleges
    const usColleges = [
        "Harvard University",
        "Stanford University",
        "Massachusetts Institute of Technology (MIT)",
        "Yale University",
        "Princeton University",
        "Columbia University",
        "University of Chicago",
        "University of Pennsylvania",
        "California Institute of Technology (Caltech)",
        "Duke University",
        "Northwestern University",
        "Johns Hopkins University",
        "Dartmouth College",
        "Brown University",
        "Vanderbilt University",
        "Rice University",
        "Washington University in St. Louis",
        "Cornell University",
        "University of Notre Dame",
        "University of California, Los Angeles (UCLA)",
        "University of California, Berkeley",
        "University of Michigan",
        "University of Virginia",
        "University of North Carolina at Chapel Hill",
        "New York University (NYU)",
        "University of Southern California (USC)",
        "Carnegie Mellon University",
        "University of Texas at Austin",
        "University of Wisconsin-Madison",
        "University of Illinois at Urbana-Champaign",
        "Pennsylvania State University",
        "Ohio State University",
        "University of Washington",
        "University of California, San Diego (UCSD)",
        "Boston University",
        "University of California, Davis",
        "University of California, Irvine",
        "Purdue University",
        "Texas A&M University",
        "University of Georgia",
        "University of Florida",
        "Arizona State University",
        "University of Colorado Boulder",
        "Indiana University Bloomington",
        "Michigan State University",
        "Rutgers University",
        "University of Maryland",
        "University of Connecticut",
        "University of Massachusetts Amherst",
        "University of Vermont"
    ];

    const suggestionTexts = [
        "Feeling thoughtful tonight and hoping to share some deep conversation.",
        "Just need a friendly voice to talk about everyday life.",
        "Looking to meet someone who enjoys slow evenings and open chats.",
        "Had a tough week—would love to unwind and talk it out.",
        "Craving meaningful conversation with someone new.",
        "Feeling grateful lately and want to share some positivity.",
        "Would love to connect with someone who understands quiet moments.",
        "Looking for someone to exchange thoughts about personal growth.",
        "Feeling creative—want to talk about art, writing, or new ideas.",
        "Just want to chat with someone kind and easygoing tonight."
    ];

    // Get 5 random suggestions (or first 5 if you want fixed ones)
    const getRandomSuggestions = () => {
        const shuffled = [...suggestionTexts].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, 5);
    };

    const [suggestions] = useState(() => getRandomSuggestions());

    const handlePromptInput = async(query: string, userName: string, college: string) => {
        // Validate inputs
        if (!userName || !userName.trim()) {
            setResponse("Please enter your name before submitting a query.");
            return;
        }
        
        if (!query || !query.trim()) {
            setResponse("Please enter a query before submitting.");
            return;
        }
        
        if (!college || !college.trim()) {
            setResponse("Please select your college before submitting.");
            return;
        }
        
        setLoading(true);
        try {
            const response = await backendClient.get("/mean", {
                params: {
                    query: query,
                    user_name: userName,
                    college: college
                }
            });
            
            // Navigate to results page with embedding_id
            if (response.data.embedding_id) {
                navigate("/results", {
                    state: {
                        embedding_id: response.data.embedding_id,
                        user_name: userName,
                        query: query,
                        college: college
                    }
                });
            } else {
                setResponse(response.data.message || "Query processed successfully!");
            }
        } catch (error: any) {
            setResponse(error.response?.data?.detail || "An error occurred while processing your query.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="w-full max-w-2xl mx-auto space-y-6">
            <div className="text-center mb-8">
                <h6 className="text-2xl font-bold text-gray-800 mb-2">Share Your Thoughts</h6>
                <p className="text-gray-600 text-sm">Connect with students from your college who share your interests</p>
            </div>
            
            {/* User Name Input */}
            <div className="space-y-2">
                <Label 
                    htmlFor="userName" 
                    className="text-sm font-semibold text-gray-700 flex items-center gap-2"
                >
                    <span className="text-purple-600">👤</span>
                    Your Name
                </Label>
                <Input
                    id="userName"
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full h-12 px-4 text-base border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 bg-white shadow-sm hover:border-purple-400"
                />
            </div>

            {/* College Selection */}
            <div className="space-y-2">
                <Label 
                    htmlFor="college" 
                    className="text-sm font-semibold text-gray-700 flex items-center gap-2"
                >
                    <span className="text-purple-600">🎓</span>
                    Your College
                </Label>
                <Select value={college} onValueChange={setCollege}>
                    <SelectTrigger 
                        id="college"
                        className="w-full h-12 px-4 text-base border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 bg-white shadow-sm hover:border-purple-400"
                    >
                        <SelectValue placeholder="Select your college" />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                        {usColleges.map((collegeName) => (
                            <SelectItem key={collegeName} value={collegeName}>
                                {collegeName}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Query Textarea */}
            <div className="space-y-2">
                <Label 
                    htmlFor="query" 
                    className="text-sm font-semibold text-gray-700 flex items-center gap-2"
                >
                    <span className="text-purple-600">💭</span>
                    What's on Your Mind?
                </Label>
                <Textarea
                    id="query"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Share your thoughts, feelings, or interests..."
                    className="w-full min-h-[120px] px-4 py-3 text-base border-2 border-gray-300 rounded-lg focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 bg-white shadow-sm hover:border-purple-400 resize-none"
                />
            </div>

            {/* Quick Suggestions - Horizontal grid layout */}
            <div className="space-y-3 mt-4">
                <div className="flex items-center gap-2 mb-3">
                    <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    <Label className="text-sm font-semibold text-gray-700">
                        Quick Suggestions (Click to use)
                    </Label>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {suggestions.map((suggestion, index) => (
                        <button
                            key={index}
                            type="button"
                            onClick={() => setQuery(suggestion)}
                            className="text-left p-4 rounded-lg border border-gray-200/50 bg-white/40 hover:bg-white/60 hover:border-gray-300/70 hover:shadow-sm transition-all duration-200 group h-full backdrop-blur-sm"
                        >
                            <span className="text-sm text-gray-500 group-hover:text-gray-700 leading-relaxed">
                                {suggestion}
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
                <Button 
                    className="w-full h-14 text-lg font-semibold rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]" 
                    onClick={() => handlePromptInput(query, userName, college)}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <span className="flex items-center gap-2">
                            <span className="animate-spin">⏳</span>
                            Finding Your Matches...
                        </span>
                    ) : (
                        <span className="flex items-center gap-2">
                            <span>🚀</span>
                            Connect & Find Friends
                        </span>
                    )}
                </Button>
            </div>

            {/* Error/Response Message */}
            {response.length > 0 && (
                <div className={`p-4 rounded-lg ${
                    response.includes("error") || response.includes("Error") 
                        ? "bg-red-50 border-2 border-red-200 text-red-700" 
                        : "bg-blue-50 border-2 border-blue-200 text-blue-700"
                }`}>
                    <p className="text-sm font-medium">{response}</p>
                </div>
            )}
            
            {isLoading && <BackdropWithSpinner />}
        </div>
    )
};


export default Mean;