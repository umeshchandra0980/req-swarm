from __future__ import annotations

from typing import Any, Dict, Tuple
from services.groq_client import PRIMARY_MODEL, groq_structured_call


async def generate_briefing_with_fallback(
    context_summary: str, deterministic_text: str
) -> Tuple[str, str, Dict[str, Any]]:
    """
    Uses Groq (openai/gpt-oss-120b primary) via official Groq SDK to generate
    a concise, evidence-grounded operational briefing.
    Never invents numbers; falls back cleanly to deterministic_text on error.
    Returns (text, mode_used, telemetry_meta).
    """
    system_prompt = (
        "You are the ResQSwarm Master Orchestrator Agent in an emergency operations centre. "
        "Summarize the verified deterministic OR-Tools logistics plan in 2-3 crisp, factual sentences. "
        "Do not invent any numbers, routes, or inventory. Return JSON with key 'briefing'."
    )
    user_prompt = f"Verified Operational Plan Summary:\n{context_summary}"

    parsed, meta = groq_structured_call(
        system_prompt=system_prompt,
        user_prompt=user_prompt,
        model_preference=PRIMARY_MODEL,
        max_tokens=260,
    )
    if parsed and parsed.get("briefing"):
        return str(parsed["briefing"]).strip(), f"GROQ ({meta['model']})", meta

    return deterministic_text, "DETERMINISTIC_FALLBACK", meta
