"""Tests for language normalization and safe prompt fallback."""

from dbgpt.util.language import (
    current_language,
    is_portuguese,
    normalize_language,
    select_localized,
)


def test_normalize_portuguese_aliases():
    assert normalize_language("pt") == "pt"
    assert normalize_language("pt-BR") == "pt"
    assert normalize_language("pt_BR") == "pt"
    assert normalize_language("PT-br") == "pt"
    assert normalize_language("pt-PT") == "pt"


def test_normalize_english_and_chinese():
    assert normalize_language("en") == "en"
    assert normalize_language("en-US") == "en"
    assert normalize_language("zh") == "zh"
    assert normalize_language("zh-CN") == "zh"
    assert normalize_language("zh_CN") == "zh"


def test_unknown_language_falls_back_to_english_not_chinese():
    assert normalize_language(None) == "en"
    assert normalize_language("") == "en"
    assert normalize_language("fr") == "en"
    assert normalize_language("de-DE") == "en"
    assert normalize_language("C") == "en"
    assert normalize_language("unknown") != "zh"


def test_select_localized_portuguese_and_safe_fallback():
    catalog = {"en": "english", "zh": "中文", "pt": "português"}
    assert (
        select_localized(catalog["en"], catalog["zh"], catalog["pt"], "pt-BR")
        == "português"
    )
    assert (
        select_localized(catalog["en"], catalog["zh"], catalog["pt"], "en") == "english"
    )
    assert select_localized(catalog["en"], catalog["zh"], catalog["pt"], "zh") == "中文"
    # Missing Portuguese template falls back to English, never Chinese.
    assert select_localized(catalog["en"], catalog["zh"], None, "pt") == "english"
    # Unknown language falls back to English, never Chinese.
    assert (
        select_localized(catalog["en"], catalog["zh"], catalog["pt"], "fr") == "english"
    )


def test_current_language_reads_environment(monkeypatch):
    monkeypatch.setenv("LANGUAGE", "pt-BR")
    monkeypatch.delenv("DBGPT_LANG", raising=False)
    assert current_language() == "pt"
    assert is_portuguese()
    monkeypatch.setenv("LANGUAGE", "zh")
    assert current_language() == "zh"
