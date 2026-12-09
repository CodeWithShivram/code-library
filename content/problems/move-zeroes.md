---
id: c0de0003-0000-4000-8000-000000000003
topicId: c0de0001-0000-4000-8000-000000000001
subtopicId: c0de0002-0000-4000-8000-000000000001
title: "Move Zeroes"
slug: move-zeroes
difficulty: easy
tags: ["arrays","two-pointers"]
createdAt: "2026-12-09T00:00:00Z"
updatedAt: "2026-12-09T00:00:00Z"
examples:
  - input: "nums = [0, 5, 0, -4, 2]"
    output: "[5, -4, 2, 0, 0]"
  - input: "nums = [0, 0]"
    output: "[0, 0]"
constraints:
  - "0 ≤ nums.length ≤ 100,000"
  - "Each element is a signed 32-bit integer."
  - "Modify the input array in place."
solutions:
  - id: c0de0004-0000-4000-8000-000000000007
    language: javascript
    explanation: "Copy nonzero values to a moving write position. The write position never overtakes the scan. Fill the remaining slots with zero."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      function moveZeroes(nums) {
        let write = 0;
        for (const value of nums) {
          if (value !== 0) nums[write++] = value;
        }
        while (write < nums.length) nums[write++] = 0;
      }
  - id: c0de0004-0000-4000-8000-000000000008
    language: python
    explanation: "Copy nonzero values to a moving write position. The write position never overtakes the scan. Fill the remaining slots with zero."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      def move_zeroes(nums):
          write = 0
          for value in nums:
              if value != 0:
                  nums[write] = value
                  write += 1
          for i in range(write, len(nums)):
              nums[i] = 0
  - id: c0de0004-0000-4000-8000-000000000009
    language: java
    explanation: "Copy nonzero values to a moving write position. The write position never overtakes the scan. Fill the remaining slots with zero."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      static void moveZeroes(int[] nums) {
          int write = 0;
          for (int value : nums) {
              if (value != 0) nums[write++] = value;
          }
          while (write < nums.length) nums[write++] = 0;
      }
---

Zero marks an empty slot in an array. Move all empty slots to the end of that same array, keeping the nonzero values in their original relative order. The output shows the modified array.
