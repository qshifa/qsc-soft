
import React, { useState } from 'react';
import { EducationalArticle } from '../types';
import { IconBookOpen } from '../components/Icons';

interface EducationalContentProps {
    articles: EducationalArticle[];
}

const EducationalContent: React.FC<EducationalContentProps> = ({ articles }) => {
    const [selectedArticle, setSelectedArticle] = useState<EducationalArticle | null>(articles[0] || null);

    return (
        <div className="container mx-auto">
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">শিক্ষামূলক উপকরণ</h1>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                <aside className="md:col-span-1">
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-4">
                        <h2 className="text-lg font-semibold mb-4 text-slate-700 dark:text-slate-300">বিষয়সমূহ</h2>
                        <ul className="space-y-2">
                            {articles.map(article => (
                                <li key={article.id}>
                                    <button
                                        onClick={() => setSelectedArticle(article)}
                                        className={`w-full text-left px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
                                            selectedArticle?.id === article.id
                                                ? 'bg-primary-100 dark:bg-primary-500/20 text-primary-700 dark:text-primary-300'
                                                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                                        }`}
                                    >
                                        {article.title}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>

                <main className="md:col-span-3">
                    {selectedArticle ? (
                        <article className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 md:p-8 animate-fade-in">
                            <header className="mb-6 pb-4 border-b border-slate-200 dark:border-slate-700">
                                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white mb-2">
                                    {selectedArticle.title}
                                </h1>
                                <div className="text-sm text-slate-500 dark:text-slate-400">
                                    <span>{new Date(selectedArticle.publishedDate).toLocaleDateString('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                                    <span className="mx-2">·</span>
                                    <span>লেখক: {selectedArticle.author}</span>
                                </div>
                            </header>
                            <div className="prose prose-lg dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 whitespace-pre-wrap font-sans">
                                {selectedArticle.content}
                            </div>
                        </article>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-8 text-center">
                            <IconBookOpen className="w-16 h-16 text-slate-400 dark:text-slate-500 mb-4" />
                            <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300">একটি বিষয় নির্বাচন করুন</h2>
                            <p className="text-slate-500 dark:text-slate-400 mt-2">উপলব্ধ স্বাস্থ্য-সম্পর্কিত প্রবন্ধগুলো পড়তে বাম পাশ থেকে একটি বিষয় নির্বাচন করুন।</p>
                        </div>
                    )}
                </main>
            </div>
             <style>{`
                .prose h1, .prose-lg h1 { font-size: 2.25em; }
                .prose h2, .prose-lg h2 { font-size: 1.8em; }
                .prose h3, .prose-lg h3 { font-size: 1.5em; }
                .prose p { margin-top: 1.25em; margin-bottom: 1.25em; }
                .prose ul { margin-top: 1.25em; margin-bottom: 1.25em; padding-left: 1.75em; }
                .prose li { margin-top: 0.5em; margin-bottom: 0.5em; }
            `}</style>
        </div>
    );
};

export default EducationalContent;
