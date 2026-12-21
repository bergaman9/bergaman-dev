"use client";

import FloatingSkills from "../components/FloatingSkills";
import Image from 'next/image';
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import PageContainer from "../components/PageContainer";
import { SKILL_CATEGORIES } from '@/lib/constants';
import { usePreferences } from '../components/PreferencesProvider';

// Experience Data - Updated with correct information
const experiences = [
  {
    title: "Founder",
    company: "Bergasoft",
    period: "2024 - Present",
    description: "Developing innovative software solutions and technology projects as semi-professional initiatives. While not primarily profit-driven, gaining valuable experience and building practical projects. Focus on AI-powered applications, web development, and emerging technologies.",
    technologies: ["Python", "C#", "React", "Next.js", "AI Tools", "Web Development"],
    type: "personal"
  },
  {
    title: "Reserve Officer — Electrical & Electronics Engineer",
    company: "Turkish Armed Forces",
    period: "Aug 2025 - Aug 2026",
    description: "Served as a reserve officer and Electrical & Electronics Engineer, combining engineering responsibility with leadership, disciplined operations, technical documentation, and decision-making under pressure.",
    technologies: ["Electrical Engineering", "Technical Documentation", "Leadership", "Team Coordination", "Operational Safety"],
    type: "military"
  },
  {
    title: "Freelance Developer",
    company: "Fiverr, Freelancer.com & Upwork",
    period: "Aug 2022 - Nov 2024",
    description: "Provided graphic design and software development services to international clients across major freelance platforms. Delivered web development, Discord bots, and design solutions.",
    technologies: ["Graphic Design", "Web Development", "Python", "Discord.py", "React"],
    type: "freelance"
  },
  {
    title: "Intern",
    company: "Ministry of Environment, Urbanization and Climate Change",
    period: "Jun 2023 - Jul 2023",
    description: "Completed building inspection internship in Yalova, Turkey. Gained insights into government sector operations, structural inspections, and environmental engineering practices.",
    technologies: ["Building Inspection", "Government Systems", "Technical Documentation"],
    type: "internship"
  },
  {
    title: "Intern",
    company: "Birfen Elektrik&Elektronik",
    period: "Aug 2022 - Sep 2022",
    description: "Workshop internship at a panel production and automation company in Yalova, Turkey. Gained hands-on experience with electrical panels, automation systems, and electronic components.",
    technologies: ["Panel Production", "Automation Systems", "Circuit Analysis", "Technical Troubleshooting"],
    type: "internship"
  }
];

// Education Data
const education = [
  {
    title: "Bachelor's Degree",
    institution: "Istinye University",
    field: "Electrical and Electronics Engineering",
    period: "Sep 2019 - Jun 2024",
    description: "Completed Bachelor's degree in Electrical and Electronics Engineering. Strong foundation in mathematics, circuit design, and engineering principles. Transitioned focus to software development during studies.",
    achievements: ["Strong Mathematical Foundation", "Circuit Design", "Problem Solving", "Engineering Principles"]
  },
  {
    title: "High School Diploma",
    institution: "İstanbul Anadolu Lisesi",
    field: "Science Track",
    period: "Sep 2018 - Jun 2019",
    description: "Graduated with high honors (96.32 GPA). Strong academic performance in mathematics and sciences.",
    achievements: ["Grade: 96.32", "Mathematics Excellence", "Science Focus"]
  }
];

const personalInterests = [
  {
    title: "Movies & Series",
    description: "Enjoying films and TV series, especially sci-fi, thrillers, and technology documentaries.",
    icon: "fas fa-film"
  },
  {
    title: "Fitness & Biking",
    description: "Staying active through regular fitness routines and cycling adventures.",
    icon: "fas fa-bicycle"
  },
  {
    title: "Video Games",
    description: "Gaming enthusiast with interest in strategy, simulation, and technology-based games.",
    icon: "fas fa-gamepad"
  },
  {
    title: "Reading, Music & Nature",
    description: "Reading, listening to music and spending time outdoors.",
    icon: "fas fa-book"
  }
];

const getExperienceIcon = (type) => {
  switch (type) {
    case "personal":
      return "fas fa-rocket";
    case "freelance":
      return "fas fa-laptop-code";
    case "internship":
      return "fas fa-tools";
    case "military":
      return "fas fa-shield-alt";
    default:
      return "fas fa-briefcase";
  }
};

const getExperienceTypeLabel = (type, locale) => {
  const tr = locale === 'tr';
  switch (type) {
    case "personal":
      return tr ? "Girişim" : "Venture";
    case "freelance":
      return "Freelance";
    case "internship":
      return tr ? "Staj" : "Internship";
    case "military":
      return tr ? "Görev" : "Service";
    default:
      return tr ? "Deneyim" : "Experience";
  }
};

const getSkillLevelLabel = (level, locale) => {
  if (level >= 90) return locale === 'tr' ? "Uzman" : "Expert";
  if (level >= 75) return locale === 'tr' ? "İleri" : "Advanced";
  if (level >= 60) return locale === 'tr' ? "Yetkin" : "Solid";
  return locale === 'tr' ? "Öğreniyor" : "Learning";
};

export default function About() {
  const { locale, t } = usePreferences();
  const tr = locale === 'tr';
  const displayedExperiences = tr ? experiences.map((exp, index) => ({
    ...exp,
    title: ['Kurucu', 'Yedek Subay — Elektrik-Elektronik Mühendisi', 'Serbest Yazılım Geliştirici', 'Stajyer', 'Stajyer'][index],
    company: [exp.company, 'Türk Silahlı Kuvvetleri', 'Fiverr, Freelancer.com ve Upwork', 'Çevre, Şehircilik ve İklim Değişikliği Bakanlığı', exp.company][index],
    period: ['2024 - Günümüz', 'Ağu 2025 - Ağu 2026', 'Ağu 2022 - Kas 2024', 'Haz 2023 - Tem 2023', 'Ağu 2022 - Eyl 2022'][index],
    description: [
      'Yarı profesyonel girişimler kapsamında yenilikçi yazılım çözümleri ve teknoloji projeleri geliştiriyorum. Yapay zekâ destekli uygulamalar, web geliştirme ve gelişen teknolojilere odaklanarak pratik ürünler ortaya çıkarıyor, değerli deneyimler kazanıyorum.',
      'Yedek subay ve Elektrik-Elektronik Mühendisi olarak; mühendislik sorumluluğunu liderlik, disiplinli operasyon, teknik dokümantasyon ve baskı altında karar verme becerileriyle birleştirerek görev yaptım.',
      'Başlıca serbest çalışma platformlarında uluslararası müşterilere grafik tasarım ve yazılım geliştirme hizmetleri sundum. Web uygulamaları, Discord botları ve tasarım çözümleri teslim ettim.',
      'Yalova’da yapı denetimi stajımı tamamladım. Kamu işleyişi, yapısal denetimler ve çevre mühendisliği uygulamaları hakkında deneyim kazandım.',
      'Yalova’daki pano üretimi ve otomasyon şirketinde atölye stajı yaptım. Elektrik panoları, otomasyon sistemleri ve elektronik bileşenlerle uygulamalı çalışma deneyimi kazandım.'
    ][index]
  })) : experiences;
  const displayedEducation = tr ? education.map((edu, index) => ({
    ...edu,
    title: index === 0 ? 'Lisans Derecesi' : 'Lise Diploması',
    institution: index === 0 ? 'İstinye Üniversitesi' : edu.institution,
    field: index === 0 ? 'Elektrik-Elektronik Mühendisliği' : 'Sayısal Alan',
    period: index === 0 ? 'Eyl 2019 - Haz 2024' : 'Eyl 2018 - Haz 2019',
    description: index === 0
      ? 'Elektrik-Elektronik Mühendisliği lisans eğitimimi tamamladım. Matematik, devre tasarımı ve mühendislik ilkelerinde güçlü bir temel edindim; eğitim sürecinde odağımı yazılım geliştirmeye de genişlettim.'
      : '96,32 diploma notuyla yüksek başarı derecesiyle mezun oldum. Matematik ve fen bilimlerinde güçlü bir akademik performans sergiledim.',
    achievements: index === 0 ? ['Güçlü Matematik Temeli', 'Devre Tasarımı', 'Problem Çözme', 'Mühendislik İlkeleri'] : ['Not: 96,32', 'Matematik Başarısı', 'Fen Bilimleri Odağı']
  })) : education;
  const displayedInterests = tr ? personalInterests.map((interest, index) => ({
    ...interest,
    title: ['Film ve Diziler', 'Fitness ve Bisiklet', 'Video Oyunları', 'Okuma, Müzik ve Doğa'][index],
    description: [
      'Özellikle bilim kurgu, gerilim ve teknoloji belgeselleri olmak üzere film ve dizileri takip ediyorum.',
      'Düzenli fitness çalışmaları ve bisiklet sürüşleriyle aktif kalıyorum.',
      'Strateji, simülasyon ve teknoloji temalı oyunlara ilgi duyuyorum.',
      'Kitap okumaktan, müzik dinlemekten ve doğada zaman geçirmekten keyif alıyorum.'
    ][index]
  })) : personalInterests;
  return (
    <PageContainer>
      <div>

        {/* Page Header */}
        <PageHeader
          title={tr ? 'Hakkımda' : 'About Me'}
        eyebrow={tr ? 'Profil' : 'Profile'}
          subtitle={tr ? 'Yenilik ve sürekli öğrenme odağıyla fikirleri güvenilir dijital ve mühendislik çözümlerine dönüştüren bir mühendis' : 'Engineer turning ideas into reliable digital and engineering solutions, with a focus on innovation and continuous learning'}
          icon="fas fa-user"
          variant="large"
        />

        {/* Hero Section with Profile Image. Extra mobile bottom margin keeps
            the stacked skill badges clear of the next section. */}
        <section className="mb-28 sm:mb-16 fade-in">
          <div className="flex justify-center">
            <div className="relative">
              {/* Background glow - subtle */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#e8c547]/15 to-[#f4d76b]/10 rounded-full blur-3xl scale-110"></div>

              {/* Main Profile Image */}
              <div className="relative w-44 h-44 sm:w-56 sm:h-56">
                <Image
                  className="no-drag relative rounded-full border-4 border-[#e8c547]/50 shadow-2xl shadow-[#0e1b12]/50 transition-all duration-700 hover:scale-105 hover:border-[#e8c547]/80"
                  src="/images/profile/profile.jpg"
                  alt="Ömer — Bergaman, Electrical & Electronics Engineer"
                  width={224}
                  height={224}
                  sizes="(max-width: 640px) 176px, 224px"
                  draggable={false}
                  onContextMenu={(e) => e.preventDefault()}
                  priority
                />

                {/* Floating Skills */}
                <FloatingSkills />
              </div>
            </div>
          </div>
        </section>

        {/* Introduction */}
        <section className="mb-16 slide-in-left">
          <div className="bg-[#2e3d29]/30 backdrop-blur-md border border-[#3e503e]/30 p-8 rounded-lg">
            <h2 className="text-3xl font-bold gradient-text mb-6 text-center flex items-center justify-center gap-3">
              <i className="fas fa-user text-[#e8c547]"></i>
              {tr ? 'Ben Kimim?' : 'Who Am I?'}
            </h2>
            <div className="space-y-6 text-lg text-gray-300 leading-relaxed">
              <p>
                {tr ? <>Merhaba, ben <span className="text-[#e8c547] font-semibold">Ömer</span>. İstanbul’da yaşayan bir <span className="text-[#e8c547] font-semibold">Elektrik-Elektronik Mühendisi ve full-stack geliştiriciyim</span>. Mühendislik temellerini modern yazılım geliştirmeyle birleştirerek güvenilir web ürünleri, otomasyon iş akışları ve donanım-yazılım çözümleri geliştiriyorum.</> : <>Hi, I'm <span className="text-[#e8c547] font-semibold">Ömer</span>, an <span className="text-[#e8c547] font-semibold">Electrical & Electronics Engineer and full-stack developer</span> based in İstanbul. I build reliable web products, automation workflows and hardware–software solutions by combining engineering fundamentals with modern software development.</>}
              </p>
              <p>
                {tr ? 'Çalışmalarım yüksek gerilim ve güç sistemleri, koruma ve topraklama, AutoCAD, gömülü sistemler, IoT ve production seviyesinde web uygulamalarını kapsıyor. Açık teknik dokümantasyona, operasyonel güvenliğe ve pratik sonuçlara önem veriyor; fikirleri test edilmiş uygulamalara dönüştürmek için yapay zekâ destekli geliştirme iş akışlarını sorumlu biçimde kullanıyorum.' : 'My work spans high-voltage and power systems, protection and grounding, AutoCAD, embedded systems, IoT and production-ready web applications. I value clear technical documentation, operational safety and practical results, and I use AI-assisted development workflows responsibly to move from idea to tested implementation.'}
              </p>

              <div className="mt-8 p-6 bg-[#e8c547]/10 border-l-4 border-[#e8c547] rounded-r-lg">
                <p className="text-[#e8c547] font-semibold italic text-center">
                  {tr ? '“Ejderhanın gücü ve bilgeliğinden ilham alan teknolojiler geliştiriyorum.”' : '“I build technology inspired by the strength and wisdom of a dragon.”'}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Skills Section */}
        <section className="mb-16 slide-in-right">
          <h2 className="text-3xl font-bold gradient-text mb-8 text-center flex items-center justify-center gap-3">
            <i className="fas fa-code text-[#e8c547]"></i>
            {t('technicalSkills')}
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {SKILL_CATEGORIES.map((category, index) => {
              const averageLevel = Math.round(
                category.skills.reduce((total, skill) => total + skill.level, 0) / category.skills.length
              );

              return (
                <div key={index} className="bg-[#2e3d29]/30 backdrop-blur-md border border-[#3e503e]/30 p-5 sm:p-6 rounded-lg hover:border-[#e8c547]/35 transition-all duration-300">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#e8c547]/10 border border-[#e8c547]/25">
                        <i className={`${category.icon} text-[#e8c547] text-xl`}></i>
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-xl font-semibold text-[#e8c547] truncate">{tr ? ({ 'Programming Languages': 'Programlama Dilleri', 'Web & Software': 'Web ve Yazılım', 'Electrical Engineering': 'Elektrik Mühendisliği', 'Data & Engineering Tools': 'Veri ve Mühendislik Araçları', 'Hardware & Automation': 'Donanım ve Otomasyon', 'Professional Practice': 'Profesyonel Uygulama' }[category.title] || category.title) : category.title}</h3>
                        <p className="text-sm text-gray-400">{category.skills.length} {tr ? 'odak yetkinlik' : 'focused skills'}</p>
                      </div>
                    </div>
                    <div className="shrink-0 rounded-full border border-[#e8c547]/25 bg-[#e8c547]/10 px-3 py-1 text-sm font-semibold text-[#e8c547]">
                      {tr ? `Ort. %${averageLevel}` : `${averageLevel}% avg`}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {category.skills.map((skill, skillIndex) => (
                      <div key={skillIndex} className="group">
                        <div className="mb-2 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <span className="block truncate text-gray-200 font-medium">{skill.name}</span>
                            <span className="text-xs uppercase tracking-wide text-gray-500">{getSkillLevelLabel(skill.level, locale)}</span>
                          </div>
                          <span className="shrink-0 text-[#e8c547] font-semibold">{skill.level}%</span>
                        </div>
                        <div
                          className="h-2.5 w-full overflow-hidden rounded-full bg-[#0e1b12] ring-1 ring-[#3e503e]/45"
                          role="progressbar"
                          aria-label={`${skill.name} ${tr ? 'yetkinliği' : 'proficiency'}`}
                          aria-valuenow={skill.level}
                          aria-valuemin="0"
                          aria-valuemax="100"
                        >
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#d4b445] via-[#e8c547] to-[#f4d76b] shadow-[0_0_14px_rgba(232,197,71,0.22)] transition-all duration-700 ease-out group-hover:shadow-[0_0_18px_rgba(232,197,71,0.34)]"
                            style={{ width: `${skill.level}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Experience Section - Timeline Design */}
        <section className="mb-16 slide-in-left">
          <h2 className="text-3xl font-bold gradient-text mb-8 text-center flex items-center justify-center gap-3">
            <i className="fas fa-briefcase text-[#e8c547]"></i>
            {tr ? 'Profesyonel Deneyim' : 'Professional Experience'}
          </h2>
          <div className="relative">
            <div className="hidden lg:block absolute left-[109px] top-6 bottom-6 w-px bg-gradient-to-b from-[#e8c547]/80 via-[#e8c547]/35 to-[#d4b445]/70"></div>

            <div className="space-y-5">
              {displayedExperiences.map((exp, index) => (
                <article key={index} className="relative grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-4 lg:gap-8 bg-[#2e3d29]/30 backdrop-blur-md border border-[#3e503e]/30 p-5 sm:p-6 rounded-lg hover:border-[#e8c547]/35 transition-all duration-300">
                  <div className="relative z-10 flex items-start gap-4 lg:block">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-[#e8c547]/35 bg-[#0e1b12] shadow-lg shadow-[#e8c547]/10 lg:mx-auto lg:mb-4">
                      <i className={`${getExperienceIcon(exp.type)} text-[#e8c547] text-lg`}></i>
                    </div>
                    <div className="min-w-0 lg:text-center">
                      <span className="inline-flex items-center rounded-full bg-[#e8c547]/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#e8c547] border border-[#e8c547]/20">
                        {getExperienceTypeLabel(exp.type, locale)}
                      </span>
                      <p className="mt-2 text-sm text-gray-400 leading-relaxed">{exp.period}</p>
                    </div>
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-3 mb-4">
                      <div className="min-w-0">
                        <h3 className="text-2xl font-semibold text-[#e8c547] leading-tight">{exp.title}</h3>
                        <p className="text-gray-200 font-medium text-lg mt-1">{exp.company}</p>
                      </div>
                    </div>
                    <p className="text-gray-300 mb-4 leading-relaxed">{exp.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {exp.technologies.map((tech, techIndex) => (
                        <span key={techIndex} className="px-3 py-1 bg-[#e8c547]/20 text-[#e8c547] text-sm rounded-full border border-[#e8c547]/30">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Education Section */}
        <section className="mb-16 slide-in-right">
          <h2 className="text-3xl font-bold gradient-text mb-8 text-center flex items-center justify-center gap-3">
            <i className="fas fa-graduation-cap text-[#e8c547]"></i>
            {tr ? 'Eğitim' : 'Education'}
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {displayedEducation.map((edu, index) => (
              <article key={index} className="bg-[#2e3d29]/30 backdrop-blur-md border border-[#3e503e]/30 p-6 rounded-lg hover:border-[#e8c547]/35 transition-all duration-300">
                <div className="flex items-start gap-4 mb-5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#e8c547]/10 border border-[#e8c547]/25">
                    <i className={`${index === 0 ? "fas fa-university" : "fas fa-school"} text-[#e8c547] text-xl`}></i>
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-2xl font-semibold text-[#e8c547] leading-tight">{edu.title}</h3>
                    <p className="text-gray-200 font-medium text-lg mt-1">{edu.institution}</p>
                    <p className="text-gray-400 mt-1">{edu.field}</p>
                  </div>
                </div>

                <div className="mb-5 inline-flex items-center rounded-full bg-[#e8c547]/10 px-3 py-1 text-sm text-gray-300 border border-[#e8c547]/20">
                  <i className="fas fa-calendar-alt mr-2 text-[#e8c547]"></i>
                  {edu.period}
                </div>

                <p className="text-gray-300 mb-5 leading-relaxed">{edu.description}</p>

                <div className="flex flex-wrap gap-2">
                  {edu.achievements.map((achievement, achIndex) => (
                    <span key={achIndex} className="px-3 py-1 bg-[#e8c547]/20 text-[#e8c547] text-sm rounded-full border border-[#e8c547]/30">
                      {achievement}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Personal Interests Section */}
        <section className="mb-16 slide-in-right">
          <h2 className="text-3xl font-bold gradient-text mb-8 text-center flex items-center justify-center gap-3">
            <i className="fas fa-heart text-[#e8c547]"></i>
            {tr ? 'Kişisel İlgi Alanları ve Hobiler' : 'Personal Interests & Hobbies'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {displayedInterests.map((interest, index) => (
              <div key={index} className="bg-[#2e3d29]/30 border border-[#3e503e]/30 p-4 rounded-lg text-center">
                <i className={`${interest.icon} text-[#e8c547] text-2xl mb-2 block`}></i>
                <h3 className="font-semibold text-gray-200 mb-1">{interest.title}</h3>
                <p className="text-sm text-gray-400">{interest.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Call to Action */}
        <section className="text-center fade-in mb-20">
          <div className="bg-[#2e3d29]/30 backdrop-blur-md border border-[#3e503e]/30 p-8 rounded-lg">
            <h2 className="text-3xl font-bold gradient-text mb-4 flex items-center justify-center gap-3">
              <i className="fas fa-paper-plane text-[#e8c547]"></i>
              {tr ? 'İletişime Geçelim!' : "Let's Connect!"}
            </h2>
            <p className="text-gray-300 mb-6 max-w-2xl mx-auto">
              {tr ? 'Yeni fırsatları değerlendirmek, ilgi çekici projelerde iş birliği yapmak veya teknoloji ve yenilik üzerine konuşmak için benimle iletişime geçebilirsiniz.' : "I'm always excited to discuss new opportunities, collaborate on interesting projects, or simply chat about technology and innovation. Feel free to reach out!"}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                href="/contact"
                size="lg"
              >
                <i className="fas fa-envelope mr-2"></i>
                {tr ? 'İletişime Geçin' : 'Get In Touch'}
              </Button>
              <Button
                href="/portfolio"
                variant="secondary"
                size="lg"
              >
                <i className="fas fa-briefcase mr-2"></i>
                {tr ? 'Portföyüm' : 'My Portfolio'}
              </Button>
            </div>
          </div>
        </section>

      </div>

    </PageContainer>
  );
}
