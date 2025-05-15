"""Core data models used by parser, matcher, and applier."""

from dataclasses import dataclass
from enum import Enum


class Operation(Enum):
    REPLACE = "REPLACE"
    INSERT_AFTER = "INSERT_AFTER"
    INSERT_BEFORE = "INSERT_BEFORE"
    DELETE = "DELETE"
    CREATE = "CREATE"


class MatchResult(Enum):
    EXACT = "exact"
    FUZZY = "fuzzy"
    NOT_FOUND = "not_found"
    MULTIPLE = "multiple"


@dataclass
class Patch:
    """Single FIUP patch block."""

    file: str
    operation: Operation
    anchor: str
    content: str = ""
    line_number: int = 0
    raw: str = ""


@dataclass
class ApplyResult:
    """Result for applying one patch."""

    success: bool
    patch: Patch
    match_result: MatchResult
    message: str
    match_position: int = -1
    match_line: int = -1
    original_text: str = ""
    new_text: str = ""
    similar_candidates: list | None = None

    def __post_init__(self) -> None:
        if self.similar_candidates is None:
            self.similar_candidates = []

