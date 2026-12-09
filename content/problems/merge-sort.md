---
id: c0de0003-0000-4000-8000-000000000011
topicId: c0de0001-0000-4000-8000-000000000002
subtopicId: c0de0002-0000-4000-8000-000000000007
title: "Merge Sort"
slug: merge-sort
difficulty: medium
tags: ["arrays","sorting","divide-and-conquer"]
createdAt: "2026-12-09T00:00:00Z"
updatedAt: "2026-12-09T00:00:00Z"
examples:
  - input: "nums = [9, -1, 9, 3]"
    output: "[-1, 3, 9, 9]"
  - input: "nums = []"
    output: "[]"
constraints:
  - "0 ≤ nums.length ≤ 100,000"
  - "Values are signed 32-bit integers."
solutions:
  - id: c0de0004-0000-4000-8000-000000000031
    language: javascript
    explanation: "Split into halves until each run has at most one element. Merge sorted halves by taking the smaller head, choosing the left head on ties."
    timeComplexity: "O(n log n)"
    spaceComplexity: "O(n) peak auxiliary space"
    sourceCode: |
      function mergeSort(nums) {
        if (nums.length < 2) return nums.slice();
        const mid = Math.floor(nums.length / 2);
        const left = mergeSort(nums.slice(0, mid));
        const right = mergeSort(nums.slice(mid));
        const merged = [];
        let i = 0, j = 0;
        while (i < left.length && j < right.length) {
          if (left[i] <= right[j]) merged.push(left[i++]);
          else merged.push(right[j++]);
        }
        return merged.concat(left.slice(i), right.slice(j));
      }
  - id: c0de0004-0000-4000-8000-000000000032
    language: python
    explanation: "Split into halves until each run has at most one element. Merge sorted halves by taking the smaller head, choosing the left head on ties."
    timeComplexity: "O(n log n)"
    spaceComplexity: "O(n) peak auxiliary space"
    sourceCode: |
      def merge_sort(nums):
          if len(nums) < 2:
              return nums[:]
          mid = len(nums) // 2
          left, right = merge_sort(nums[:mid]), merge_sort(nums[mid:])
          merged = []
          i = j = 0
          while i < len(left) and j < len(right):
              if left[i] <= right[j]:
                  merged.append(left[i])
                  i += 1
              else:
                  merged.append(right[j])
                  j += 1
          merged.extend(left[i:])
          merged.extend(right[j:])
          return merged
  - id: c0de0004-0000-4000-8000-000000000033
    language: java
    explanation: "Split into halves until each run has at most one element. Merge sorted halves by taking the smaller head, choosing the left head on ties."
    timeComplexity: "O(n log n)"
    spaceComplexity: "O(n) peak auxiliary space"
    sourceCode: |
      static int[] mergeSort(int[] nums) {
          if (nums.length < 2) return nums.clone();
          int mid = nums.length / 2;
          int[] left = mergeSort(java.util.Arrays.copyOfRange(nums, 0, mid));
          int[] right = mergeSort(java.util.Arrays.copyOfRange(nums, mid, nums.length));
          int[] merged = new int[nums.length];
          int i = 0, j = 0, write = 0;
          while (i < left.length && j < right.length) {
              merged[write++] = left[i] <= right[j] ? left[i++] : right[j++];
          }
          while (i < left.length) merged[write++] = left[i++];
          while (j < right.length) merged[write++] = right[j++];
          return merged;
      }
---

An array holds unsorted delivery priorities. Return a new array of the same values in nondecreasing order. Keep duplicates and leave the original array unchanged.
