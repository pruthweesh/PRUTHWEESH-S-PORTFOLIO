import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Check, ChevronLeft, ChevronRight, ArrowRight, X, Sparkles } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { useState, useEffect, useRef, useCallback } from 'react';
import api from '../../services/api';

const MAX_CARD_TAGS = 4;

const ProjectCard = ({ project, onReadMore }) => {
  const contentRef = useRef(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  const visibleTags = project.techStack?.slice(0, MAX_CARD_TAGS) || [];
  const hiddenTagsCount = Math.max(0, (project.techStack?.length || 0) - MAX_CARD_TAGS);

  useEffect(() => {
    let mounted = true;
    const checkOverflow = () => {
      const el = contentRef.current;
      if (!el || !mounted) return;
      setIsOverflowing(el.scrollHeight > el.clientHeight + 2);
    };

    checkOverflow();
    const rafId = requestAnimationFrame(checkOverflow);

    let observer;
    if (typeof ResizeObserver !== 'undefined' && contentRef.current) {
      observer = new ResizeObserver(checkOverflow);
      observer.observe(contentRef.current);
    }

    document.fonts?.ready?.then(checkOverflow);
    window.addEventListener('resize', checkOverflow);

    return () => {
      mounted = false;
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('resize', checkOverflow);
    };
  }, [project]);

  const showReadMore = isOverflowing || hiddenTagsCount > 0;

  return (
    <motion.article
      variants={{
        hidden: { opacity: 0, y: 30, scale: 0.96 },
        show: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      whileHover={{
        y: -8,
        transition: { duration: 0.25 },
      }}
      className="glass-card relative flex flex-col w-[85vw] sm:w-[350px] md:w-[375px] lg:w-[378px] h-[470px] shrink-0 snap-start border-t-[3px] border-t-primary/50 hover:border-t-primary group overflow-hidden shadow-lg hover:shadow-glow transition-all duration-300"
    >
      {/* Subtle overlay glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="p-6 sm:p-7 flex flex-col h-full relative z-10 min-h-0">
        {/* Card Header */}
        <div className="flex justify-between items-start gap-3 mb-4 shrink-0">
          <h3 className="text-lg sm:text-xl font-bold text-text-primary font-display leading-snug line-clamp-2 group-hover:text-primary transition-colors">
            {project.title}
          </h3>
          {project.badge && (
            <motion.span
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ repeat: Infinity, duration: 2.2 }}
              className="shrink-0 px-2.5 py-0.5 bg-primary/20 text-primary text-[10px] font-bold tracking-wider uppercase rounded-md border border-primary/30 shadow-glow"
            >
              {project.badge}
            </motion.span>
          )}
        </div>

        {/* Tech Stack Pills */}
        <div className="flex flex-wrap gap-1.5 mb-4 shrink-0">
          {visibleTags.map((tech) => (
            <span
              key={tech}
              className="px-2.5 py-0.5 rounded-md bg-background-tertiary border border-border text-[11px] font-mono text-primary tracking-wide group-hover:border-primary/30 transition-colors"
            >
              {tech}
            </span>
          ))}
          {hiddenTagsCount > 0 && (
            <button
              type="button"
              onClick={() => onReadMore(project)}
              className="px-2 py-0.5 rounded-md bg-primary/10 border border-primary/25 text-[11px] font-mono text-primary hover:bg-primary/20 transition-colors"
            >
              +{hiddenTagsCount}
            </button>
          )}
        </div>

        {/* Clamped Content Body */}
        <div
          ref={contentRef}
          style={
            isOverflowing
              ? {
                  WebkitMaskImage: 'linear-gradient(to bottom, black 74%, transparent 100%)',
                  maskImage: 'linear-gradient(to bottom, black 74%, transparent 100%)',
                }
              : undefined
          }
          className="flex-1 min-h-0 overflow-hidden"
        >
          <p className="text-text-secondary text-sm leading-relaxed">
            {project.description}
          </p>

          {project.features?.length > 0 && (
            <div className="mt-4 space-y-2">
              {project.features.map((feature, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 text-xs sm:text-sm text-text-secondary leading-snug"
                >
                  <Check size={15} className="text-success shrink-0 mt-0.5" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Read More Option (only when content overflows or tags are truncated) */}
        {showReadMore && (
          <div className="pt-2 shrink-0">
            <button
              type="button"
              onClick={() => onReadMore(project)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors group/read"
            >
              <span>Read more</span>
              <ArrowRight
                size={13}
                className="transition-transform duration-200 group-hover/read:translate-x-1"
              />
            </button>
          </div>
        )}

        {/* Footer Action Buttons */}
        {(project.liveLink || project.githubLink) && (
          <div className="flex gap-3 mt-4 pt-4 border-t border-border/70 shrink-0">
            {project.liveLink && (
              <motion.a
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                href={project.liveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center py-2 px-3 bg-primary text-white dark:text-slate-900 text-sm font-bold rounded-xl hover:shadow-glow transition-all flex items-center justify-center gap-1.5"
              >
                <ExternalLink size={15} />
                <span>Live Demo</span>
              </motion.a>
            )}
            {project.githubLink && (
              <motion.a
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                href={project.githubLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center py-2 px-3 border border-primary/80 text-primary hover:bg-primary/10 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-1.5"
              >
                <FaGithub size={15} />
                <span>Repo</span>
              </motion.a>
            )}
          </div>
        )}
      </div>
    </motion.article>
  );
};

const ProjectDetailModal = ({ project, onClose }) => {
  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 18 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="relative w-full max-w-2xl bg-background-secondary border border-border rounded-3xl shadow-2xl z-[80] overflow-hidden border-t-[3px] border-t-primary"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 p-6 pb-4 border-b border-border">
              <div className="flex flex-wrap items-center gap-3">
                <h3
                  id="project-modal-title"
                  className="text-xl sm:text-2xl font-bold text-text-primary font-display"
                >
                  {project.title}
                </h3>
                {project.badge && (
                  <span className="px-2.5 py-0.5 bg-primary/20 text-primary text-[10px] font-bold tracking-wider uppercase rounded-md border border-primary/30">
                    {project.badge}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="p-2 rounded-full bg-background-tertiary hover:bg-primary/15 text-text-secondary hover:text-primary transition-colors shrink-0"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 max-h-[70vh] overflow-y-auto space-y-6">
              {project.techStack?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="px-2.5 py-1 rounded-lg bg-background-tertiary border border-border text-xs font-mono text-primary"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div>
                <h4 className="text-xs font-mono uppercase tracking-widest text-text-muted mb-2">
                  Overview
                </h4>
                <p className="text-text-secondary text-sm sm:text-base leading-relaxed whitespace-pre-line">
                  {project.description}
                </p>
              </div>

              {project.features?.length > 0 && (
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-widest text-text-muted mb-3 flex items-center gap-1.5">
                    <Sparkles size={13} className="text-primary" />
                    <span>Key Features</span>
                  </h4>
                  <div className="space-y-2.5">
                    {project.features.map((feature, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-text-secondary"
                      >
                        <Check size={16} className="text-success shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {(project.liveLink || project.githubLink) && (
              <div className="flex flex-wrap gap-3 px-6 py-4 bg-background-tertiary/50 border-t border-border">
                {project.liveLink && (
                  <a
                    href={project.liveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[140px] text-center py-2.5 px-4 bg-primary text-white dark:text-slate-900 font-bold rounded-xl hover:shadow-glow transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    <ExternalLink size={16} />
                    <span>Live Demo</span>
                  </a>
                )}
                {project.githubLink && (
                  <a
                    href={project.githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[140px] text-center py-2.5 px-4 border border-primary text-primary hover:bg-primary/10 font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    <FaGithub size={16} />
                    <span>View Repository</span>
                  </a>
                )}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const scrollRef = useRef(null);

  const fallbackProjects = [
    {
      _id: '01',
      title: 'MyWell — Groundwater Analysis Platform',
      badge: 'NEW',
      description:
        'A web-based solution to analyze groundwater availability and support agricultural decision-making, leveraging satellite and geospatial data from NASA, ISRO, and ESA to estimate potential groundwater zones.',
      techStack: ['JavaScript', 'React.js', 'Geospatial Data', 'APIs'],
      features: [
        'Satellite-based groundwater zone estimation',
        'Agricultural decision support interface',
        'Geospatial data visualization',
      ],
      liveLink: '#',
      githubLink: '#',
    },
    {
      _id: '02',
      title: 'Lab Attendance System',
      description:
        'Automated lab attendance tracking using barcode-based identification with real-time data processing and secure storage.',
      techStack: ['MongoDB', 'Express.js', 'React.js', 'Node.js'],
      features: [
        'Built RESTful APIs for student records and attendance data management',
        'Barcode scanning functionality for fast attendance marking',
        'Responsive interface for seamless cross-device usage',
        'MongoDB integration for secure and efficient data retrieval',
      ],
      githubLink: '#',
    },
    {
      _id: '03',
      title: 'Portfolio Website',
      description:
        'Personal portfolio website built with React showcasing professional projects, technical skills, and experience with modern UI design principles.',
      techStack: ['React.js', 'Tailwind CSS'],
      features: [
        'Fully responsive design for all device sizes',
        'Clean UI with structured layout',
        'Optimized for user experience and accessibility',
        'Modern web development best practices',
      ],
      githubLink: '#',
    },
  ];

  useEffect(() => {
    let cancelled = false;
    const fetchProjects = async () => {
      try {
        const response = await api.get('/portfolio');
        if (!cancelled) {
          if (response.data.success && response.data.data?.projects?.length > 0) {
            setProjects(response.data.data.projects);
          } else {
            setProjects(fallbackProjects);
          }
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
        if (!cancelled) {
          setProjects(fallbackProjects);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchProjects();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateScrollButtons = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    const rafId = requestAnimationFrame(updateScrollButtons);
    window.addEventListener('resize', updateScrollButtons);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [projects, loading, updateScrollButtons]);

  const scrollByCards = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.min(el.clientWidth * 0.85, 420);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <section id="projects" className="section-padding px-6 lg:px-12 relative overflow-hidden bg-background-section-1">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 sm:mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-bold mb-4 font-display text-text-primary"
          >
            Featured Projects
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-text-secondary font-mono text-sm tracking-widest uppercase"
          >
            Things I've built
          </motion.p>
        </div>

        {/* Horizontal Carousel Controls */}
        {!loading && projects.length > 0 && (
          <div className="flex items-center justify-between mb-4 px-1">
            <span className="text-xs font-mono text-text-muted tracking-wider uppercase">
              {projects.length} {projects.length === 1 ? 'Project' : 'Projects'} • Scroll horizontally
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByCards(-1)}
                disabled={!canScrollLeft}
                aria-label="Scroll projects left"
                className="p-2.5 rounded-full border border-border bg-background-secondary/80 text-text-primary hover:border-primary hover:text-primary disabled:opacity-35 disabled:pointer-events-none transition-all shadow-sm"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => scrollByCards(1)}
                disabled={!canScrollRight}
                aria-label="Scroll projects right"
                className="p-2.5 rounded-full border border-border bg-background-secondary/80 text-text-primary hover:border-primary hover:text-primary disabled:opacity-35 disabled:pointer-events-none transition-all shadow-sm"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {loading && projects.length === 0 ? (
          <div className="flex gap-6 overflow-x-auto pb-6 pt-3 horizontal-scrollbar">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="glass-card p-6 sm:p-7 flex flex-col w-[85vw] sm:w-[350px] md:w-[375px] lg:w-[378px] h-[470px] shrink-0 animate-pulse border-t-[3px] border-t-primary/20"
              >
                <div className="h-6 bg-slate-700/40 rounded w-3/4 mb-4" />
                <div className="flex gap-2 mb-5">
                  <div className="h-5 bg-slate-700/25 rounded w-16" />
                  <div className="h-5 bg-slate-700/25 rounded w-20" />
                  <div className="h-5 bg-slate-700/25 rounded w-14" />
                </div>
                <div className="space-y-2.5 flex-grow">
                  <div className="h-3 bg-slate-700/30 rounded w-full" />
                  <div className="h-3 bg-slate-700/30 rounded w-5/6" />
                  <div className="h-3 bg-slate-700/30 rounded w-4/6" />
                </div>
                <div className="h-10 bg-slate-700/20 rounded-xl mt-auto" />
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            ref={scrollRef}
            onScroll={updateScrollButtons}
            key={projects.map((p) => p._id).join('-') || 'projects-list'}
            variants={{
              hidden: { opacity: 0 },
              show: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.12,
                },
              },
            }}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="flex gap-6 overflow-x-auto snap-x snap-mandatory pt-4 pb-6 px-1 horizontal-scrollbar"
          >
            {projects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onReadMore={setSelectedProject}
              />
            ))}
          </motion.div>
        )}
      </div>

      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
};

export default Projects;
