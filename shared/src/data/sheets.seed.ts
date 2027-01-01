import type { DifficultyBand } from '../types/problem.js';
import type { PracticeSheetDefinition, SheetProblem } from '../schemas/sheet.schema.js';

function lc(
  id: string,
  slug: string,
  title: string,
  difficulty: DifficultyBand
): SheetProblem {
  return {
    key: `lc-${id}`,
    title,
    platformId: 'leetcode',
    externalId: id,
    difficulty,
    url: `https://leetcode.com/problems/${slug}/`,
  };
}

function cf(
  contest: string,
  index: string,
  title: string,
  difficulty: DifficultyBand
): SheetProblem {
  return {
    key: `cf-${contest}${index}`,
    title,
    platformId: 'codeforces',
    externalId: `${contest}${index}`,
    difficulty,
    url: `https://codeforces.com/problemset/problem/${contest}/${index}`,
  };
}

function ac(
  contest: string,
  task: string,
  title: string,
  difficulty: DifficultyBand
): SheetProblem {
  return {
    key: `ac-${contest}_${task}`,
    title,
    platformId: 'atcoder',
    externalId: `${contest}_${task}`,
    difficulty,
    url: `https://atcoder.jp/contests/${contest}/tasks/${contest}_${task}`,
  };
}

function gfg(
  slug: string,
  title: string,
  difficulty: DifficultyBand
): SheetProblem {
  return {
    key: `gfg-${slug}`,
    title,
    platformId: 'geeksforgeeks',
    externalId: slug,
    difficulty,
    url: `https://www.geeksforgeeks.org/problems/${slug}/1`,
  };
}

export const PRACTICE_SHEETS: PracticeSheetDefinition[] = [
  {
    id: 'blind-75',
    name: 'Blind 75',
    author: 'Curated Interview Essentials',
    description:
      '75 high-frequency interview problems organized by core algorithmic patterns.',
    platforms: ['leetcode'],
    topics: [
      {
        id: 'arrays-hashing',
        title: 'Arrays & Hashing',
        problems: [
          lc('217', 'contains-duplicate', 'Contains Duplicate', 'easy'),
          lc('242', 'valid-anagram', 'Valid Anagram', 'easy'),
          lc('1', 'two-sum', 'Two Sum', 'easy'),
          lc('49', 'group-anagrams', 'Group Anagrams', 'medium'),
          lc('347', 'top-k-frequent-elements', 'Top K Frequent Elements', 'medium'),
          lc('238', 'product-of-array-except-self', 'Product of Array Except Self', 'medium'),
          lc('128', 'longest-consecutive-sequence', 'Longest Consecutive Sequence', 'medium'),
        ],
      },
      {
        id: 'two-pointers',
        title: 'Two Pointers',
        problems: [
          lc('125', 'valid-palindrome', 'Valid Palindrome', 'easy'),
          lc('15', '3sum', '3Sum', 'medium'),
          lc('11', 'container-with-most-water', 'Container With Most Water', 'medium'),
        ],
      },
      {
        id: 'sliding-window',
        title: 'Sliding Window',
        problems: [
          lc('121', 'best-time-to-buy-and-sell-stock', 'Best Time to Buy and Sell Stock', 'easy'),
          lc('3', 'longest-substring-without-repeating-characters', 'Longest Substring Without Repeating Characters', 'medium'),
          lc('424', 'longest-repeating-character-replacement', 'Longest Repeating Character Replacement', 'medium'),
          lc('76', 'minimum-window-substring', 'Minimum Window Substring', 'hard'),
        ],
      },
      {
        id: 'stack-binary-search',
        title: 'Stack & Binary Search',
        problems: [
          lc('20', 'valid-parentheses', 'Valid Parentheses', 'easy'),
          lc('153', 'find-minimum-in-rotated-sorted-array', 'Find Minimum in Rotated Sorted Array', 'medium'),
          lc('33', 'search-in-rotated-sorted-array', 'Search in Rotated Sorted Array', 'medium'),
        ],
      },
      {
        id: 'linked-list',
        title: 'Linked List',
        problems: [
          lc('206', 'reverse-linked-list', 'Reverse Linked List', 'easy'),
          lc('21', 'merge-two-sorted-lists', 'Merge Two Sorted Lists', 'easy'),
          lc('141', 'linked-list-cycle', 'Linked List Cycle', 'easy'),
          lc('143', 'reorder-list', 'Reorder List', 'medium'),
          lc('19', 'remove-nth-node-from-end-of-list', 'Remove Nth Node From End of List', 'medium'),
          lc('23', 'merge-k-sorted-lists', 'Merge k Sorted Lists', 'hard'),
        ],
      },
      {
        id: 'trees',
        title: 'Trees & Tries',
        problems: [
          lc('226', 'invert-binary-tree', 'Invert Binary Tree', 'easy'),
          lc('104', 'maximum-depth-of-binary-tree', 'Maximum Depth of Binary Tree', 'easy'),
          lc('100', 'same-tree', 'Same Tree', 'easy'),
          lc('572', 'subtree-of-another-tree', 'Subtree of Another Tree', 'easy'),
          lc('235', 'lowest-common-ancestor-of-a-binary-search-tree', 'Lowest Common Ancestor of a BST', 'medium'),
          lc('102', 'binary-tree-level-order-traversal', 'Binary Tree Level Order Traversal', 'medium'),
          lc('98', 'validate-binary-search-tree', 'Validate Binary Search Tree', 'medium'),
          lc('230', 'kth-smallest-element-in-a-bst', 'Kth Smallest Element in a BST', 'medium'),
          lc('105', 'construct-binary-tree-from-preorder-and-inorder-traversal', 'Construct Binary Tree from Preorder and Inorder Traversal', 'medium'),
          lc('124', 'binary-tree-maximum-path-sum', 'Binary Tree Maximum Path Sum', 'hard'),
          lc('297', 'serialize-and-deserialize-binary-tree', 'Serialize and Deserialize Binary Tree', 'hard'),
          lc('208', 'implement-trie-prefix-tree', 'Implement Trie (Prefix Tree)', 'medium'),
          lc('211', 'design-add-and-search-words-data-structure', 'Design Add and Search Words Data Structure', 'medium'),
          lc('212', 'word-search-ii', 'Word Search II', 'hard'),
        ],
      },
      {
        id: 'heaps-backtracking',
        title: 'Heap & Backtracking',
        problems: [
          lc('295', 'find-median-from-data-stream', 'Find Median from Data Stream', 'hard'),
          lc('39', 'combination-sum', 'Combination Sum', 'medium'),
          lc('79', 'word-search', 'Word Search', 'medium'),
        ],
      },
      {
        id: 'graphs',
        title: 'Graphs',
        problems: [
          lc('200', 'number-of-islands', 'Number of Islands', 'medium'),
          lc('133', 'clone-graph', 'Clone Graph', 'medium'),
          lc('417', 'pacific-atlantic-water-flow', 'Pacific Atlantic Water Flow', 'medium'),
          lc('207', 'course-schedule', 'Course Schedule', 'medium'),
        ],
      },
      {
        id: 'dp',
        title: 'Dynamic Programming',
        problems: [
          lc('70', 'climbing-stairs', 'Climbing Stairs', 'easy'),
          lc('198', 'house-robber', 'House Robber', 'medium'),
          lc('213', 'house-robber-ii', 'House Robber II', 'medium'),
          lc('5', 'longest-palindromic-substring', 'Longest Palindromic Substring', 'medium'),
          lc('647', 'palindromic-substrings', 'Palindromic Substrings', 'medium'),
          lc('91', 'decode-ways', 'Decode Ways', 'medium'),
          lc('322', 'coin-change', 'Coin Change', 'medium'),
          lc('152', 'maximum-product-subarray', 'Maximum Product Subarray', 'medium'),
          lc('139', 'word-break', 'Word Break', 'medium'),
          lc('300', 'longest-increasing-subsequence', 'Longest Increasing Subsequence', 'medium'),
          lc('62', 'unique-paths', 'Unique Paths', 'medium'),
          lc('1143', 'longest-common-subsequence', 'Longest Common Subsequence', 'medium'),
        ],
      },
      {
        id: 'greedy-intervals-math',
        title: 'Greedy, Intervals & Bit Manipulation',
        problems: [
          lc('53', 'maximum-subarray', 'Maximum Subarray', 'medium'),
          lc('55', 'jump-game', 'Jump Game', 'medium'),
          lc('57', 'insert-interval', 'Insert Interval', 'medium'),
          lc('56', 'merge-intervals', 'Merge Intervals', 'medium'),
          lc('435', 'non-overlapping-intervals', 'Non-overlapping Intervals', 'medium'),
          lc('48', 'rotate-image', 'Rotate Image', 'medium'),
          lc('54', 'spiral-matrix', 'Spiral Matrix', 'medium'),
          lc('73', 'set-matrix-zeroes', 'Set Matrix Zeroes', 'medium'),
          lc('191', 'number-of-1-bits', 'Number of 1 Bits', 'easy'),
          lc('338', 'counting-bits', 'Counting Bits', 'easy'),
          lc('190', 'reverse-bits', 'Reverse Bits', 'easy'),
          lc('268', 'missing-number', 'Missing Number', 'easy'),
          lc('371', 'sum-of-two-integers', 'Sum of Two Integers', 'medium'),
        ],
      },
    ],
  },
  {
    id: 'neetcode-150',
    name: 'NeetCode 150',
    author: 'NeetCode Roadmap',
    description:
      'Pattern-driven interview roadmap extending Blind 75 with Binary Search, Graphs, and 2D DP.',
    platforms: ['leetcode'],
    topics: [
      {
        id: 'nc-arrays',
        title: 'Arrays & Hashing',
        problems: [
          lc('217', 'contains-duplicate', 'Contains Duplicate', 'easy'),
          lc('242', 'valid-anagram', 'Valid Anagram', 'easy'),
          lc('1', 'two-sum', 'Two Sum', 'easy'),
          lc('49', 'group-anagrams', 'Group Anagrams', 'medium'),
          lc('347', 'top-k-frequent-elements', 'Top K Frequent Elements', 'medium'),
          lc('238', 'product-of-array-except-self', 'Product of Array Except Self', 'medium'),
          lc('36', 'valid-sudoku', 'Valid Sudoku', 'medium'),
          lc('128', 'longest-consecutive-sequence', 'Longest Consecutive Sequence', 'medium'),
        ],
      },
      {
        id: 'nc-two-pointers',
        title: 'Two Pointers & Sliding Window',
        problems: [
          lc('125', 'valid-palindrome', 'Valid Palindrome', 'easy'),
          lc('167', 'two-sum-ii-input-array-is-sorted', 'Two Sum II - Input Array Is Sorted', 'medium'),
          lc('15', '3sum', '3Sum', 'medium'),
          lc('11', 'container-with-most-water', 'Container With Most Water', 'medium'),
          lc('42', 'trapping-rain-water', 'Trapping Rain Water', 'hard'),
          lc('567', 'permutation-in-string', 'Permutation in String', 'medium'),
          lc('239', 'sliding-window-maximum', 'Sliding Window Maximum', 'hard'),
        ],
      },
      {
        id: 'nc-stack-bs',
        title: 'Stack & Binary Search',
        problems: [
          lc('155', 'min-stack', 'Min Stack', 'medium'),
          lc('150', 'evaluate-reverse-polish-notation', 'Evaluate Reverse Polish Notation', 'medium'),
          lc('22', 'generate-parentheses', 'Generate Parentheses', 'medium'),
          lc('739', 'daily-temperatures', 'Daily Temperatures', 'medium'),
          lc('84', 'largest-rectangle-in-histogram', 'Largest Rectangle in Histogram', 'hard'),
          lc('704', 'binary-search', 'Binary Search', 'easy'),
          lc('74', 'search-a-2d-matrix', 'Search a 2D Matrix', 'medium'),
          lc('875', 'koko-eating-bananas', 'Koko Eating Bananas', 'medium'),
          lc('4', 'median-of-two-sorted-arrays', 'Median of Two Sorted Arrays', 'hard'),
        ],
      },
      {
        id: 'nc-graphs-dp',
        title: 'Graphs, Heaps & Dynamic Programming',
        problems: [
          lc('994', 'rotting-oranges', 'Rotting Oranges', 'medium'),
          lc('210', 'course-schedule-ii', 'Course Schedule II', 'medium'),
          lc('743', 'network-delay-time', 'Network Delay Time', 'medium'),
          lc('787', 'cheapest-flights-within-k-stops', 'Cheapest Flights Within K Stops', 'medium'),
          lc('215', 'kth-largest-element-in-an-array', 'Kth Largest Element in an Array', 'medium'),
          lc('621', 'task-scheduler', 'Task Scheduler', 'medium'),
          lc('416', 'partition-equal-subset-sum', 'Partition Equal Subset Sum', 'medium'),
          lc('494', 'target-sum', 'Target Sum', 'medium'),
          lc('72', 'edit-distance', 'Edit Distance', 'hard'),
        ],
      },
    ],
  },
  {
    id: 'cp-31',
    name: 'CP-31 Sheet',
    author: 'TLE Eliminators',
    description:
      'Curated Codeforces problems structured by rating tiers from 800 to 1900.',
    platforms: ['codeforces'],
    topics: [
      {
        id: 'cp-800',
        title: 'Rating 800',
        problems: [
          cf('1903', 'A', 'Halloumi Boxes', 'easy'),
          cf('1901', 'A', 'Line Trip', 'easy'),
          cf('1900', 'A', 'Cover in Water', 'easy'),
          cf('1899', 'A', 'Game with Integers', 'easy'),
          cf('1896', 'A', 'Jagged Swaps', 'easy'),
        ],
      },
      {
        id: 'cp-1000',
        title: 'Rating 1000',
        problems: [
          cf('1913', 'B', 'Swap and Delete', 'easy'),
          cf('1883', 'C', 'Raspberries', 'easy'),
          cf('1876', 'A', 'Helmets in Night Light', 'easy'),
          cf('1859', 'B', 'Olya and Game with Arrays', 'easy'),
          cf('1849', 'B', 'Monsters', 'easy'),
        ],
      },
      {
        id: 'cp-1200',
        title: 'Rating 1200',
        problems: [
          cf('1914', 'D', 'Three Activities', 'medium'),
          cf('1909', 'B', 'Make Almost Equal With Mod', 'medium'),
          cf('1872', 'D', 'Plus Minus Permutation', 'medium'),
          cf('1857', 'C', 'Assembly via Minimums', 'medium'),
          cf('1832', 'C', 'Contrast Value', 'medium'),
        ],
      },
      {
        id: 'cp-1400',
        title: 'Rating 1400',
        problems: [
          cf('1931', 'E', 'Anna and the Valentine\'s Day Gift', 'medium'),
          cf('1919', 'C', 'Grouping Increases', 'medium'),
          cf('1907', 'D', 'Jumping Through Segments', 'medium'),
          cf('1878', 'E', 'Iva & Pav', 'medium'),
          cf('1837', 'D', 'Bracket Coloring', 'medium'),
        ],
      },
      {
        id: 'cp-1600',
        title: 'Rating 1600–1900',
        problems: [
          cf('1920', 'C', 'Partitioning the Array', 'hard'),
          cf('1856', 'C', 'To Become Max', 'hard'),
          cf('1829', 'G', 'Hits Different', 'hard'),
          cf('1795', 'D', 'Triangle Coloring', 'hard'),
          cf('1778', 'C', 'Flexible String', 'hard'),
        ],
      },
    ],
  },
  {
    id: 'striver-sde',
    name: "Striver's SDE Sheet",
    author: 'TakeUForward',
    description:
      'Classic topic-wise SDE interview preparation sheet spanning arrays, linked lists, trees, and DP.',
    platforms: ['leetcode', 'geeksforgeeks'],
    topics: [
      {
        id: 'sde-arrays',
        title: 'Arrays & Matrices',
        problems: [
          lc('73', 'set-matrix-zeroes', 'Set Matrix Zeroes', 'medium'),
          lc('118', 'pascals-triangle', "Pascal's Triangle", 'easy'),
          lc('31', 'next-permutation', 'Next Permutation', 'medium'),
          lc('53', 'maximum-subarray', 'Kadane’s Algorithm (Maximum Subarray)', 'medium'),
          lc('75', 'sort-colors', 'Sort Colors (0s, 1s, 2s)', 'medium'),
          lc('121', 'best-time-to-buy-and-sell-stock', 'Stock Buy and Sell', 'easy'),
          lc('56', 'merge-intervals', 'Merge Overlapping Subintervals', 'medium'),
          lc('287', 'find-the-duplicate-number', 'Find the Duplicate Number', 'medium'),
        ],
      },
      {
        id: 'sde-linked-list',
        title: 'Linked List & Recursion',
        problems: [
          lc('206', 'reverse-linked-list', 'Reverse a LinkedList', 'easy'),
          lc('876', 'middle-of-the-linked-list', 'Middle of the LinkedList', 'easy'),
          lc('2', 'add-two-numbers', 'Add Two Numbers as LinkedList', 'medium'),
          lc('160', 'intersection-of-two-linked-lists', 'Intersection of Two Linked Lists', 'easy'),
          lc('25', 'reverse-nodes-in-k-group', 'Reverse Nodes in k-Group', 'hard'),
          lc('131', 'palindrome-partitioning', 'Palindrome Partitioning', 'medium'),
          lc('51', 'n-queens', 'N-Queens', 'hard'),
        ],
      },
      {
        id: 'sde-greedy-bs',
        title: 'Greedy & Binary Search',
        problems: [
          gfg('n-meetings-in-one-room-1587115620', 'N Meetings in One Room', 'easy'),
          gfg('minimum-platforms-1587115620', 'Minimum Platforms', 'medium'),
          gfg('job-sequencing-problem-1587115620', 'Job Sequencing Problem', 'medium'),
          lc('540', 'single-element-in-a-sorted-array', 'Single Element in a Sorted Array', 'medium'),
          lc('1011', 'capacity-to-ship-packages-within-d-days', 'Capacity To Ship Packages Within D Days', 'medium'),
        ],
      },
      {
        id: 'sde-trees-dp',
        title: 'Trees, Graphs & DP',
        problems: [
          gfg('left-view-of-binary-tree', 'Left View of Binary Tree', 'easy'),
          gfg('bottom-view-of-binary-tree', 'Bottom View of Binary Tree', 'medium'),
          lc('236', 'lowest-common-ancestor-of-a-binary-tree', 'LCA in Binary Tree', 'medium'),
          lc('785', 'is-graph-bipartite', 'Bipartite Check', 'medium'),
          lc('1143', 'longest-common-subsequence', 'Longest Common Subsequence', 'medium'),
          lc('322', 'coin-change', 'Coin Change', 'medium'),
        ],
      },
    ],
  },
  {
    id: 'atcoder-dp',
    name: 'AtCoder Educational DP',
    author: 'AtCoder (A–Z)',
    description:
      'All 26 classic Dynamic Programming problems from AtCoder’s Educational DP Contest.',
    platforms: ['atcoder'],
    topics: [
      {
        id: 'dp-foundations',
        title: 'Linear & Knapsack DP (A–E)',
        problems: [
          ac('dp', 'a', 'A - Frog 1', 'easy'),
          ac('dp', 'b', 'B - Frog 2', 'easy'),
          ac('dp', 'c', 'C - Vacation', 'easy'),
          ac('dp', 'd', 'D - Knapsack 1', 'medium'),
          ac('dp', 'e', 'E - Knapsack 2', 'medium'),
        ],
      },
      {
        id: 'dp-strings-grids',
        title: 'LCS, DAG & Grid DP (F–J)',
        problems: [
          ac('dp', 'f', 'F - LCS', 'medium'),
          ac('dp', 'g', 'G - Longest Path', 'medium'),
          ac('dp', 'h', 'H - Grid 1', 'easy'),
          ac('dp', 'i', 'I - Coins', 'medium'),
          ac('dp', 'j', 'J - Sushi', 'hard'),
        ],
      },
      {
        id: 'dp-games-trees',
        title: 'Game Theory, Intervals & Bitmask (K–P)',
        problems: [
          ac('dp', 'k', 'K - Stones', 'medium'),
          ac('dp', 'l', 'L - Deque', 'medium'),
          ac('dp', 'm', 'M - Candies', 'hard'),
          ac('dp', 'n', 'N - Slimes', 'medium'),
          ac('dp', 'o', 'O - Matching', 'hard'),
          ac('dp', 'p', 'P - Independent Set', 'medium'),
        ],
      },
      {
        id: 'dp-advanced',
        title: 'Digit, Rerooting & Convex Hull Trick (Q–Z)',
        problems: [
          ac('dp', 'q', 'Q - Flowers', 'hard'),
          ac('dp', 'r', 'R - Walk', 'hard'),
          ac('dp', 's', 'S - Digit Sum', 'medium'),
          ac('dp', 't', 'T - Permutation', 'hard'),
          ac('dp', 'u', 'U - Grouping', 'hard'),
          ac('dp', 'v', 'V - Subtree', 'hard'),
          ac('dp', 'w', 'W - Intervals', 'hard'),
          ac('dp', 'x', 'X - Tower', 'hard'),
          ac('dp', 'y', 'Y - Grid 2', 'hard'),
          ac('dp', 'z', 'Z - Frog 3', 'hard'),
        ],
      },
    ],
  },
  {
    id: 'love-babbar-450',
    name: 'Love Babbar DSA Sheet',
    author: 'Love Babbar (450 Series)',
    description:
      'Topic-wise foundational DSA practice across GeeksforGeeks and LeetCode.',
    platforms: ['geeksforgeeks', 'leetcode'],
    topics: [
      {
        id: 'lb-arrays-strings',
        title: 'Arrays & Strings',
        problems: [
          gfg('reverse-an-array', 'Reverse the Array', 'easy'),
          gfg('kth-smallest-element5635', 'Kth Smallest Element', 'medium'),
          gfg('kadanes-algorithm-1587115620', "Kadane's Algorithm", 'medium'),
          gfg('minimize-the-heights3351', 'Minimize the Heights II', 'medium'),
          lc('344', 'reverse-string', 'Reverse a String', 'easy'),
          lc('5', 'longest-palindromic-substring', 'Longest Palindromic Substring', 'medium'),
        ],
      },
      {
        id: 'lb-search-sort',
        title: 'Searching, Sorting & Linked List',
        problems: [
          gfg('first-and-last-occurrences-of-x3116', 'First and Last Occurrences of X', 'easy'),
          gfg('majority-element-1587115620', 'Majority Element', 'medium'),
          gfg('aggressive-cows', 'Aggressive Cows', 'medium'),
          lc('206', 'reverse-linked-list', 'Reverse a Linked List', 'easy'),
          lc('142', 'linked-list-cycle-ii', 'Detect Loop & Find Starting Node', 'medium'),
        ],
      },
      {
        id: 'lb-trees-graphs',
        title: 'Trees, Graphs & DP',
        problems: [
          gfg('level-order-traversal', 'Level Order Traversal', 'easy'),
          gfg('diameter-of-binary-tree', 'Diameter of a Binary Tree', 'medium'),
          gfg('bfs-traversal-of-graph', 'BFS of Graph', 'easy'),
          gfg('detect-cycle-in-an-undirected-graph', 'Detect Cycle in Undirected Graph', 'medium'),
          gfg('0-1-knapsack-problem0945', '0 - 1 Knapsack Problem', 'medium'),
          gfg('edit-distance3702', 'Edit Distance', 'hard'),
        ],
      },
    ],
  },
];
