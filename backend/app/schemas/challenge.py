from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class ChallengeBase(BaseModel):
    title: str
    description: str
    difficulty: str
    starter_code: Optional[str] = None
    solution: Optional[str] = None
    test_cases: Optional[str] = None


class ChallengeCreate(ChallengeBase):
    pass


class ChallengeUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    difficulty: Optional[str] = None
    starter_code: Optional[str] = None
    solution: Optional[str] = None
    test_cases: Optional[str] = None


class ChallengeResponse(ChallengeBase):
    id: int
    status: str
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ChallengeListResponse(BaseModel):
    challenges: list[ChallengeResponse]
    total: int
    page: int
    page_size: int


class AICodeRequest(BaseModel):
    prompt: str
    language: str = "python"
    context: Optional[str] = None


class AICodeResponse(BaseModel):
    code: str
    explanation: Optional[str] = None
    tokens_used: Optional[int] = None