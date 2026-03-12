import React, { useRef, useEffect } from "react";

const FADE_DELAY = 400;
const OFFSET = 5;
const TRANSITION = `left 0.2s ease, top 0.2s ease, width 0.2s ease, height 0.2s ease, opacity 0.2s ease`;

let hideTimer = null;
let activeEl = null;

function createHighlightEl() {
    const el = document.createElement("div");
    Object.assign(el.style, {
        position: "fixed",
        pointerEvents: "none",
        zIndex: "32768",
        boxShadow: "inset 0 0 0 2px rgba(255,255,255,0.5)",
        opacity: "0",
        left: "-999px",
        top: "0",
        width: "0",
        height: "0",
        transition: TRANSITION,
    });
    document.body.appendChild(el);
    return el;
}

function moveToElement(el, target) {
    const { left, top, width, height } = target.getBoundingClientRect();
    el.style.left = `${left - OFFSET}px`;
    el.style.top = `${top - OFFSET}px`;
    el.style.width = `${width + OFFSET * 2}px`;
    el.style.height = `${height + OFFSET * 2}px`;
    el.style.opacity = "1";
}

function fadeAndRemove(el) {
    el.style.opacity = "0";
    setTimeout(() => el.remove(), 200);
}

function spawnFromCursor(target, cursorX, cursorY) {
    const el = createHighlightEl();
    el.style.transition = "none";
    el.style.left = `${cursorX}px`;
    el.style.top = `${cursorY}px`;
    el.style.width = "0px";
    el.style.height = "0px";
    el.style.opacity = "0";
    requestAnimationFrame(() => {
        el.style.transition = TRANSITION;
        moveToElement(el, target);
    });
    return el;
}

export function HighlightProvider({ children }) {
    const currentTarget = useRef(null);

    useEffect(() => {
        const handleMouseOver = (e) => {
            const target = e.target.closest("[data-highlight]");
            if (!target || target === currentTarget.current) return;

            clearTimeout(hideTimer);

            if (activeEl) {
                // discard the old one
                fadeAndRemove(activeEl);
            }

            // always spawn fresh from cursor
            activeEl = spawnFromCursor(target, e.clientX, e.clientY);
            currentTarget.current = target;
        };

        const handleMouseOut = (e) => {
            const target = e.target.closest("[data-highlight]");
            if (!target) return;

            clearTimeout(hideTimer);
            hideTimer = setTimeout(() => {
                if (activeEl) {
                    fadeAndRemove(activeEl);
                    activeEl = null;
                }
                currentTarget.current = null;
            }, FADE_DELAY);
        };

        document.addEventListener("mouseover", handleMouseOver);
        document.addEventListener("mouseout", handleMouseOut);

        return () => {
            document.removeEventListener("mouseover", handleMouseOver);
            document.removeEventListener("mouseout", handleMouseOut);
        };
    }, []);

    return children;
}