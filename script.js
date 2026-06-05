document.addEventListener("DOMContentLoaded", () => {
  // 1. Page Transitions & Initialization
  const transitionEl = document.getElementById("page-transition");
  const loaderLine = document.querySelector(".loader-line");
  const loaderText = document.querySelector(".loader-text");

  // Loading sequence
  if (transitionEl) {
    if (loaderLine) {
        let progress = 0;
        const fakeProgress = setInterval(() => {
            progress += Math.random() * 15;
            if (progress > 90) progress = 90; // Hold at 90% until load
            loaderLine.style.width = `${progress}%`;
        }, 100);

        window.addEventListener("load", () => {
            clearInterval(fakeProgress);
            loaderLine.style.width = "100%";
            if (loaderText) loaderText.innerHTML = "READY";
            
            setTimeout(() => {
                if (typeof gsap !== 'undefined') {
                    gsap.to(".loader-content", { opacity: 0, y: -20, duration: 0.6, ease: "power2.out" });
                    gsap.to(transitionEl, { opacity: 0, duration: 0.8, delay: 0.3, ease: "power2.inOut", onComplete: () => {
                        transitionEl.style.pointerEvents = "none";
                    }});
                } else {
                    transitionEl.style.opacity = "0";
                    transitionEl.style.pointerEvents = "none";
                }
            }, 600);
        });
    } else {
        // Fallback if no loader element exists inside
        window.addEventListener("load", () => {
            setTimeout(() => {
                transitionEl.style.opacity = "0";
                transitionEl.style.pointerEvents = "none";
            }, 200);
        });
    }
  }

  // Handle link clicks for transitions
  const links = document.querySelectorAll("a");
  links.forEach(link => {
    link.addEventListener("click", (e) => {
      const target = link.getAttribute("href");
      if (target && target.endsWith(".html") && target !== window.location.pathname.split("/").pop()) {
        e.preventDefault();
        if (transitionEl) {
            transitionEl.style.pointerEvents = "auto";
            if (typeof gsap !== 'undefined' && loaderLine) {
                gsap.set(".loader-content", { opacity: 0, y: 0 }); // hide it for exit transition, or keep simple black
            }
            transitionEl.style.opacity = "1";
        }
        setTimeout(() => {
          window.location.href = target;
        }, 500);
      }
    });
  });

  // 2. Custom Cursor (using GSAP quickTo for performance)
  const cursorDot = document.querySelector(".custom-cursor-dot");
  const cursorRing = document.querySelector(".custom-cursor-ring");

  if (cursorDot && cursorRing && typeof gsap !== 'undefined') {
    let xToDot = gsap.quickTo(cursorDot, "left", {duration: 0.1, ease: "power3"});
    let yToDot = gsap.quickTo(cursorDot, "top", {duration: 0.1, ease: "power3"});
    
    let xToRing = gsap.quickTo(cursorRing, "left", {duration: 0.3, ease: "power3"});
    let yToRing = gsap.quickTo(cursorRing, "top", {duration: 0.3, ease: "power3"});

    window.addEventListener("mousemove", (e) => {
      xToDot(e.clientX);
      yToDot(e.clientY);
      xToRing(e.clientX);
      yToRing(e.clientY);
    });

    // Hover effect on links and buttons
    const interactables = document.querySelectorAll("a, button, .interactive");
    interactables.forEach(el => {
      el.addEventListener("mouseenter", () => cursorDot.classList.add("hover"));
      el.addEventListener("mouseleave", () => cursorDot.classList.remove("hover"));
    });
  }

  // 3. Mobile Navigation
  const hamburger = document.querySelector(".hamburger");
  const mobileMenu = document.querySelector(".mobile-menu-overlay");
  const mobileLinks = document.querySelectorAll(".mobile-nav-links a");

  if (hamburger && mobileMenu) {
    let isMenuOpen = false;

    hamburger.addEventListener("click", () => {
      isMenuOpen = !isMenuOpen;
      
      if (isMenuOpen) {
        mobileMenu.classList.add("open");
        hamburger.innerHTML = "✕"; // Close icon
        
        // Animate links in
        if (typeof gsap !== 'undefined') {
          gsap.to(mobileLinks, {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.08,
            ease: "power2.out",
            delay: 0.2
          });
        }
      } else {
        mobileMenu.classList.remove("open");
        hamburger.innerHTML = "☰"; // Hamburger icon
        
        // Reset links
        if (typeof gsap !== 'undefined') {
          gsap.to(mobileLinks, { y: 20, opacity: 0, duration: 0.2 });
        }
      }
    });
  }

  // 4. Set Active Nav Link
  const currentPath = window.location.pathname.split("/").pop() || "index.html";
  const navItems = document.querySelectorAll(".nav-links a, .mobile-nav-links a");
  navItems.forEach(item => {
    if (item.getAttribute("href") === currentPath) {
      item.classList.add("active");
    }
  });

  // 5. Global ScrollTriggers Initialization
  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    
    // Generic fade-up animation class
    const fadeUpElements = document.querySelectorAll(".gsap-fade-up");
    fadeUpElements.forEach(el => {
      gsap.fromTo(el, 
        { y: 40, opacity: 0 },
        {
          scrollTrigger: {
            trigger: el,
            start: "top 85%",
          },
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "power3.out"
        }
      );
    });
  }
});
