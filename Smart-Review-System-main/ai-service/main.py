from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from sentence_transformers import SentenceTransformer, util
import torch
import uvicorn
from typing import List, Optional

app = FastAPI(title="Smart Review System Neural Engine")

# Load a pre-trained model
model = SentenceTransformer('all-MiniLM-L6-v2')

class SimilarityRequest(BaseModel):
    source_text: str
    target_texts: List[str]

class RecommendRequest(BaseModel):
    text: str

class SimilarityResponse(BaseModel):
    scores: List[float]
    max_score: float
    risk_level: str
    suggestions: List[str]

class RecommendResponse(BaseModel):
    similarity: float
    risk: str
    suggestions: List[str]

def get_risk_metadata(score: float):
    if score > 0.8:
        return "HIGH", [
            "Critical similarity detected. Potential plagiarism or duplicate work.",
            "Complete rewrite of the core proposal is mandatory.",
            "Evidence of original methodology must be provided immediately."
        ]
    elif score > 0.5:
        return "MEDIUM", [
            "Significant overlap with existing projects.",
            "Refine the problem statement to highlight unique contributions.",
            "Consider diversifying the technology stack or use cases."
        ]
    else:
        return "LOW", [
            "Proposal looks unique and innovative.",
            "Ensure technical documentation is robust.",
            "Consider adding more granular milestones."
        ]

@app.post("/similarity", response_model=SimilarityResponse)
async def calculate_similarity(request: SimilarityRequest):
    try:
        if not request.target_texts:
            return SimilarityResponse(scores=[], max_score=0.0, risk_level="LOW", suggestions=["No existing projects to compare against."])

        # Encode source and target texts
        source_embedding = model.encode(request.source_text, convert_to_tensor=True)
        target_embeddings = model.encode(request.target_texts, convert_to_tensor=True)

        # Calculate cosine similarity
        cosine_scores = util.cos_sim(source_embedding, target_embeddings)[0]
        
        # Convert to list of floats
        scores = [float(score) for score in cosine_scores]
        max_score = max(scores) if scores else 0.0
        
        risk_level, suggestions = get_risk_metadata(max_score)
        
        return SimilarityResponse(
            scores=scores,
            max_score=max_score,
            risk_level=risk_level,
            suggestions=suggestions
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/recommend", response_model=RecommendResponse)
async def recommend(request: RecommendRequest):
    try:
        # For simplicity in this demo, we use a placeholder or dummy comparison if no targets provided
        # In a real system, this would compare against a global database
        # For now, we simulate a check to return a valid response structure
        score = 0.15 # Default low similarity if not comparing against anything specific
        risk, suggestions = get_risk_metadata(score)
        
        return RecommendResponse(
            similarity=score,
            risk=risk.lower(),
            suggestions=suggestions
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    return {"status": "healthy", "model": "all-MiniLM-L6-v2"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
