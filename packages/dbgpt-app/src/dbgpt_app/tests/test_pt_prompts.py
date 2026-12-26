"""Portuguese prompt selection for core data scenes.

These tests inspect prompt source files directly so they can run without loading
the full application runtime.
"""

from pathlib import Path

from dbgpt.util.language import normalize_language, select_localized

SCENE_ROOT = Path(__file__).resolve().parents[1] / "scene"


def _read(relative: str) -> str:
    return (SCENE_ROOT / relative).read_text(encoding="utf-8")


def test_normalize_pt_br_for_prompt_selection():
    assert normalize_language("pt") == "pt"
    assert normalize_language("pt-BR") == "pt"
    assert normalize_language("pt_BR") == "pt"


def test_text_to_sql_prompt_is_portuguese():
    source = _read("chat_db/auto_execute/prompt.py")
    assert "_DEFAULT_TEMPLATE_PT" in source
    assert "português do Brasil" in source
    assert "banco de dados" in source
    assert "{table_info}" in source
    assert "{dialect}" in source
    assert "You are a database expert." in source
    assert "你是一个数据库专家." in source
    assert "select_localized" in source


def test_excel_and_dashboard_prompts_are_portuguese():
    excel = _read("chat_data/chat_excel/excel_analyze/prompt.py")
    dashboard = _read("chat_dashboard/prompt.py")
    assert "_DEFAULT_TEMPLATE_PT" in excel
    assert "DuckDB" in excel
    assert "português do Brasil" in excel
    assert "_DEFAULT_TEMPLATE_EN" in excel
    assert "_DEFAULT_TEMPLATE_ZH" in excel
    assert "português do Brasil" in dashboard
    assert "Please use the same language as the" in dashboard
    assert "PROMPT_SCENE_DEFINE_EN" in dashboard


def test_unknown_language_does_not_select_chinese_sql_prompt():
    selected = select_localized(
        en="english-sql-prompt",
        zh="中文提示",
        pt="prompt-em-portugues",
        language="fr",
    )
    assert selected == "english-sql-prompt"
    portuguese = select_localized(
        en="english-sql-prompt",
        zh="中文提示",
        pt="prompt-em-portugues",
        language="pt-BR",
    )
    assert portuguese == "prompt-em-portugues"


def test_prompt_modules_keep_english_and_chinese_templates():
    files = [
        "chat_db/auto_execute/prompt.py",
        "chat_db/professional_qa/prompt.py",
        "chat_data/chat_excel/excel_analyze/prompt.py",
        "chat_data/chat_excel/excel_learning/prompt.py",
        "chat_knowledge/v1/prompt.py",
        "chat_normal/prompt.py",
    ]
    for relative in files:
        source = _read(relative)
        assert "select_localized" in source
        assert "_PT" in source or "PROMPT_SCENE_DEFINE_PT" in source
