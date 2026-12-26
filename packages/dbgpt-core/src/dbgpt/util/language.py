"""Language helpers for prompt and UI locale selection.

This edition treats Brazilian Portuguese as a first-class language alongside
English and Chinese. Unknown or empty values fall back to English so a missing
locale never silently switches prompts to Chinese.
"""

from __future__ import annotations

import os
from typing import Any, Mapping, Optional

CANONICAL_LANGUAGES = ("en", "zh", "pt")
DEFAULT_LANGUAGE = "en"


def normalize_language(
    language: Optional[str], default: str = DEFAULT_LANGUAGE
) -> str:
    """Normalize a language tag to ``en``, ``zh`` or ``pt``.

    Accepts values such as ``en``, ``en-US``, ``zh``, ``zh-CN``, ``zh_CN``,
    ``pt``, ``pt-BR`` and ``pt_BR``. Empty or unrecognized values return
    ``default`` (English unless overridden). Chinese is never used as a
    fallback for unknown languages.
    """
    fallback = default if default in CANONICAL_LANGUAGES else DEFAULT_LANGUAGE
    if language is None:
        return fallback
    value = str(language).strip().lower().replace("_", "-")
    if not value or value in {"c", "posix", "undefined", "null"}:
        return fallback
    primary = value.split("-", 1)[0].split(".", 1)[0]
    if primary == "pt" or value.startswith("pt"):
        return "pt"
    if primary == "zh" or value.startswith("zh"):
        return "zh"
    if primary == "en" or value.startswith("en"):
        return "en"
    return fallback


def current_language(language: Optional[str] = None) -> str:
    """Return the canonical language from an explicit value or environment."""
    if language is None:
        language = os.getenv("LANGUAGE") or os.getenv("DBGPT_LANG") or DEFAULT_LANGUAGE
    return normalize_language(language)


def is_english(language: Optional[str] = None) -> bool:
    return current_language(language) == "en"


def is_chinese(language: Optional[str] = None) -> bool:
    return current_language(language) == "zh"


def is_portuguese(language: Optional[str] = None) -> bool:
    return current_language(language) == "pt"


def select_localized(
    en: Any,
    zh: Any,
    pt: Any = None,
    language: Optional[str] = None,
) -> Any:
    """Pick a localized value.

    Portuguese uses ``pt`` when provided, otherwise English. Chinese is used
    only when the language is Chinese. Any other language uses English.
    """
    lang = current_language(language)
    if lang == "zh":
        return zh
    if lang == "pt":
        return en if pt is None else pt
    return en


def select_localized_map(
    mapping: Mapping[str, Any], language: Optional[str] = None
) -> Any:
    """Pick from a mapping keyed by canonical language codes."""
    lang = current_language(language)
    if lang in mapping:
        return mapping[lang]
    if "en" in mapping:
        return mapping["en"]
    return next(iter(mapping.values()))
