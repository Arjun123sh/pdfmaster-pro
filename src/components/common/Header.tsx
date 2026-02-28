"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Menu, X, ChevronDown, User, LogOut, Settings } from "lucide-react";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { toolCategories, getToolsByCategory } from "@/config/tools";
import { useAuth } from "@/contexts/AuthContext";

const Header: React.FC = () => {
  const router = useRouter();
  const { user, signOut, isLoading } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [activeDropdown, setActiveDropdown] = React.useState<string | null>(null);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-xl">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            <Logo />

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {toolCategories.slice(0, 4).map((category) => (
                <div
                  key={category.id}
                  className="relative"
                  onMouseEnter={() => setActiveDropdown(category.id)}
                  onMouseLeave={() => setActiveDropdown(null)}
                >
                  <button className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-[var(--muted-foreground)] hover:text-foreground transition-colors rounded-lg hover:bg-[var(--muted)]">
                    {category.name}
                    <ChevronDown className="w-4 h-4" />
                  </button>

                  {activeDropdown === category.id && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute top-full left-0 mt-1 w-64 p-2 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xl"
                    >
                      {getToolsByCategory(category.id).map((tool) => (
                        <Link
                          key={tool.id}
                          href={`/tools/${tool.id}`}
                          className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-[var(--muted)] transition-colors"
                        >
                          <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", tool.color)}>
                            <span className="text-white text-xs font-bold">
                              {tool.name.charAt(0)}
                            </span>
                          </div>
                          <div>
                            <p className="text-sm font-medium">{tool.name}</p>
                            <p className="text-xs text-[var(--muted-foreground)]">
                              {tool.description.slice(0, 40)}...
                            </p>
                          </div>
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </div>
              ))}

              <Link
                href="/tools"
                className="px-3 py-2 text-sm font-medium text-[var(--muted-foreground)] hover:text-foreground transition-colors rounded-lg hover:bg-[var(--muted)]"
              >
                All Tools
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            {isLoading ? (
              <div className="hidden sm:flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[var(--muted)] animate-pulse" />
              </div>
            ) : user ? (
              <div className="hidden sm:flex items-center gap-2">
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[var(--muted)] transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-primary-500 flex items-center justify-center">
                      <span className="text-white text-sm font-medium">
                        {user.email?.charAt(0).toUpperCase() || "U"}
                      </span>
                    </div>
                    <span className="text-sm font-medium max-w-[120px] truncate">
                      {user.email?.split("@")[0]}
                    </span>
                    <ChevronDown className="w-4 h-4 text-[var(--muted-foreground)]" />
                  </button>

                  {userMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="absolute right-0 top-full mt-1 w-48 p-2 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xl"
                    >
                      <p className="px-3 py-2 text-xs text-[var(--muted-foreground)] truncate">
                        {user.email}
                      </p>
                      <div className="border-t border-[var(--border)] mt-2 pt-2">
                        <button
                          onClick={() => {
                            setUserMenuOpen(false);
                            router.push("/dashboard");
                          }}
                          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg hover:bg-[var(--muted)] transition-colors text-left"
                        >
                          <User className="w-4 h-4" />
                          <span className="text-sm">Dashboard</span>
                        </button>
                        <button
                          onClick={() => {
                            setUserMenuOpen(false);
                            router.push("/settings");
                          }}
                          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg hover:bg-[var(--muted)] transition-colors text-left"
                        >
                          <Settings className="w-4 h-4" />
                          <span className="text-sm">Settings</span>
                        </button>
                        <button
                          onClick={handleSignOut}
                          className="flex items-center gap-3 w-full px-3 py-2 rounded-lg hover:bg-[var(--muted)] transition-colors text-left text-error-600"
                        >
                          <LogOut className="w-4 h-4" />
                          <span className="text-sm">Sign out</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm">
                    Log in
                  </Button>
                </Link>
                <Link href="/signup">
                  <Button size="sm">Sign up free</Button>
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              className="lg:hidden p-2 rounded-lg hover:bg-[var(--muted)] transition-colors"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden py-4 border-t border-[var(--border)]"
          >
            <nav className="flex flex-col gap-2">
              {toolCategories.map((category) => (
                <Link
                  key={category.id}
                  href={`/tools?category=${category.id}`}
                  className="px-3 py-2 text-sm font-medium hover:bg-[var(--muted)] rounded-lg transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {category.name}
                </Link>
              ))}
              <Link
                href="/tools"
                className="px-3 py-2 text-sm font-medium hover:bg-[var(--muted)] rounded-lg transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                All Tools
              </Link>
              {user ? (
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium hover:bg-[var(--muted)] rounded-lg transition-colors text-left text-error-600 mt-2 pt-4 border-t border-[var(--border)]"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              ) : (
                <div className="flex gap-2 pt-4 border-t border-[var(--border)] mt-2">
                  <Link href="/login" className="flex-1">
                    <Button variant="outline" className="w-full">
                      Log in
                    </Button>
                  </Link>
                  <Link href="/signup" className="flex-1">
                    <Button className="w-full">Sign up</Button>
                  </Link>
                </div>
              )}
            </nav>
          </motion.div>
        )}
      </div>
    </header>
  );
};

export { Header };
