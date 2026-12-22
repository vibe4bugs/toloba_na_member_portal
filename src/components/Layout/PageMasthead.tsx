import React, { useEffect, useRef, useState } from "react";
import NavBar from "./NavBar";

interface PageMastheadProps {
  title: string;
  subtitle?: string;
  kicker?: string;
  variant?: "navy" | "green";
}

const PageMasthead: React.FC<PageMastheadProps> = ({ title, subtitle }) => {
  const mastheadRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const masthead = mastheadRef.current;
      const heading = titleRef.current;
      if (!masthead || !heading) return;
      const barHeight = parseFloat(getComputedStyle(masthead).paddingTop) || 0;
      const titleBottom = heading.offsetTop + heading.offsetHeight;
      setCollapsed(window.scrollY > titleBottom - barHeight);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <>
      <NavBar title={title} titleVisible={collapsed} phoneOnly />
      <header ref={mastheadRef} className="page-masthead">
        <div className="masthead-inner">
          <div className="page-header">
            <h1 ref={titleRef}>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
        </div>
      </header>
    </>
  );
};

export default PageMasthead;
