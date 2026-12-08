Use a prefix sum array to answer range sum queries without scanning the range again. Each entry records the running total up to that position.

```typescript
function prefixSums(values: readonly number[]): number[] {
  const sums = [0];
  for (const value of values) {
    sums.push(sums[sums.length - 1] + value);
  }
  return sums;
}
```
