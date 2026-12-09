---
id: c0de0003-0000-4000-8000-000000000006
topicId: c0de0001-0000-4000-8000-000000000001
subtopicId: c0de0002-0000-4000-8000-000000000003
title: "Reverse Linked List"
slug: reverse-linked-list
difficulty: easy
tags: ["linked-lists","pointers"]
createdAt: "2026-12-09T00:00:00Z"
updatedAt: "2026-12-09T00:00:00Z"
examples:
  - input: "head = [7, 2, 9]"
    output: "[9, 2, 7]"
  - input: "head = []"
    output: "[]"
constraints:
  - "0 to 100,000 nodes"
  - "The input chain has no cycle."
  - "Each node has an integer value and a next reference."
solutions:
  - id: c0de0004-0000-4000-8000-000000000016
    language: javascript
    explanation: "Save the original next reference, link the current node back to its predecessor, and advance. The final predecessor is the new head."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      function reverseLinkedList(head) {
        let previous = null;
        while (head !== null) {
          const next = head.next;
          head.next = previous;
          previous = head;
          head = next;
        }
        return previous;
      }
  - id: c0de0004-0000-4000-8000-000000000017
    language: python
    explanation: "Save the original next reference, link the current node back to its predecessor, and advance. The final predecessor is the new head."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      def reverse_linked_list(head):
          previous = None
          while head is not None:
              next_node = head.next
              head.next = previous
              previous = head
              head = next_node
          return previous
  - id: c0de0004-0000-4000-8000-000000000018
    language: java
    explanation: "Save the original next reference, link the current node back to its predecessor, and advance. The final predecessor is the new head."
    timeComplexity: "O(n)"
    spaceComplexity: "O(1)"
    sourceCode: |
      static ListNode reverseLinkedList(ListNode head) {
          ListNode previous = null;
          while (head != null) {
              ListNode next = head.next;
              head.next = previous;
              previous = head;
              head = next;
          }
          return previous;
      }
---

A singly linked list stores a chain of tasks. Rewire the links so the last task becomes the head and each task points to its original predecessor. Return the new head. The examples show node values in traversal order.
