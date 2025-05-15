"""Patch application engine."""

import shutil
from datetime import datetime
from pathlib import Path
from typing import Optional

from .matcher import TextMatcher
from .models import ApplyResult, MatchResult, Operation, Patch
from .output import print_colored


class FIUPApplier:
    """Apply FIUP patches against target files."""

    def __init__(
        self,
        target_dir: Path,
        backup: bool = True,
        dry_run: bool = False,
        strict: bool = False,
        interactive: bool = False,
    ):
        self.target_dir = target_dir
        self.backup = backup
        self.dry_run = dry_run
        self.strict = strict
        self.interactive = interactive
        self.backup_dir: Optional[Path] = None
        self.created_files: list[Path] = []

    def apply_all(self, patches: list[Patch]) -> list[ApplyResult]:
        """Apply all patches in order."""
        results = []

        if self.backup and not self.dry_run:
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            self.backup_dir = self.target_dir / f".fiup_backup_{timestamp}"
            self.backup_dir.mkdir(parents=True, exist_ok=True)

        file_contents: dict[str, str] = {}

        for patch in patches:
            if patch.operation == Operation.CREATE:
                result = self._apply_create(patch)
                results.append(result)
                if result.success:
                    file_contents[patch.file] = result.new_text
                continue

            file_path = self.target_dir / patch.file

            if patch.file not in file_contents:
                if not file_path.exists():
                    results.append(
                        ApplyResult(
                            success=False,
                            patch=patch,
                            match_result=MatchResult.NOT_FOUND,
                            message=f"文件不存在: {file_path}",
                        )
                    )
                    continue

                file_contents[patch.file] = file_path.read_text(encoding="utf-8")

                if self.backup and not self.dry_run:
                    backup_path = self.backup_dir / patch.file
                    backup_path.parent.mkdir(parents=True, exist_ok=True)
                    shutil.copy2(file_path, backup_path)

            content = file_contents[patch.file]
            result = self._apply_patch(content, patch)
            results.append(result)

            if result.match_result == MatchResult.FUZZY and self.interactive and not self.dry_run:
                if not self._confirm_fuzzy_match(result):
                    result.success = False
                    result.message = "用户取消模糊匹配"
                    continue

            if result.success:
                file_contents[patch.file] = result.new_text

        if not self.dry_run:
            for file_rel, content in file_contents.items():
                file_path = self.target_dir / file_rel
                file_results = [r for r in results if r.patch.file == file_rel]
                if all(r.success for r in file_results):
                    file_path.parent.mkdir(parents=True, exist_ok=True)
                    file_path.write_text(content, encoding="utf-8")

        return results

    def _apply_create(self, patch: Patch) -> ApplyResult:
        """Apply CREATE operation."""
        file_path = self.target_dir / patch.file

        if file_path.exists() and not self.dry_run:
            return ApplyResult(
                success=False,
                patch=patch,
                match_result=MatchResult.MULTIPLE,
                message=f"文件已存在: {file_path}",
                original_text="",
                new_text=patch.content,
            )

        self.created_files.append(file_path)

        return ApplyResult(
            success=True,
            patch=patch,
            match_result=MatchResult.EXACT,
            message="创建新文件",
            original_text="",
            new_text=patch.content,
        )

    def _apply_patch(self, content: str, patch: Patch) -> ApplyResult:
        """Apply one non-CREATE patch."""
        match_result, start, end, similar = TextMatcher.find_anchor(
            content, patch.anchor, strict=self.strict
        )

        if match_result == MatchResult.NOT_FOUND:
            msg = "锚点未找到"
            if similar:
                msg += "，最相似的代码片段:"
            return ApplyResult(
                success=False,
                patch=patch,
                match_result=match_result,
                message=msg,
                original_text=content,
                similar_candidates=similar,
            )

        if match_result == MatchResult.MULTIPLE:
            return ApplyResult(
                success=False,
                patch=patch,
                match_result=match_result,
                message="锚点匹配到多处，请扩展锚点使其唯一",
                match_position=start,
                match_line=TextMatcher.get_line_number(content, start),
                original_text=content,
            )

        new_content = self._construct_new_content(content, patch, start, end)
        match_line = TextMatcher.get_line_number(content, start)
        match_type_str = "精确匹配" if match_result == MatchResult.EXACT else "⚠ 模糊匹配"

        return ApplyResult(
            success=True,
            patch=patch,
            match_result=match_result,
            message=f"{match_type_str} @ 行 {match_line}",
            match_position=start,
            match_line=match_line,
            original_text=content,
            new_text=new_content,
            similar_candidates=similar,
        )

    def _construct_new_content(self, content: str, patch: Patch, start: int, end: int) -> str:
        """Construct new file content from one matched range."""
        before = content[:start]
        after = content[end:]
        matched = content[start:end]

        if patch.operation == Operation.REPLACE:
            return before + patch.content + after
        if patch.operation == Operation.INSERT_AFTER:
            separator = "\n" if not matched.endswith("\n") else ""
            return before + matched + separator + patch.content + after
        if patch.operation == Operation.INSERT_BEFORE:
            separator = "\n" if not patch.content.endswith("\n") else ""
            return before + patch.content + separator + matched + after
        if patch.operation == Operation.DELETE:
            return before + after
        return content

    def _confirm_fuzzy_match(self, result: ApplyResult) -> bool:
        """Prompt user to confirm fuzzy match before apply."""
        print_colored(f"\n⚠ 模糊匹配确认 (行 {result.match_line}):", "yellow")
        print("  锚点:")
        for line in result.patch.anchor.split("\n")[:5]:
            print(f"    {line}")
        print("\n  是否应用此补丁? [y/N] ", end="")
        try:
            response = input().strip().lower()
            return response in ("y", "yes")
        except (EOFError, KeyboardInterrupt):
            return False

