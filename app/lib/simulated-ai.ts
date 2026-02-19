// Simulated AI response generator for realistic interactions

interface AIContext {
  type: string;
  input?: string;
  context?: Record<string, any>;
}

const carbonResponses = {
  logging: [
    "Great! I've logged your activity. Your carbon footprint has decreased by {amount}kg CO2e.",
    "Excellent! Your {activity} has been recorded and will help you reach your goals.",
    "Perfect! That's {amount}kg CO2e saved. Keep up the great work!"
  ],
  goals: [
    "Your goal to reduce {target}kg CO2e by {date} is set! I'll track your progress.",
    "Awesome! You're committing to a {target}% reduction. Let's make it happen!"
  ]
};

const flowAIResponses = {
  general: [
    "That's a great point! I've noted that down. How can I help you prioritize this?",
    "I understand. Let me help you break this down into actionable steps.",
    "Got it! I'm analyzing the best approach for this task."
  ],
  task: [
    "Task added! This should take about {duration} minutes based on similar tasks.",
    "Perfect! I've prioritized this based on your workflow."
  ],
  focus: [
    "Focus mode activated! Let's minimize distractions for the next {minutes} minutes.",
    "Great! You're in deep work mode now. I'll block notifications."
  ]
};

const verifoodResponses = {
  scan: [
    "Product found! {product} - {certifications}. {safety_rating}% safety rating.",
    "Scanned: {product}. Certified organic and fair-trade. No allergen concerns."
  ],
  review: [
    "Thank you for the review! It helps other users make informed choices.",
    "Your rating has been recorded. Keep helping the community!"
  ]
};

const stayaiResponses = {
  concierge: [
    "Great question! Based on your preferences, I'd recommend {recommendation}.",
    "I've found the perfect option for you: {recommendation}. Shall I book it?"
  ],
  service: [
    "Your request has been submitted to our team. Estimated time: {time} minutes.",
    "We're on it! Our staff will be up shortly."
  ]
};

const lifeResponses = {
  vitals: [
    "Great! Your {metric} is looking good. Keep it up!",
    "I've logged your {metric}. Everything looks within healthy ranges."
  ],
  workout: [
    "Awesome workout logged! You burned approximately {calories} calories.",
    "Great job! That's {points} fitness points earned."
  ]
};

const skillupResponses = {
  course: [
    "You're now enrolled in {course}! Start with module 1 whenever you're ready.",
    "Welcome to {course}! Estimated completion time: {hours} hours."
  ],
  assessment: [
    "Assessment complete! You scored {score}% on {skill}.",
    "Excellent! You've demonstrated mastery in {skill}."
  ]
};

const launchyResponses = {
  cart: [
    "Added to cart! You now have {count} items.",
    "Perfect! I've added {item} to your collection."
  ],
  checkout: [
    "Processing your order... {count} items, Total: {price}",
    "Transaction verified! Your order is confirmed."
  ]
};

export async function generateAIResponse(context: AIContext): Promise<string> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, Math.random() * 400 + 100));

  const { type, input = '', context: ctx = {} } = context;
  let responses: string[] = [];

  switch (type) {
    case 'carbon_log':
      responses = carbonResponses.logging;
      break;
    case 'carbon_goal':
      responses = carbonResponses.goals;
      break;
    case 'flow_general':
      responses = flowAIResponses.general;
      break;
    case 'flow_task':
      responses = flowAIResponses.task;
      break;
    case 'flow_focus':
      responses = flowAIResponses.focus;
      break;
    case 'verifood_scan':
      responses = verifoodResponses.scan;
      break;
    case 'verifood_review':
      responses = verifoodResponses.review;
      break;
    case 'stayai_concierge':
      responses = stayaiResponses.concierge;
      break;
    case 'stayai_service':
      responses = stayaiResponses.service;
      break;
    case 'life_vitals':
      responses = lifeResponses.vitals;
      break;
    case 'life_workout':
      responses = lifeResponses.workout;
      break;
    case 'skillup_course':
      responses = skillupResponses.course;
      break;
    case 'skillup_assessment':
      responses = skillupResponses.assessment;
      break;
    case 'launchy_cart':
      responses = launchyResponses.cart;
      break;
    case 'launchy_checkout':
      responses = launchyResponses.checkout;
      break;
    default:
      responses = flowAIResponses.general;
  }

  let response = responses[Math.floor(Math.random() * responses.length)];

  // Replace placeholders with context values
  Object.entries(ctx).forEach(([key, value]) => {
    response = response.replace(`{${key}}`, String(value));
  });

  return response;
}

export function generateMockData(type: string, count: number = 5): any[] {
  const data: any[] = [];
  
  switch (type) {
    case 'activities':
      return [
        { id: 1, type: 'Driving', distance: 25, emissions: 5.2, date: '2024-02-19' },
        { id: 2, type: 'Flying', distance: 800, emissions: 285, date: '2024-02-18' },
        { id: 3, type: 'Energy', usage: 45, emissions: 22, date: '2024-02-17' },
      ];
    case 'tasks':
      return [
        { id: 1, title: 'Prepare presentation', duration: 120, status: 'active' },
        { id: 2, title: 'Review emails', duration: 30, status: 'pending' },
        { id: 3, title: 'Team standup', duration: 15, status: 'pending' },
      ];
    case 'products':
      return [
        { id: 1, name: 'Organic Tomatoes', rating: 4.8, certifications: 'Organic, Fair Trade' },
        { id: 2, name: 'Almond Milk', rating: 4.5, certifications: 'Vegan, Non-GMO' },
        { id: 3, name: 'Wild Salmon', rating: 4.9, certifications: 'Sustainable, MSC' },
      ];
    case 'courses':
      return [
        { id: 1, name: 'Advanced Python', hours: 40, progress: 65 },
        { id: 2, name: 'Data Science Basics', hours: 30, progress: 40 },
        { id: 3, name: 'Cloud Architecture', hours: 25, progress: 0 },
      ];
    case 'nfts':
      return [
        { id: 1, name: 'Digital Art #001', price: 2.5, collection: 'Abstract Dreams' },
        { id: 2, name: 'Pixel Creatures #042', price: 1.8, collection: 'Retro Games' },
        { id: 3, name: 'Virtual Land #156', price: 5.0, collection: 'Metaverse' },
      ];
    default:
      return [];
  }
}

export function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function getRandomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
