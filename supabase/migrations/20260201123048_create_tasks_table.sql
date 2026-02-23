/*
  # Smart Task Planner Schema

  ## New Tables
  
  ### `tasks`
  - `id` (uuid, primary key) - Unique identifier for each task
  - `user_id` (uuid, foreign key) - References auth.users
  - `title` (text) - Task title/description
  - `status` (text) - Task status: 'todo', 'doing', 'done'
  - `priority_score` (integer) - Calculated priority score (0-100)
  - `due_date` (timestamptz) - When the task is due
  - `is_urgent` (boolean) - Whether task is marked urgent
  - `keywords` (text[]) - Extracted keywords from NLP
  - `completed_at` (timestamptz) - When task was completed
  - `created_at` (timestamptz) - When task was created
  - `updated_at` (timestamptz) - Last update timestamp

  ## Security
  - Enable RLS on tasks table
  - Users can only access their own tasks
  - Separate policies for SELECT, INSERT, UPDATE, DELETE operations
*/

CREATE TABLE IF NOT EXISTS tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  status text DEFAULT 'todo' CHECK (status IN ('todo', 'doing', 'done')),
  priority_score integer DEFAULT 50 CHECK (priority_score >= 0 AND priority_score <= 100),
  due_date timestamptz,
  is_urgent boolean DEFAULT false,
  keywords text[],
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view only their own tasks
CREATE POLICY "Users can view own tasks"
  ON tasks FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy: Users can insert their own tasks
CREATE POLICY "Users can insert own tasks"
  ON tasks FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own tasks
CREATE POLICY "Users can update own tasks"
  ON tasks FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own tasks
CREATE POLICY "Users can delete own tasks"
  ON tasks FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS tasks_user_id_idx ON tasks(user_id);
CREATE INDEX IF NOT EXISTS tasks_status_idx ON tasks(status);
CREATE INDEX IF NOT EXISTS tasks_due_date_idx ON tasks(due_date);