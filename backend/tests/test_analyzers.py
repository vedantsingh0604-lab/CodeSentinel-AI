
from app.services.static_analyzer import analyze_static
from app.services.security_scanner import scan_security
from app.services.review_engine import (
    calculate_quality_score,
    remove_duplicates
)
from app.models.schemas import Issue


def test_unused_import():
    code = "import math\n"
    issues = analyze_static(code)

    assert any("F401" in i.category for i in issues)


def test_undefined_variable():
    code = "print(undefined_variable)"
    issues = analyze_static(code)

    assert any("F821" in i.category for i in issues)


def test_unsafe_eval():
    code = "def calculate(value):\n    return eval(value)"
    issues = scan_security(code)

    assert any("B307" in i.category for i in issues)


def test_hardcoded_password():
    code = 'password = "admin123"'
    issues = scan_security(code)

    assert any("B105" in i.category for i in issues)


def test_clean_code():
    code = "def add(a, b):\n    return a + b\n"

    assert analyze_static(code) == []
    assert scan_security(code) == []


def test_quality_score():
    issue = Issue(
        line=1,
        severity="high",
        category="Bug",
        description="Example bug",
        suggestion="Fix the bug"
    )

    assert calculate_quality_score([issue]) == 85
    assert calculate_quality_score([]) == 100


def test_duplicate_removal():
    issue = Issue(
        line=1,
        severity="medium",
        category="Bug",
        description="Duplicate issue",
        suggestion="Fix the issue"
    )

    assert len(remove_duplicates([issue, issue])) == 1
