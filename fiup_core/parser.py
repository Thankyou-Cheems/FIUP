"""Parser for FIUP patch content."""

import re

from .models import Operation, Patch


class FIUPParser:
    """Parse FIUP v3 format patches."""

    CODE_BLOCK_PATTERN = re.compile(r"```(?:fiup)?\s*\n([\s\S]*?)```", re.MULTILINE)
    BLOCK_PATTERN = re.compile(r"<<<FIUP>>>([\s\S]*?)<<<END>>>", re.MULTILINE)

    @classmethod
    def _strip_code_blocks(cls, text: str) -> str:
        """Remove ```fiup wrappers and return joined content."""
        extracted = []
        for match in cls.CODE_BLOCK_PATTERN.finditer(text):
            extracted.append(match.group(1))
        if extracted:
            return "\n".join(extracted)
        return text

    @classmethod
    def parse(cls, text: str) -> list[Patch]:
        """Parse patch text into a Patch list."""
        content = cls._strip_code_blocks(text)
        patches = []

        for match in cls.BLOCK_PATTERN.finditer(content):
            raw = match.group(0)
            inner = match.group(1)
            line_number = text[: match.start()].count("\n") + 1

            file_match = re.search(r"\[FILE\]:\s*(.+?)(?:\n|$)", inner)
            file_path = file_match.group(1).strip() if file_match else ""

            op_match = re.search(
                r"\[OP\]:\s*(REPLACE|INSERT_AFTER|INSERT_BEFORE|DELETE|CREATE)(?:\n|$)",
                inner,
                re.IGNORECASE,
            )
            operation_str = op_match.group(1).upper() if op_match else ""

            try:
                operation = Operation(operation_str)
            except ValueError:
                continue

            anchor = ""
            anchor_match = re.search(r"\[ANCHOR\]\s*\n([\s\S]*?)(?=\[CONTENT\]|$)", inner)
            if anchor_match:
                anchor = anchor_match.group(1).rstrip("\n")

            content_text = ""
            content_match = re.search(r"\[CONTENT\]\s*\n([\s\S]*?)$", inner)
            if content_match:
                content_text = content_match.group(1).rstrip("\n")

            patches.append(
                Patch(
                    file=file_path,
                    operation=operation,
                    anchor=anchor,
                    content=content_text,
                    line_number=line_number,
                    raw=raw,
                )
            )

        return patches

    @classmethod
    def extract_blocks(cls, text: str) -> list[str]:
        """Extract original FIUP block texts."""
        content = cls._strip_code_blocks(text)
        blocks = []
        for match in cls.BLOCK_PATTERN.finditer(content):
            blocks.append(match.group(0))
        return blocks

    @classmethod
    def validate(cls, text: str) -> tuple[bool, list[str]]:
        """Validate FIUP text and return (is_valid, messages)."""
        errors = []
        warnings = []
        patches = cls.parse(text)

        if not patches:
            if "<<<FIUP>>>" in text:
                errors.append("检测到补丁标记但解析失败，请检查格式:")
                if "[FILE]:" not in text:
                    errors.append("  ✗ 缺少 [FILE]: 标记")
                if "[OP]:" not in text:
                    errors.append("  ✗ 缺少 [OP]: 标记")
                if "<<<END>>>" not in text:
                    errors.append("  ✗ 缺少 <<<END>>> 结束标记")
            else:
                errors.append("未检测到有效的 FIUP 补丁块")
                errors.append("提示: v3.0 格式使用 <<<FIUP>>> 和 <<<END>>> 标记")
            return False, errors

        for i, patch in enumerate(patches):
            prefix = f"补丁 #{i + 1}: "

            if not patch.file:
                errors.append(f"{prefix}文件路径为空")

            if patch.operation == Operation.CREATE:
                if not patch.content.strip():
                    errors.append(f"{prefix}CREATE 操作但内容为空")
            else:
                if not patch.anchor.strip():
                    errors.append(f"{prefix}锚点内容为空")

                anchor_lines = len(patch.anchor.strip().splitlines())
                if anchor_lines < 2:
                    warnings.append(
                        f"{prefix}⚠ 锚点仅 {anchor_lines} 行，建议 3-6 行以确保唯一性"
                    )

                if patch.operation != Operation.DELETE and not patch.content.strip():
                    errors.append(f"{prefix}非 DELETE/CREATE 操作但内容为空")

            if "..." in patch.anchor or "# ..." in patch.anchor:
                warnings.append(f"{prefix}⚠ 锚点中包含 '...'，这可能导致匹配失败")

        return len(errors) == 0, errors + warnings

