'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export default function PrivacyPage() {
  const [privacySettings, setPrivacySettings] = useState({
    show_allergies: true,
    show_medications: true,
    show_contact: true,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          window.location.href = '/login';
          return;
        }

        const { data: profile, error } = await supabase
          .from('profiles')
          .select('show_allergies, show_medications, show_contact')
          .eq('id', user.id)
          .single();

        if (error) throw error;
        if (profile) {
          setPrivacySettings({
            show_allergies: profile.show_allergies ?? true,
            show_medications: profile.show_medications ?? true,
            show_contact: profile.show_contact ?? true,
          });
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
        toast.error('Failed to load privacy settings');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [supabase]);

  const handleToggle = async (field: keyof typeof privacySettings) => {
    const newValue = !privacySettings[field];
    
    // Optimistic update
    setPrivacySettings(prev => ({
      ...prev,
      [field]: newValue
    }));

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ [field]: newValue })
        .eq('id', (await supabase.auth.getUser()).data.user?.id);

      if (error) throw error;
      toast.success('Privacy settings updated');
    } catch (error) {
      // Revert on error
      setPrivacySettings(prev => ({
        ...prev,
        [field]: !newValue
      }));
      console.error('Error updating privacy setting:', error);
      toast.error('Failed to update setting');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>Privacy Settings</CardTitle>
          <CardDescription>
            Control what information is visible on your public profile
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <Label htmlFor="allergies-toggle" className="text-base font-medium">
                Show Allergies
              </Label>
              <p className="text-sm text-muted-foreground">
                {privacySettings.show_allergies 
                  ? 'Your allergies are visible on your profile'
                  : 'Your allergies are hidden from your profile'}
              </p>
            </div>
            <Switch
              id="allergies-toggle"
              checked={privacySettings.show_allergies}
              onCheckedChange={() => handleToggle('show_allergies')}
              className="data-[state=checked]:bg-blue-600"
            />
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <Label htmlFor="medications-toggle" className="text-base font-medium">
                Show Medications
              </Label>
              <p className="text-sm text-muted-foreground">
                {privacySettings.show_medications 
                  ? 'Your medications are visible on your profile'
                  : 'Your medications are hidden from your profile'}
              </p>
            </div>
            <Switch
              id="medications-toggle"
              checked={privacySettings.show_medications}
              onCheckedChange={() => handleToggle('show_medications')}
              className="data-[state=checked]:bg-blue-600"
            />
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <Label htmlFor="contact-toggle" className="text-base font-medium">
                Show Emergency Contact
              </Label>
              <p className="text-sm text-muted-foreground">
                {privacySettings.show_contact 
                  ? 'Your emergency contact is visible on your profile'
                  : 'Your emergency contact is hidden from your profile'}
              </p>
            </div>
            <Switch
              id="contact-toggle"
              checked={privacySettings.show_contact}
              onCheckedChange={() => handleToggle('show_contact')}
              className="data-[state=checked]:bg-blue-600"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
