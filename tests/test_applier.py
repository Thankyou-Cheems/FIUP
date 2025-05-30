import tempfile
import unittest
from pathlib import Path

from fiup_core.applier import FIUPApplier
from fiup_core.models import MatchResult, Operation, Patch


class FIUPApplierTest(unittest.TestCase):
    def test_replace_patch_applies(self) -> None:
        with tempfile.TemporaryDirectory() as tmp_dir:
            target = Path(tmp_dir)
            file_path = target / "main.py"
            file_path.write_text("def hi():\n    return 1\n", encoding="utf-8")

            patch = Patch(
                file="main.py",
                operation=Operation.REPLACE,
                anchor="def hi():\n    return 1",
                content="def hi(name):\n    return name",
            )

            results = FIUPApplier(target_dir=target, backup=False).apply_all([patch])
            self.assertEqual(len(results), 1)
            self.assertTrue(results[0].success)
            updated = file_path.read_text(encoding="utf-8")
            self.assertIn("def hi(name):", updated)

    def test_create_conflict_in_dry_run(self) -> None:
        with tempfile.TemporaryDirectory() as tmp_dir:
            target = Path(tmp_dir)
            file_path = target / "exists.py"
            file_path.write_text("print('old')\n", encoding="utf-8")

            patch = Patch(
                file="exists.py",
                operation=Operation.CREATE,
                anchor="",
                content="print('new')",
            )

            result = FIUPApplier(target_dir=target, backup=False, dry_run=True).apply_all([patch])[0]
            self.assertFalse(result.success)
            self.assertEqual(result.match_result, MatchResult.MULTIPLE)
            self.assertIn("文件已存在", result.message)

    def test_create_new_file(self) -> None:
        with tempfile.TemporaryDirectory() as tmp_dir:
            target = Path(tmp_dir)
            patch = Patch(
                file="new.py",
                operation=Operation.CREATE,
                anchor="",
                content="print('new')\n",
            )

            result = FIUPApplier(target_dir=target, backup=False).apply_all([patch])[0]
            self.assertTrue(result.success)
            self.assertTrue((target / "new.py").exists())


if __name__ == "__main__":
    unittest.main()

