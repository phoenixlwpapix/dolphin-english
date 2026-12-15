"use client";

import { useState, useRef, useEffect, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Button, LanguageSwitcher, ThemeToggle, Modal } from "@/components/ui";
import {
  BookOpenIcon,
  CompassIcon,
  BarChart3Icon,
  BookAIcon,
  ShieldIcon,
  SettingsIcon,
  LogOutIcon,
  UserIcon,
  GemIcon,
  MenuIcon,
  XIcon,
} from "@/components/ui/Icons";
import { SignInForm } from "@/components/auth";
import { useI18n } from "@/lib/i18n";
import { useAuthActions } from "@convex-dev/auth/react";

export type NavTab =
  | "explore"
  | "my"
  | "settings"
  | "analytics"
  | "vocab"
  | "admin";

interface HeaderProps {
  children?: ReactNode;
  isSignInOpen?: boolean;
  onSignInOpenChange?: (isOpen: boolean) => void;
  variant?: "default" | "landing";
  activeTab?: NavTab;
  onTabChange?: (tab: NavTab) => void;
}

export function Header({
  children,
  isSignInOpen,
  onSignInOpenChange,
  variant = "default",
  activeTab,
  onTabChange,
}: HeaderProps) {
  const { t, language } = useI18n();
  const { signOut } = useAuthActions();
  const pathname = usePathname();
  const currentUser = useQuery(api.users.getCurrentUser);
  const creditInfo = useQuery(api.credits.getBalance);
  const [internalSignInOpen, setInternalSignInOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  const isAdmin = currentUser?.role === "admin";
  const creditBalanceText =
    creditInfo === undefined ? "..." : String(creditInfo?.balance ?? 0);

  useEffect(() => {
    if (variant !== "landing") return;

    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [variant]);

  // Close user menu on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setIsUserMenuOpen(false);
      }
    }
    if (isUserMenuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isUserMenuOpen]);

  const handleTabChange = (tab: NavTab) => {
    onTabChange?.(tab);
    setIsMobileMenuOpen(false);
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      await signOut();
    } finally {
      setIsSigningOut(false);
      setIsUserMenuOpen(false);
    }
  };

  const showSignInModal = isSignInOpen ?? internalSignInOpen;
  const setShowSignInModal = onSignInOpenChange ?? setInternalSignInOpen;

  const headerClasses =
    variant === "landing"
      ? `fixed z-50 transition-[top,width,border-radius,box-shadow] duration-300 ease-out ${
          isScrolled
            ? "top-0 left-0 w-full rounded-none border-b-2 border-border bg-card/95 backdrop-blur-md shadow-sm"
            : "top-4 left-1/2 -translate-x-1/2 w-[calc(100%-2rem)] max-w-7xl rounded-2xl border-2 border-border bg-card/95 backdrop-blur-md shadow-md"
        }`
      : "sticky top-0 z-40 w-full bg-card/95 backdrop-blur-md border-b-2 border-border shadow-sm";

  const navItems = [
    { id: "my" as const, icon: BookOpenIcon, label: t.sidebar.myCourses },
    { id: "explore" as const, icon: CompassIcon, label: t.sidebar.explore },
    { id: "vocab" as const, icon: BookAIcon, label: t.sidebar.vocabPractice },
    {
      id: "analytics" as const,
      icon: BarChart3Icon,
      label: t.sidebar.analytics,
    },
  ];

  const brandFontClass =
    language === "zh" ? "font-handwriting-zh" : "font-handwriting";

  return (
    <>
      <header className={headerClasses}>
        <div className="container mx-auto flex h-16 items-center justify-between gap-3 px-4 lg:px-6">
          {/* Left — Playful Dolphin Brand */}
          <Link
            href="/"
            className="flex items-center gap-2.5 group shrink-0 whitespace-nowrap"
          >
            <div className="relative h-9 w-9 rounded-xl bg-tint-blue border border-accent/20 flex items-center justify-center p-1 transition-transform duration-200 group-hover:scale-105">
              <Image
                src="/dolphin-logo-2.png"
                alt="Dolphin English"
                fill
                sizes="36px"
                className="object-contain p-0.5"
                priority
              />
            </div>
            <span
              className={`text-xl font-bold tracking-tight text-foreground group-hover:text-accent transition-colors ${brandFontClass}`}
            >
              {t.app.title}
            </span>
          </Link>

          {/* Center — Single-Line Nav Tabs (desktop, logged-in only) */}
          {currentUser && onTabChange && (
            <nav className="hidden md:flex items-center gap-1.5 mx-2 shrink-0">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabChange(item.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm whitespace-nowrap transition-colors duration-150 cursor-pointer border ${
                      isActive
                        ? "bg-tint-blue text-accent border-accent/25 font-semibold"
                        : "border-transparent text-muted-foreground font-medium hover:text-foreground hover:bg-muted/80"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          )}

          {/* Right — Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {children}

            {variant === "landing" && (
              <Link
                href="/pricing"
                className={`hidden rounded-xl border-2 px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap transition-colors sm:inline-flex ${
                  pathname === "/pricing"
                    ? "border-accent bg-tint-blue text-accent"
                    : "border-border text-foreground hover:border-accent/50 hover:text-accent"
                }`}
              >
                {t.footer.pricing}
              </Link>
            )}

            {/* Sunny Coin Badge (logged-in desktop) */}
            {currentUser && (
              <Link
                href={isAdmin ? "#" : "/pricing"}
                onClick={(e) => {
                  if (isAdmin) e.preventDefault();
                }}
                className="hidden lg:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-tint-sun text-foreground border border-sun/40 text-xs font-bold whitespace-nowrap hover:border-sun transition-colors"
                title={t.sidebar.creditBalance}
              >
                <GemIcon className="w-3.5 h-3.5 text-sun shrink-0" />
                <span>
                  {isAdmin
                    ? t.sidebar.adminCreditsFree
                    : `${creditBalanceText} ${t.sidebar.creditsUnit}`}
                </span>
              </Link>
            )}

            <ThemeToggle />
            <LanguageSwitcher />

            {/* User Menu / Auth */}
            {currentUser === undefined ? (
              <div className="w-9 h-9 rounded-full bg-muted animate-pulse" />
            ) : currentUser ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center justify-center w-9 h-9 rounded-xl bg-accent text-white text-sm font-bold border border-accent border-b-2 border-b-primary-800 hover:bg-accent-600 transition-colors cursor-pointer"
                  aria-label={t.sidebar.userMenu}
                >
                  {currentUser.email?.charAt(0).toUpperCase() || (
                    <UserIcon className="w-4 h-4" />
                  )}
                </button>

                {/* Dropdown Menu */}
                {isUserMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 bg-card border-2 border-border border-b-4 rounded-2xl shadow-xl animate-slide-up overflow-hidden z-50">
                    {/* User Info */}
                    <div className="px-4 py-3 border-b border-border">
                      <p className="text-sm font-semibold text-foreground truncate">
                        {currentUser.email}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {isAdmin ? "Admin" : t.sidebar.userMenu}
                      </p>
                      <div className="mt-3 rounded-xl border border-sun/40 bg-tint-sun p-3">
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sun/20 text-sun">
                              <GemIcon className="h-5 w-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-muted-foreground">
                                {t.sidebar.creditBalance}
                              </p>
                              <p className="text-sm font-bold text-foreground">
                                {isAdmin
                                  ? t.sidebar.adminCreditsFree
                                  : `${creditBalanceText} ${t.sidebar.creditsUnit}`}
                              </p>
                            </div>
                          </div>
                          {!isAdmin && (
                            <Link
                              href="/pricing"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="shrink-0 rounded-lg border border-sun/50 bg-card px-2.5 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-sun/15"
                            >
                              {t.pricing.buyCredits}
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Menu Items */}
                    <div className="py-1">
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            handleTabChange("admin");
                            setIsUserMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors cursor-pointer ${
                            activeTab === "admin"
                              ? "bg-tint-blue text-accent font-semibold"
                              : "text-foreground hover:bg-muted"
                          }`}
                        >
                          <ShieldIcon className="w-4 h-4" />
                          {t.sidebar.admin}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          handleTabChange("settings");
                          setIsUserMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors cursor-pointer ${
                          activeTab === "settings"
                            ? "bg-tint-blue text-accent font-semibold"
                            : "text-foreground hover:bg-muted"
                        }`}
                      >
                        <SettingsIcon className="w-4 h-4" />
                        {t.sidebar.settings}
                      </button>
                    </div>

                    {/* Sign Out */}
                    <div className="border-t border-border py-1">
                      <button
                        type="button"
                        onClick={handleSignOut}
                        disabled={isSigningOut}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-coral font-medium hover:bg-tint-coral transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <LogOutIcon className="w-4 h-4" />
                        {isSigningOut ? "..." : t.auth?.signOut || "Sign Out"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <Button
                size="sm"
                onClick={() => setShowSignInModal(true)}
                className="px-4 py-2 text-sm"
              >
                {t.auth?.signIn || "Sign In"}
              </Button>
            )}

            {/* Mobile Menu Toggle */}
            {currentUser && onTabChange && (
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? (
                  <XIcon className="w-5 h-5" />
                ) : (
                  <MenuIcon className="w-5 h-5" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {currentUser && onTabChange && isMobileMenuOpen && (
          <div className="md:hidden border-t-2 border-border bg-card animate-slide-up">
            <div className="container mx-auto px-4 py-3 space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleTabChange(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm border transition-colors cursor-pointer ${
                      isActive
                        ? "bg-tint-blue text-accent border-accent/25 font-semibold"
                        : "border-transparent text-muted-foreground font-medium hover:text-foreground hover:bg-muted"
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Sign In Modal */}
      <Modal
        isOpen={showSignInModal}
        onClose={() => setShowSignInModal(false)}
        title={t.auth?.signInTitle || "Welcome"}
      >
        <SignInForm onSuccess={() => setShowSignInModal(false)} />
      </Modal>
    </>
  );
}
