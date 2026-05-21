import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import {
  LogOut,
  User,
  Settings,
  BookOpen,
  Home,
  Bookmark,
  Shield,
  Menu,
  Moon,
  Sun,
  Languages,
} from "lucide-react";
import logoPath from "@assets/sevsu_logo_1779329825153.png";
import { useTheme } from "next-themes";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useI18n } from "@/lib/i18n";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const { user, logout, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const { theme, setTheme } = useTheme();
  const { t, lang, setLang } = useI18n();

  const navItems = [
    { href: "/dashboard", label: t("nav.dashboard"), icon: Home, show: isAuthenticated },
    { href: "/materials", label: t("nav.library"), icon: BookOpen, show: true },
    { href: "/subjects", label: t("nav.subjects"), icon: BookOpen, show: true },
    { href: "/bookmarks", label: t("nav.bookmarks"), icon: Bookmark, show: isAuthenticated },
    { href: "/admin", label: t("nav.admin"), icon: Shield, show: user?.role === "admin" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-md supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 flex flex-col">
                <Link href="/" className="flex items-center gap-2 mb-8 mt-4">
                  <img src={logoPath} alt="SevSU Logo" className="w-8 h-8 rounded-full" />
                  <span className="font-bold text-xl tracking-tight">Biblio<span className="text-primary">Parus</span></span>
                </Link>
                <div className="flex flex-col gap-2">
                  {navItems.filter(item => item.show).map((item) => (
                    <Link key={item.href} href={item.href}>
                      <Button variant={location === item.href ? "secondary" : "ghost"} className="w-full justify-start gap-2">
                        <item.icon className="w-4 h-4" />
                        {item.label}
                      </Button>
                    </Link>
                  ))}
                </div>
              </SheetContent>
            </Sheet>

            <Link href="/" className="flex items-center gap-2">
              <img src={logoPath} alt="SevSU Logo" className="w-8 h-8 rounded-full bg-white p-0.5" />
              <span className="font-bold text-xl tracking-tight hidden sm:inline-block">Biblio<span className="text-primary">Parus</span></span>
            </Link>

            <nav className="hidden md:flex items-center gap-1 ml-6">
              {navItems.filter(item => item.show).map((item) => (
                <Link key={item.href} href={item.href}>
                  <Button variant={location === item.href ? "secondary" : "ghost"} size="sm" className="gap-2">
                    <item.icon className="w-4 h-4" />
                    {item.label}
                  </Button>
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLang(lang === "en" ? "ru" : "en")}
              className="gap-1.5 font-semibold text-xs px-2.5"
              title="Switch language"
            >
              <Languages className="h-4 w-4" />
              {lang === "en" ? "RU" : "EN"}
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              <Sun className="h-5 w-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-5 w-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              <span className="sr-only">Toggle theme</span>
            </Button>

            {isAuthenticated ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={user?.avatarUrl || ""} alt={user?.name || "User"} />
                      <AvatarFallback className="bg-primary/10 text-primary">{user?.name?.substring(0, 2).toUpperCase() || "U"}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user?.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user?.email}</p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href={`/profile/${user?.id}`} className="cursor-pointer flex items-center w-full">
                      <User className="mr-2 h-4 w-4" />
                      <span>{t("nav.profile")}</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/profile/settings" className="cursor-pointer flex items-center w-full">
                      <Settings className="mr-2 h-4 w-4" />
                      <span>{t("nav.settings")}</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-red-600 dark:text-red-400 cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>{t("nav.logout")}</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2 ml-1">
                <Link href="/login">
                  <Button variant="ghost" size="sm">{t("nav.signIn")}</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">{t("nav.signUp")}</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="py-6 md:px-8 md:py-0 border-t border-border/40">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            Built by <span className="font-semibold text-primary">SevSU</span>. {t("footer.tagline")}
          </p>
        </div>
      </footer>
    </div>
  );
}
