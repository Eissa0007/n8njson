export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  deadline: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface ProductivityData {
  productivity_tool: {
    name: string;
    version: string;
    description: string;
    categories: Category[];
    tasks: Task[];
  };
}
