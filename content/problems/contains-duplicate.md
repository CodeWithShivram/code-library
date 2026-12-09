---
id: 796a1eae-9bfb-45c1-b523-3e04795795c0
topicId: c0de0001-0000-4000-8000-000000000001
subtopicId: c0de0002-0000-4000-8000-000000000001
slug: contains-duplicate
title: Contains Duplicate
difficulty: easy
examples:
  - input: nums = [1, 2, 3, 4]
    output: "false"
  - input: nums = [1, 2, 3, 1]
    output: "true"
constraints:
  - NA
tags: []
solutions:
  - id: 6739a96c-6318-4bf9-93af-b1dff572260d
    language: javascript
    sourceCode: |-
      function containsDuplicate(nums) {
          return new Set(nums).size !== nums.length;
      }
    explanation: A Set stores only unique values. If its size is smaller than the original array length, a duplicate exists.
    timeComplexity: O(n)
    spaceComplexity: O(n)
createdAt: 2026-12-09T13:02:58.975Z
updatedAt: 2026-12-09T13:12:33.670Z
---
Given an integer array nums, return true if any value appears at least twice in the array, and return false otherwise.