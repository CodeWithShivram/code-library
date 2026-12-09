---
id: c0de0003-0000-4000-8000-000000000005
topicId: c0de0001-0000-4000-8000-000000000001
subtopicId: c0de0002-0000-4000-8000-000000000002
title: "Valid Anagram"
slug: valid-anagram
difficulty: easy
tags: ["strings","frequency-counting"]
createdAt: "2026-12-09T00:00:00Z"
updatedAt: "2026-12-09T00:00:00Z"
examples:
  - input: "a = \"stone\", b = \"tones\""
    output: "true"
  - input: "a = \"meet\", b = \"melt\""
    output: "false"
constraints:
  - "0 ≤ a.length, b.length ≤ 100,000"
  - "Both strings contain only lowercase English letters."
solutions:
  - id: c0de0004-0000-4000-8000-000000000013
    language: javascript
    explanation: "After checking equal lengths, increment a bucket for each letter in the first string and decrement one for each letter in the second. Every bucket must finish at zero."
    timeComplexity: "O(n + m)"
    spaceComplexity: "O(1)"
    sourceCode: |
      function validAnagram(a, b) {
        if (a.length !== b.length) return false;
        const counts = Array(26).fill(0);
        for (let i = 0; i < a.length; i++) {
          counts[a.charCodeAt(i) - 97]++;
          counts[b.charCodeAt(i) - 97]--;
        }
        return counts.every(count => count === 0);
      }
  - id: c0de0004-0000-4000-8000-000000000014
    language: python
    explanation: "After checking equal lengths, increment a bucket for each letter in the first string and decrement one for each letter in the second. Every bucket must finish at zero."
    timeComplexity: "O(n + m)"
    spaceComplexity: "O(1)"
    sourceCode: |
      def valid_anagram(a, b):
          if len(a) != len(b):
              return False
          counts = [0] * 26
          for first, second in zip(a, b):
              counts[ord(first) - ord("a")] += 1
              counts[ord(second) - ord("a")] -= 1
          return all(count == 0 for count in counts)
  - id: c0de0004-0000-4000-8000-000000000015
    language: java
    explanation: "After checking equal lengths, increment a bucket for each letter in the first string and decrement one for each letter in the second. Every bucket must finish at zero."
    timeComplexity: "O(n + m)"
    spaceComplexity: "O(1)"
    sourceCode: |
      static boolean validAnagram(String a, String b) {
          if (a.length() != b.length()) return false;
          int[] counts = new int[26];
          for (int i = 0; i < a.length(); i++) {
              counts[a.charAt(i) - 'a']++;
              counts[b.charAt(i) - 'a']--;
          }
          for (int count : counts) {
              if (count != 0) return false;
          }
          return true;
      }
---

Two boxes contain lowercase letter tiles. Given labels `a` and `b` for their contents, decide whether the second box can form the first label using every tile exactly once.
