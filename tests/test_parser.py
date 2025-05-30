import unittest

from fiup_core.models import Operation
from fiup_core.parser import FIUPParser


class FIUPParserTest(unittest.TestCase):
    def test_parse_replace_block(self) -> None:
        text = """```fiup
<<<FIUP>>>
[FILE]: src/main.py
[OP]: REPLACE
[ANCHOR]
def hello():
    return "hi"
[CONTENT]
def hello(name: str):
    return f"hi {name}"
<<<END>>>
```"""

        patches = FIUPParser.parse(text)
        self.assertEqual(len(patches), 1)
        patch = patches[0]
        self.assertEqual(patch.file, "src/main.py")
        self.assertEqual(patch.operation, Operation.REPLACE)
        self.assertIn("def hello()", patch.anchor)
        self.assertIn("def hello(name: str)", patch.content)

    def test_validate_missing_markers(self) -> None:
        valid, messages = FIUPParser.validate("<<<FIUP>>>\n[FILE]: a.py\n<<<END>>>")
        self.assertFalse(valid)
        joined = "\n".join(messages)
        self.assertIn("[OP]", joined)

    def test_extract_blocks(self) -> None:
        text = """hello
```fiup
<<<FIUP>>>
[FILE]: a.py
[OP]: CREATE
[CONTENT]
print("ok")
<<<END>>>
```
tail"""
        blocks = FIUPParser.extract_blocks(text)
        self.assertEqual(len(blocks), 1)
        self.assertIn("[OP]: CREATE", blocks[0])


if __name__ == "__main__":
    unittest.main()

