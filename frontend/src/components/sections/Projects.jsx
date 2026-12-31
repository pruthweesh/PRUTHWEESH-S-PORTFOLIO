import { motion, AnimatePresence } from 'framer-motion';
import { ExternalLink, Check, ArrowRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { useState, useEffect, useRef, useCallback } from 'react';
import api from '../../services/api';

const MAX_VISIBLE_TECH = 5;

const ProjectCard = ({ project, onReadMore }) => {
  const contentRef = useRef(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  const techStack = project.techStack || [];
  const visibleTech = techStack.slice(0, MAX_VISIBLE_TECH);
  const extraTechCount = Math.max(0, techStack.length - MAX_VISIBLE_TECH);

  useEffect(() => {
    const el = contentRef.current;
    if (!el) return;

    const checkOverflow = () => {
      setIsOverflowing(el.scrollHeight > el.clientHeight + 2);
    };

    checkOverflow();

    const observer = new ResizeObserver(checkOverflow);
    observer.observe(el);
    return () => observer.disconnect();
  }, [project.description, project.features]);

  const showReadMore = isOverflowing || extraTechCount > 0;

  return (
    <motion.article
      whileHover={{ y: -6, transition: { duration: 0.25, ease: 'easeOut' } }}
      className="glass-card relative flex flex-col w-[84vw] sm:w-[350px] md:w-[368px] lg:w-[376px] h-[480px] shrink-0 snap-start border-t-[3px] border-t-primary/50 hover:border-t-primary group overflow-hidden shadow-lg hover:shadow-glow transition-all duration-300"
    >
      {/* Subtle overlay glow */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="p-6 flex flex-col h-full relative z-10">
        {/* Card Header */}
        <div className="flex justify-between items-start gap-3 mb-3 shrink-0">
          <h3 className="text-lg sm:text-xl font-bold text-text-primary font-display leading-snug line-clamp-2 group-hover:text-primary transition-colors">
            {project.title}
          </h3>
          {project.badge && (
            <motion.span
              animate={{ scale: [1, 1.08, 1] }}
              transition={{ repeat: Infinity, duration: 2.2 }}
              className="shrink-0 px-2 py-0.5 bg-primary/20 text-primary text-[10px] font-bold tracking-wider uppercase rounded border border-primary/30 shadow-glow"
            >
              {project.badge}
            </motion.span>
          )}
        </div>

        {/* Tech Stack Pills */}
        {techStack.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4 shrink-0">
            {visibleTech.map((tech) => (
              <span
                key={tech}
                className="px-2 py-0.5 rounded bg-background-tertiary border border-border text-[11px] font-mono text-secondary tracking-wide group-hover:border-primary/30 transition-colors"
              >
                {tech}
              </span>
            ))}
            {extraTechCount > 0 && (
              <button
                type="button"
                onClick={() => onReadMore(project)}
                className="px-2 py-0.5 rounded bg-primary/10 border border-primary/25 text-[11px] font-mono text-primary hover:bg-primary/20 transition-colors"
              >
                +{extraTechCount}
              </button>
            )}
          </div>
        )}

        {/* Fixed-height Scroll-bounded Content Area */}
        <div
          ref={contentRef}
          className={`flex-1 min-h-0 overflow-hidden relative ${
            isOverflowing
              ? '[mask-image:linear-gradient(to_bottom,black_76%,transparent_100%)] [-webkit-mask-image:linear-gradient(to_bottom,black_76%,transparent_100%)]'
              : ''
          }`}
        >
          {project.description && (
            <p className="text-text-secondary text-sm leading-relaxed">
              {project.description}
            </p>
          )}

          {project.features?.length > 0 && (
            <div className="mt-4 space-y-2">
              {project.features.map((feature, i) => (
                <div
                  key={i}
                  className="flex items-start gap-2 text-xs sm:text-sm text-text-secondary"
                >
                  <Check size={15} className="text-success shrink-0 mt-0.5" />
                  <span className="leading-snug">{feature}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Read More Option at the end of card content when too long */}
        {showReadMore && (
          <div className="pt-2 pb-1 shrink-0">
            <button
              type="button"
              onClick={() => onReadMore(project)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary/80 transition-colors group/read"
            >
              <span>Read more</span>
              <ArrowRight
                size={13}
                className="group-hover/read:translate-x-0.5 transition-transform"
              />
            </button>
          </div>
        )}

        {/* Footer CTA Buttons */}
        {(project.liveLink || project.githubLink) && (
          <div className="flex gap-3 mt-auto pt-4 border-t border-border/60 shrink-0">
            {project.liveLink && (
              <motion.a
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                href={project.liveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 text-center py-2 px-3 text-sm bg-primary text-white dark:text-slate-900 font-bold rounded-lg hover:shadow-glow transition-all inline-flex items-center justify-center gap-1.5"
              >
                <ExternalLink size={14} />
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
                className="flex-1 text-center py-2 px-3 text-sm border border-primary text-primary hover:bg-primary/10 font-bold rounded-lg transition-all inline-flex items-center justify-center gap-1.5"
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
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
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
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            className="relative w-full max-w-2xl bg-background-secondary border border-border rounded-2xl shadow-2xl z-[80] overflow-hidden border-t-[3px] border-t-primary"
          >
            <div className="flex justify-between items-start gap-4 p-6 border-b border-border">
              <div className="flex flex-wrap items-center gap-2.5">
                <h3
                  id="project-modal-title"
                  className="text-xl sm:text-2xl font-bold text-text-primary font-display"
                >
                  {project.title}
                </h3>
                {project.badge && (
                  <span className="px-2 py-0.5 bg-primary/20 text-primary text-[10px] font-bold tracking-wider uppercase rounded border border-primary/30">
                    {project.badge}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="p-2 hover:bg-background-tertiary text-text-secondary hover:text-text-primary rounded-full transition-colors shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
              {project.techStack?.length > 0 && (
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-text-muted mb-2.5">
                    Tech Stack
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {project.techStack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-md bg-background-tertiary border border-border text-xs font-mono text-secondary"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {project.description && (
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-text-muted mb-2">
                    Overview
                  </h4>
                  <p className="text-text-secondary text-sm sm:text-base leading-relaxed whitespace-pre-line">
                    {project.description}
                  </p>
                </div>
              )}

              {project.features?.length > 0 && (
                <div>
                  <h4 className="text-xs font-mono uppercase tracking-wider text-text-muted mb-3">
                    Key Features
                  </h4>
                  <div className="space-y-2.5">
                    {project.features.map((feature, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 text-sm text-text-secondary"
                      >
                        <Check size={16} className="text-success shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(project.liveLink || project.githubLink) && (
                <div className="flex flex-wrap gap-3 pt-4 border-t border-border">
                  {project.liveLink && (
                    <a
                      href={project.liveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[140px] text-center py-2.5 px-4 text-sm bg-primary text-white dark:text-slate-900 font-bold rounded-lg hover:shadow-glow transition-all inline-flex items-center justify-center gap-2"
                    >
                      <ExternalLink size={15} />
                      <span>Live Demo</span>
                    </a>
                  )}
                  {project.githubLink && (
                    <a
                      href={project.githubLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[140px] text-center py-2.5 px-4 text-sm border border-primary text-primary hover:bg-primary/10 font-bold rounded-lg transition-all inline-flex items-center justify-center gap-2"
                    >
                      <FaGithub size={16} />
                      <span>Repo</span>
                    </a>
                  )}
                </div>
              )}
            </div>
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

  const scrollContainerRef = useRef(null);

  const fallbackProjects = [
    {
      _id: '01',
      title: 'MyWell — Groundwater Analysis Platform',
      badge: 'NEW',
      description: 'A web-based solution to analyze groundwater availability and support agricultural decision-making, leveraging satellite and geospatial data from NASA, ISRO, and ESA to estimate potential groundwater zones.',
      techStack: ['JavaScript', 'React.js', 'Geospatial Data', 'APIs'],
      features: [
        'Satellite-based groundwater zone estimation',
        'Agricultural decision support interface',
        'Geospatial data visualization'
      ],
      liveLink: '#',
      githubLink: '#'
    },
    {
      _id: '02',
      title: 'Lab Attendance System',
      description: 'Automated lab attendance tracking using barcode-based identification with real-time data processing and secure storage.',
      techStack: ['MongoDB', 'Express.js', 'React.js', 'Node.js'],
      features: [
        'Built RESTful APIs for student records and attendance data management',
        'Barcode scanning functionality for fast attendance marking',
        'Responsive interface for seamless cross-device usage',
        'MongoDB integration for secure and efficient data retrieval'
      ],
      githubLink: '#'
    },
    {
      _id: '03',
      title: 'Portfolio Website',
      description: 'Personal portfolio website built with React showcasing professional projects, technical skills, and experience with modern UI design principles.',
      techStack: ['React.js', 'Tailwind CSS'],
      features: [
        'Fully responsive design for all device sizes',
        'Clean UI with structured layout',
        'Optimized for user experience and accessibility',
        'Modern web development best practices'
      ],
      githubLink: '#'
    }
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
    const el = scrollContainerRef.current;
    if (!el) return;

    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);

    const children = Array.from(el.children);
    if (children.length > 0) {
      let closestIdx = 0;
      let minDiff = Infinity;
      children.forEach((child, idx) => {
        const diff = Math.abs(child.offsetLeft - scrollLeft);
        if (diff < minDiff) {
          minDiff = diff;
          closestIdx = idx;
        }
      });
      setActiveIndex(closestIdx);
    }
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;

    updateScrollState();

    const resizeObserver = new ResizeObserver(updateScrollState);
    resizeObserver.observe(el);

    return () => resizeObserver.disconnect();
  }, [projects, loading, updateScrollState]);

  const scrollByCard = (direction) => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const firstCard = el.firstElementChild;
    const step = firstCard ? firstCard.offsetWidth + 24 : 380;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const scrollToCard = (index) => {
    const el = scrollContainerRef.current;
    if (!el || !el.children[index]) return;
    el.scrollTo({
      left: el.children[index].offsetLeft,
      behavior: 'smooth'
    });
  };

  const isScrollable = canScrollLeft || canScrollRight;

  return (
    <section id="projects" className="section-padding px-6 lg:px-12 relative overflow-hidden bg-background-section-1">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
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

        {loading && projects.length === 0 ? (
          <div className="flex gap-6 overflow-x-auto pb-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="glass-card p-6 flex flex-col w-[84vw] sm:w-[350px] md:w-[368px] lg:w-[376px] h-[480px] shrink-0 animate-pulse border-t-[3px] border-t-primary/20"
              >
                <div className="h-6 bg-slate-700/40 rounded w-3/4 mb-4" />
                <div className="flex gap-2 mb-6">
                  <div className="h-5 bg-slate-700/25 rounded w-16" />
                  <div className="h-5 bg-slate-700/25 rounded w-20" />
                  <div className="h-5 bg-slate-700/25 rounded w-14" />
                </div>
                <div className="space-y-2.5 flex-grow">
                  <div className="h-3 bg-slate-700/30 rounded w-full" />
                  <div className="h-3 bg-slate-700/30 rounded w-5/6" />
                  <div className="h-3 bg-slate-700/30 rounded w-4/6" />
                </div>
                <div className="h-10 bg-slate-700/20 rounded-lg mt-auto" />
              </div>
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            {/* Horizontal Scroll Track */}
            <div
              ref={scrollContainerRef}
              onScroll={updateScrollState}
              className="flex flex-nowrap gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth pt-4 pb-6 px-1 horizontal-scrollbar"
            >
              {projects.map((project, index) => (
                <ProjectCard
                  key={project._id || project.title || index}
                  project={project}
                  onReadMore={setSelectedProject}
                />
              ))}
            </div>

            {/* Horizontal Navigation Controls */}
            {isScrollable && (
              <div className="flex items-center justify-center gap-4 mt-4">
                <button
                  type="button"
                  onClick={() => scrollByCard(-1)}
                  disabled={!canScrollLeft}
                  aria-label="Scroll projects left"
                  className="p-2.5 rounded-full border border-border bg-background-secondary/80 text-text-primary hover:border-primary hover:text-primary disabled:opacity-35 disabled:pointer-events-none transition-all shadow-sm"
                >
                  <ChevronLeft size={18} />
                </button>

                <div className="flex items-center gap-2">
                  {projects.map((project, idx) => (
                    <button
                      key={project._id || idx}
                      type="button"
                      onClick={() => scrollToCard(idx)}
                      aria-label={`Go to project ${idx + 1}: ${project.title}`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        activeIndex === idx
                          ? 'w-7 bg-primary shadow-glow-sm'
                          : 'w-2 bg-text-muted/40 hover:bg-primary/60'
                      }`}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => scrollByCard(1)}
                  disabled={!canScrollRight}
                  aria-label="Scroll projects right"
                  className="p-2.5 rounded-full border border-border bg-background-secondary/80 text-text-primary hover:border-primary hover:text-primary disabled:opacity-35 disabled:pointer-events-none transition-all shadow-sm"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </motion.div>
        )}
      </div>

      {/* Full Project Details Modal */}
      <ProjectDetailModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
};

export default Projects;
