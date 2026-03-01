export interface Profile {
  id: number;
  current_savings: number;
  monthly_income: number;
  fixed_expenses: number;
}

export interface Goal {
  id: number;
  name: string;
  target_amount: number;
  current_amount: number;
  deadline: string;
  image_url: string;
  priority: number;
  daily_target: number;
}

export interface Transaction {
  id: number;
  date: string;
  description: string;
  category: string;
  amount: number;
  type: 'income' | 'expense';
  goal_impact?: string;
}
