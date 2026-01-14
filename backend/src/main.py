from fastapi import FastAPI, Depends, status, HTTPException
from fastapi.requests import Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException
from openai import OpenAI
import sys
from pathlib import Path
import os
from dotenv import load_dotenv
from datetime import datetime
import numpy as np
from typing import List, Dict
from pydantic import BaseModel

# Add parent directory to path to import supabase_client
sys.path.insert(0, str(Path(__file__).parent.parent))
from supabase_client import get_supabase_client

load_dotenv()
app = FastAPI(root_path='/api')

# Initialize OpenAI client lazily to avoid startup errors
_client = None

def get_openai_client():
    """Get or create OpenAI client instance"""
    global _client
    if _client is None:
        _client = OpenAI()
    return _client

# list of allowed origins
origins = [
    "http://localhost:5173",
    "http://vcm-45508.vm.duke.edu"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return JSONResponse(
        content = {"message": "Hello world!"}
    )

@app.get("/mean")
def query_mean_model(query: str, user_name: str, college: str = None):
    """
    Query endpoint for the mean model
    Converts the query to a vector embedding using OpenAI API and stores it in Supabase
    """
    try:
        # Validate inputs
        if not user_name or not user_name.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User name is required"
            )
        
        if not query or not query.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Query is required"
            )
        
        if not college or not college.strip():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="College is required"
            )
        
        # Get OpenAI client
        client = get_openai_client()
        
        # Generate embedding using OpenAI API
        response = client.embeddings.create(
            input=query,
            model="text-embedding-3-small"
        )
        
        # Extract embedding vector
        embedding = response.data[0].embedding
        
        # Store query and embedding in Supabase
        supabase = get_supabase_client()
        
        # Insert into Supabase with user_name and college (don't specify id, let it auto-generate)
        result = supabase.table("query_embeddings").insert({
            "user_name": user_name.strip(),
            "query": query.strip(),
            "college": college.strip(),
            "embedding": embedding,  # Supabase will handle JSONB conversion
            # Don't specify created_at, let database handle it with DEFAULT
        }).execute()
        
        # Get the inserted record
        if result.data and len(result.data) > 0:
            inserted_record = result.data[0]
            embedding_id = inserted_record.get("id")
        else:
            embedding_id = None
        
        # Pass query to some function
        answer = f"Response to the mean query, Vinodhini: {query}"
        # answer = f(query)
        
        return JSONResponse(
            content = { 
                "message": answer,
                "embedding_id": embedding_id,
                "embedding_length": len(embedding),
                "query": query,
                "user_name": user_name.strip(),
                "college": college.strip(),
                "embedding": embedding  # Include embedding for similarity search
            }
        )
    except ValueError as e:
        # Supabase credentials not configured
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database configuration error: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error processing query: {str(e)}"
        )


def cosine_similarity(vec1: List[float], vec2: List[float]) -> float:
    """Calculate cosine similarity between two vectors"""
    vec1 = np.array(vec1)
    vec2 = np.array(vec2)
    dot_product = np.dot(vec1, vec2)
    norm1 = np.linalg.norm(vec1)
    norm2 = np.linalg.norm(vec2)
    if norm1 == 0 or norm2 == 0:
        return 0.0
    return float(dot_product / (norm1 * norm2))


@app.get("/similarity")
def find_similar_queries(embedding_id: int, min_similarity: float = 0.5):
    """
    Find similar queries based on embedding similarity
    Returns users with similar interests (>= min_similarity threshold) from the same college
    """
    try:
        supabase = get_supabase_client()
        
        # Get the current query's embedding
        current_query = supabase.table("query_embeddings").select("*").eq("id", embedding_id).execute()
        
        if not current_query.data or len(current_query.data) == 0:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Query not found"
            )
        
        current_record = current_query.data[0]
        current_embedding = current_record["embedding"]
        current_user = current_record["user_name"]
        current_college = current_record.get("college")
        
        # Get all other queries from the same college (excluding current user's queries)
        query_builder = supabase.table("query_embeddings").select("*").neq("user_name", current_user)
        
        # Filter by college if college is specified
        if current_college:
            query_builder = query_builder.eq("college", current_college)
        
        all_queries = query_builder.execute()
        
        if not all_queries.data:
            return JSONResponse(
                content={
                    "matches": [],
                    "current_user": current_user,
                    "current_query": current_record["query"],
                    "current_college": current_college
                }
            )
        
        # Calculate similarities
        matches = []
        for record in all_queries.data:
            other_embedding = record["embedding"]
            similarity = cosine_similarity(current_embedding, other_embedding)
            
            # Convert to percentage and filter by threshold
            similarity_percentage = similarity * 100
            
            if similarity_percentage >= (min_similarity * 100):
                matches.append({
                    "user_name": record["user_name"],
                    "query": record["query"],
                    "college": record.get("college"),
                    "similarity_percentage": round(similarity_percentage, 2),
                    "created_at": record["created_at"]
                })
        
        # Sort by similarity (highest first)
        matches.sort(key=lambda x: x["similarity_percentage"], reverse=True)
        
        return JSONResponse(
            content={
                "matches": matches,
                "current_user": current_user,
                "current_query": current_record["query"],
                "current_college": current_college,
                "total_matches": len(matches)
            }
        )
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Database configuration error: {str(e)}"
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error finding similar queries: {str(e)}"
        )


# Pydantic models for request bodies
class IceBreakerRequest(BaseModel):
    current_user_query: str
    friend_query: str
    current_user_name: str
    friend_name: str


class ChatReplyRequest(BaseModel):
    user_message: str
    friend_name: str
    friend_query: str
    conversation_history: List[Dict[str, str]]


@app.post("/ice-breaker")
def generate_ice_breaker(request: IceBreakerRequest):
    """
    Generate an ice breaker message in CONNECTIFY's tone introducing the two users
    """
    try:
        client = get_openai_client()
        
        prompt = f"""You are CONNECTIFY, a friendly platform that helps people with similar interests connect.

{request.current_user_name} shared: "{request.current_user_query}"
{request.friend_name} shared: "{request.friend_query}"

Generate a warm, welcoming ice breaker message from CONNECTIFY that includes:
1. An introduction message (2-3 sentences) introducing these two people to each other
2. An engaging question related to their shared interests that can spark conversation

The message should:
- Be from CONNECTIFY's perspective (introducing the users to each other)
- Be warm, friendly, and encouraging
- Reference their shared interests naturally
- Include a thoughtful question that relates to their queries
- Be inviting and create excitement about the connection
- Use a friendly, platform voice (like "Hey! We noticed..." or "Great news! We found someone...")
- End with a question that encourages them to share more about their interests

Format: First the introduction, then a new line, then the question.

Write the message as CONNECTIFY introducing {request.friend_name} to {request.current_user_name}:"""

        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=[
                {"role": "system", "content": "You are CONNECTIFY, a friendly platform that connects people with similar interests. Your tone is warm, enthusiastic, and welcoming."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.8,
            max_tokens=200
        )
        
        ice_breaker_message = response.choices[0].message.content.strip()
        
        return JSONResponse(
            content={
                "message": ice_breaker_message,
                "friend_name": request.friend_name
            }
        )
        
    except Exception as e:
        # Fallback message in CONNECTIFY tone
        return JSONResponse(
            content={
                "message": f"Hey {request.current_user_name}! 👋 We found {request.friend_name}, who shares similar interests with you! This could be the start of a great connection. Say hello!",
                "friend_name": request.friend_name
            }
        )


@app.post("/chat-reply")
def get_ai_reply(request: ChatReplyRequest):
    """
    Get AI agent reply simulating the friend's response
    Detects 'meet' keyword and sends scheduled connect
    """
    try:
        # Check if user message contains "meet" keyword (case insensitive)
        user_message_lower = request.user_message.lower()
        if "meet" in user_message_lower:
            # Return a scheduled connect message
            return JSONResponse(
                content={
                    "reply": f"That sounds great! I'd love to meet up. Let me send you a scheduled connect!",
                    "friend_name": request.friend_name,
                    "scheduled_connect": True,
                    "schedule_details": {
                        "date": "This Saturday",
                        "time": "2:00 PM",
                        "location": "Central Park Coffee Shop"
                    }
                }
            )
        
        client = get_openai_client()
        
        # Build conversation context
        conversation_context = f"""You are {request.friend_name}, a friendly person who shared: "{request.friend_query}"

You are chatting with someone who has similar interests. Be friendly, engaging, and natural in your responses.
Keep responses conversational and 1-3 sentences long. Show interest in the conversation."""

        messages = [
            {"role": "system", "content": conversation_context}
        ]
        
        # Add conversation history
        for msg in request.conversation_history[-5:]:  # Last 5 messages for context
            messages.append({
                "role": msg["role"],
                "content": msg["content"]
            })
        
        # Add current user message
        messages.append({
            "role": "user",
            "content": request.user_message
        })
        
        response = client.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages,
            temperature=0.7,
            max_tokens=200
        )
        
        ai_reply = response.choices[0].message.content.strip()
        
        return JSONResponse(
            content={
                "reply": ai_reply,
                "friend_name": request.friend_name,
                "scheduled_connect": False
            }
        )
        
    except Exception as e:
        return JSONResponse(
            content={
                "reply": "That's interesting! Tell me more about that.",
                "friend_name": request.friend_name,
                "scheduled_connect": False
            }
        )


class MemoryWallRequest(BaseModel):
    user_name: str
    friend_names: List[str]  # List of people the user has met
    friend_queries: List[str]  # Their queries/interests


@app.post("/memory-wall")
def generate_memory_wall(request: MemoryWallRequest):
    """
    Generate positive, cheerful reflections from people the user has met
    Uses AI to create humanized, warm messages
    """
    try:
        client = get_openai_client()
        
        reflections = []
        
        # Generate a reflection for each friend
        for friend_name, friend_query in zip(request.friend_names, request.friend_queries):
            prompt = f"""You are {friend_name}, a warm and friendly person who met {request.user_name} through CONNECTIFY.

{friend_name} shared this interest: "{friend_query}"

Write a short, positive reflection (2-3 sentences) that {friend_name} would write about {request.user_name} after meeting them. 
The reflection should be:
- Warm, genuine, and heartfelt
- Specific to their connection and shared interests
- Cheerful and uplifting
- Human and personal (like a real friend writing)
- Focus on positive qualities and the connection they made
- Use natural, conversational language

Write it as if {friend_name} is speaking directly about {request.user_name}:"""

            response = client.chat.completions.create(
                model="gpt-3.5-turbo",
                messages=[
                    {"role": "system", "content": "You are a warm, friendly person writing a positive reflection about someone you connected with. Be genuine, specific, and heartfelt."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.9,
                max_tokens=150
            )
            
            reflection_text = response.choices[0].message.content.strip()
            
            reflections.append({
                "friend_name": friend_name,
                "reflection": reflection_text,
                "friend_query": friend_query
            })
        
        return JSONResponse(
            content={
                "reflections": reflections,
                "user_name": request.user_name
            }
        )
        
    except Exception as e:
        # Fallback reflections
        fallback_reflections = []
        for friend_name, friend_query in zip(request.friend_names, request.friend_queries):
            fallback_reflections.append({
                "friend_name": friend_name,
                "reflection": f"{friend_name} says: '{request.user_name} is such a wonderful person! I'm so glad we connected over our shared interest in {friend_query[:50]}... It was amazing to meet someone who truly gets it!'",
                "friend_query": friend_query
            })
        
        return JSONResponse(
            content={
                "reflections": fallback_reflections,
                "user_name": request.user_name
            }
        )