---
id: c0de0003-0000-4000-8000-000000000004
topicId: c0de0001-0000-4000-8000-000000000001
subtopicId: c0de0002-0000-4000-8000-000000000002
title: "Valid Palindrome"
slug: valid-palindrome
difficulty: easy
tags: ["strings","two-pointers"]
createdAt: "2026-12-09T00:00:00Z"
updatedAt: "2026-12-09T00:00:00Z"
examples:
  - input: "s = \"Top spot!\""
    output: "true"
  - input: "s = \"A-2-b\""
    output: "false"
constraints:
  - "0 ≤ s.length ≤ 100,000"
  - "The string contains printable ASCII."
solutions:
  - id: c0de0004-0000-4000-8000-000000000010
    language: javascript
    explanation: "Advance two pointers inward. Skip punctuation and compare the next retained characters after folding case."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      function validPalindrome(s) {
        const alphanumeric = /[a-z0-9]/i;
        let left = 0, right = s.length - 1;
        while (left < right) {
          if (!alphanumeric.test(s[left])) left++;
          else if (!alphanumeric.test(s[right])) right--;
          else if (s[left++].toLowerCase() !== s[right--].toLowerCase()) return false;
        }
        return true;
      }
  - id: c0de0004-0000-4000-8000-000000000011
    language: python
    explanation: "Advance two pointers inward. Skip punctuation and compare the next retained characters after folding case."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      def valid_palindrome(s):
          left, right = 0, len(s) - 1
          while left < right:
              if not s[left].isalnum():
                  left += 1
              elif not s[right].isalnum():
                  right -= 1
              else:
                  if s[left].lower() != s[right].lower():
                      return False
                  left += 1
                  right -= 1
          return True
  - id: c0de0004-0000-4000-8000-000000000012
    language: java
    explanation: "Advance two pointers inward. Skip punctuation and compare the next retained characters after folding case."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      static boolean validPalindrome(String s) {
          int left = 0, right = s.length() - 1;
          while (left < right) {
              if (!Character.isLetterOrDigit(s.charAt(left))) left++;
              else if (!Character.isLetterOrDigit(s.charAt(right))) right--;
              else if (Character.toLowerCase(s.charAt(left++))
                      != Character.toLowerCase(s.charAt(right--))) return false;
          }
          return true;
      }
---

A label can contain symbols and spaces. Keep only ASCII letters and digits and ignore letter case. Return whether the remaining sequence reads the same in both directions. An empty remaining sequence qualifies.
