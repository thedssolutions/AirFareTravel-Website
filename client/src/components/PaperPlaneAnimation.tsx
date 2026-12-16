
"use client";

import { useEffect, useState } from "react";

export default function PaperPlaneCursor() {
  const [position, setPosition] = useState({
    x: -100,
    y: -100,
    angle: 0,
  });

  useEffect(() => {
    let currentX = -100;
    let currentY = -100;
    let targetX = -100;
    let targetY = -100;
    let currentAngle = 0;
    let animationFrame: number;

    const handleMouseMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      const dx = targetX - currentX;
      const dy = targetY - currentY;

      if (Math.abs(dx) + Math.abs(dy) > 2) {
        currentAngle = Math.atan2(dy, dx) * (180 / Math.PI);
      }
    };

    const animate = () => {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;

      setPosition({
        x: currentX,
        y: currentY,
        angle: currentAngle,
      });

      animationFrame = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", handleMouseMove);

    animationFrame = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <div
      className="paper-plane-cursor"
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0) rotate(${position.angle}deg)`,
      }}
    >
      <svg
        width="55"
        height="55"
        viewBox="0 0 100 100"
        fill="none"
      >
        <path
          d="M8 45L91 10L67 89L47 57L8 45Z"
          fill="#D99B36"
          stroke="#B77B22"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M47 57L91 10L58 68"
          fill="#F5C46B"
        />
        <path
          d="M47 57L58 68L67 89"
          fill="#B77B22"
        />
      </svg>
    </div>
  );
}
