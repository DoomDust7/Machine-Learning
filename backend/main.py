from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import pipeline


@asynccontextmanager
async def lifespan(app: FastAPI):
    pipeline.train()
    yield


app = FastAPI(title="Titanic Survival API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class PredictRequest(BaseModel):
    pclass: int = Field(..., ge=1, le=3)
    sex: str = Field(..., pattern="^(male|female)$")
    age: float = Field(..., ge=0, le=100)
    sibsp: int = Field(0, ge=0, le=8)
    parch: int = Field(0, ge=0, le=6)
    fare: float = Field(14.0, ge=0)
    embarked: str = Field("S", pattern="^(S|C|Q)$")


@app.get("/api/models")
def get_models():
    models = [
        {"name": name, "accuracy": acc}
        for name, acc in sorted(
            pipeline.model_accuracies.items(), key=lambda x: -x[1]
        )
    ]
    return {"models": models}


@app.get("/api/stats")
def get_stats():
    return pipeline.stats_cache


@app.post("/api/predict")
def predict(req: PredictRequest):
    return pipeline.predict(
        pclass=req.pclass,
        sex=req.sex,
        age=req.age,
        sibsp=req.sibsp,
        parch=req.parch,
        fare=req.fare,
        embarked=req.embarked,
    )
