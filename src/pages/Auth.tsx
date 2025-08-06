import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Eye, EyeOff } from 'lucide-react';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';

export default function Auth() {
  const { signIn, signUp } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [signInForm, setSignInForm] = useState({
    email: '',
    password: ''
  });

  const [signUpForm, setSignUpForm] = useState({
    email: '',
    password: '',
    name: '',
    confirmPassword: '',
    country: '',
    profession: '',
    company: '',
    phone: ''
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showSignInPassword, setShowSignInPassword] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState('');
  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false);

  // Validation schemas
  const passwordSchema = z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[0-9]/, "Password must contain at least one number");

  const nameSchema = z.string()
    .min(3, "Full name must be at least 3 characters")
    .max(24, "Full name must not exceed 24 characters")
    .regex(/^[A-Za-z]/, "Full name must start with a letter")
    .regex(/^[A-Za-z\s.'-]+$/, "Full name can only contain letters, spaces, and basic punctuation (., ', -)")
    .refine((val) => val.trim().length > 0, "Full name cannot be only whitespace");

  const professionSchema = z.string()
    .min(2, "Designation must be at least 2 characters")
    .max(40, "Designation must not exceed 40 characters")
    .regex(/^[A-Za-z\s]+$/, "Designation can only contain letters and spaces")
    .refine((val) => val.trim().length > 0, "Designation cannot be only whitespace");

  const companySchema = z.string()
    .min(2, "Company name must be at least 2 characters")
    .max(60, "Company name must not exceed 60 characters")
    .regex(/^[A-Za-z0-9\s&.-]+$/, "Company name can only contain letters, numbers, spaces, and basic characters (&, -, .)")
    .refine((val) => val.trim().length > 0, "Company name cannot be only whitespace");

  const phoneSchema = z.string()
    .regex(/^\d{10,15}$/, "Phone number must be 10-15 digits")
    .optional()
    .or(z.literal(""));

  const countries = [
    "Afghanistan", "Albania", "Algeria", "Argentina", "Australia", "Austria", "Bangladesh", "Belgium", 
    "Brazil", "Bulgaria", "Canada", "Chile", "China", "Colombia", "Croatia", "Czech Republic", 
    "Denmark", "Egypt", "Finland", "France", "Germany", "Greece", "India", "Indonesia", "Iran", 
    "Iraq", "Ireland", "Israel", "Italy", "Japan", "Jordan", "Kenya", "South Korea", "Kuwait", 
    "Lebanon", "Malaysia", "Mexico", "Morocco", "Netherlands", "New Zealand", "Nigeria", "Norway", 
    "Pakistan", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", 
    "Saudi Arabia", "Singapore", "South Africa", "Spain", "Sweden", "Switzerland", "Thailand", 
    "Turkey", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Vietnam"
  ];

  // Validation functions
  const isSignInFormValid = signInForm.email.trim() !== '' && signInForm.password.trim() !== '';
  
  const isSignUpFormValid = signUpForm.name.trim() !== '' && 
    signUpForm.email.trim() !== '' && 
    signUpForm.country.trim() !== '' && 
    signUpForm.profession.trim() !== '' && 
    signUpForm.company.trim() !== '' && 
    signUpForm.password.trim() !== '' && 
    signUpForm.confirmPassword.trim() !== '';

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { error } = await signIn(signInForm.email, signInForm.password);
      
      if (error) {
        toast({
          title: "Sign In Failed",
          description: error.message,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Welcome back!",
          description: "You have been signed in successfully."
        });
        navigate('/');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const validatePassword = (password: string) => {
    try {
      passwordSchema.parse(password);
      return { isValid: true, message: "" };
    } catch (error) {
      if (error instanceof z.ZodError) {
        return { isValid: false, message: error.issues[0].message };
      }
      return { isValid: false, message: "Invalid password" };
    }
  };

  const validateName = (name: string) => {
    try {
      nameSchema.parse(name);
      return { isValid: true, message: "" };
    } catch (error) {
      if (error instanceof z.ZodError) {
        return { isValid: false, message: error.issues[0].message };
      }
      return { isValid: false, message: "Invalid name" };
    }
  };

  const validateProfession = (profession: string) => {
    try {
      professionSchema.parse(profession);
      return { isValid: true, message: "" };
    } catch (error) {
      if (error instanceof z.ZodError) {
        return { isValid: false, message: error.issues[0].message };
      }
      return { isValid: false, message: "Invalid profession" };
    }
  };

  const validateCompany = (company: string) => {
    try {
      companySchema.parse(company);
      return { isValid: true, message: "" };
    } catch (error) {
      if (error instanceof z.ZodError) {
        return { isValid: false, message: error.issues[0].message };
      }
      return { isValid: false, message: "Invalid company name" };
    }
  };

  const validatePhone = (phone: string) => {
    if (!phone.trim()) return { isValid: true, message: "" }; // Optional field
    try {
      phoneSchema.parse(phone);
      return { isValid: true, message: "" };
    } catch (error) {
      if (error instanceof z.ZodError) {
        return { isValid: false, message: error.issues[0].message };
      }
      return { isValid: false, message: "Invalid phone number" };
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate all required fields
    if (!signUpForm.name || !signUpForm.email || !signUpForm.country || 
        !signUpForm.profession || !signUpForm.company || !signUpForm.password || !signUpForm.confirmPassword) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    // Validate name
    const nameValidation = validateName(signUpForm.name);
    if (!nameValidation.isValid) {
      toast({
        title: "Invalid Name",
        description: nameValidation.message,
        variant: "destructive"
      });
      return;
    }

    // Validate profession
    const professionValidation = validateProfession(signUpForm.profession);
    if (!professionValidation.isValid) {
      toast({
        title: "Invalid Designation",
        description: professionValidation.message,
        variant: "destructive"
      });
      return;
    }

    // Validate company
    const companyValidation = validateCompany(signUpForm.company);
    if (!companyValidation.isValid) {
      toast({
        title: "Invalid Company Name",
        description: companyValidation.message,
        variant: "destructive"
      });
      return;
    }

    // Validate phone (optional)
    const phoneValidation = validatePhone(signUpForm.phone);
    if (!phoneValidation.isValid) {
      toast({
        title: "Invalid Phone Number",
        description: phoneValidation.message,
        variant: "destructive"
      });
      return;
    }

    // Validate password
    const passwordValidation = validatePassword(signUpForm.password);
    if (!passwordValidation.isValid) {
      toast({
        title: "Invalid Password",
        description: passwordValidation.message,
        variant: "destructive"
      });
      return;
    }
    
    if (signUpForm.password !== signUpForm.confirmPassword) {
      toast({
        title: "Password Mismatch",
        description: "Passwords do not match.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);

    try {
      const { error } = await signUp(
        signUpForm.email, 
        signUpForm.password, 
        signUpForm.name,
        signUpForm.phone || undefined,
        signUpForm.country,
        signUpForm.profession,
        signUpForm.company
      );
      
      if (error) {
        toast({
          title: "Sign Up Failed",
          description: error.message,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Account Created!",
          description: "Please check your email to verify your account."
        });
        navigate('/');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!forgotPasswordEmail) {
      setShowForgotPassword(true);
      return;
    }

    setForgotPasswordLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(forgotPasswordEmail, {
        redirectTo: `${window.location.origin}/auth?mode=reset`
      });

      if (error) {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive"
        });
      } else {
        toast({
          title: "Password Reset Email Sent",
          description: "Please check your email for the password reset link."
        });
        setShowForgotPassword(false);
        setForgotPasswordEmail('');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive"
      });
    } finally {
      setForgotPasswordLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <img 
            src="/lovable-uploads/430d7ebf-2d61-422c-8fc7-ea5be406255b.png" 
            alt="Effect3 Logo" 
            className="w-16 h-16 mx-auto mb-4 rounded-full"
          />
          <h1 className="text-2xl font-bold text-foreground">Welcome to EFFECT3</h1>
          <p className="text-muted-foreground">Your Business Validation Agent</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Get Started</CardTitle>
            <CardDescription>
              Sign in to your account or create a new one
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Sign In</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="signin">
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div>
                    <Label htmlFor="signin-email">Email</Label>
                    <Input
                      id="signin-email"
                      type="email"
                      value={signInForm.email}
                      onChange={(e) => setSignInForm(prev => ({ ...prev, email: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="signin-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="signin-password"
                        type={showSignInPassword ? "text" : "password"}
                        value={signInForm.password}
                        onChange={(e) => setSignInForm(prev => ({ ...prev, password: e.target.value }))}
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowSignInPassword(!showSignInPassword)}
                      >
                        {showSignInPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading || !isSignInFormValid}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Sign In
                  </Button>
                  {showForgotPassword ? (
                    <div className="space-y-2">
                      <Input
                        type="email"
                        placeholder="Enter your email address"
                        value={forgotPasswordEmail}
                        onChange={(e) => setForgotPasswordEmail(e.target.value)}
                        required
                      />
                      <div className="flex gap-2">
                        <Button 
                          type="button" 
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => setShowForgotPassword(false)}
                        >
                          Cancel
                        </Button>
                        <Button 
                          type="button" 
                          size="sm"
                          className="flex-1"
                          onClick={handleForgotPassword}
                          disabled={forgotPasswordLoading || !forgotPasswordEmail.trim()}
                        >
                          {forgotPasswordLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                          Send Reset Email
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Button 
                      type="button" 
                      variant="link" 
                      className="w-full text-sm text-muted-foreground"
                      onClick={() => setShowForgotPassword(true)}
                    >
                      Forgot Password?
                    </Button>
                  )}
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div>
                    <Label htmlFor="signup-name">Full Name *</Label>
                    <Input
                      id="signup-name"
                      type="text"
                      value={signUpForm.name}
                      onChange={(e) => setSignUpForm(prev => ({ ...prev, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="signup-email">Email *</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      value={signUpForm.email}
                      onChange={(e) => setSignUpForm(prev => ({ ...prev, email: e.target.value }))}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="signup-country">Country *</Label>
                    <Select value={signUpForm.country} onValueChange={(value) => setSignUpForm(prev => ({ ...prev, country: value }))}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select your country" />
                      </SelectTrigger>
                      <SelectContent>
                        {countries.map((country) => (
                          <SelectItem key={country} value={country}>
                            {country}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="signup-profession">Designation *</Label>
                    <Input
                      id="signup-profession"
                      type="text"
                      value={signUpForm.profession}
                      onChange={(e) => setSignUpForm(prev => ({ ...prev, profession: e.target.value }))}
                      placeholder="e.g., Software Engineer, Marketing Manager"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="signup-company">Company / Institution *</Label>
                    <Input
                      id="signup-company"
                      type="text"
                      value={signUpForm.company}
                      onChange={(e) => setSignUpForm(prev => ({ ...prev, company: e.target.value }))}
                      placeholder="e.g., Google, Stanford University"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="signup-phone">Phone Number</Label>
                    <Input
                      id="signup-phone"
                      type="tel"
                      value={signUpForm.phone}
                      onChange={(e) => setSignUpForm(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="e.g., 1234567890"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Optional. 10-15 digits only if provided
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="signup-password">Password *</Label>
                    <div className="relative">
                      <Input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        value={signUpForm.password}
                        onChange={(e) => setSignUpForm(prev => ({ ...prev, password: e.target.value }))}
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Must be 8+ characters with uppercase, lowercase, and number
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="signup-confirm">Confirm Password *</Label>
                    <div className="relative">
                      <Input
                        id="signup-confirm"
                        type={showConfirmPassword ? "text" : "password"}
                        value={signUpForm.confirmPassword}
                        onChange={(e) => setSignUpForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                        required
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                    </div>
                  </div>
                  <Button type="submit" className="w-full" disabled={loading || !isSignUpFormValid}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Account
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}