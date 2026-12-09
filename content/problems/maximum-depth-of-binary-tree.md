---
id: c0de0003-0000-4000-8000-000000000008
topicId: c0de0001-0000-4000-8000-000000000001
subtopicId: c0de0002-0000-4000-8000-000000000004
title: "Maximum Depth of Binary Tree"
slug: maximum-depth-of-binary-tree
difficulty: easy
tags: ["trees","breadth-first-search"]
createdAt: "2026-12-09T00:00:00Z"
updatedAt: "2026-12-09T00:00:00Z"
examples:
  - input: "root = [8, 4, 12, null, 6]"
    output: "3"
  - input: "root = []"
    output: "0"
constraints:
  - "0 to 100,000 nodes"
  - "Each node has left and right references."
  - "The tree contains no shared children or cycles."
solutions:
  - id: c0de0004-0000-4000-8000-000000000022
    language: javascript
    explanation: "Process one level at a time. Collect its existing children into the next level and increase the depth until the frontier is empty."
    timeComplexity: "O(n)"
    spaceComplexity: "O(w), where w is the maximum width"
    sourceCode: |
      function maximumDepth(root) {
        let level = root === null ? [] : [root];
        let depth = 0;
        while (level.length > 0) {
          const next = [];
          for (const node of level) {
            if (node.left !== null) next.push(node.left);
            if (node.right !== null) next.push(node.right);
          }
          level = next;
          depth++;
        }
        return depth;
      }
  - id: c0de0004-0000-4000-8000-000000000023
    language: python
    explanation: "Process one level at a time. Collect its existing children into the next level and increase the depth until the frontier is empty."
    timeComplexity: "O(n)"
    spaceComplexity: "O(w), where w is the maximum width"
    sourceCode: |
      def maximum_depth(root):
          level = [] if root is None else [root]
          depth = 0
          while level:
              next_level = []
              for node in level:
                  if node.left is not None:
                      next_level.append(node.left)
                  if node.right is not None:
                      next_level.append(node.right)
              level = next_level
              depth += 1
          return depth
  - id: c0de0004-0000-4000-8000-000000000024
    language: java
    explanation: "Process one level at a time. Collect its existing children into the next level and increase the depth until the frontier is empty."
    timeComplexity: "O(n)"
    spaceComplexity: "O(w), where w is the maximum width"
    sourceCode: |
      static int maximumDepth(TreeNode root) {
          var level = new java.util.ArrayList<TreeNode>();
          if (root != null) level.add(root);
          int depth = 0;
          while (!level.isEmpty()) {
              var next = new java.util.ArrayList<TreeNode>();
              for (TreeNode node : level) {
                  if (node.left != null) next.add(node.left);
                  if (node.right != null) next.add(node.right);
              }
              level = next;
              depth++;
          }
          return depth;
      }
---

Return the largest number of nodes on a root-to-leaf path in a binary tree. The root contributes one node and an empty tree has depth zero. Examples show level-order values with `null` marking missing children.
