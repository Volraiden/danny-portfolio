import Link from 'next/link';
import Image from 'next/image';
import { getSiteProfile } from '@/lib/site-content';

export default async function AboutPage() {
  const profile = await getSiteProfile();
  // Use profile picture if available, otherwise fall back to logo
  const profileImage = profile?.profileAsset?.originalPath || profile?.logoAsset?.originalPath;

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl sm:text-5xl font-bold text-[#2D2D2F] mb-4">
            About Me
          </h1>
          <p className="text-lg text-[#6B6B6E]">
            The story behind the lens and the code
          </p>
        </div>

        {/* Profile Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {/* Profile Image */}
          <div className="md:col-span-1">
            <div className="aspect-square bg-[#E6E6E8] rounded-2xl overflow-hidden shadow-lg relative">
              {profileImage ? (
                <Image
                  src={profileImage}
                  alt="Profile"
                  fill
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#C9C9CC] to-[#9A9A9D] flex items-center justify-center">
                  <svg
                    className="w-24 h-24 text-[#6B6B6E] opacity-50"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
              )}
            </div>
          </div>

          {/* Intro */}
          <div className="md:col-span-2 space-y-6">
            <h2 className="text-2xl font-bold text-[#2D2D2F]">
              {profile?.heroTitle || 'Daniel Lee Buckley'}
            </h2>
            <p className="text-lg text-[#6B6B6E] leading-relaxed">
              {profile?.heroSubtitle || 'Photographer & Developer'}
            </p>
            <p className="text-[#6B6B6E] leading-relaxed">
              I'm the <strong>Chief Executive Officer of Duneworks Studios</strong>, passionate about both capturing 
              beautiful moments through photography and building innovative digital solutions through code. 
              This unique combination allows me to bring a creative perspective to technical challenges 
              and a methodical approach to artistic endeavors.
            </p>
          </div>
        </div>

        {/* Skills Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          {/* Photography */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-[#E6E6E8]">
            <div className="w-14 h-14 bg-[#2D2D2F] rounded-xl flex items-center justify-center mb-6">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-[#2D2D2F] mb-4">Photography</h3>
            <p className="text-[#6B6B6E] leading-relaxed mb-6">
              Capturing moments that tell stories. From automotive details and street-scenes to travel adventures and portraits, 
              I bring a creative eye and technical precision to every shot. My passion lies in finding beauty in the everyday 
              and transforming fleeting moments into lasting memories.
            </p>
            <div className="space-y-3">
              <h4 className="font-semibold text-[#2D2D2F]">Specialties:</h4>
              <ul className="space-y-2 text-[#6B6B6E]">
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-[#2D2D2F]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Portrait Photography
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-[#2D2D2F]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Landscape, Travel & Street
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-[#2D2D2F]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Automotive Photography
                </li>
                <li className="flex items-center gap-2">
                  <svg className="w-4 h-4 text-[#2D2D2F]" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  Event Coverage & Retouching
                </li>
              </ul>
            </div>
          </div>

          {/* Development */}
          <div className="bg-white rounded-2xl p-8 shadow-sm border border-[#E6E6E8]">
            <div className="w-14 h-14 bg-[#2D2D2F] rounded-xl flex items-center justify-center mb-6">
              <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-[#2D2D2F] mb-4">Development</h3>
            <p className="text-[#6B6B6E] leading-relaxed mb-6">
              Building digital experiences that make an impact. I specialize in creating modern, 
              responsive websites, robust software applications, and innovative solutions across 
              multiple domains. From concept to deployment, I deliver clean code and intuitive experiences.
            </p>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-[#2D2D2F] mb-2">Web & Software Development:</h4>
                <ul className="space-y-2 text-[#6B6B6E]">
                  <li className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#2D2D2F]" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    React, Next.js, TypeScript
                  </li>
                  <li className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#2D2D2F]" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Full-Stack Applications & APIs
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-[#2D2D2F] mb-2">AI & Automation:</h4>
                <ul className="space-y-2 text-[#6B6B6E]">
                  <li className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#2D2D2F]" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    AI Integrations & Chatbots
                  </li>
                  <li className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#2D2D2F]" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Security Systems & Solutions
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-[#2D2D2F] mb-2">Specialized Development:</h4>
                <ul className="space-y-2 text-[#6B6B6E]">
                  <li className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#2D2D2F]" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Discord Bots & Integrations
                  </li>
                  <li className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#2D2D2F]" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                    Game Development
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-[#2D2D2F] rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">
            Let's Work Together
          </h2>
          <p className="text-white/70 mb-6 max-w-2xl mx-auto">
            Whether you need stunning photography or a custom digital solution, I'm here to help bring your vision to life.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#2D2D2F] rounded-xl font-medium hover:bg-gray-100 transition-colors"
            >
              View My Work
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 border border-white/30 text-white rounded-xl font-medium hover:bg-white/10 transition-colors"
            >
              Get in Touch
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 8l4 4m0 0l-4 4m4-4H3"
                />
              </svg>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
