-- Add missing INSERT policy for Managers on direct_notifications

CREATE POLICY "Managers can insert direct notifications" 
ON direct_notifications FOR INSERT 
WITH CHECK ( EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'manager') );
