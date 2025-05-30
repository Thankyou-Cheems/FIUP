import unittest

from fiup_core.matcher import TextMatcher
from fiup_core.models import MatchResult


class TextMatcherTest(unittest.TestCase):
    def test_find_anchor_exact(self) -> None:
        content = "a\nb\nc\n"
        anchor = "b\nc"
        result, start, end, _ = TextMatcher.find_anchor(content, anchor)
        self.assertEqual(result, MatchResult.EXACT)
        self.assertEqual(content[start:end], "b\nc")

    def test_find_anchor_multiple(self) -> None:
        content = "x\na\nx\na\n"
        anchor = "x\na"
        result, _, _, _ = TextMatcher.find_anchor(content, anchor)
        self.assertEqual(result, MatchResult.MULTIPLE)

    def test_find_anchor_fuzzy(self) -> None:
        content = "def hello():\n    print('hello')\n    return 1\n"
        anchor = "def hello():\n    print(\"hello\")\n    return 1\n"
        result, _, _, candidates = TextMatcher.find_anchor(content, anchor, strict=False)
        self.assertIn(result, (MatchResult.FUZZY, MatchResult.EXACT))
        self.assertGreaterEqual(len(candidates), 0)


if __name__ == "__main__":
    unittest.main()

