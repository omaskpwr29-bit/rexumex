'use client';

import { Nav } from "@/components/layout/Nav";
import { PDFPreview } from "@/components/builder/PDFPreview";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Eye, Edit3 } from "lucide-react";

export default function BuildLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isReviewPage = pathname?.endsWith('/review');
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <Nav />
      
      {isReviewPage ? (
        <main className="flex-1 flex flex-col pt-4 pb-12 px-4 md:px-6 max-w-3xl mx-auto w-full">
          {children}
        </main>
      ) : (
        <main className="flex-1 flex flex-col md:grid md:grid-cols-12 gap-6 md:gap-8 p-4 md:p-8 max-w-[1400px] mx-auto w-full overflow-x-hidden relative pb-28 md:pb-8">
          
          {/* Left Column: Form Editor */}
          <div className={`${activeTab === 'edit' ? 'flex' : 'hidden'} md:flex flex-col md:col-span-6 lg:col-span-5 w-full h-full min-w-0`}>
            {children}
          </div>

          {/* Right Column: PDF Preview */}
          <div className={`${activeTab === 'preview' ? 'flex' : 'hidden'} md:flex flex-col md:col-span-6 lg:col-span-7 w-full h-full min-w-0`}>
            <div className="sticky top-24 h-[calc(100vh-140px)] min-h-[500px]">
              <PDFPreview />
            </div>
          </div>

          {/* Mobile Navigation Sticky Tab Bar */}
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-white/95 backdrop-blur-md border border-line shadow-xl rounded-full p-1.5 flex gap-2 md:hidden">
            <button
              onClick={() => setActiveTab('edit')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                activeTab === 'edit'
                  ? 'bg-sky text-white shadow-sm'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              <Edit3 size={16} />
              Editor
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
                activeTab === 'preview'
                  ? 'bg-sky text-white shadow-sm'
                  : 'text-ink-soft hover:text-ink'
              }`}
            >
              <Eye size={16} />
              Preview
            </button>
          </div>

        </main>
      )}
    </div>
  );
}
