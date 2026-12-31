import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Check, ChevronLeft, ChevronRight, ArrowRight, X, Sparkles } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { useState, useEffect, useRef, useCallback } from 'react';
import api from '../../services/api';

const MAX_CARD_TAGS = 4;

const ProjectCard = ({ project, index, onReadMore }) => {
  const contentRef = useRef(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const [spotlight, setSpotlight] = useState({ x: 0, y: 0, active: false });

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

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setSpotlight({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setSpotlight((prev) => ({ ...prev, active: false }));
  };

  const showReadMore = isOverflowing || hiddenTagsCount > 0;

  return (
    <motion.article
      data-project-card
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      variants={{
        hidden: { opacity: 0, y: 36, scale: 0.94 },
        show: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: {
            duration: 0.55,
            delay: index * 0.06,
            ease: [0.22, 1, 0.36, 1],
          },
        },
      }}
      whileHover={{
        y: -10,
        scale: 1.015,
        transition: { type: 'spring', stiffness: 320, damping: 22 },
      }}
      className="glass-card relative flex flex-col w-[82vw] sm:w-[330px] md:w-[345px] lg:w-[344px] h-[470px] shrink-0 snap-start border-t-[3px] border-t-primary/50 hover:border-t-primary group overflow-hidden shadow-lg hover:shadow-glow transition-colors duration-300"
    >
      {/* Animated top shimmer bar on hover */}
      <div className="pointer-events-none absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-transparent via-primary to-secondary opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

      {/* Interactive cursor-following spotlight glow */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spotlight.active ? 1 : 0,
          background: `radial-gradient(280px circle at ${spotlight.x}px ${spotlight.y}px, rgba(6, 182, 212, 0.14), transparent 70%)`,
        }}
      />

      {/* Ambient corner gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="p-6 sm:p-7 flex flex-col h-full relative z-10 min-h-0">
        {/* Card Header */}
        <div className="flex justify-between items-start gap-3 mb-4 shrink-0">
          <h3 className="text-lg sm:text-xl font-bold text-text-primary font-display leading-snug line-clamp-2 group-hover:text-primary transition-colors duration-300">
            {project.title}
          </h3>
          {project.badge && (
            <motion.span
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
              className="shrink-0 px-2.5 py-0.5 bg-primary/20 text-primary text-[10px] font-bold tracking-wider uppercase rounded-md border border-primary/30 shadow-glow"
            >
              {project.badge}
            </motion.span>
          )}
        </div>

        {/* Tech Stack Pills */}
        <div className="flex flex-wrap gap-1.5 mb-4 shrink-0">
          {visibleTags.map((tech) => (
            <motion.span
              key={tech}
              whileHover={{ y: -2, scale: 1.04 }}
              transition={{ duration: 0.15 }}
              className="px-2.5 py-0.5 rounded-md bg-background-tertiary border border-border text-[11px] font-mono text-primary tracking-wide group-hover:border-primary/30 transition-colors cursor-default"
            >
              {tech}
            </motion.span>
          ))}
          {hiddenTagsCount > 0 && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => onReadMore(project)}
              className="px-2 py-0.5 rounded-md bg-primary/10 border border-primary/25 text-[11px] font-mono text-primary hover:bg-primary/20 transition-colors"
            >
              +{hiddenTagsCount}
            </motion.button>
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
            <motion.button
              type="button"
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => onReadMore(project)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors group/read"
            >
              <span>Read more</span>
              <ArrowRight
                size={13}
                className="transition-transform duration-200 group-hover/read:translate-x-1"
              />
            </motion.button>
          </div>
        )}

        {/* Footer Action Buttons */}
        {(project.liveLink || project.githubLink) && (
          <div className="flex gap-3 mt-4 pt-4 border-t border-border/70 shrink-0">
            {project.liveLink && (
              <motion.a
                whileHover={{ scale: 1.03, y: -1 }}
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
                whileHover={{ scale: 1.03, y: -1 }}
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
            initial={{ opacity: 0, scale: 0.93, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.93, y: 24 }}
            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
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
              <motion.button
                type="button"
                whileHover={{ rotate: 90, scale: 1.05 }}
                whileTap={{ scale: 0.9 }}
                transition={{ duration: 0.2 }}
                onClick={onClose}
                aria-label="Close project details"
                className="p-2 rounded-full bg-background-tertiary hover:bg-primary/15 text-text-secondary hover:text-primary transition-colors shrink-0"
              >
                <X size={18} />
              </motion.button>
            </div>

            {/* Body */}
            <div className="p-6 max-h-[70vh] overflow-y-auto no-scrollbar space-y-6">
              {project.techStack?.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {project.techStack.map((tech, i) => (
                    <motion.span
                      key={tech}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className="px-2.5 py-1 rounded-lg bg-background-tertiary border border-border text-xs font-mono text-primary"
                    >
                      {tech}
                    </motion.span>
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
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, x: -8 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.05 + i * 0.04 }}
                        className="flex items-start gap-2.5 text-sm text-text-secondary"
                      >
                        <Check size={16} className="text-success shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {(project.liveLink || project.githubLink) && (
              <div className="flex flex-wrap gap-3 px-6 py-4 bg-background-tertiary/50 border-t border-border">
                {project.liveLink && (
                  <motion.a
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    href={project.liveLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[140px] text-center py-2.5 px-4 bg-primary text-white dark:text-slate-900 font-bold rounded-xl hover:shadow-glow transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    <ExternalLink size={16} />
                    <span>Live Demo</span>
                  </motion.a>
                )}
                {project.githubLink && (
                  <motion.a
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    href={project.githubLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-[140px] text-center py-2.5 px-4 border border-primary text-primary hover:bg-primary/10 font-bold rounded-xl transition-all flex items-center justify-center gap-2 text-sm"
                  >
                    <FaGithub size={16} />
                    <span>View Repository</span>
                  </motion.a>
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
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const scrollRef = useRef(null);
  const dragStateRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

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

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(maxScroll > 4 && el.scrollLeft < maxScroll - 4);

    const cards = el.querySelectorAll('[data-project-card]');
    if (cards.length > 0) {
      let closestIdx = 0;
      let minDist = Infinity;
      cards.forEach((card, idx) => {
        const dist = Math.abs(card.offsetLeft - el.scrollLeft);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      setActiveIndex(closestIdx);
    }
  }, []);

  useEffect(() => {
    updateScrollState();
    const rafId = requestAnimationFrame(updateScrollState);
    const timeoutId = setTimeout(updateScrollState, 350);

    let observer;
    if (typeof ResizeObserver !== 'undefined' && scrollRef.current) {
      observer = new ResizeObserver(updateScrollState);
      observer.observe(scrollRef.current);
    }

    window.addEventListener('resize', updateScrollState);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(timeoutId);
      observer?.disconnect();
      window.removeEventListener('resize', updateScrollState);
    };
  }, [projects, loading, updateScrollState]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      if (Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 4) return;

      const scrollingRight = e.deltaY > 0;
      const canMove = scrollingRight
        ? el.scrollLeft < maxScroll - 2
        : el.scrollLeft > 2;

      if (canMove) {
        e.preventDefault();
        el.scrollLeft += e.deltaY;
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [projects, loading]);

  const scrollByCards = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    const firstCard = el.querySelector('[data-project-card]');
    const step = firstCard ? firstCard.offsetWidth + 24 : Math.min(el.clientWidth * 0.85, 368);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const scrollToCard = (idx) => {
    const el = scrollRef.current;
    if (!el) return;
    const cards = el.querySelectorAll('[data-project-card]');
    const target = cards[idx];
    if (target) {
      el.scrollTo({ left: Math.max(0, target.offsetLeft - 4), behavior: 'smooth' });
    }
  };

  const handleMouseDown = (e) => {
    if (e.target.closest('a, button')) return;
    const el = scrollRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e) => {
    const state = dragStateRef.current;
    const el = scrollRef.current;
    if (!state.active || !el) return;
    const walk = e.clientX - state.startX;
    if (Math.abs(walk) > 6) {
      state.moved = true;
      setIsDragging(true);
      el.scrollLeft = state.scrollLeft - walk * 1.15;
    }
  };

  const stopDragging = () => {
    dragStateRef.current.active = false;
    setTimeout(() => {
      dragStateRef.current.moved = false;
      setIsDragging(false);
    }, 50);
  };

  const handleClickCapture = (e) => {
    if (dragStateRef.current.moved) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const maskGradient =
    canScrollLeft && canScrollRight
      ? 'linear-gradient(to right, transparent 0%, black 3%, black 97%, transparent 100%)'
      : canScrollRight
        ? 'linear-gradient(to right, black 0%, black 97%, transparent 100%)'
        : canScrollLeft
          ? 'linear-gradient(to right, transparent 0%, black 3%, black 100%)'
          : undefined;

  return (
    <section id="projects" className="section-padding px-6 lg:px-12 relative overflow-hidden bg-background-section-1">
      {/* Subtle ambient animated glow blobs */}
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.18, 0.28, 0.18] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-primary/15 blur-3xl"
      />
      <motion.div
        animate={{ scale: [1.1, 1, 1.1], opacity: [0.14, 0.24, 0.14] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-secondary/15 blur-3xl"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-10 sm:mb-12">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="text-4xl md:text-5xl font-bold mb-4 font-display text-text-primary"
          >
            Featured Projects
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="text-text-secondary font-mono text-sm tracking-widest uppercase"
          >
            Things I've built
          </motion.p>
        </div>

        {/* Horizontal Carousel Controls */}
        {!loading && projects.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="flex items-center justify-between mb-3 px-1"
          >
            <span className="text-xs font-mono text-text-muted tracking-wider uppercase flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-primary animate-pulse" />
              {projects.length} {projects.length === 1 ? 'Project' : 'Projects'} • Swipe or drag
            </span>
            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                whileHover={canScrollLeft ? { scale: 1.08 } : undefined}
                whileTap={canScrollLeft ? { scale: 0.92 } : undefined}
                onClick={() => scrollByCards(-1)}
                disabled={!canScrollLeft}
                aria-label="Scroll projects left"
                className="p-2.5 rounded-full border border-border bg-background-secondary/85 text-text-primary hover:border-primary hover:text-primary hover:shadow-glow disabled:opacity-30 disabled:pointer-events-none transition-all shadow-sm"
              >
                <ChevronLeft size={18} />
              </motion.button>
              <motion.button
                type="button"
                whileHover={canScrollRight ? { scale: 1.08 } : undefined}
                whileTap={canScrollRight ? { scale: 0.92 } : undefined}
                onClick={() => scrollByCards(1)}
                disabled={!canScrollRight}
                aria-label="Scroll projects right"
                className="p-2.5 rounded-full border border-border bg-background-secondary/85 text-text-primary hover:border-primary hover:text-primary hover:shadow-glow disabled:opacity-30 disabled:pointer-events-none transition-all shadow-sm"
              >
                <ChevronRight size={18} />
              </motion.button>
            </div>
          </motion.div>
        )}

        {loading && projects.length === 0 ? (
          <div className="flex gap-6 overflow-x-auto pb-6 pt-4 no-scrollbar">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="glass-card p-6 sm:p-7 flex flex-col w-[82vw] sm:w-[330px] md:w-[345px] lg:w-[344px] h-[470px] shrink-0 animate-pulse border-t-[3px] border-t-primary/20"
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
          <div className="relative">
            {canScrollLeft && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => scrollByCards(-1)}
                aria-label="Previous projects"
                className="hidden md:flex items-center justify-center absolute -left-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-background-secondary/95 border border-primary/40 text-primary shadow-xl hover:bg-primary hover:text-white dark:hover:text-slate-900 hover:shadow-glow backdrop-blur-md transition-colors"
              >
                <ChevronLeft size={22} />
              </motion.button>
            )}
            {canScrollRight && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => scrollByCards(1)}
                aria-label="Next projects"
                className="hidden md:flex items-center justify-center absolute -right-5 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-background-secondary/95 border border-primary/40 text-primary shadow-xl hover:bg-primary hover:text-white dark:hover:text-slate-900 hover:shadow-glow backdrop-blur-md transition-colors"
              >
                <ChevronRight size={22} />
              </motion.button>
            )}

            <motion.div
              ref={scrollRef}
              onScroll={updateScrollState}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={stopDragging}
              onMouseLeave={stopDragging}
              onClickCapture={handleClickCapture}
              style={{
                WebkitMaskImage: maskGradient,
                maskImage: maskGradient,
              }}
              key={projects.map((p) => p._id).join('-') || 'projects-list'}
              variants={{
                hidden: { opacity: 0 },
                show: {
                  opacity: 1,
                  transition: {
                    staggerChildren: 0.1,
                  },
                },
              }}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className={`flex gap-6 overflow-x-auto pt-4 pb-6 px-1 no-scrollbar ${
                isDragging ? 'cursor-grabbing select-none snap-none' : 'cursor-grab snap-x snap-proximity'
              }`}
            >
              {projects.map((project, index) => (
                <ProjectCard
                  key={project._id}
                  project={project}
                  index={index}
                  onReadMore={setSelectedProject}
                />
              ))}
            </motion.div>

            {/* Animated Pill Dot Indicators */}
            {projects.length > 1 && (canScrollLeft || canScrollRight) && (
              <div className="flex items-center justify-center gap-2 mt-2">
                {projects.map((project, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={project._id || idx}
                      type="button"
                      onClick={() => scrollToCard(idx)}
                      aria-label={`Go to project ${project.title}`}
                      className="p-1 focus:outline-none"
                    >
                      <motion.span
                        layout
                        animate={{
                          width: isActive ? 28 : 8,
                          opacity: isActive ? 1 : 0.4,
                        }}
                        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                        className={`block h-2 rounded-full transition-colors ${
                          isActive ? 'bg-primary shadow-glow' : 'bg-text-muted hover:bg-primary/60'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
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
