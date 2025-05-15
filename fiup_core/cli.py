"""Command-line entrypoint and command handlers for FIUP."""

import argparse
import sys
from pathlib import Path
from typing import Optional

from . import __version__
from .applier import FIUPApplier
from .models import MatchResult, Operation, Patch
from .output import print_colored, print_diff, print_similar_candidates
from .parser import FIUPParser


def read_patch_input(args) -> Optional[str]:
    """Read patch text from clipboard, stdin, or file."""
    if args.clipboard:
        try:
            import pyperclip

            return pyperclip.paste()
        except ImportError:
            print_colored("错误: 需要安装 pyperclip: pip install pyperclip", "red")
            return None
        except Exception as exc:
            print_colored(f"错误: 无法读取剪贴板: {exc}", "red")
            return None

    if args.patch_file == "-" or not args.patch_file:
        if sys.stdin.isatty():
            print_colored("请输入补丁内容（Ctrl+D 结束）:", "cyan")
        return sys.stdin.read()

    patch_path = Path(args.patch_file)
    if not patch_path.exists():
        print_colored(f"错误: 补丁文件不存在: {patch_path}", "red")
        return None

    return patch_path.read_text(encoding="utf-8")


def resolve_target(args, patches: list[Patch]) -> Optional[Path]:
    """Resolve target directory/file based on CLI args and parsed patches."""
    if not args.target:
        print_colored("错误: 必须指定目标路径 -t/--target", "red")
        return None

    target = Path(args.target).resolve()

    if target.is_file() and len(patches) == 1:
        patch = patches[0]
        if patch.file in ("", ".", "./"):
            patch.file = target.name
            return target.parent

    if not target.exists():
        if len(patches) == 1 and target.suffix:
            patch = patches[0]
            if patch.operation == Operation.CREATE:
                patch.file = target.name
                return target.parent
        print_colored(f"错误: 目标路径不存在: {target}", "red")
        return None

    if target.is_file():
        return target.parent

    return target


def cmd_apply(args) -> int:
    """Apply patches to target files."""
    patch_text = read_patch_input(args)
    if not patch_text:
        return 1

    valid, messages = FIUPParser.validate(patch_text)
    if not valid:
        print_colored("补丁格式错误:", "red")
        for msg in messages:
            print_colored(f"  {msg}", "red")
        return 1

    patches = FIUPParser.parse(patch_text)
    target_dir = resolve_target(args, patches)
    if not target_dir:
        return 1

    applier = FIUPApplier(
        target_dir=target_dir,
        backup=args.backup,
        dry_run=args.dry_run,
        strict=args.strict,
        interactive=args.interactive,
    )

    results = applier.apply_all(patches)

    success_count = sum(1 for result in results if result.success)
    print()
    print_colored("═" * 60, "gray")
    status_text = "预览结果" if args.dry_run else "应用结果"
    print_colored(
        f"{status_text}: {success_count}/{len(results)} 成功",
        "green" if success_count == len(results) else "yellow",
    )
    print_colored("═" * 60, "gray")
    print()

    for i, result in enumerate(results):
        if result.success:
            color = "green" if result.match_result == MatchResult.EXACT else "yellow"
            status = "✓"
        else:
            color = "red"
            status = "✗"

        op_str = result.patch.operation.value
        print_colored(f"{status} #{i + 1} [{op_str}] {result.patch.file}", color)
        print(f"   {result.message}")

        if not result.success and result.similar_candidates:
            print_similar_candidates(result.similar_candidates)

        if result.success and args.verbose:
            print()
            print_diff(result.original_text, result.new_text, result.patch.file)
        print()

    if applier.backup_dir and not args.dry_run:
        print_colored(f"备份: {applier.backup_dir}", "blue")

    if applier.created_files and not args.dry_run:
        print_colored(f"新建: {len(applier.created_files)} 个文件", "magenta")

    return 0 if success_count == len(results) else 1


def cmd_preview(args) -> int:
    """Preview patches as dry-run with verbose output."""
    args.dry_run = True
    args.verbose = True
    args.backup = False
    return cmd_apply(args)


def cmd_validate(args) -> int:
    """Validate patch syntax only."""
    patch_path = Path(args.patch_file)
    if not patch_path.exists():
        print_colored(f"错误: 文件不存在: {patch_path}", "red")
        return 1

    patch_text = patch_path.read_text(encoding="utf-8")
    valid, messages = FIUPParser.validate(patch_text)

    if valid:
        patches = FIUPParser.parse(patch_text)
        print_colored(f"✓ 格式有效，共 {len(patches)} 个补丁", "green")
        for i, patch in enumerate(patches):
            anchor_preview = patch.anchor.split("\n")[0][:50] if patch.anchor else "(无锚点)"
            print(f"   #{i + 1}: {patch.operation.value} @ {patch.file}")
            if patch.operation != Operation.CREATE:
                print_colored(f"        锚点: {anchor_preview}...", "gray")
            else:
                content_lines = len(patch.content.split("\n"))
                print_colored(f"        内容: {content_lines} 行", "gray")

    for msg in messages:
        if msg.startswith("⚠"):
            print_colored(msg, "yellow")
        elif "✗" in msg or "错误" in msg:
            print_colored(msg, "red")
        else:
            print(msg)

    return 0 if valid else 1


def cmd_extract(args) -> int:
    """Extract FIUP blocks from mixed text file."""
    input_path = Path(args.input_file)
    if not input_path.exists():
        print_colored(f"错误: 文件不存在: {input_path}", "red")
        return 1

    text = input_path.read_text(encoding="utf-8")
    blocks = FIUPParser.extract_blocks(text)

    if not blocks:
        print_colored("未找到 FIUP 补丁块", "yellow")
        print_colored("提示: v3.0 格式使用 <<<FIUP>>> 和 <<<END>>> 标记", "gray")
        return 1

    print_colored(f"提取到 {len(blocks)} 个补丁块", "green")

    if args.output:
        output_path = Path(args.output)
        output_path.write_text("\n\n".join(blocks), encoding="utf-8")
        print_colored(f"已保存至: {output_path}", "blue")
    else:
        print("\n" + "=" * 50 + "\n")
        print("\n\n".join(blocks))

    return 0


def cmd_undo(args) -> int:
    """Restore files from latest backup."""
    target_dir = Path(args.target).resolve()
    if not target_dir.exists():
        print_colored(f"错误: 目标路径不存在: {target_dir}", "red")
        return 1

    if target_dir.is_file():
        target_dir = target_dir.parent

    backups = sorted(target_dir.glob(".fiup_backup_*"), reverse=True)
    if not backups:
        print_colored("未找到备份目录", "yellow")
        return 1

    if args.list:
        print_colored("可用备份:", "cyan")
        for i, backup in enumerate(backups[:10]):
            files = list(backup.rglob("*"))
            file_count = len([file for file in files if file.is_file()])
            print(f"  {i + 1}. {backup.name} ({file_count} 个文件)")
        return 0

    backup_dir = backups[0]
    if args.backup_name:
        matching = [backup for backup in backups if args.backup_name in backup.name]
        if not matching:
            print_colored(f"未找到匹配的备份: {args.backup_name}", "red")
            return 1
        backup_dir = matching[0]

    print_colored(f"从备份恢复: {backup_dir.name}", "cyan")

    restored = 0
    for backup_file in backup_dir.rglob("*"):
        if backup_file.is_file():
            rel_path = backup_file.relative_to(backup_dir)
            target_file = target_dir / rel_path

            if args.dry_run:
                print(f"  [预览] {rel_path}")
            else:
                target_file.parent.mkdir(parents=True, exist_ok=True)
                target_file.write_bytes(backup_file.read_bytes())
                print(f"  ✓ {rel_path}")
            restored += 1

    status = "[预览] " if args.dry_run else ""
    print_colored(f"\n{status}恢复了 {restored} 个文件", "green")
    return 0


def cmd_diff(args) -> int:
    """Show textual diff between two files."""
    file1 = Path(args.file1)
    file2 = Path(args.file2)

    if not file1.exists():
        print_colored(f"错误: 文件不存在: {file1}", "red")
        return 1
    if not file2.exists():
        print_colored(f"错误: 文件不存在: {file2}", "red")
        return 1

    text1 = file1.read_text(encoding="utf-8")
    text2 = file2.read_text(encoding="utf-8")

    print_diff(text1, text2, file1.name)
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(
        prog="fiup",
        description="FIUP Tool v3.0 - 文件增量更新协议工具",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
快捷用法:
  fiup -t ./file.py                   从stdin应用补丁
  fiup -c -t ./project                从剪贴板应用
  fiup preview patch.fiup -t .        预览变更
  fiup undo -t ./project              恢复备份
  fiup undo -t ./project --list       列出所有备份

示例:
  cat response.txt | fiup -t ./src
  fiup apply patch.fiup -t ./project -v
  fiup extract chat.md -o patches.fiup

v3.0 格式:
  - 使用 ```fiup 代码块包裹以保留缩进
  - 操作: REPLACE, INSERT_AFTER, INSERT_BEFORE, DELETE, CREATE
        """,
    )

    parser.add_argument("--version", "-V", action="version", version=f"%(prog)s {__version__}")
    parser.add_argument("--target", "-t", help="目标目录或文件")
    parser.add_argument("--clipboard", "-c", action="store_true", help="从剪贴板读取")
    parser.add_argument("--dry-run", "-n", action="store_true", help="预览模式")
    parser.add_argument("--verbose", "-v", action="store_true", help="显示详细差异")
    parser.add_argument("--strict", "-s", action="store_true", help="严格模式（禁用模糊匹配）")
    parser.add_argument("--interactive", "-i", action="store_true", help="交互式确认模糊匹配")
    parser.add_argument("--backup", "-b", action="store_true", default=True, help="备份原文件")
    parser.add_argument("--no-backup", action="store_false", dest="backup", help="不备份")

    subparsers = parser.add_subparsers(dest="command", help="命令")

    apply_p = subparsers.add_parser("apply", help="应用补丁")
    apply_p.add_argument("patch_file", nargs="?", default="-", help="补丁文件（- 表示stdin）")
    apply_p.add_argument("--target", "-t", required=True, help="目标目录或文件")
    apply_p.add_argument("--backup", "-b", action="store_true", default=True)
    apply_p.add_argument("--no-backup", action="store_false", dest="backup")
    apply_p.add_argument("--dry-run", "-n", action="store_true")
    apply_p.add_argument("--verbose", "-v", action="store_true")
    apply_p.add_argument("--strict", "-s", action="store_true")
    apply_p.add_argument("--interactive", "-i", action="store_true")
    apply_p.add_argument("--clipboard", "-c", action="store_true")

    preview_p = subparsers.add_parser("preview", help="预览变更（等同于 apply --dry-run -v）")
    preview_p.add_argument("patch_file", nargs="?", default="-")
    preview_p.add_argument("--target", "-t", required=True)
    preview_p.add_argument("--strict", "-s", action="store_true")
    preview_p.add_argument("--interactive", "-i", action="store_true")
    preview_p.add_argument("--clipboard", "-c", action="store_true")

    validate_p = subparsers.add_parser("validate", help="验证补丁格式")
    validate_p.add_argument("patch_file", help="补丁文件")

    extract_p = subparsers.add_parser("extract", help="从文件中提取FIUP块")
    extract_p.add_argument("input_file", help="输入文件（如AI对话记录）")
    extract_p.add_argument("--output", "-o", help="输出文件")

    undo_p = subparsers.add_parser("undo", help="从备份恢复")
    undo_p.add_argument("--target", "-t", required=True, help="目标目录")
    undo_p.add_argument("--list", "-l", action="store_true", help="列出所有备份")
    undo_p.add_argument("--backup-name", help="指定备份名称")
    undo_p.add_argument("--dry-run", "-n", action="store_true")

    diff_p = subparsers.add_parser("diff", help="比较两个文件")
    diff_p.add_argument("file1", help="原始文件")
    diff_p.add_argument("file2", help="修改后文件")

    args = parser.parse_args()

    if args.command is None and args.target:
        args.command = "apply"
        args.patch_file = "-"
        return cmd_apply(args)

    if args.command == "apply":
        return cmd_apply(args)
    if args.command == "preview":
        return cmd_preview(args)
    if args.command == "validate":
        return cmd_validate(args)
    if args.command == "extract":
        return cmd_extract(args)
    if args.command == "undo":
        return cmd_undo(args)
    if args.command == "diff":
        return cmd_diff(args)

    parser.print_help()
    return 0
