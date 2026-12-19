import { useEffect, useRef } from "react";

let observer;
/** One observer serves every animated block. Each block is shown once and then left alone. */
function watch(element) {
  observer ||= new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.setAttribute("data-shown", "");
        observer.unobserve(target);
      }
    },
    { rootMargin: "0px 0px -6% 0px", threshold: 0.08 }
  );
  observer.observe(element);
  return () => observer.unobserve(element);
}

/** Moves its content into place when it is scrolled into view. `from`: up, left, right or zoom. */
export default function Reveal({ as: Tag = "div", from = "up", delay = 0, className = "", children, ...props }) {
  const ref = useRef(null);
  useEffect(() => watch(ref.current), []);
  return (
    <Tag ref={ref} data-from={from} style={delay ? { "--reveal-delay": `${delay}ms` } : undefined} className={`reveal ${className}`} {...props}>
      {children}
    </Tag>
  );
}
