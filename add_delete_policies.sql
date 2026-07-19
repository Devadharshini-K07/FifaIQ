-- Add missing DELETE policies for Managers to allow the Reset Demo feature to work

-- 1. Allow Managers to delete Lucky Draw Winners
CREATE POLICY "Managers can delete lucky draw winners" 
ON lucky_draw_winners FOR DELETE 
USING ( EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'manager') );

-- 2. Allow Managers to delete Direct Notifications
CREATE POLICY "Managers can delete direct notifications" 
ON direct_notifications FOR DELETE 
USING ( EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'manager') );

-- 3. Allow Managers to delete Broadcast Notifications
CREATE POLICY "Managers can delete broadcast notifications" 
ON broadcast_notifications FOR DELETE 
USING ( EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'manager') );
