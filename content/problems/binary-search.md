---
id: c0de0003-0000-4000-8000-000000000010
topicId: c0de0001-0000-4000-8000-000000000002
subtopicId: c0de0002-0000-4000-8000-000000000006
title: "Binary Search"
slug: binary-search
difficulty: easy
tags: ["arrays","binary-search"]
createdAt: "2026-12-09T00:00:00Z"
updatedAt: "2026-12-09T00:00:00Z"
examples:
  - input: "nums = [-6, 1, 5, 11, 24], target = 11"
    output: "3"
  - input: "nums = [2, 7, 9], target = 4"
    output: "-1"
constraints:
  - "0 ≤ nums.length ≤ 100,000"
  - "The integers are strictly increasing."
solutions:
  - id: c0de0004-0000-4000-8000-000000000028
    language: javascript
    explanation: "Compare the midpoint with the target. Keep the half that could still contain the target until a match is found or the search interval is empty."
    timeComplexity: "O(log n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      function binarySearch(nums, target) {
        let left = 0;
        let right = nums.length - 1;
        while (left <= right) {
          const mid = left + Math.floor((right - left) / 2);
          if (nums[mid] === target) return mid;
          if (nums[mid] < target) left = mid + 1;
          else right = mid - 1;
        }
        return -1;
      }
  - id: c0de0004-0000-4000-8000-000000000029
    language: python
    explanation: "Compare the midpoint with the target. Keep the half that could still contain the target until a match is found or the search interval is empty."
    timeComplexity: "O(log n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      def binary_search(nums, target):
          left, right = 0, len(nums) - 1
          while left <= right:
              mid = left + (right - left) // 2
              if nums[mid] == target:
                  return mid
              if nums[mid] < target:
                  left = mid + 1
              else:
                  right = mid - 1
          return -1
  - id: c0de0004-0000-4000-8000-000000000030
    language: java
    explanation: "Compare the midpoint with the target. Keep the half that could still contain the target until a match is found or the search interval is empty."
    timeComplexity: "O(log n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      static int binarySearch(int[] nums, int target) {
          int left = 0, right = nums.length - 1;
          while (left <= right) {
              int mid = left + (right - left) / 2;
              if (nums[mid] == target) return mid;
              if (nums[mid] < target) left = mid + 1;
              else right = mid - 1;
          }
          return -1;
      }
---

A sorted array stores unique integer badge numbers. Find the zero-based index of `target`, or return −1 when the badge number is absent.
