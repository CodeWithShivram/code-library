---
id: c0de0003-0000-4000-8000-000000000007
topicId: c0de0001-0000-4000-8000-000000000001
subtopicId: c0de0002-0000-4000-8000-000000000003
title: "Linked List Cycle"
slug: linked-list-cycle
difficulty: easy
tags: ["linked-lists","two-pointers"]
createdAt: "2026-12-09T00:00:00Z"
updatedAt: "2026-12-09T00:00:00Z"
examples:
  - input: "head = [4, 6, 4, 8], tailTo = 1"
    output: "true"
  - input: "head = [4, 4], tailTo = -1"
    output: "false"
constraints:
  - "0 to 100,000 nodes"
  - "Node values may repeat."
  - "Leave the input chain unchanged."
solutions:
  - id: c0de0004-0000-4000-8000-000000000019
    language: javascript
    explanation: "Advance one pointer by one link and the other by two. A fast pointer that reaches the end rules out a cycle. Inside a cycle, it gains one position each step and eventually meets the slow pointer."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      function hasCycle(head) {
        let slow = head;
        let fast = head;
        while (fast !== null && fast.next !== null) {
          slow = slow.next;
          fast = fast.next.next;
          if (slow === fast) return true;
        }
        return false;
      }
  - id: c0de0004-0000-4000-8000-000000000020
    language: python
    explanation: "Advance one pointer by one link and the other by two. A fast pointer that reaches the end rules out a cycle. Inside a cycle, it gains one position each step and eventually meets the slow pointer."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      def has_cycle(head):
          slow = fast = head
          while fast is not None and fast.next is not None:
              slow = slow.next
              fast = fast.next.next
              if slow is fast:
                  return True
          return False
  - id: c0de0004-0000-4000-8000-000000000021
    language: java
    explanation: "Advance one pointer by one link and the other by two. A fast pointer that reaches the end rules out a cycle. Inside a cycle, it gains one position each step and eventually meets the slow pointer."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      static boolean hasCycle(ListNode head) {
          ListNode slow = head, fast = head;
          while (fast != null && fast.next != null) {
              slow = slow.next;
              fast = fast.next.next;
              if (slow == fast) return true;
          }
          return false;
      }
---

Follow a singly linked chain from its head. Return whether traversal can revisit the same node object. In the examples, `tailTo` describes the last node's link as a zero-based index or −1 for no link. The function receives only the head.
