import React, { useState, useEffect } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { FaGithub, FaExternalLinkAlt } from "react-icons/fa";

const navLinks = ["Portfolio", "Projects", "Contact"];

const AmbientSpotlight = () => {
  const [position, setPosition] = useState({ x: -1000, y: -1000 });

  useEffect(() => {
    let animationFrameId;

    const updateMousePosition = (e) => {
      animationFrameId = requestAnimationFrame(() => {
        setPosition({ x: e.clientX, y: e.clientY });
      });
    };

    window.addEventListener('mousemove', updateMousePosition);
    return () => {
      window.removeEventListener('mousemove', updateMousePosition);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div 
      className="fixed inset-0 pointer-events-none z-0"
      style={{
        background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, rgba(217, 70, 239, 0.03), transparent 40%)`
      }}
    />
  );
};

const ParticleBackground = () => {
  const canvasRef = React.useRef(null);
  const mouse = React.useRef({ x: -1000, y: -1000 });

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let width = 0;
    let height = 0;

    const updateSize = () => {
      if (canvas.parentElement) {
        width = canvas.parentElement.offsetWidth;
        height = canvas.parentElement.offsetHeight;
        canvas.width = width;
        canvas.height = height;
      }
    };
    updateSize();

    class DashParticle {
      constructor() {
        this.reset();
        this.y = Math.random() * height; 
      }

      reset() {
        const edgeGutter = width * 0.30;
        if (Math.random() > 0.5) {
          this.baseX = Math.random() * edgeGutter; 
        } else {
          this.baseX = width - (Math.random() * edgeGutter);
        }
        
        this.y = height + Math.random() * 200;
        this.length = Math.random() * 20 + 8;
        this.thickness = Math.random() * 2 + 1; // Thicker lines
        this.speed = Math.random() * 0.6 + 0.2; 
        this.baseOpacity = 0.10; // Much more visible globally
        this.currentOpacity = 0.20;
        
        // High saturation dynamic colors
        const colors = ['#2563eb', '#7c3aed', '#db2777', '#ea580c']; 
        this.color = colors[Math.floor(Math.random() * colors.length)];
        
        this.curveOffset = Math.random() * Math.PI * 2;
        this.curveFrequency = Math.random() * 0.002 + 0.001;
        this.curveAmplitude = Math.random() * 40 + 10;
        
        this.vx = 0;
        this.vy = -this.speed;
        this.currentX = this.baseX;
      }

      update() {
        let targetX = this.baseX + Math.sin(this.y * this.curveFrequency + this.curveOffset) * this.curveAmplitude;

        const dx = mouse.current.x - this.currentX;
        const dy = mouse.current.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 200;
        let targetOpacity = this.baseOpacity;

        if (distance < maxDist) {
          const force = (maxDist - distance) / maxDist;
          targetOpacity = Math.min(this.baseOpacity + force * 0.65, 1.0); // Scale up to 1.0 max
          
          const angle = Math.atan2(dy, dx);
          const pushX = Math.cos(angle - Math.PI / 2) * force * 5; 
          const pushY = Math.sin(angle - Math.PI / 2) * force * 5;

          const repX = -Math.cos(angle) * force * 2;
          const repY = -Math.sin(angle) * force * 2;

          this.vx += pushX + repX;
          this.vy += pushY + repY;
        }
        
        this.currentOpacity += (targetOpacity - this.currentOpacity) * 0.1;

        this.vx *= 0.95;
        this.vy = this.vy * 0.95 + (-this.speed) * 0.05;
        this.vx += (targetX - this.currentX) * 0.02;

        this.currentX += this.vx;
        this.y += this.vy;

        if (this.y < -this.length) {
          this.reset();
        }
      }

      draw() {
        ctx.beginPath();
        ctx.moveTo(this.currentX, this.y);
        ctx.lineTo(this.currentX - this.vx * 2, this.y + this.length - this.vy * 2); 
        ctx.strokeStyle = this.color;
        ctx.lineWidth = this.thickness;
        ctx.globalAlpha = this.currentOpacity;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.globalAlpha = 1.0;
      }
    }

    const particles = Array.from({ length: 180 }, () => new DashParticle());

    const animate = () => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'; // Clear fading layer
      ctx.fillRect(0, 0, width, height);

      particles.forEach((particle) => {
        particle.update();
        particle.draw();
      });

      animationFrameId = requestAnimationFrame(animate);
    };

    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current.x = e.clientX - rect.left;
      mouse.current.y = e.clientY - rect.top;
    };

    window.addEventListener('resize', updateSize);
    window.addEventListener('mousemove', handleMouseMove);

    animate();

    return () => {
      window.removeEventListener('resize', updateSize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-0"
    />
  );
};

const ScrambleText = ({ text }) => {
  const [displayedText, setDisplayedText] = useState("");
  
  useEffect(() => {
    const chars = "!<>-_\\\\/[]{}—=+*^?#________";
    let iteration = 0;
    
    const interval = setInterval(() => {
      setDisplayedText(() => {
        return text
          .split("")
          .map((letter, index) => {
            if (index < iteration) {
              return letter;
            }
            return chars[Math.floor(Math.random() * chars.length)];
          })
          .join("");
      });
      
      iteration += 1 / 3; 
      
      if (iteration >= text.length) {
        clearInterval(interval);
        setDisplayedText(text); 
      }
    }, 40);
    
    return () => clearInterval(interval);
  }, [text]);

  return (
    <div className="flex items-center text-xl md:text-3xl text-zinc-500 font-mono font-medium z-10">
      <span>{displayedText}</span>
      <motion.span
        animate={{ opacity: [1, 0] }}
        transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
        className="ml-2 inline-block bg-black w-2.5 h-6 md:h-8"
      />
    </div>
  );
};

const HeroSection = () => {
  return (
    <section className="relative overflow-hidden flex flex-col items-center justify-center min-h-screen pt-20 pb-10 bg-white" id="Portfolio">
      <ParticleBackground />
      <div className="z-10 text-center px-4 max-w-4xl relative">
        <motion.h1 
          className="text-5xl md:text-7xl lg:text-8xl font-black text-black tracking-tight mb-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Walid Nabkhout
        </motion.h1>
        
        <div className="flex justify-center mb-8 relative">
           <ScrambleText text="Full-Stack Digital Developer." />
        </div>
        
        <motion.div 
          className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 mt-10 relative z-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.5, duration: 0.8 }}
        >
          <motion.a 
            href="#Projects"
            className="px-8 py-3 bg-black text-white rounded-full font-medium hover:bg-zinc-800 transition-colors duration-300"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Explore Portfolio
          </motion.a>
          
          <motion.a 
            href="#Contact"
            className="px-8 py-3 bg-transparent border border-black text-black hover:bg-zinc-100 rounded-full font-medium transition-colors duration-300"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            Contact Me
          </motion.a>
        </motion.div>
      </div>
    </section>
  );
};

const TechStack = () => {
  const technologies = [
    {
      name: "React",
      shape: <div className="w-12 h-12 bg-zinc-300 mb-6 rounded-sm"></div>,
      description: "Building responsive, highly interactive UIs with modern state management."
    },
    {
      name: "Laravel",
      shape: <div className="w-12 h-12 bg-zinc-300 rounded-full mb-6"></div>,
      description: "Robust back-end architectures, APIs, and complex logic orchestration."
    },
    {
      name: "Docker",
      shape: <div className="w-0 h-0 border-l-[24px] border-l-transparent border-r-[24px] border-r-transparent border-b-[40px] border-b-zinc-300 mb-6"></div>,
      description: "Containerized environments for consistent, scalable deployments."
    }
  ];

  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 100 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { type: "spring", stiffness: 100, damping: 15 }
    }
  };

  return (
    <section className="py-24 px-4 max-w-7xl mx-auto z-10 relative">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-16 relative z-10"
      >
        <div className="w-12 h-1 bg-fuchsia-600 mb-6"></div>
        <h2 className="text-3xl md:text-5xl font-bold text-black mb-4">Core Arsenal</h2>
        <p className="text-zinc-500 max-w-2xl text-lg">The primary tools and frameworks I use to bring ideas to life.</p>
      </motion.div>

      <motion.div 
        className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 relative z-10"
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
      >
        {technologies.map((tech, i) => (
          <motion.div
            key={i}
            className="p-8 rounded-lg bg-zinc-100 transition-transform duration-300"
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            variants={itemVariants}
          >
            {tech.shape}
            <h3 className="text-2xl font-bold text-black mb-3">{tech.name}</h3>
            <p className="text-zinc-500 leading-relaxed">{tech.description}</p>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
};

const FeaturedProjects = () => {
  const projects = [
    {
      title: "CASA ANNASR",
      description: "A high-performance hotel management system featuring real-time booking, analytics dashboards, integrated payments, and automated workflows.",
      placeholderType: "square"
    },
    {
      title: "PriceGhost",
      description: "A precision-crafted browser extension for tracking prices across e-commerce stores, offering instant notifications and historical data.",
      placeholderType: "circle"
    }
  ];

  const renderPlaceholder = (type) => {
    if (type === "square") {
       return <div className="w-48 h-48 bg-zinc-200 shadow-sm rounded-sm"></div>;
    }
    return <div className="w-48 h-48 bg-zinc-200 rounded-full shadow-sm"></div>;
  }

  return (
    <section className="py-24 px-4 max-w-7xl mx-auto z-10 relative" id="Projects">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-16 relative z-10"
      >
        <div className="w-12 h-1 bg-fuchsia-600 mb-6"></div>
        <h2 className="text-3xl md:text-5xl font-bold text-black mb-4">Featured Work</h2>
      </motion.div>

      <div className="flex flex-col gap-12 lg:gap-16 relative z-10">
        {projects.map((project, i) => (
          <motion.div
            key={i}
            className="flex flex-col lg:flex-row rounded-lg overflow-hidden bg-zinc-100"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="p-8 lg:p-16 flex flex-col justify-center lg:w-3/5">
              <h3 className="text-3xl md:text-4xl font-bold text-black mb-4">{project.title}</h3>
              <p className="text-zinc-500 text-lg mb-10 leading-relaxed max-w-xl">
                {project.description}
              </p>
              
              <div className="flex flex-wrap items-center gap-4 mt-auto">
                <a 
                  href="#" 
                  className="flex items-center gap-2 px-6 py-3 bg-black text-white font-medium rounded-full hover:bg-zinc-800 transition-colors"
                >
                  <FaExternalLinkAlt className="w-4 h-4" />
                  Live Demo
                </a>
                <a 
                  href="#" 
                  className="flex items-center gap-2 px-6 py-3 bg-white text-black font-medium border border-zinc-300 rounded-full hover:bg-zinc-50 transition-colors"
                >
                  <FaGithub className="w-5 h-5" />
                  View Source Code
                </a>
              </div>
            </div>
            
            <div className={`lg:w-2/5 min-h-[300px] lg:min-h-full bg-zinc-50 relative flex items-center justify-center p-8 border-t lg:border-t-0 lg:border-l border-zinc-200`}>
              {renderPlaceholder(project.placeholderType)}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="mt-32 border-t border-zinc-200 bg-white relative z-10" id="Contact">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="flex flex-col md:flex-row justify-between items-start gap-12">
          
          <div className="flex flex-col max-w-sm">
            <span className="text-2xl font-black text-black tracking-tight mb-4">Walid Nabkhout</span>
            <p className="text-zinc-500 text-sm leading-relaxed">
              Building next-generation digital experiences thoughtfully crafted for performance and minimalist aesthetics.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-16 md:gap-24">
            <div>
              <h4 className="text-black font-bold mb-6">Sitemap</h4>
              <ul className="flex flex-col gap-4">
                {navLinks.map((link, i) => (
                  <li key={i}>
                    <a href={`#${link}`} className="text-zinc-500 hover:text-black transition-colors text-sm font-medium">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h4 className="text-black font-bold mb-6">Socials</h4>
              <ul className="flex flex-col gap-4">
                <li>
                  <a href="#" className="text-zinc-500 hover:text-black transition-colors text-sm font-medium">Email</a>
                </li>
                <li>
                  <a href="#" className="text-zinc-500 hover:text-black transition-colors text-sm font-medium">LinkedIn</a>
                </li>
                <li>
                  <a href="#" className="text-zinc-500 hover:text-black transition-colors text-sm font-medium">GitHub</a>
                </li>
              </ul>
            </div>
          </div>
          
        </div>
        
        <div className="w-full h-px bg-zinc-200 mt-16 mb-8"></div>
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-medium text-zinc-400">
          <p>© {new Date().getFullYear()} Walid Nabkhout. All rights reserved.</p>
          <p>Designed with absolute precision.</p>
        </div>
      </div>
    </footer>
  );
};

export default function App() {
  return (
    <div className="min-h-screen bg-white font-sans text-black selection:bg-fuchsia-100 selection:text-fuchsia-900 relative">
      <AmbientSpotlight />
      
      {/* Navigation */}
      <nav className="fixed top-0 inset-x-0 z-50 bg-white border-b border-zinc-100 transition-all">
        <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between relative z-10">
          <div className="flex items-center gap-2">
            <span className="text-xl font-bold text-black">Nabkhout®</span>
          </div>
          
          <div className="hidden md:flex items-center gap-10">
            {navLinks.map((link) => (
              <a 
                key={link} 
                href={`#${link}`}
                className="text-sm font-semibold text-black hover:text-fuchsia-600 transition-colors"
              >
                {link}
              </a>
            ))}
          </div>
          
          <div>
            <a 
              href="#"
              className="px-5 py-2.5 bg-black text-white rounded-full text-sm font-medium hover:bg-zinc-800 transition-colors"
            >
              Download CV
            </a>
          </div>
        </div>
      </nav>

      <main className="relative z-10">
        <HeroSection />
        <TechStack />
        <FeaturedProjects />
      </main>

      <Footer />
    </div>
  );
}
