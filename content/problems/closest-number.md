---
id: 9a5b0195-0e14-4224-965a-fb3a737eef8e
topicId: c0de0001-0000-4000-8000-000000000002
subtopicId: 9a516a8f-6e5c-4604-9564-3ceb6abee31b
slug: closest-number
title: Closest Number
difficulty: easy
examples:
  - input: n = 13, m = 4
    output: "12"
    explanation: The multiples of 4 near 13 are 12 and 16. 12 is closer to 13.
constraints:
  - -1000 <= n <= 1000
  - -1000 <= m <= 1000
  - m != 0
tags:
  - math
  - arithmetic
solutions:
  - id: 9182b7d2-f521-4708-8823-aee46ce0c88f
    language: javascript
    sourceCode: |-
      function closest(n,m){
          return Math.floor(n/m)*m;
      }
      console.log(closest(13,4))
    explanation: Divide n by m, take the floor, and multiply back by m to find the largest multiple of m less than or equal to n.
    timeComplexity: O(1)
    spaceComplexity: O(1)
importedAt: 2026-12-19T13:35:39.202Z
createdAt: 2026-12-19T13:35:18.726Z
updatedAt: 2026-12-19T13:35:18.726Z
---
Given two integers n and m, find the number closest to n that is divisible by m. If there are more than one such number, then output the one having maximum absolute value.