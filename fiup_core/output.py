"""Output helpers for CLI rendering."""

import difflib
import sys


def _safe_stdout_text(text: str) -> str:
    """Ensure text can be encoded by the active console."""
    encoding = getattr(sys.stdout, "encoding", None) or "utf-8"
    try:
        text.encode(encoding)
        return text
    except UnicodeEncodeError:
        return text.encode(encoding, errors="replace").decode(encoding, errors="replace")


def print_colored(text: str, color: str = "default") -> None:
    """Print text with ANSI color escape sequences."""
    colors = {
        "red": "\033[91m",
        "green": "\033[92m",
        "yellow": "\033[93m",
        "blue": "\033[94m",
        "magenta": "\033[95m",
        "cyan": "\033[96m",
        "gray": "\033[90m",
        "bold": "\033[1m",
        "default": "\033[0m",
    }
    reset = "\033[0m"
    safe_text = _safe_stdout_text(text)
    print(f"{colors.get(color, '')}{safe_text}{reset}")


def print_diff(
    old_text: str,
    new_text: str,
    file_name: str = "",
    context_lines: int = 3,
) -> None:
    """Print unified diff between two text contents."""
    old_lines = old_text.splitlines(keepends=True)
    new_lines = new_text.splitlines(keepends=True)

    diff = difflib.unified_diff(
        old_lines,
        new_lines,
        fromfile=f"a/{file_name}" if file_name else "original",
        tofile=f"b/{file_name}" if file_name else "modified",
        lineterm="",
        n=context_lines,
    )

    for line in diff:
        if line.startswith("+") and not line.startswith("+++"):
            print_colored(line, "green")
        elif line.startswith("-") and not line.startswith("---"):
            print_colored(line, "red")
        elif line.startswith("@@"):
            print_colored(line, "cyan")
        else:
            print(line)


def print_similar_candidates(candidates: list) -> None:
    """Print top similar anchor candidates."""
    if not candidates:
        return

    print_colored("\n最相似的代码片段:", "yellow")
    for i, (ratio, fragment, line_num) in enumerate(candidates, 1):
        print(f"\n  {i}. 相似度: {ratio:.1%} (行 {line_num})")
        print_colored("     " + "-" * 40, "gray")
        for line in fragment.split("\n")[:5]:
            print(f"     {line}")
        if len(fragment.split("\n")) > 5:
            print("     ...")
