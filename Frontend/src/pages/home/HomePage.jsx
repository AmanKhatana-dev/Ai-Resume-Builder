
import React, {
  useEffect,
  useState,
  useRef,
  useLayoutEffect,
} from "react";

import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaGithub, FaArrowRight } from "react-icons/fa";

import { startUser } from "../../Services/login.js";
import { addUserData } from "@/features/user/userFeatures.js";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import "./HomePage.css";

gsap.registerPlugin(ScrollTrigger);

const templates = [
  {
    name: "Executive",
    background: "#252525",
    accent: "#D4CBB9",
    number: "01",
    description: "Timeless design. Powerful first impressions.",
    image: "/templates/executive.svg",
  },
  {
    name: "Creative",
    background: "#C45D16",
    accent: "#FFB15C",
    number: "02",
    description: "Express your creativity. Break conventions.",
    image: "/templates/creative.svg",
  },
  {
    name: "Professional",
    background: "#747980",
    accent: "#DBE4ED",
    number: "03",
    description: "Clean, confident and professionally crafted.",
    image: "/templates/professional.svg",
  },
  {
    name: "Modern",
    background: "#965963",
    accent: "#EF9BA9",
    number: "04",
    description: "Designed for the next generation of talent.",
    image: "/templates/modern.svg",
  },
];

function HomePage() {
  const [activeTemplate, setActiveTemplate] = useState(0);

  const homeRef = useRef(null);
  const visualRef = useRef(null);
  const imageRefs = useRef([]);
  const timelineRef = useRef(null);

  const user = useSelector(
    (state) => state.editUser.userData
  );

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const currentTemplate = templates[activeTemplate];

  // Check existing authentication

  useEffect(() => {
    let cancelled = false;

    const fetchResponse = async () => {
      try {
        const response = await startUser();

        if (cancelled) return;

        if (response.statusCode === 200) {
          dispatch(addUserData(response.data));
        } else {
          dispatch(addUserData(""));
        }
      } catch (error) {
        if (!cancelled) {
          dispatch(addUserData(""));
        }
      }
    };

    fetchResponse();

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  // Scroll-controlled animation

  useLayoutEffect(() => {
    const media = gsap.matchMedia();

    media.add(
      {
        desktop: "(min-width: 901px)",
        mobile: "(max-width: 900px)",
        reducedMotion: "(prefers-reduced-motion: reduce)",
      },
      (context) => {
        const { desktop, reducedMotion } = context.conditions;

        const images = imageRefs.current;

        // Initial background

        gsap.set(homeRef.current, {
          "--theme-bg": templates[0].background,
          "--theme-accent": templates[0].accent,
        });

        // Initial image positions

        images.forEach((image, index) => {
          gsap.set(image, {
            xPercent: index === 0 ? 0 : 125,
            y: index === 0 ? 0 : 30,
            scale: index === 0 ? 1 : 0.72,
            rotation: index === 0 ? -4 : 18,
            rotationY: index === 0 ? 0 : -30,
            autoAlpha: index === 0 ? 1 : 0,
            filter: index === 0
              ? "blur(0px)"
              : "blur(16px)",
            transformOrigin: "center center",
          });
        });

        // Accessible fallback for smaller screens
        // and reduced-motion preferences

        if (!desktop || reducedMotion) {
          return;
        }

        const timeline = gsap.timeline({
          defaults: {
            ease: "none",
          },

          scrollTrigger: {
            trigger: homeRef.current,
            start: "top top",

            end: () =>
              "+=" +
              window.innerHeight *
                (templates.length - 1) *
                1.2,

            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,

            snap: {
              snapTo: 1 / (templates.length - 1),
              duration: {
                min: 0.2,
                max: 0.6,
              },
              delay: 0.15,
              ease: "power2.inOut",
            },
          },

          onUpdate: function () {
            const index = Math.min(
              templates.length - 1,
              Math.round(
                this.progress() *
                (templates.length - 1)
              )
            );

            setActiveTemplate(index);
          },
        });

        timelineRef.current = timeline;

        templates.forEach((template, index) => {
          if (index === templates.length - 1) {
            return;
          }

          const next = templates[index + 1];
          const start = index;

          // Current resume exits towards the left

          timeline.to(
            images[index],
            {
              xPercent: -125,
              y: -25,
              rotation: -24,
              rotationY: 35,
              scale: 0.72,
              autoAlpha: 0,
              filter: "blur(16px)",
              duration: 1,
            },
            start
          );

          // Next resume enters from the right

          timeline.to(
            images[index + 1],
            {
              xPercent: 0,
              y: 0,
              rotation: -4,
              rotationY: 0,
              scale: 1,
              autoAlpha: 1,
              filter: "blur(0px)",
              duration: 1,
            },
            start
          );

          // Smooth background colour interpolation

          timeline.to(
            homeRef.current,
            {
              "--theme-bg": next.background,
              "--theme-accent": next.accent,
              duration: 1,
            },
            start
          );

          // Subtle shadow transition

          timeline.to(
            ".resume-floating-shadow",
            {
              opacity: 0.15,
              scale: 0.65,
              duration: 0.5,
            },
            start
          );

          timeline.to(
            ".resume-floating-shadow",
            {
              opacity: 0.45,
              scale: 1,
              duration: 0.5,
            },
            start + 0.5
          );
        });

        return () => {
          timelineRef.current = null;
        };
      },
      homeRef
    );

    return () => {
      media.revert();
    };
  }, []);

  // Navigate to a template using pagination

  const goToTemplate = (index) => {
    const trigger = timelineRef.current?.scrollTrigger;

    if (trigger) {
      const progress = index / (templates.length - 1);

      const position =
        trigger.start +
        (trigger.end - trigger.start) * progress;

      window.scrollTo({
        top: position,
        behavior: "smooth",
      });
    } else {
      setActiveTemplate(index);

      imageRefs.current.forEach((image, i) => {
        gsap.set(image, {
          xPercent: 0,
          y: 0,
          rotation: -4,
          rotationY: 0,
          scale: 1,
          autoAlpha: i === index ? 1 : 0,
          filter: "blur(0px)",
        });
      });

      gsap.set(homeRef.current, {
        "--theme-bg": templates[index].background,
        "--theme-accent": templates[index].accent,
      });
    }
  };

  // Preserve existing dashboard navigation

  const handleGetStartedClick = () => {
    navigate(
      user ? "/dashboard" : "/auth/sign-in"
    );
  };

  return (
    <main
      ref={homeRef}
      className="resume-home resume-scroll-home"
    >
      {/* Navigation */}

      <nav className="resume-navbar">
        <a href="/" className="resume-logo">
          RESUME<span>.</span>AI
        </a>

        <div className="resume-nav-links">
          <a href="/">Home</a>

          <button onClick={() => goToTemplate(0)}>
            Templates
          </button>

          <a
            href="https://github.com/AmanKhatana-dev/Ai-Resume-Builder"
            target="_blank"
            rel="noopener noreferrer"
          >
            <FaGithub />
            GitHub
          </a>
        </div>

        <button
          className="resume-login"
          onClick={handleGetStartedClick}
        >
          {user ? "Dashboard" : "Sign In"}
        </button>
      </nav>

      {/* Main Hero */}

      <section
        className="resume-hero"
        id="templates"
      >
        <div
          className="resume-background-text"
          key={`background-${activeTemplate}`}
        >
          {currentTemplate.name.toUpperCase()}
        </div>

        {/* Left Section */}

        <div className="resume-hero-content">
          <span className="resume-eyebrow">
            YOUR CAREER. REIMAGINED.
          </span>

          <h1>
            Stand out.
            <br />
            Get hired<span>.</span>
          </h1>

          <p>
            Create a resume that speaks for you.
            Designed with intelligence.
            Built for ambition.
          </p>

          <button
            className="resume-primary-button"
            onClick={handleGetStartedClick}
          >
            Build Your Resume
            <FaArrowRight />
          </button>
        </div>

        {/* Animated Resume Images */}

        <div
          className="resume-visual"
          ref={visualRef}
        >
          <div className="resume-image-stage">

            {templates.map((template, index) => (
              <div
                key={template.name}
                ref={(element) => {
                  imageRefs.current[index] = element;
                }}
                className="resume-scroll-image"
                aria-hidden={activeTemplate !== index}
              >
                <img
                  src={template.image}
                  alt={`${template.name} resume preview`}
                  className="resume-preview-image"
                  draggable="false"
                />
              </div>
            ))}

          </div>

          <div className="resume-floating-shadow" />
        </div>

        {/* Right Section */}

        <div
          className="resume-template-details"
          key={`details-${activeTemplate}`}
        >
          <span className="resume-template-number">
            {currentTemplate.number} / 04
          </span>

          <h2>{currentTemplate.name}</h2>

          <p>{currentTemplate.description}</p>

         
        </div>
      </section>

      {/* Footer */}

      <footer className="resume-footer">
        <span>DESIGNED FOR YOUR NEXT CHAPTER.</span>

        <div className="resume-pagination">
          {templates.map((template, index) => (
            <button
              key={template.name}
              className={
                activeTemplate === index ? "active" : ""
              }
              onClick={() => goToTemplate(index)}
              aria-label={`View ${template.name}`}
              aria-pressed={activeTemplate === index}
            >
              {template.number}
            </button>
          ))}
        </div>

        <span>AI RESUME BUILDER © 2026</span>
      </footer>
    </main>
  );
}

export default HomePage;
