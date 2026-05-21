import { Link, useLocation } from "wouter";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Anchor, BookOpen, GraduationCap, Loader2 } from "lucide-react";
import logoPath from "@assets/sevsu_logo_1779329825153.png";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n";

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["student", "teacher"] as const),
  university: z.string().optional(),
});

export default function Register() {
  const [, setLocation] = useLocation();
  const { login: setAuthToken } = useAuth();
  const { toast } = useToast();
  const registerMutation = useRegister();
  const { t } = useI18n();

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "", role: "student", university: "SevSU" },
  });

  const onSubmit = (values: z.infer<typeof registerSchema>) => {
    registerMutation.mutate({ data: values }, {
      onSuccess: (response) => {
        setAuthToken(response.token);
        toast({ title: t("register.success"), description: t("register.success.desc") });
        setLocation("/dashboard");
      },
      onError: () => {
        toast({ title: t("register.error"), variant: "destructive" });
      }
    });
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex flex-1 bg-secondary relative overflow-hidden flex-col items-center justify-center p-12 text-secondary-foreground">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI4MDAiIGhlaWdodD0iMjAwIiB2aWV3Qm94PSIwIDAgODAwIDIwMCI+PHBhdGggZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utb3BhY2l0eT0iMC4xIiBzdHJva2Utd2lkdGg9IjIiIGQ9Ik0wIDEwMEMyMDAgMTAwIDIwMCAwIDQwMCAwQzYwMCAwIDYwMCAxMDAgODAwIDEwMCIvPjxwYXRoIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLW9wYWNpdHk9IjAuMSIgc3Ryb2tlLXdpZHRoPSIyIiBkPSJNMCAxNTBDMjAwIDE1MCAyMDAgNTAgNDAwIDUwQzYwMCA1MCA2MDAgMTUwIDgwMCAxNTAiLz48L3N2Zz4=')] bg-repeat opacity-20" />
        <div className="relative z-10 max-w-lg">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mb-6 border border-secondary-foreground/30 text-secondary-foreground">
            Join the Crew
          </span>
          <h2 className="text-4xl font-bold mb-6 leading-tight">{t("register.hero.title")}</h2>
          <p className="text-secondary-foreground/80 text-lg mb-8">{t("register.hero.subtitle")}</p>
          <div className="space-y-6 mt-12">
            <div className="flex items-start gap-4">
              <div className="bg-secondary-foreground/20 p-3 rounded-lg backdrop-blur-sm">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg">{t("register.hero.feature1.title")}</h3>
                <p className="text-secondary-foreground/70">{t("register.hero.feature1.desc")}</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-secondary-foreground/20 p-3 rounded-lg backdrop-blur-sm">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg">{t("register.hero.feature2.title")}</h3>
                <p className="text-secondary-foreground/70">{t("register.hero.feature2.desc")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-md">
          <div className="flex flex-col items-center mb-8">
            <Link href="/" className="inline-block mb-6 lg:hidden">
              <img src={logoPath} alt="SevSU Logo" className="w-16 h-16 rounded-full bg-white p-1 shadow-md" />
            </Link>
            <h1 className="text-3xl font-bold text-center">{t("register.title")}</h1>
            <p className="text-muted-foreground mt-2 text-center">{t("register.subtitle")}</p>
          </div>

          <Card className="border-border shadow-lg">
            <CardContent className="pt-6">
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem className="space-y-3 mb-6">
                        <FormLabel>{t("register.role.label")}</FormLabel>
                        <FormControl>
                          <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="grid grid-cols-2 gap-4">
                            <FormItem>
                              <FormLabel className="[&:has([data-state=checked])>div]:border-primary [&:has([data-state=checked])>div]:bg-primary/5 cursor-pointer">
                                <FormControl>
                                  <RadioGroupItem value="student" className="sr-only" />
                                </FormControl>
                                <div className="border-2 border-border rounded-lg p-4 text-center hover:bg-muted/50 transition-colors">
                                  <GraduationCap className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                                  <span className="font-medium">{t("register.role.student")}</span>
                                </div>
                              </FormLabel>
                            </FormItem>
                            <FormItem>
                              <FormLabel className="[&:has([data-state=checked])>div]:border-secondary [&:has([data-state=checked])>div]:bg-secondary/5 cursor-pointer">
                                <FormControl>
                                  <RadioGroupItem value="teacher" className="sr-only" />
                                </FormControl>
                                <div className="border-2 border-border rounded-lg p-4 text-center hover:bg-muted/50 transition-colors">
                                  <BookOpen className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                                  <span className="font-medium">{t("register.role.teacher")}</span>
                                </div>
                              </FormLabel>
                            </FormItem>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField control={form.control} name="name" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("register.name")}</FormLabel>
                      <FormControl><Input placeholder="Иван Иванов" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="email" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("register.email")}</FormLabel>
                      <FormControl><Input placeholder="navigator@sevsu.ru" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="password" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("register.password")}</FormLabel>
                      <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="university" render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("register.university")}</FormLabel>
                      <FormControl><Input placeholder="СевГУ" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                  <Button type="submit" className="w-full mt-6" disabled={registerMutation.isPending}>
                    {registerMutation.isPending ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Anchor className="w-4 h-4 mr-2" />}
                    {t("register.submit")}
                  </Button>
                </form>
              </Form>
            </CardContent>
            <CardFooter className="flex justify-center border-t border-border p-4 bg-muted/20">
              <p className="text-sm text-muted-foreground">
                {t("register.hasAccount")}{" "}
                <Link href="/login" className="text-primary font-medium hover:underline">{t("register.signIn")}</Link>
              </p>
            </CardFooter>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
