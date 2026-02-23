import * as chrono from 'chrono-node';

export interface ParsedTaskData {
  title: string;
  dueDate: Date | null;
  isUrgent: boolean;
  keywords: string[];
  priorityScore: number;
}

const urgentKeywords = [
  'urgent', 'asap', 'immediately', 'critical', 'emergency',
  'now', 'today', 'tonight', 'priority', 'important'
];

const highPriorityKeywords = [
  'important', 'critical', 'must', 'need', 'required',
  'essential', 'crucial', 'vital', 'priority'
];

const mediumPriorityKeywords = [
  'should', 'would like', 'prefer', 'want', 'consider'
];

export const parseTaskInput = (input: string): ParsedTaskData => {
  const lowerInput = input.toLowerCase();

  const parsedDates = chrono.parse(input);
  const dueDate = parsedDates.length > 0 ? parsedDates[0].start.date() : null;

  const cleanTitle = parsedDates.length > 0
    ? input.replace(parsedDates[0].text, '').trim()
    : input;

  const isUrgent = urgentKeywords.some(keyword => lowerInput.includes(keyword));

  const keywords: string[] = [];

  [...urgentKeywords, ...highPriorityKeywords, ...mediumPriorityKeywords].forEach(keyword => {
    if (lowerInput.includes(keyword)) {
      keywords.push(keyword);
    }
  });

  const priorityScore = calculatePriorityScore({
    isUrgent,
    dueDate,
    hasHighPriorityKeywords: highPriorityKeywords.some(kw => lowerInput.includes(kw)),
    hasMediumPriorityKeywords: mediumPriorityKeywords.some(kw => lowerInput.includes(kw)),
  });

  return {
    title: cleanTitle,
    dueDate,
    isUrgent,
    keywords,
    priorityScore,
  };
};

interface PriorityFactors {
  isUrgent: boolean;
  dueDate: Date | null;
  hasHighPriorityKeywords: boolean;
  hasMediumPriorityKeywords: boolean;
}

export const calculatePriorityScore = (factors: PriorityFactors): number => {
  let score = 50;

  if (factors.isUrgent) {
    score += 30;
  }

  if (factors.hasHighPriorityKeywords) {
    score += 15;
  } else if (factors.hasMediumPriorityKeywords) {
    score += 8;
  }

  if (factors.dueDate) {
    const daysUntilDue = Math.ceil(
      (factors.dueDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysUntilDue <= 1) {
      score += 20;
    } else if (daysUntilDue <= 3) {
      score += 15;
    } else if (daysUntilDue <= 7) {
      score += 10;
    } else if (daysUntilDue <= 14) {
      score += 5;
    }
  }

  return Math.min(100, Math.max(0, score));
};

export const calculateTaskAging = (createdAt: string, currentScore: number): number => {
  const daysSinceCreation = Math.floor(
    (new Date().getTime() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24)
  );

  const agingBonus = Math.min(15, daysSinceCreation * 2);

  return Math.min(100, currentScore + agingBonus);
};
