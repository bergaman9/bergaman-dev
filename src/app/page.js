"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ImageModal from './components/ImageModal';
import FloatingSkills from './components/FloatingSkills';
import { useAdminMode } from '../hooks/useAdminMode';
import Button from './components/Button';
import BlogPostCard from './components/BlogPostCard';
import ProjectCard from './components/ProjectCard';
import { SkeletonBlogCard, SkeletonProjectCard } from './components/Skeleton';
import { blogPosts as staticBlogPosts } from '../data/blogPosts';
import { SKILL_CATEGORIES } from '@/lib/constants';
import { ACTIVE_MINI_APPS, localizeMiniApp } from '@/lib/miniApps';
import { localizePost, usePreferences } from './components/PreferencesProvider';

export default function Home() {
  const { locale, t } = usePreferences();
  // Render useful content immediately; the API refreshes it in the background.
  // This removes the blank/skeleton-only blog experience on cold starts.
  const [blogPosts, setBlogPosts] = useState(() => [...staticBlogPosts]
    .sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date))
    .slice(0, 3));
  const [loading, setLoading] = useState(false);
  const [modalImage, setModalImage] = useState(null);
  const { isAdminMode } = useAdminMode();
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  // Interests data
  const interests = locale === 'tr' ? [
    { name: "Yapay Zekâ", icon: "fas fa-robot", description: "Makine öğrenmesi, sinir ağları ve yapay zekâ uygulamaları" },
    { name: "Gömülü Sistemler", icon: "fas fa-microchip", description: "Arduino, IoT cihazları ve donanım-yazılım entegrasyonu" },
    { name: "Full Stack Geliştirme", icon: "fas fa-code", description: "React, Node.js ve veri tabanlarıyla modern web uygulamaları" },
    { name: "Siber Güvenlik", icon: "fas fa-shield-alt", description: "Güvenlik protokolleri, etik güvenlik testleri ve sistem koruması" },
    { name: "Blokzincir Teknolojisi", icon: "fas fa-link", description: "Kripto varlıklar, akıllı sözleşmeler ve merkeziyetsiz sistemler" },
    { name: "Robotik", icon: "fas fa-cogs", description: "Otomasyon, kontrol sistemleri ve robotik uygulamalar" }
  ] : [
    {
      name: "Artificial Intelligence",
      icon: "fas fa-robot",
      description: "Machine learning, neural networks, and AI applications"
    },
    {
      name: "Embedded Systems",
      icon: "fas fa-microchip",
      description: "Arduino, IoT devices, and hardware-software integration"
    },
    {
      name: "Full Stack Development",
      icon: "fas fa-code",
      description: "Modern web applications with React, Node.js, and databases"
    },
    {
      name: "Cybersecurity",
      icon: "fas fa-shield-alt",
      description: "Security protocols, ethical hacking, and system protection"
    },
    {
      name: "Blockchain Technology",
      icon: "fas fa-link",
      description: "Cryptocurrency, smart contracts, and decentralized systems"
    },
    {
      name: "Robotics",
      icon: "fas fa-cogs",
      description: "Automation, control systems, and robotic applications"
    }
  ];

  // Format category name for display
  const formatCategoryName = (category) => {
    switch(category) {
      case 'ai': return 'AI';
      case 'web-development': return locale === 'tr' ? 'Web Geliştirme' : 'Web Development';
      case 'technology': return locale === 'tr' ? 'Teknoloji' : 'Technology';
      case 'tutorial': return locale === 'tr' ? 'Rehber' : 'Tutorial';
      case 'programming': return locale === 'tr' ? 'Programlama' : 'Programming';
      case 'blockchain': return locale === 'tr' ? 'Blokzincir' : 'Blockchain';
      case 'mobile': return 'Mobil';
      case 'design': return locale === 'tr' ? 'Tasarım' : 'Design';
      default: return category ? category.charAt(0).toUpperCase() + category.slice(1) : (locale === 'tr' ? 'Teknoloji' : 'Tech');
    }
  };

  // Format date for display
  const formatDate = (date) => {
    return new Date(date).toLocaleDateString(locale === 'tr' ? 'tr-TR' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  useEffect(() => {
    fetchBlogPosts();
    fetchFeaturedProjects();
  }, []);

  const fetchBlogPosts = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/posts?limit=3');
      const data = await response.json();

      // commentCount now comes from the posts API in a single response
      setBlogPosts(Array.isArray(data.posts) ? data.posts : []);
    } catch (error) {
      console.error('Error fetching blog posts:', error);
      setBlogPosts([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchFeaturedProjects = async () => {
    try {
      setLoadingProjects(true);
      const response = await fetch('/api/portfolio?featured=true&limit=3', { cache: 'force-cache' });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();

      if (data.success && data.portfolios) {
        setFeaturedProjects(data.portfolios);
      } else {
        console.error('Failed to fetch projects:', data.error || 'Unknown error');
        setFeaturedProjects([]);
      }
    } catch (error) {
      console.error('Error fetching projects:', error);
      setFeaturedProjects([]);
    } finally {
      setLoadingProjects(false);
    }
  };

  const openModal = (imageSrc, imageAlt) => {
    setModalImage({ src: imageSrc, alt: imageAlt });
  };

  const closeModal = () => {
    setModalImage(null);
  };

  return (
    <>
      {/* LayoutWrapper already renders the page <main>; keep this a plain div */}
      <div className="flex-grow">
        <div className="bg-grid-pattern-dark">
          <div className="home-page-container">
            <div className="page-content">
              {/* Hero Section - Enhanced */}
              <section className="text-center pt-6 pb-16 md:pt-10 md:pb-24 fade-in relative">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-5">
                  <div className="absolute inset-0" style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23e8c547' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
                  }}></div>
                </div>

                {/* Profile Image - Cleaner Design. Extra bottom margin on
                    mobile leaves room for the stacked skill badges below. */}
                <div className="relative mb-24 sm:mb-10 flex justify-center">
                  <div className="relative">
                    {/* Background glow - subtle, motion-reduce safe */}
                    <div className="absolute inset-0 bg-gradient-to-r from-[#e8c547]/15 to-[#f4d76b]/10 rounded-full blur-2xl scale-110"></div>

                    {/* Main Profile Image */}
                    <div className="relative w-44 h-44 sm:w-56 sm:h-56 lg:w-64 lg:h-64">
                      <Image
                        className="no-drag relative rounded-full border-4 border-[#e8c547]/40 shadow-xl shadow-[#0e1b12]/30 transition-all duration-500 hover:scale-105 hover:border-[#e8c547]/60"
                        src="/images/profile/profile.jpg"
                        alt="Ömer — Bergaman, Electrical & Electronics Engineer and AI engineer"
                        width={256}
                        height={256}
                        sizes="(max-width: 640px) 176px, (max-width: 1024px) 224px, 256px"
                        draggable={false}
                        onContextMenu={(e) => e.preventDefault()}
                        priority
                      />

                      {/* Floating Skills - Enhanced positioning */}
                      <FloatingSkills />
                    </div>
                  </div>
                </div>

                {/* Text Content - Enhanced Typography */}
                <div className="relative z-10">
                  <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-tight">
                    <span className="hero-name bg-gradient-to-r from-[#e8c547] via-[#f4d76b] to-[#e8c547] bg-clip-text text-transparent animate-gradient bg-300">
                      Ömer
                    </span>
                  </h1>

                  <p className="text-xl md:text-2xl text-gray-300 mb-6 font-light">
                    {t('heroRole')}
                  </p>

                  <div className="flex flex-wrap justify-center items-center gap-3 text-gray-400 mb-6">
                    <span className="flex items-center gap-2">
                      <i className="fas fa-bolt text-[#e8c547]"></i>
                      {t('heroElectrical')}
                    </span>
                    <span className="hidden sm:inline text-gray-600">•</span>
                    <span className="flex items-center gap-2">
                      <i className="fas fa-code text-[#e8c547]"></i>
                      {t('heroDeveloper')}
                    </span>
                    <span className="hidden sm:inline text-gray-600">•</span>
                    <span className="flex items-center gap-2">
                      <i className="fas fa-brain text-[#e8c547]"></i>
                      {t('heroPower')}
                    </span>
                  </div>

                  <p className="text-lg text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
                    {t('heroSummary')}
                  </p>

                  {/* CTA Buttons - Enhanced */}
                  <div className="flex flex-wrap gap-4 justify-center">
                    <Button href="/portfolio" size="lg" className="group">
                      <i className="fas fa-briefcase mr-2 group-hover:rotate-12 transition-transform"></i>
                      {t('selectedProjects')}
                    </Button>
                    <Button href="/about" variant="secondary" size="lg" className="group">
                      <i className="fas fa-user mr-2 group-hover:scale-110 transition-transform"></i>
                      {t('aboutExperience')}
                    </Button>
                    <Button href="/contact" variant="secondary" size="lg" className="group">
                      <i className="fas fa-envelope mr-2 group-hover:translate-x-1 transition-transform"></i>
                      {t('discussProject')}
                    </Button>
                  </div>
                </div>

                {/* Scroll Indicator - desktop only, subtle */}
                <div className="hidden md:block absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce motion-reduce:animate-none" aria-hidden="true">
                  <i className="fas fa-chevron-down text-xl text-[#e8c547]/40"></i>
                </div>
              </section>

              <div className="flex flex-col">
              {/* Featured Projects */}
              <section className="mb-12 slide-in-left">
                <h2 className="text-3xl font-bold gradient-text mb-8 text-center">
                  <i className="fas fa-star mr-3"></i>
                  {t('featuredProjects')}
                </h2>
                {loadingProjects ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <SkeletonProjectCard key={index} />
                    ))}
                  </div>
                ) : featuredProjects.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {featuredProjects.map((project) => (
                      <ProjectCard key={project._id} project={project} compact />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-400">{t('noFeaturedProjects')}</p>
                  </div>
                )}
                <div className="text-center mt-8">
                  <Button href="/portfolio">{t('viewAllProjects')}<i className="fas fa-arrow-right ml-2"></i></Button>
                </div>
              </section>

              {/* Latest Blog Posts */}
              <section className="mb-12 slide-in-right">
                <h2 className="text-3xl font-bold gradient-text mb-6 text-center">
                  <i className="fas fa-blog mr-3"></i>
                  {t('latestPosts')}
                </h2>
                {/* Skeleton only when there is no static fallback content yet;
                    the seeded posts above normally render immediately. */}
                {loading && (!blogPosts || blogPosts.length === 0) ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 3 }).map((_, index) => (
                      <SkeletonBlogCard key={index} />
                    ))}
                  </div>
                ) : blogPosts && blogPosts.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {blogPosts.map((post) => (
                      <div key={post._id || post.slug} className="relative">
                        {isAdminMode && (
                          <div className="absolute top-2 right-2 z-10 flex gap-2">
                            <Link
                              href={`/admin/posts/${post._id}/edit`}
                              className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
                              title="Edit Post"
                            >
                              <i className="fas fa-edit text-sm"></i>
                            </Link>
                          </div>
                        )}
                        <BlogPostCard
                          post={localizePost(post, locale)}
                          formatDate={formatDate}
                          formatCategoryName={formatCategoryName}
                          openModal={openModal}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-gray-400">{t('noPosts')}</p>
                  </div>
                )}
                <div className="text-center mt-8">
                  <Button href="/blog" variant="secondary">{t('viewAllPosts')}<i className="fas fa-arrow-right ml-2"></i></Button>
                </div>
              </section>
              </div>

              {/* Bergaman Labs — compact access to the Vault and utility apps */}
              <section className="mb-12 fade-in" aria-labelledby="labs-title">
                <div className="mb-6 flex items-end justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#e8c547]">Bergaman Labs</p>
                    <h2 id="labs-title" className="mt-1 text-2xl font-bold text-white">{t('miniAppsVaults')}</h2>
                  </div>
                  <Link href="/portfolio#labs" className="hidden text-sm text-gray-400 transition-colors hover:text-[#e8c547] sm:inline">{t('exploreAll')} <i className="fas fa-arrow-right ml-1"></i></Link>
                </div>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
                  {ACTIVE_MINI_APPS.map((sourceApp) => {
                    const app = localizeMiniApp(sourceApp, locale);
                    return (
                    <Link key={app.id} href={app.href} className="group flex min-h-28 flex-col justify-between rounded-xl border border-[#3e503e]/40 bg-[#2e3d29]/30 p-4 transition-[border-color,background-color,box-shadow] duration-300 hover:border-[#e8c547]/45 hover:bg-[#2e3d29]/45 hover:shadow-lg hover:shadow-black/10">
                      <span className="flex items-center justify-between"><span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#e8c547]/10 text-[#e8c547]"><i className={app.icon}></i></span>{app.badge && <span className="rounded-full border border-[#e8c547]/25 px-2 py-0.5 text-[10px] font-bold uppercase text-[#e8c547]">{app.badge}</span>}</span>
                      <span className="mt-3 text-sm font-semibold text-gray-200 transition-colors group-hover:text-[#e8c547]">{app.title}</span>
                    </Link>
                    );
                  })}
                </div>
              </section>

              {/* Technical Skills */}
              <section className="mb-12 slide-in-right">
                <div className="bg-[#2e3d29]/30 backdrop-blur-md border border-[#3e503e]/30 p-8 rounded-lg">
                  <h2 className="text-3xl font-bold gradient-text mb-8 text-center">
                    <i className="fas fa-code mr-3"></i>
                    {t('technicalSkills')}
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {SKILL_CATEGORIES.slice(0, 4).map((category, index) => (
                      <div key={index} className="p-6">
                        <div className="flex items-center mb-4">
                          <i className={`${category.icon} text-[#e8c547] text-2xl mr-3`}></i>
                          <h3 className="text-xl font-semibold text-[#e8c547]">{locale === 'tr' ? ({ 'Programming Languages': 'Programlama Dilleri', 'Web & Software': 'Web ve Yazılım', 'Electrical Engineering': 'Elektrik Mühendisliği', 'Data & Engineering Tools': 'Veri ve Mühendislik Araçları', 'Hardware & Automation': 'Donanım ve Otomasyon', 'Professional Practice': 'Profesyonel Uygulama' }[category.title] || category.title) : category.title}</h3>
                        </div>
                        <div className="space-y-3">
                          {category.skills.map((skill, skillIndex) => (
                            <div key={skillIndex}>
                              <div className="flex justify-between mb-1">
                                <span className="text-gray-300">{skill.name}</span>
                                <span className="text-[#e8c547] font-semibold">{skill.level}%</span>
                              </div>
                              <div className="w-full bg-[#0e1b12] rounded-full h-2">
                                <div
                                  className="bg-gradient-to-r from-[#e8c547] to-[#f4d76b] h-2 rounded-full transition-all duration-1000 ease-out"
                                  style={{ width: `${skill.level}%` }}
                                ></div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* Interests & Passions */}
              <section className="mb-12 slide-in-left">
                <h2 className="text-3xl font-bold gradient-text mb-8 text-center">
                  <i className="fas fa-heart mr-3"></i>
                  {t('interestsPassions')}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {interests.map((interest, index) => (
                    <div key={index} className="bg-[#2e3d29]/30 backdrop-blur-md border border-[#3e503e]/30 p-6 rounded-lg text-center hover:border-[#e8c547]/50 transition-all duration-300">
                      <i className={`${interest.icon} text-[#e8c547] text-4xl mb-4 block`}></i>
                      <h3 className="text-xl font-semibold text-[#e8c547] mb-3">{interest.name}</h3>
                      <p className="text-gray-300 leading-relaxed">{interest.description}</p>
                    </div>
                  ))}
                </div>
              </section>

              {/* Contact CTA */}
              <section className="mb-12 slide-in-right">
                <div className="bg-[#2e3d29]/30 backdrop-blur-md border border-[#3e503e]/30 p-8 rounded-lg text-center">
                  <h2 className="text-3xl font-bold gradient-text mb-4">
                    <i className="fas fa-handshake mr-3"></i>
                    {t('buildBergasoft')}
                  </h2>
                  <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
                    {t('contactCta')}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button href="/contact" size="lg"><i className="fas fa-envelope mr-2"></i>{t('discussProject')}</Button>
                    <Button href="/about" variant="secondary" size="lg"><i className="fas fa-user mr-2"></i>{t('moreAbout')}</Button>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>

      {modalImage && (
        <ImageModal
          src={modalImage.src}
          alt={modalImage.alt}
          onClose={closeModal}
        />
      )}
    </>
  );
}
