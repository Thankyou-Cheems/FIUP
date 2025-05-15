"""Text matching utilities for locating patch anchors."""

import difflib

from .models import MatchResult


class TextMatcher:
    """Text matcher that supports exact and fuzzy anchor matching."""

    @staticmethod
    def normalize_whitespace(text: str) -> str:
        """Normalize line endings and trim trailing spaces."""
        lines = text.replace("\r\n", "\n").replace("\r", "\n").split("\n")
        return "\n".join(line.rstrip() for line in lines)

    @classmethod
    def find_anchor(
        cls,
        content: str,
        anchor: str,
        fuzzy_threshold: float = 0.85,
        strict: bool = False,
    ) -> tuple[MatchResult, int, int, list]:
        """
        Locate anchor in content.

        Returns (match_type, start_pos, end_pos, similar_candidates).
        """
        norm_content = cls.normalize_whitespace(content)
        norm_anchor = cls.normalize_whitespace(anchor)
        similar_candidates = []

        pos = norm_content.find(norm_anchor)
        if pos != -1:
            second_pos = norm_content.find(norm_anchor, pos + 1)
            if second_pos != -1:
                return MatchResult.MULTIPLE, pos, pos + len(norm_anchor), []

            original_pos = cls._map_position_to_original(content, norm_content, pos)
            original_end = cls._map_position_to_original(
                content, norm_content, pos + len(norm_anchor)
            )
            return MatchResult.EXACT, original_pos, original_end, []

        if strict:
            similar_candidates = cls._find_similar_fragments(
                norm_content, norm_anchor, top_k=3
            )
            return MatchResult.NOT_FOUND, -1, -1, similar_candidates

        content_lines = norm_content.split("\n")
        anchor_lines = norm_anchor.split("\n")

        best_ratio = 0.0
        best_start_line = -1
        candidates = []

        for i in range(len(content_lines) - len(anchor_lines) + 1):
            candidate = "\n".join(content_lines[i : i + len(anchor_lines)])
            ratio = difflib.SequenceMatcher(None, candidate, norm_anchor).ratio()

            if ratio > 0.6:
                candidates.append((ratio, i, candidate))

            if ratio > best_ratio:
                best_ratio = ratio
                best_start_line = i

        candidates.sort(reverse=True, key=lambda item: item[0])
        similar_candidates = [(c[0], c[2], c[1] + 1) for c in candidates[:3]]

        if best_ratio >= fuzzy_threshold:
            start_pos = sum(len(line) + 1 for line in content_lines[:best_start_line])
            end_pos = (
                start_pos
                + sum(
                    len(line) + 1
                    for line in content_lines[
                        best_start_line : best_start_line + len(anchor_lines)
                    ]
                )
                - 1
            )
            return MatchResult.FUZZY, start_pos, end_pos, similar_candidates

        return MatchResult.NOT_FOUND, -1, -1, similar_candidates

    @classmethod
    def _find_similar_fragments(cls, content: str, anchor: str, top_k: int = 3) -> list:
        """Find fragments similar to anchor."""
        content_lines = content.split("\n")
        anchor_lines = anchor.split("\n")
        anchor_len = len(anchor_lines)

        candidates = []
        for i in range(len(content_lines) - anchor_len + 1):
            candidate = "\n".join(content_lines[i : i + anchor_len])
            ratio = difflib.SequenceMatcher(None, candidate, anchor).ratio()
            if ratio > 0.4:
                candidates.append((ratio, candidate, i + 1))

        candidates.sort(reverse=True, key=lambda item: item[0])
        return candidates[:top_k]

    @staticmethod
    def _map_position_to_original(original: str, normalized: str, norm_pos: int) -> int:
        """Map position from normalized content to original content."""
        if len(original) == len(normalized):
            return norm_pos

        orig_idx = 0
        norm_idx = 0

        while norm_idx < norm_pos and orig_idx < len(original):
            if original[orig_idx] == normalized[norm_idx]:
                orig_idx += 1
                norm_idx += 1
            elif original[orig_idx] in " \t" and (
                norm_idx >= len(normalized) or normalized[norm_idx] == "\n"
            ):
                orig_idx += 1
            elif original[orig_idx] == "\r":
                orig_idx += 1
            else:
                orig_idx += 1
                norm_idx += 1

        return orig_idx

    @staticmethod
    def get_line_number(content: str, position: int) -> int:
        """Get line number at a given string position."""
        return content[:position].count("\n") + 1

