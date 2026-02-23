export interface Database {
  public: {
    Tables: {
      tasks: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          status: 'todo' | 'doing' | 'done';
          priority_score: number;
          due_date: string | null;
          is_urgent: boolean;
          keywords: string[] | null;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          status?: 'todo' | 'doing' | 'done';
          priority_score?: number;
          due_date?: string | null;
          is_urgent?: boolean;
          keywords?: string[] | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          title?: string;
          status?: 'todo' | 'doing' | 'done';
          priority_score?: number;
          due_date?: string | null;
          is_urgent?: boolean;
          keywords?: string[] | null;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

export type Task = Database['public']['Tables']['tasks']['Row'];
