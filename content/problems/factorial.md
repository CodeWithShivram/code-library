---
id: c0de0003-0000-4000-8000-000000000012
topicId: c0de0001-0000-4000-8000-000000000002
subtopicId: c0de0002-0000-4000-8000-000000000008
title: "Factorial"
slug: factorial
difficulty: easy
tags: ["math","recursion"]
createdAt: "2026-12-09T00:00:00Z"
updatedAt: "2026-12-09T00:00:00Z"
examples:
  - input: "n = 5"
    output: "120"
  - input: "n = 0"
    output: "1"
constraints:
  - "n is an integer from 0 to 18."
  - "Return the exact integer. JavaScript returns a BigInt."
solutions:
  - id: c0de0004-0000-4000-8000-000000000034
    language: javascript
    explanation: "Fix the first token in n possible ways, then count arrangements of the remaining n − 1 tokens. Stop at zero or one, where there is one arrangement."
    timeComplexity: "O(n) multiplications"
    spaceComplexity: "O(n) call-stack space"
    sourceCode: |
      function factorial(n) {
        if (n <= 1) return 1n;
        return BigInt(n) * factorial(n - 1);
      }
  - id: c0de0004-0000-4000-8000-000000000035
    language: python
    explanation: "Fix the first token in n possible ways, then count arrangements of the remaining n − 1 tokens. Stop at zero or one, where there is one arrangement."
    timeComplexity: "O(n) multiplications"
    spaceComplexity: "O(n) call-stack space"
    sourceCode: |
      def factorial(n):
          if n <= 1:
              return 1
          return n * factorial(n - 1)
  - id: c0de0004-0000-4000-8000-000000000036
    language: java
    explanation: "Fix the first token in n possible ways, then count arrangements of the remaining n − 1 tokens. Stop at zero or one, where there is one arrangement."
    timeComplexity: "O(n) multiplications"
    spaceComplexity: "O(n) call-stack space"
    sourceCode: |
      static long factorial(int n) {
          if (n <= 1) return 1L;
          return n * factorial(n - 1);
      }
---

Return the number of ways to line up `n` distinct tokens. This is the product of all positive integers up to `n`. With zero tokens there is one arrangement, the empty lineup.
