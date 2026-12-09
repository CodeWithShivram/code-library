---
id: c0de0003-0000-4000-8000-000000000001
topicId: c0de0001-0000-4000-8000-000000000001
subtopicId: c0de0002-0000-4000-8000-000000000001
title: "Two Sum"
slug: two-sum
difficulty: easy
tags: ["arrays","hashing"]
createdAt: "2026-12-09T00:00:00Z"
updatedAt: "2026-12-09T00:00:00Z"
examples:
  - input: "nums = [8, 1, 6, 4], target = 9"
    output: "[0, 1]"
  - input: "nums = [4, 4, 9], target = 8"
    output: "[0, 1]"
constraints:
  - "2 ≤ nums.length ≤ 10,000"
  - "Values and target are integers from −1,000,000,000 to 1,000,000,000."
solutions:
  - id: c0de0004-0000-4000-8000-000000000001
    language: javascript
    explanation: "Look for the current value's complement in a map of earlier positions. Insert the current value after checking so a tile cannot pair with itself."
    timeComplexity: "O(n) expected"
    spaceComplexity: "O(n)"
    sourceCode: |
      function twoSum(nums, target) {
        const seen = new Map();
        for (let i = 0; i < nums.length; i++) {
          const complement = target - nums[i];
          if (seen.has(complement)) return [seen.get(complement), i];
          seen.set(nums[i], i);
        }
        return [];
      }
  - id: c0de0004-0000-4000-8000-000000000002
    language: python
    explanation: "Look for the current value's complement in a map of earlier positions. Insert the current value after checking so a tile cannot pair with itself."
    timeComplexity: "O(n) expected"
    spaceComplexity: "O(n)"
    sourceCode: |
      def two_sum(nums, target):
          seen = {}
          for i, value in enumerate(nums):
              complement = target - value
              if complement in seen:
                  return [seen[complement], i]
              seen[value] = i
          return []
  - id: c0de0004-0000-4000-8000-000000000003
    language: java
    explanation: "Look for the current value's complement in a map of earlier positions. Insert the current value after checking so a tile cannot pair with itself."
    timeComplexity: "O(n) expected"
    spaceComplexity: "O(n)"
    sourceCode: |
      static int[] twoSum(int[] nums, int target) {
          var seen = new java.util.HashMap<Integer, Integer>();
          for (int i = 0; i < nums.length; i++) {
              Integer earlier = seen.get(target - nums[i]);
              if (earlier != null) return new int[] {earlier, i};
              seen.put(nums[i], i);
          }
          return new int[0];
      }
---

A row of numbered tiles holds integer values. Return the two distinct zero-based positions whose values add to `target`, in either order. Exactly one pair of positions works.
