---
id: 6aca4f36-ae1f-41fe-9d21-2d64bf88d8c4
topicId: c0de0001-0000-4000-8000-000000000002
subtopicId: c0de0002-0000-4000-8000-000000000008
slug: greatest-common-divisor
title: Greatest Common Divisor
difficulty: easy
examples:
  - input: a = 28, b = 20
    output: "4"
    explanation: The greatest common divisor of 28 and 20 is 4.
constraints:
  - a >= 0
  - b >= 0
tags:
  - math
  - recursion
  - euclidean-algorithm
solutions:
  - id: 246903db-09e1-4c69-8b80-113a0f0d8922
    language: javascript
    sourceCode: |-
      function gcd(a, b) {
          console.log(a, b);
          return b == 0 ? a : gcd(b, a % b);
      }
    explanation: The function recursively applies the Euclidean algorithm where gcd(a, b) is equal to gcd(b, a % b) until b becomes 0.
    timeComplexity: O(log(min(a, b)))
    spaceComplexity: O(log(min(a, b)))
importedAt: 2026-12-19T15:20:00.608Z
createdAt: 2026-12-19T15:19:50.565Z
updatedAt: 2026-12-19T15:19:50.565Z
---
Write a function to compute the greatest common divisor (GCD) of two numbers using the Euclidean algorithm.