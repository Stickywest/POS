import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { CheckCircle, Settings } from "lucide-react";

export const AdminSetup = () => {
  const [isSetupComplete, setIsSetupComplete] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    checkAdminExists();
  }, []);

  const checkAdminExists = async () => {
    try {
      setChecking(true);
      const { data, error } = await supabase
        .from("cashiers")
        .select("id")
        .eq("role", "admin")
        .limit(1);

      if (error) throw error;
      
      setIsSetupComplete(data && data.length > 0);
    } catch (error) {
      console.error("Error checking admin:", error);
    } finally {
      setChecking(false);
    }
  };

  const createAdminAccount = async () => {
    setLoading(true);
    try {
      // Create admin user account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: "stephengioche30@gmail.com",
        password: "Admin@watamu",
        options: {
          emailRedirectTo: `${window.location.origin}/`,
        },
      });

      if (authError) throw authError;

      if (authData.user) {
        // Create admin profile
        const { error: profileError } = await supabase
          .from("cashiers")
          .insert({
            user_id: authData.user.id,
            name: "System Administrator",
            employee_id: "ADMIN001",
            role: "admin",
          });

        if (profileError) throw profileError;

        toast({
          title: "Admin Account Created!",
          description: "Default admin account has been set up successfully.",
        });

        setIsSetupComplete(true);
      }
    } catch (error: any) {
      toast({
        title: "Setup Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="p-6">
          <div className="text-center">
            <Settings className="h-8 w-8 animate-spin mx-auto mb-2" />
            <p>Checking system setup...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (isSetupComplete) {
    return (
      <Card className="w-full max-w-md mx-auto border-green-200">
        <CardContent className="p-6">
          <div className="text-center">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-green-800 mb-2">
              Admin Account Ready
            </h3>
            <p className="text-sm text-green-600 mb-4">
              The system administrator account is already set up.
            </p>
            <p className="text-xs text-muted-foreground">
              Admin Email: stephengioche30@gmail.com
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto border-orange-200">
      <CardHeader className="text-center">
        <CardTitle className="text-xl text-orange-800">
          System Setup Required
        </CardTitle>
        <CardDescription>
          Create the default administrator account to manage the POS system
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-orange-50 p-4 rounded-lg border border-orange-200">
          <h4 className="font-semibold text-orange-800 mb-2">Admin Account Details:</h4>
          <ul className="text-sm text-orange-700 space-y-1">
            <li><strong>Email:</strong> stephengioche30@gmail.com</li>
            <li><strong>Password:</strong> Admin@watamu</li>
            <li><strong>Role:</strong> System Administrator</li>
            <li><strong>Employee ID:</strong> ADMIN001</li>
          </ul>
        </div>
        
        <Button 
          onClick={createAdminAccount}
          className="w-full"
          size="lg"
          disabled={loading}
        >
          {loading ? "Creating Admin Account..." : "Setup Administrator Account"}
        </Button>
        
        <p className="text-xs text-muted-foreground text-center">
          This will create the master admin account for managing cashiers, menu items, and viewing sales reports.
        </p>
      </CardContent>
    </Card>
  );
};