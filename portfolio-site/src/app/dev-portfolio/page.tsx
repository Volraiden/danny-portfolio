import Link from 'next/link';
import { prisma } from '@/lib/db';

type DevProject = {
  id: number;
  title: string;
  description: string;
  website?: string | null;
  github?: string | null;
};

export default async function DevPortfolioPage() {
  const projects = await prisma.devProject.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="min-h-screen py-16 px-4 sm:px-6 lg:px-8">
      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(24px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up { animation: fadeInUp 0.6s ease-out forwards; }
      `}</style>
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-3 mb-6 px-4 py-2 rounded-full bg-[#E6E6E8]/30 border border-[#E6E6E8]/50">
            <div className="w-2 h-2 bg-[#2D2D2F] rounded-full animate-pulse" />
            <span className="text-sm font-medium text-[#6B6B6E]">Development Work</span>
          </div>
          <h1 className="text-5xl sm:text-6xl font-bold text-[#2D2D2F] mb-6">
            Dev Portfolio
          </h1>
          <p className="text-xl text-[#6B6B6E] max-w-3xl mx-auto leading-relaxed">
            A curated collection of software projects, tools, and products—built with modern technologies and a focus on clean, scalable solutions.
          </p>
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-32">
            <div className="inline-flex items-center justify-center w-16 h-16 mb-6 rounded-full bg-[#E6E6E8]/50">
              <svg className="w-8 h-8 text-[#2D2D2F]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <h3 className="text-2xl font-semibold text-[#2D2D2F] mb-2">No projects yet</h3>
            <p className="text-[#6B6B6E]">Check back soon for new development work.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {projects.map((project: DevProject, index) => (
              <div
                key={project.id}
                className="group relative animate-fade-in-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className="absolute inset-0 bg-[#2D2D2F]/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-xl" />
                <div className="relative bg-white/90 backdrop-blur-sm border border-[#E6E6E8]/60 rounded-2xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2 overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[#E6E6E8]/10 rounded-bl-2xl" />
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#2D2D2F] flex items-center justify-center">
                        <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                        </svg>
                      </div>
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    </div>
                    <div className="text-xs font-medium text-[#6B6B6E] uppercase tracking-wide">Project</div>
                  </div>
                  <h2 className="text-2xl font-bold text-[#2D2D2F] mb-4 group-hover:text-[#1A1A1B] transition-colors duration-300">
                    {project.title}
                  </h2>
                  <p className="text-[#6B6B6E] leading-relaxed mb-8 line-clamp-4 group-hover:text-[#2D2D2F] transition-colors duration-300">
                    {project.description}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {project.website && (
                      <a
                        href={project.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2D2D2F] text-white font-medium hover:bg-[#1A1A1B] transition-all duration-300 hover:shadow-lg hover:scale-105"
                      >
                        <span>Launch</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H7" />
                        </svg>
                      </a>
                    )}
                    {project.github && (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-[#E6E6E8] bg-white/80 text-[#2D2D2F] font-medium hover:bg-[#E6E6E8] hover:border-[#D4D4D6] transition-all duration-300 hover:shadow-md hover:scale-105"
                      >
                        <span>Code</span>
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clipRule="evenodd" />
                        </svg>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
