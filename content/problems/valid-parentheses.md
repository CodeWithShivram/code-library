---
id: c0de0003-0000-4000-8000-000000000009
topicId: c0de0001-0000-4000-8000-000000000001
subtopicId: c0de0002-0000-4000-8000-000000000005
title: "Valid Parentheses"
slug: valid-parentheses
difficulty: easy
tags: ["strings","stacks"]
createdAt: "2026-12-09T00:00:00Z"
updatedAt: "2026-12-09T00:00:00Z"
examples:
  - input: "s = \"{[()]}()\""
    output: "true"
  - input: "s = \"([)]\""
    output: "false"
constraints:
  - "0 ≤ s.length ≤ 100,000"
  - "The only characters are (, ), [, ], {, and }."
solutions:
  - id: c0de0004-0000-4000-8000-000000000025
    language: javascript
    explanation: "For an opener, push its expected closer onto a stack. Each closer must match the top and remove it. At the end the stack must be empty."
    timeComplexity: "O(n)"
    spaceComplexity: "O(n)"
    sourceCode: |
      function validParentheses(s) {
        const closing = { '(': ')', '[': ']', '{': '}' };
        const expected = [];
        for (const bracket of s) {
          if (bracket in closing) expected.push(closing[bracket]);
          else if (expected.pop() !== bracket) return false;
        }
        return expected.length === 0;
      }
  - id: c0de0004-0000-4000-8000-000000000026
    language: python
    explanation: "For an opener, push its expected closer onto a stack. Each closer must match the top and remove it. At the end the stack must be empty."
    timeComplexity: "O(n)"
    spaceComplexity: "O(n)"
    sourceCode: |
      def valid_parentheses(s):
          closing = {"(": ")", "[": "]", "{": "}"}
          expected = []
          for bracket in s:
              if bracket in closing:
                  expected.append(closing[bracket])
              elif not expected or expected.pop() != bracket:
                  return False
          return not expected
  - id: c0de0004-0000-4000-8000-000000000027
    language: java
    explanation: "For an opener, push its expected closer onto a stack. Each closer must match the top and remove it. At the end the stack must be empty."
    timeComplexity: "O(n)"
    spaceComplexity: "O(n)"
    sourceCode: |
      static boolean validParentheses(String s) {
          var expected = new java.util.ArrayDeque<Character>();
          for (int i = 0; i < s.length(); i++) {
              char bracket = s.charAt(i);
              switch (bracket) {
                  case '(' -> expected.push(')');
                  case '[' -> expected.push(']');
                  case '{' -> expected.push('}');
                  default -> {
                      if (expected.isEmpty() || expected.pop() != bracket) return false;
                  }
              }
          }
          return expected.isEmpty();
      }
---

A drawing tool stores only brackets. Determine whether every opening bracket has a closing bracket of the same kind and all pairs are properly nested. The empty string is valid.
