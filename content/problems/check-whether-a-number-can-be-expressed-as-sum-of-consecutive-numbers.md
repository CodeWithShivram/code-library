---
id: 92021dd8-c5e6-4035-8896-cefd393e4fb0
topicId: c0de0001-0000-4000-8000-000000000002
subtopicId: 9a516a8f-6e5c-4604-9564-3ceb6abee31b
slug: check-whether-a-number-can-be-expressed-as-sum-of-consecutive-numbers
title: Check Whether a Number Can Be Expressed as Sum of Consecutive Numbers
difficulty: medium
examples:
  - input: "10"
    output: "true"
    explanation: 10 can be expressed as 1 + 2 + 3 + 4.
  - input: "8"
    output: "false"
    explanation: 8 cannot be expressed as a sum of two or more consecutive positive integers.
constraints:
  - 1 <= N <= 10^9
tags:
  - math
  - number-theory
solutions:
  - id: 2417ae95-8053-4d9f-9aa4-7506c29d9681
    language: javascript
    sourceCode: function isSumOfConsecutive(n) { if (n === 1) { return false; } if ((n & (n - 1)) === 0) { return false; } return true; }
    explanation: A number can be expressed as a sum of two or more consecutive positive integers if and only if it is not a power of 2.
    timeComplexity: O(1)
    spaceComplexity: O(1)
importedAt: 2026-12-19T14:08:14.694Z
createdAt: 2026-12-19T14:07:59.791Z
updatedAt: 2026-12-19T14:07:59.791Z
---
Given a number N, check if it can be represented as the sum of two or more consecutive positive integers.