import Link from "next/link";
import Image from "next/image";
import { getFeaturedPhotos, getSiteProfile } from "@/lib/site-content";

export default async function Home() {
  const [profile, featuredPhotos] = await Promise.all([
    getSiteProfile(),
    getFeaturedPhotos(),
  ]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative flex flex-col items-center justify-center min-h-[90vh] px-4 sm:px-6 lg:px-8">
        {/* Subtle background pattern */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#F7F7F8] via-[#F7F7F8] to-[#E6E6E8] opacity-50" />
        
        <div className="relative z-10 text-center max-w-4xl mx-auto">
          {/* Main headline */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-[#2D2D2F] mb-6">
            {profile?.heroTitle || "Daniel Lee Buckley"}
          </h1>
          
          {/* Subtitle */}
          <p className="text-xl sm:text-2xl text-[#6B6B6E] font-light mb-12">
            {profile?.heroSubtitle || "Software Developer • Photographer"}
          </p>
          
          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/portfolio"
              className="px-8 py-4 bg-[#2D2D2F] text-white rounded-2xl font-medium hover:bg-[#1A1A1B] transition-all hover:scale-105 shadow-lg"
            >
              View Portfolio
            </Link>
            <Link
              href="/contact"
              className="px-8 py-4 bg-[#E6E6E8] text-[#2D2D2F] rounded-2xl font-medium hover:bg-[#D4D4D6] transition-all hover:scale-105"
            >
              Get in Touch
            </Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <svg
            className="w-6 h-6 text-[#C9C9CC]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 14l-7 7m0 0l-7-7m7 7V3"
            />
          </svg>
        </div>
      </section>

      {/* Featured Gallery Preview */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#E6E6E8]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-[#2D2D2F] mb-4">
              Featured Work
            </h2>
            <p className="text-[#6B6B6E] max-w-2xl mx-auto">
              A curated selection of my photography and creative projects
            </p>
          </div>

          {/* Photo Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPhotos.length > 0 ? (
              featuredPhotos.map((photo) => {
                const thumb = photo.assets.find(a => a.size === 'THUMB' || a.size === 'LARGE' || a.size === 'ORIGINAL');
                return (
                  <Link
                    key={photo.id}
                    href={`/portfolio/${photo.slug}`}
                    className="group relative aspect-[4/3] bg-[#C9C9CC] rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all hover:scale-[1.02]"
                  >
                    {thumb && (
                      <Image
                        src={thumb.path}
                        alt={photo.title}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    )}
                    
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-[#2D2D2F]/0 group-hover:bg-[#2D2D2F]/60 transition-all flex items-end">
                      <div className="p-4 w-full translate-y-full group-hover:translate-y-0 transition-transform">
                        <h3 className="text-white font-medium">{photo.title}</h3>
                      </div>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="col-span-full text-center py-12 text-[#6B6B6E]">
                No featured photos yet.
              </div>
            )}
          </div>

          {/* View All Link */}
          <div className="text-center mt-12">
            <Link
              href="/portfolio"
              className="inline-flex items-center gap-2 text-[#2D2D2F] font-medium hover:text-[#1A1A1B] transition-colors"
            >
              View All Work
              <svg
                className="w-5 h-5"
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
      </section>

      {/* Brief About Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl sm:text-4xl font-bold text-[#2D2D2F] mb-12 text-center">
            About Me
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            {/* Photography */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-[#E6E6E8]">
              <div className="w-12 h-12 bg-[#2D2D2F] rounded-xl flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#2D2D2F] mb-3">Photography</h3>
              <p className="text-[#6B6B6E] leading-relaxed">
                Capturing moments that tell stories. From stunning landscapes and street scenes to automotive 
                details and travel explorations, I bring a creative eye and technical precision to every shot. 
                My passion lies in finding beauty in the everyday and transforming fleeting moments into lasting memories.
              </p>
            </div>

            {/* Development */}
            <div className="bg-white rounded-2xl p-8 shadow-sm border border-[#E6E6E8]">
              <div className="w-12 h-12 bg-[#2D2D2F] rounded-xl flex items-center justify-center mb-4">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#2D2D2F] mb-3">Development</h3>
              <p className="text-[#6B6B6E] leading-relaxed">
                <strong>Chief Executive Officer of Duneworks Studios</strong>. Building digital experiences that make an impact. 
                Specializing in <strong>Web Development</strong>, <strong>Software Development</strong>, <strong>AI Integrations</strong>, 
                <strong>Security Systems</strong>, <strong>Discord Development</strong>, and <strong>Game Development</strong>. 
                From concept to deployment, I deliver clean code and innovative solutions.
              </p>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#2D2D2F] text-white rounded-xl font-medium hover:bg-[#1A1A1B] transition-colors"
            >
              Learn More About Me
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
      </section>
    </div>
  );
}
