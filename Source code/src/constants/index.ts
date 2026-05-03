import { Clock, Code2, Calendar, Users } from "lucide-react";

export const MEETING_ENDED_ERROR_CODE = "MEETING_ENDED";

export const INTERVIEW_CATEGORY = [
  { id: "upcoming", title: "Upcoming Interviews", variant: "outline" },
  { id: "completed", title: "Completed", variant: "secondary" },
  { id: "succeeded", title: "Succeeded", variant: "default" },
  { id: "failed", title: "Failed", variant: "destructive" },
] as const;

export const TIME_SLOTS = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:15",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
];

export const QUICK_ACTIONS = [
  {
    icon: Code2,
    title: "New Call",
    description: "Start an instant call",
    gradient: "from-emerald-500/18 via-teal-500/8 to-transparent",
    iconWrapperClass:
      "bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 ring-1 ring-emerald-500/25 shadow-sm",
    cardHoverClass: "hover:border-emerald-500/35",
  },
  {
    icon: Users,
    title: "Join Interview",
    description: "Enter via invitation link",
    gradient: "from-violet-500/18 via-purple-500/8 to-transparent",
    iconWrapperClass:
      "bg-violet-500/12 text-violet-700 dark:text-violet-400 ring-1 ring-violet-500/25 shadow-sm",
    cardHoverClass: "hover:border-violet-500/35",
  },
  {
    icon: Calendar,
    title: "Schedule",
    description: "Plan upcoming interviews",
    gradient: "from-sky-500/18 via-blue-500/8 to-transparent",
    iconWrapperClass:
      "bg-sky-500/12 text-sky-700 dark:text-sky-400 ring-1 ring-sky-500/25 shadow-sm",
    cardHoverClass: "hover:border-sky-500/35",
  },
  {
    icon: Clock,
    title: "Recordings",
    description: "Access past interviews",
    gradient: "from-amber-500/18 via-orange-500/8 to-transparent",
    iconWrapperClass:
      "bg-amber-500/12 text-amber-800 dark:text-amber-400 ring-1 ring-amber-500/25 shadow-sm",
    cardHoverClass: "hover:border-amber-500/35",
  },
];

export const CODING_QUESTIONS: CodeQuestion[] = [
  {
    id: "two-sum",
    title: "Two Sum",
    description:
      "Given an array of integers `nums` and an integer `target`, return indices of the two numbers in the array such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.",
    examples: [
      {
        input: "nums = [2,7,11,15], target = 9",
        output: "[0,1]",
        explanation: "Because nums[0] + nums[1] == 9, we return [0, 1]",
      },
      {
        input: "nums = [3,2,4], target = 6",
        output: "[1,2]",
      },
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {
  // Write your solution here
  
}`,
      python: `def two_sum(nums, target):
    # Write your solution here
    pass`,
      java: `class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your solution here
        
    }
}`,
    },
    constraints: [
      "2 ≤ nums.length ≤ 104",
      "-109 ≤ nums[i] ≤ 109",
      "-109 ≤ target ≤ 109",
      "Only one valid answer exists.",
    ],
  },
  {
    id: "reverse-string",
    title: "Reverse String",
    description:
      "Write a function that reverses a string. The input string is given as an array of characters `s`.\n\nYou must do this by modifying the input array in-place with O(1) extra memory.",
    examples: [
      {
        input: 's = ["h","e","l","l","o"]',
        output: '["o","l","l","e","h"]',
      },
      {
        input: 's = ["H","a","n","n","a","h"]',
        output: '["h","a","n","n","a","H"]',
      },
    ],
    starterCode: {
      javascript: `function reverseString(s) {
  // Write your solution here
  
}`,
      python: `def reverse_string(s):
    # Write your solution here
    pass`,
      java: `class Solution {
    public void reverseString(char[] s) {
        // Write your solution here
        
    }
}`,
    },
  },
  {
    id: "palindrome-number",
    title: "Palindrome Number",
    description:
      "Given an integer `x`, return `true` if `x` is a palindrome, and `false` otherwise.\n\nAn integer is a palindrome when it reads the same forward and backward.",
    examples: [
      {
        input: "x = 121",
        output: "true",
        explanation: "121 reads as 121 from left to right and from right to left.",
      },
      {
        input: "x = -121",
        output: "false",
        explanation:
          "From left to right, it reads -121. From right to left, it becomes 121-. Therefore it is not a palindrome.",
      },
    ],
    starterCode: {
      javascript: `function isPalindrome(x) {
  // Write your solution here
  
}`,
      python: `def is_palindrome(x):
    # Write your solution here
    pass`,
      java: `class Solution {
    public boolean isPalindrome(int x) {
        // Write your solution here
        
    }
}`,
    },
  },
];

export const LANGUAGES = [
  { id: "javascript", name: "JavaScript", icon: "/javascript.png" },
  { id: "python", name: "Python", icon: "/python.png" },
  { id: "java", name: "Java", icon: "/java.png" },
] as const;

export const LANGUAGE_CONFIG: Record<string, { name: string; judge0Id: number }> = {
  javascript: { name: "JavaScript", judge0Id: 63 },
  python: { name: "Python", judge0Id: 71 },
  java: { name: "Java", judge0Id: 62 },
};

export const MOCK_INTERVIEWER_HINTS: readonly string[] = [
  "Ask whether they considered time and space complexity for their approach.",
  "Probe empty input, single-element, and boundary edge cases.",
  "If output is wrong, walk through one example step-by-step with them.",
  "Watch for off-by-one errors in loops and index bounds.",
  "Discuss whether sorting, two pointers, or a hash map could help.",
];

export interface CodeQuestion {
  id: string;
  title: string;
  description: string;
  examples: Array<{
    input: string;
    output: string;
    explanation?: string;
  }>;
  starterCode: {
    javascript: string;
    python: string;
    java: string;
  };
  constraints?: string[];
}

export type QuickActionType = (typeof QUICK_ACTIONS)[number];
