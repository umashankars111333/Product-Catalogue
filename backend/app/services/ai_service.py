import structlog
from openai import AsyncOpenAI
from tenacity import retry, stop_after_attempt, wait_exponential

from app.core.config import get_settings
from app.schemas.challenge import AICodeRequest, AICodeResponse

logger = structlog.get_logger()
settings = get_settings()


class AIService:
    def __init__(self):
        self.client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        self.model = settings.OPENAI_MODEL
        self.max_tokens = settings.MAX_TOKENS
        self.temperature = settings.TEMPERATURE

    @retry(
        wait=wait_exponential(multiplier=1, min=2, max=10),
        stop=stop_after_attempt(3),
    )
    async def generate_code(self, request: AICodeRequest) -> AICodeResponse:
        if not settings.OPENAI_API_KEY:
            logger.warning("OpenAI API key not configured, returning mock response")
            return AICodeResponse(
                code="# Mock code generation - configure OPENAI_API_KEY\nprint('Hello, World!')",
                explanation="This is a mock response. Set OPENAI_API_KEY in .env to enable real AI generation.",
                tokens_used=0,
            )

        system_prompt = self._build_system_prompt(request.language)
        user_prompt = self._build_user_prompt(request)

        try:
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt},
                ],
                max_tokens=self.max_tokens,
                temperature=self.temperature,
            )

            content = response.choices[0].message.content or ""
            tokens_used = response.usage.total_tokens if response.usage else None

            code, explanation = self._parse_response(content)

            logger.info("Code generated successfully", tokens_used=tokens_used)
            return AICodeResponse(
                code=code,
                explanation=explanation,
                tokens_used=tokens_used,
            )

        except Exception as e:
            logger.error("Failed to generate code", error=str(e))
            raise

    def _build_system_prompt(self, language: str) -> str:
        return f"""You are an expert {language} programmer. Generate clean, efficient, and well-documented code.
Follow best practices for {language} including proper error handling, type hints (if applicable), and idiomatic patterns.
Return ONLY the code block with the solution, followed by a brief explanation if needed."""

    def _build_user_prompt(self, request: AICodeRequest) -> str:
        prompt = f"Generate {request.language} code for: {request.prompt}"
        if request.context:
            prompt += f"\n\nContext: {request.context}"
        return prompt

    def _parse_response(self, content: str) -> tuple[str, str | None]:
        code = content
        explanation = None

        if "```" in content:
            parts = content.split("```")
            if len(parts) >= 3:
                code = parts[1]
                if code.startswith(("python", "javascript", "typescript", "java", "go", "rust")):
                    code = code.split("\n", 1)[1] if "\n" in code else code
                explanation = parts[2].strip() if len(parts) > 2 else None

        return code.strip(), explanation


ai_service = AIService()