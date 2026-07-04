"use client";

import Link from "next/link";
import { Menu, X, LogOut, User as UserIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { createClient } from "@/utils/supabase/client";
import { User } from "@supabase/supabase-js";

export function Nav() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    // Check session
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user);
      setIsLoading(false);
    });

    // Listen for changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setIsOpen(false);
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-[1100px] mx-auto px-4 sm:px-6 h-20 flex items-center justify-between">
          <Link href="/" className="font-display font-bold text-2xl text-slate-900">
            Rexume<span className="text-blue-500">X</span>
          </Link>
          <div className="flex items-center gap-4">
            {!isLoading && (
              <>
                {user ? (
                  <div className="hidden md:flex items-center gap-4">
                    <span className="text-sm text-slate-600 flex items-center gap-1.5 font-medium">
                      <UserIcon size={16} />
                      {user.email}
                    </span>
                    <button
                      onClick={handleSignOut}
                      className="border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-1.5"
                    >
                      <LogOut size={16} />
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <Link
                    href="/login"
                    className="hidden md:inline-block border border-blue-200 text-blue-600 hover:bg-blue-50 transition-colors px-5 py-2 rounded-lg font-medium text-sm"
                  >
                    Sign In
                  </Link>
                )}
              </>
            )}
            <button
              onClick={() => setIsOpen(true)}
              className="p-2 text-slate-600 hover:text-blue-500 transition-colors"
              aria-label="Open menu"
            >
              <Menu size={28} />
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-slate-900/20 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute right-0 top-0 bottom-0 w-72 bg-white shadow-2xl p-6 flex flex-col justify-between"
              onClick={e => e.stopPropagation()}
            >
              <div>
                <div className="flex justify-end">
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-2 text-slate-600 hover:text-blue-500 transition-colors"
                    aria-label="Close menu"
                  >
                    <X size={24} />
                  </button>
                </div>
                <div className="flex flex-col gap-6 mt-8 text-lg font-medium">
                  <Link href="/" onClick={() => setIsOpen(false)} className="hover:text-blue-500 transition-colors text-slate-900">
                    Home
                  </Link>
                  <Link href="/build/1" onClick={() => setIsOpen(false)} className="hover:text-blue-500 transition-colors text-slate-900">
                    Builder Steps
                  </Link>
                  <Link href="/upload" onClick={() => setIsOpen(false)} className="hover:text-blue-500 transition-colors text-slate-900">
                    Upload & Auto-Fill
                  </Link>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 flex flex-col gap-4">
                {user ? (
                  <>
                    <div className="text-sm text-slate-500 break-all">
                      Logged in as: <span className="font-semibold text-slate-700">{user.email}</span>
                    </div>
                    <button
                      onClick={handleSignOut}
                      className="w-full bg-slate-100 text-slate-700 hover:bg-slate-200 py-3 rounded-xl font-bold flex items-center justify-center gap-2"
                    >
                      <LogOut size={18} />
                      Sign Out
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white text-center py-3 rounded-xl font-bold block"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
