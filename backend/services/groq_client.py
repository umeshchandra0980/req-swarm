from __future__ import annotations

import json
import os
import time
from typing import Any, Callable, Dict, List, Optional, Tuple

from groq import APITimeoutError, APIError, Groq, RateLimitError

PRIMARY_MODEL = os.getenv("GROQ_PRIMARY_MODEL", "openai/gpt-oss-120b")
ALT_MODEL = os.getenv("GROQ_ALT_MODEL", "llama-3.3-70b-versatile")
FAST_MODEL = os.getenv("GROQ_FAST_MODEL", "llama-3.1-8b-instant")
FALLBACK_OSS_MODEL = "openai/gpt-oss-20b"


def _get_client() -> Optional[Groq]:
    key = os.getenv("GROQ_API_KEY", "").strip()
    if not key:
        return None
    return Groq(api_key=key, timeout=20.0, max_retries=1)


def check_groq_health(run_live_probe: bool = False) -> Dict[str, Any]:
    """
    Verifies GROQ_API_KEY presence and real Groq API connectivity.
    Never exposes the key.
    """
    key = os.getenv("GROQ_API_KEY", "").strip()
    if not key:
        return {
            "provider": "groq",
            "configured": False,
            "connected": False,
            "primary_model": PRIMARY_MODEL,
            "available_models": [],
            "latency_ms": None,
            "error": "GROQ_API_KEY is not set in backend environment.",
        }

    t0 = time.perf_counter()
    try:
        client = Groq(api_key=key, timeout=10.0)
        models_resp = client.models.list()
        available = [m.id for m in models_resp.data]
        probe_model = PRIMARY_MODEL if PRIMARY_MODEL in available else (
            FALLBACK_OSS_MODEL if FALLBACK_OSS_MODEL in available else (available[0] if available else PRIMARY_MODEL)
        )
        if run_live_probe:
            client.chat.completions.create(
                model=probe_model,
                messages=[{"role": "user", "content": "Reply with OK"}],
                max_tokens=8,
                temperature=0.0,
            )
        latency_ms = round((time.perf_counter() - t0) * 1000, 1)
        return {
            "provider": "groq",
            "configured": True,
            "connected": True,
            "primary_model": PRIMARY_MODEL,
            "active_model": probe_model,
            "available_models": available,
            "latency_ms": latency_ms,
            "error": None,
        }
    except Exception as exc:
        latency_ms = round((time.perf_counter() - t0) * 1000, 1)
        return {
            "provider": "groq",
            "configured": True,
            "connected": False,
            "primary_model": PRIMARY_MODEL,
            "available_models": [],
            "latency_ms": latency_ms,
            "error": str(exc),
        }


def groq_structured_call(
    system_prompt: str,
    user_prompt: str,
    model_preference: Optional[str] = None,
    max_tokens: int = 900,
) -> Tuple[Optional[Dict[str, Any]], Dict[str, Any]]:
    """
    Calls Groq API expecting a JSON object response, with bounded retries and model fallback.
    Returns (parsed_json_or_none, telemetry_meta).
    """
    client = _get_client()
    if client is None:
        return None, {
            "model": "deterministic-fallback",
            "status": "FALLBACK",
            "duration_ms": 0.0,
            "prompt_tokens": 0,
            "completion_tokens": 0,
            "error": "GROQ_API_KEY not configured",
        }

    candidates = [
        model_preference or PRIMARY_MODEL,
        ALT_MODEL,
        FALLBACK_OSS_MODEL,
    ]
    # Deduplicate preserving order
    seen = set()
    models_to_try = [m for m in candidates if not (m in seen or seen.add(m))]

    last_error = ""
    for model_name in models_to_try:
        for attempt in range(2):
            t0 = time.perf_counter()
            try:
                resp = client.chat.completions.create(
                    model=model_name,
                    messages=[
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    response_format={"type": "json_object"},
                    temperature=0.15,
                    max_tokens=max_tokens,
                )
                duration_ms = round((time.perf_counter() - t0) * 1000, 1)
                content = resp.choices[0].message.content or "{}"
                parsed = json.loads(content)
                usage = getattr(resp, "usage", None)
                meta = {
                    "model": model_name,
                    "status": "SUCCESS",
                    "duration_ms": duration_ms,
                    "prompt_tokens": getattr(usage, "prompt_tokens", 0) if usage else 0,
                    "completion_tokens": getattr(usage, "completion_tokens", 0) if usage else 0,
                    "error": None,
                }
                return parsed, meta
            except RateLimitError as exc:
                last_error = f"RateLimitError on {model_name}: {exc}"
                time.sleep(0.8 * (attempt + 1))
            except APITimeoutError as exc:
                last_error = f"APITimeoutError on {model_name}: {exc}"
            except APIError as exc:
                last_error = f"APIError on {model_name}: {exc}"
                # Model not found or unsupported -> try next candidate model immediately
                break
            except Exception as exc:
                last_error = f"Error on {model_name}: {exc}"
                break

    return None, {
        "model": models_to_try[0],
        "status": "FAILED_FALLBACK",
        "duration_ms": 0.0,
        "prompt_tokens": 0,
        "completion_tokens": 0,
        "error": last_error or "All Groq model attempts failed",
    }


def groq_tool_calling_turn(
    system_prompt: str,
    user_prompt: str,
    tools: List[Dict[str, Any]],
    tool_executor: Callable[[str, Dict[str, Any]], Any],
    model_preference: Optional[str] = None,
) -> Tuple[Optional[Dict[str, Any]], List[Dict[str, Any]], Dict[str, Any]]:
    """
    Executes a real Groq tool-calling loop (up to 3 tool rounds) and returns
    (final_json_or_none, tool_trace, telemetry_meta).
    """
    client = _get_client()
    if client is None:
        return None, [], {
            "model": "deterministic-fallback",
            "status": "FALLBACK",
            "duration_ms": 0.0,
            "prompt_tokens": 0,
            "completion_tokens": 0,
            "error": "GROQ_API_KEY not configured",
        }

    model_name = model_preference or PRIMARY_MODEL
    messages: List[Dict[str, Any]] = [
        {"role": "system", "content": system_prompt},
        {"role": "user", "content": user_prompt},
    ]
    tool_trace: List[Dict[str, Any]] = []
    t0 = time.perf_counter()
    total_pt = 0
    total_ct = 0

    try:
        for _ in range(3):
            resp = client.chat.completions.create(
                model=model_name,
                messages=messages,
                tools=tools,
                tool_choice="auto",
                temperature=0.1,
                max_tokens=900,
            )
            usage = getattr(resp, "usage", None)
            if usage:
                total_pt += getattr(usage, "prompt_tokens", 0)
                total_ct += getattr(usage, "completion_tokens", 0)

            msg = resp.choices[0].message
            if not getattr(msg, "tool_calls", None):
                duration_ms = round((time.perf_counter() - t0) * 1000, 1)
                raw = (msg.content or "").strip()
                # Extract JSON if wrapped in markdown fences
                if "```" in raw:
                    parts = raw.split("```")
                    for p in parts:
                        p_clean = p.strip()
                        if p_clean.startswith("json"):
                            p_clean = p_clean[4:].strip()
                        if p_clean.startswith("{"):
                            raw = p_clean
                            break
                try:
                    parsed = json.loads(raw)
                except Exception:
                    parsed = {"summary": raw}
                return parsed, tool_trace, {
                    "model": model_name,
                    "status": "SUCCESS",
                    "duration_ms": duration_ms,
                    "prompt_tokens": total_pt,
                    "completion_tokens": total_ct,
                    "error": None,
                }

            messages.append(
                {
                    "role": "assistant",
                    "content": msg.content or "",
                    "tool_calls": [
                        {
                            "id": tc.id,
                            "type": "function",
                            "function": {
                                "name": tc.function.name,
                                "arguments": tc.function.arguments,
                            },
                        }
                        for tc in msg.tool_calls
                    ],
                }
            )
            for tc in msg.tool_calls:
                args = json.loads(tc.function.arguments or "{}")
                result = tool_executor(tc.function.name, args)
                tool_trace.append({"tool": tc.function.name, "args": args, "result_preview": str(result)[:220]})
                messages.append(
                    {
                        "role": "tool",
                        "tool_call_id": tc.id,
                        "content": json.dumps(result, default=str),
                    }
                )

        duration_ms = round((time.perf_counter() - t0) * 1000, 1)
        return None, tool_trace, {
            "model": model_name,
            "status": "MAX_ROUNDS",
            "duration_ms": duration_ms,
            "prompt_tokens": total_pt,
            "completion_tokens": total_ct,
            "error": "Exceeded tool-calling rounds",
        }
    except Exception as exc:
        duration_ms = round((time.perf_counter() - t0) * 1000, 1)
        return None, tool_trace, {
            "model": model_name,
            "status": "FAILED",
            "duration_ms": duration_ms,
            "prompt_tokens": total_pt,
            "completion_tokens": total_ct,
            "error": str(exc),
        }
