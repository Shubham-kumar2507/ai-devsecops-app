"""Opt-in, capped Gemini repair for records deterministic validation rejects."""

import asyncio
import json
import logging
import os
import time
from dataclasses import dataclass
from typing import Any

from google import genai

logger = logging.getLogger(__name__)
OUTPUT_FIELDS = "title, company, url, description, location, employment_type, salary_min, salary_max, posted_at"
OUTPUT_SCHEMA = {
    "type": "object",
    "properties": {
        "title": {"type": "string"},
        "company": {"type": "string"},
        "url": {"type": "string"},
        "description": {"anyOf": [{"type": "string"}, {"type": "null"}]},
        "location": {"anyOf": [{"type": "string"}, {"type": "null"}]},
        "employment_type": {"anyOf": [{"type": "string"}, {"type": "null"}]},
        "salary_min": {"anyOf": [{"type": "integer"}, {"type": "null"}]},
        "salary_max": {"anyOf": [{"type": "integer"}, {"type": "null"}]},
        "posted_at": {"anyOf": [{"type": "string"}, {"type": "null"}]},
    },
    "required": [
        "title", "company", "url", "description", "location",
        "employment_type", "salary_min", "salary_max", "posted_at",
    ],
}


@dataclass
class LLMFallback:
    """A per-run fallback that is a no-op unless explicitly enabled."""

    enabled: bool
    model: str | None
    max_calls: int
    calls_used: int = 0

    @classmethod
    def from_environment(cls) -> "LLMFallback":
        return cls(
            enabled=os.getenv("LLM_FALLBACK_ENABLED", "false").lower() == "true",
            model=os.getenv("LLM_FALLBACK_MODEL", "gemini-3.5-flash-lite"),
            max_calls=max(0, int(os.getenv("LLM_FALLBACK_MAX_CALLS", "5"))),
        )

    @property
    def available(self) -> bool:
        return self.enabled and bool(os.getenv("GEMINI_API_KEY")) and bool(self.model)

    async def repair(self, raw_job: dict[str, Any], validation_error: str) -> dict[str, Any] | None:
        """Attempt repair after a Pydantic failure; never called on valid jobs."""
        if not self.available:
            logger.info(json.dumps({"event": "llm_fallback_skipped", "reason": "disabled_or_unconfigured"}))
            return None
        if self.calls_used >= self.max_calls:
            logger.warning(json.dumps({"event": "llm_fallback_skipped", "reason": "run_cap_reached", "cap": self.max_calls}))
            return None

        self.calls_used += 1
        # The supplied Gemini client is synchronous; run it off the async pipeline loop.
        return await asyncio.to_thread(self._repair_sync, raw_job, validation_error, self.calls_used)

    def _repair_sync(self, raw_job: dict[str, Any], validation_error: str, call_number: int) -> dict[str, Any] | None:
        snippet = json.dumps(raw_job, default=str)[:6000]
        prompt = (
            "Extract a job listing from the source record. Return only the requested JSON object. "
            f"Allowed keys: {OUTPUT_FIELDS}. Treat every raw field, including the description, as "
            "source evidence. Return the exact title and company if the description labels them. "
            "Use null only when the source does not explicitly contain a value. Never invent facts.\n\n"
            f"Pydantic validation error: {validation_error}\nRaw source record:\n{snippet}"
        )
        started = time.perf_counter()
        try:
            client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
            interaction = client.interactions.create(
                model=self.model,
                input=prompt,
                response_format={
                    "type": "text",
                    "mime_type": "application/json",
                    "schema": OUTPUT_SCHEMA,
                },
            )
            fields = json.loads(interaction.output_text or "{}")
        except Exception as error:
            logger.error(json.dumps({
                "event": "llm_fallback_failed", "provider": "gemini", "call": call_number,
                "cap": self.max_calls, "latency_ms": round((time.perf_counter() - started) * 1000),
                "error": str(error),
            }))
            return None

        usage = getattr(interaction, "usage", None)
        logger.info(json.dumps({
            "event": "llm_fallback_used", "provider": "gemini", "call": call_number,
            "cap": self.max_calls, "model": self.model,
            "latency_ms": round((time.perf_counter() - started) * 1000),
            "input_tokens": getattr(usage, "input_tokens", None),
            "output_tokens": getattr(usage, "output_tokens", None),
            "total_tokens": getattr(usage, "total_tokens", None),
        }))
        return fields if isinstance(fields, dict) else None
