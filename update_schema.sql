-- Update profiles table to support credits and modification features

-- Add new columns if they don't exist
ALTER TABLE profiles 
ADD COLUMN IF NOT EXISTS credits int DEFAULT 5, -- Default 5 free credits
ADD COLUMN IF NOT EXISTS plan_type text DEFAULT 'free', -- 'free', 'starter', 'pro', 'business'
ADD COLUMN IF NOT EXISTS total_generations int DEFAULT 0; -- Lifetime counter

-- Update existing rows to have default values if they are null
UPDATE profiles SET credits = 5 WHERE credits IS NULL;
UPDATE profiles SET plan_type = 'free' WHERE plan_type IS NULL;
UPDATE profiles SET total_generations = generations_count WHERE total_generations IS NULL AND generations_count IS NOT NULL;

-- Remove old column if desired, or keep for backward compatibility
-- ALTER TABLE profiles DROP COLUMN generations_limit; -- Keeping it for now might be safer

-- Create a function to deduct credits safely
CREATE OR REPLACE FUNCTION deduct_credit(user_id uuid, cost int)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_credits int;
BEGIN
  SELECT credits INTO current_credits FROM profiles WHERE id = user_id;
  
  IF current_credits >= cost THEN
    UPDATE profiles 
    SET credits = credits - cost,
        total_generations = total_generations + 1
    WHERE id = user_id;
    RETURN true;
  ELSE
    RETURN false;
  END IF;
END;
$$;
