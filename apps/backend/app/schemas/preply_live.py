from pydantic import BaseModel, Field


class LiveWhisperCard(BaseModel):
    card_type: str  # error_catcher | instant_answer | conversation_rescue | trial_timer
    title_fa: str
    body: str
    copy_text: str | None = None
    pronunciation_word: str | None = None


class LiveUtteranceRequest(BaseModel):
    speaker: str = Field(default="student", pattern="^(student|tutor)$")
    text: str = Field(..., min_length=1, max_length=1500)
    duration_seconds: int = Field(default=5, ge=1, le=60)
    elapsed_lesson_seconds: int = Field(default=0, ge=0, le=7200)
    lesson_type: str = Field(default="trial", pattern="^(trial|regular)$")
    target_language: str = Field(default="en", min_length=2, max_length=20)
    request_rescue: bool = Field(default=False)


class LiveUtteranceResponse(BaseModel):
    transcript: str
    speaker: str
    audio_engine: str
    cards: list[LiveWhisperCard]
    quota_seconds_remaining: int
    model_used: str


class LiveAudioChunkRequest(BaseModel):
    speaker: str = Field(default="student", pattern="^(student|tutor)$")
    audio_base64: str = Field(..., min_length=8)
    duration_seconds: int = Field(default=5, ge=1, le=30)
    elapsed_lesson_seconds: int = Field(default=0, ge=0, le=7200)
    lesson_type: str = Field(default="trial", pattern="^(trial|regular)$")
    target_language: str = Field(default="en", min_length=2, max_length=20)


class LiveTranscriptTurn(BaseModel):
    speaker: str = Field(..., pattern="^(student|tutor)$")
    text: str = Field(..., min_length=1, max_length=1500)


class LiveFinalizeRequest(BaseModel):
    lesson_id: str | None = None
    student_id: str | None = None
    student_name: str = Field(default="Student", max_length=100)
    target_language: str = Field(default="en", max_length=20)
    turns: list[LiveTranscriptTurn] = Field(..., min_length=1)


class LiveFinalizeResponse(BaseModel):
    lesson_id: str | None
    vocabulary_list: list[dict[str, str]]
    grammar_fixes: list[dict[str, str]]
    homework_plan: str
    followup_message: str
    policy_check_passed: bool
    memory_saved: bool
    embedding_dimensions: int
