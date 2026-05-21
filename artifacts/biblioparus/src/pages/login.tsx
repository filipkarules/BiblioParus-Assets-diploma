import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Anchor, ArrowRight, Loader2 } from "lucide-react";
import logoPath from "@assets/sevsu_logo_1779329825153.png";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(1, { message: "Password is required." }),
});

export default function Login() {
  const [, setLocation] = useLocation();
  const { login: setAuthToken } = useAuth();
  const { toast } = useToast();
  const loginMutation = useLogin();
  
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = (values: z.infer<typeof loginSchema>) => {
    loginMutation.mutate({ data: values }, {
      onSuccess: (response) => {
        setAuthToken(response.token);
        toast({
          title: "Welcome aboard!",
          description: "You have successfully docked at BiblioParus.",
        });
        setLocation("/dashboard");
      },
      onError: (error: any) => {
        toast({
          title: "Authentication Failed",
          description: error?.message || "Please check your credentials and try again.",
          variant: "destructive",
        });
      }
    });
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="flex flex-col items-center mb-8">
            <Link href="/" className="inline-block mb-6">
              <img src={logoPath} alt="SevSU Logo" className="w-16 h-16 rounded-full bg-white p-1 shadow-md" />
            </Link>
            <h1 className="text-3xl font-bold text-center">Welcome back</h1>
            <p className="text-muted-foreground mt-2 text-center">Enter your credentials to access your sea library</p>
          </div>

          <Card className="border-border shadow-lg">
            <CardContent className="pt-6">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input placeholder="navigator@sevsu.ru" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex justify-between items-center">
                          Password
                          <Link href="/forgot-password" className="text-xs text-primary hover:underline">
                            Forgot password?
                          </Link>
                        </FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="••••••••" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full mt-6" disabled={loginMutation.isPending}>
                    {loginMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Anchor className="w-4 h-4 mr-2" />
                    )}
                    Set Sail
                  </Button>
                </form>
              </Form>
            </CardContent>
            <CardFooter className="flex justify-center border-t border-border p-4 bg-muted/20">
              <p className="text-sm text-muted-foreground">
                Don't have an account?{" "}
                <Link href="/register" className="text-primary font-medium hover:underline">
                  Join the crew
                </Link>
              </p>
            </CardFooter>
          </Card>
        </motion.div>
      </div>

      {/* Right side - visual */}
      <div className="hidden lg:flex flex-1 bg-primary relative overflow-hidden flex-col items-center justify-center p-12 text-primary-foreground">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iMjAwIiB2aWV3Qm94PSIwIDAgODAwIDIwMCI+PHBhdGggZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2Utd2lkdGg9IjIiIGQ9Ik0wIDEwMEMyMDAgMTAwIDIwMCAwIDQwMCAwQzYwMCAwIDYwMCAxMDAgODAwIDEwMCIvPjxwYXRoIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIyIiBkPSJNMCAxNTBDMjAwIDE1MCAyMDAgNTAgNDAwIDUwQzYwMCA1MCA2MDAgMTUwIDgwMCAxNTAiLz48L3N2Zz4=')] bg-repeat opacity-20" />
        
        <div className="relative z-10 max-w-lg">
          <Badge variant="outline" className="mb-6 border-primary-foreground/30 text-primary-foreground">
            Academic Excellence
          </Badge>
          <h2 className="text-4xl font-bold mb-6 leading-tight">
            Navigate through oceans of knowledge.
          </h2>
          <p className="text-primary-foreground/80 text-lg mb-8">
            BiblioParus equips you with the best charts and instruments for your academic journey. Connect with peers, share insights, and conquer your exams.
          </p>
          
          <div className="grid grid-cols-2 gap-6 mt-12">
            <div className="bg-primary-foreground/10 rounded-xl p-4 backdrop-blur-sm border border-primary-foreground/10">
              <h3 className="font-bold text-2xl mb-1">10k+</h3>
              <p className="text-sm text-primary-foreground/70">Materials</p>
            </div>
            <div className="bg-primary-foreground/10 rounded-xl p-4 backdrop-blur-sm border border-primary-foreground/10">
              <h3 className="font-bold text-2xl mb-1">50+</h3>
              <p className="text-sm text-primary-foreground/70">Universities</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
