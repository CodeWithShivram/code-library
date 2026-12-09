---
id: c0de0003-0000-4000-8000-000000000002
topicId: c0de0001-0000-4000-8000-000000000001
subtopicId: c0de0002-0000-4000-8000-000000000001
title: "Maximum Subarray"
slug: maximum-subarray
difficulty: medium
tags: ["arrays","dynamic-programming"]
createdAt: "2026-12-09T00:00:00Z"
updatedAt: "2026-12-09T00:00:00Z"
examples:
  - input: "nums = [3, -5, 4, 2, -1]"
    output: "6"
  - input: "nums = [-8, -2, -5]"
    output: "-2"
constraints:
  - "1 ≤ nums.length ≤ 100,000"
  - "Each value is an integer from −10,000 to 10,000."
solutions:
  - id: c0de0004-0000-4000-8000-000000000004
    language: javascript
    explanation: "The best stretch ending here either extends the previous ending or starts at the current value. Keep the largest total seen across all endings."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      function maximumSubarray(nums) {
        let ending = nums[0];
        let best = ending;
        for (let i = 1; i < nums.length; i++) {
          ending = Math.max(nums[i], ending + nums[i]);
          best = Math.max(best, ending);
        }
        return best;
      }
  - id: c0de0004-0000-4000-8000-000000000005
    language: python
    explanation: "The best stretch ending here either extends the previous ending or starts at the current value. Keep the largest total seen across all endings."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      def maximum_subarray(nums):
          ending = best = nums[0]
          for i in range(1, len(nums)):
              ending = max(nums[i], ending + nums[i])
              best = max(best, ending)
          return best
  - id: c0de0004-0000-4000-8000-000000000006
    language: java
    explanation: "The best stretch ending here either extends the previous ending or starts at the current value. Keep the largest total seen across all endings."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      static int maximumSubarray(int[] nums) {
          int ending = nums[0], best = ending;
          for (int i = 1; i < nums.length; i++) {
              ending = Math.max(nums[i], ending + nums[i]);
              best = Math.max(best, ending);
          }
          return best;
      }
---

A row of meters records signed changes in energy. Choose a nonempty contiguous stretch. Return the largest total change you can obtain.
