---
id: da281472-ca2e-4bd1-adc2-fb4ec8b3c399
topicId: c0de0001-0000-4000-8000-000000000002
subtopicId: 9a516a8f-6e5c-4604-9564-3ceb6abee31b
slug: triangle-number-pattern
title: Triangle Number Pattern
difficulty: easy
examples:
  - input: n = 3
    output: |-
      1
      2 3
      4 5 6
    explanation: The first row has 1 number, the second row has 2 numbers, and the third row has 3 numbers, with continuously incrementing values.
constraints:
  - 1 <= n <= 50
tags:
  - pattern
  - loops
  - implementation
solutions:
  - id: b3b4db7b-fc40-4911-9d6e-1c46db6df135
    language: javascript
    sourceCode: |-
      function printFloydTriangle(n){
          let c=1
          for(let i=1;i<=n;i++){
              for(let j=1;j<=i;j++){
                  process.stdout.write(c.toString()+" ");
                  c++;
              }
              console.log()
          }
      }
      printFloydTriangle(6)
    explanation: We use nested loops to print numbers in a triangular shape. The outer loop controls the rows, and the inner loop controls the elements per row, incrementing a counter variable at each step.
    timeComplexity: O(n^2)
    spaceComplexity: O(1)
importedAt: 2026-12-19T14:21:20.031Z
createdAt: 2026-12-19T14:21:04.179Z
updatedAt: 2026-12-19T14:23:10.385Z
---
Write a function that prints a right-angled triangle number pattern up to n rows, where numbers start from 1 and increment continuously.