import unittest
from unittest import mock

from fiup_core.output import _safe_stdout_text


class _FakeStdout:
    def __init__(self, encoding: str):
        self.encoding = encoding


class OutputTest(unittest.TestCase):
    def test_safe_stdout_text_replaces_unencodable_chars(self) -> None:
        with mock.patch("fiup_core.output.sys.stdout", _FakeStdout("ascii")):
            rendered = _safe_stdout_text("✓ ok")
        self.assertNotIn("✓", rendered)
        self.assertTrue(rendered)


if __name__ == "__main__":
    unittest.main()

