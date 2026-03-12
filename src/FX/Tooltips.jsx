import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
// import {dangerouslySetInnerHTML} 

const OFFSET = 0;

export function TooltipProvider({ children }) {
	const [tooltip, setTooltip] = useState(null);
	const frameRef = useRef(null);

	useEffect(() => {
		const handleMouseOver = (e) => {
			const target = e.target.closest("[data-tooltip]");
			if (!target) return;

			const text = target.getAttribute("data-tooltip");
			if (!text) return;

			document.body.style.cursor = "none";
			setTooltip({ text, x: e.clientX, y: e.clientY });
		};

		const handleMouseMove = (e) => {
			if (!tooltip) return;
			cancelAnimationFrame(frameRef.current);
			frameRef.current = requestAnimationFrame(() => {
				setTooltip((prev) => (prev ? { ...prev, x: e.clientX, y: e.clientY } : null));
			});
		};

		const handleMouseOut = (e) => {
			const target = e.target.closest("[data-tooltip]");
			if (!target) return;
			document.body.style.cursor = "";
			setTooltip(null);
		};

		document.addEventListener("mouseover", handleMouseOver);
		document.addEventListener("mousemove", handleMouseMove);
		document.addEventListener("mouseout", handleMouseOut);

		return () => {
			document.removeEventListener("mouseover", handleMouseOver);
			document.removeEventListener("mousemove", handleMouseMove);
			document.removeEventListener("mouseout", handleMouseOut);
			cancelAnimationFrame(frameRef.current);
		};
	}, [tooltip]);

	return (
		<>
			{children}
			<Tooltip tooltip={tooltip} />
		</>
	);
}

function Tooltip({ tooltip }) {
	const ref = useRef(null);
	const hideTimerRef = useRef(null);

	useEffect(() => {
		if (!ref.current) return;

		if (tooltip) {
			clearTimeout(hideTimerRef.current);
			const { x, y, text } = tooltip;
			const { width, height } = ref.current.getBoundingClientRect();
			const vw = window.innerWidth;
			const vh = window.innerHeight;

			let left = x - width / 2;
			let top = y - height / 2;

			if (left + width > vw - 8) left = x - width - OFFSET;
			if (left < 8) left = 8;
			if (top + height > vh - 8) top = y - height - OFFSET;

			ref.current.innerHTML = text;
			ref.current.style.left = `${left}px`;
			ref.current.style.top = `${top}px`;
			ref.current.style.opacity = "1";
			ref.current.style.transform = "translateY(0px)";
		} else {
			ref.current.style.opacity = "0";
			ref.current.style.transform = "translateY(-4px)";
			hideTimerRef.current = setTimeout(() => {
				if (ref.current) ref.current.style.left = "-999px";
			}, 150);
		}

		return () => clearTimeout(hideTimerRef.current);
	}, [tooltip]);

	return createPortal(
		<div
			ref={ref}
			style={{
				position: "fixed",
				left: -999,
				top: 0,
				pointerEvents: "none",
				zIndex: 32768,
				background: "#11111150",
				color: "#f5f5f5",
				fontSize: "14pt",
				fontFamily: "Cascadia Code",
				padding: "5px 9px",
				whiteSpace: "nowrap",
				boxShadow: "0.5ch 0.25lh 0 rgba(26, 26, 26, 0.1)",
				letterSpacing: "0.02em",
				opacity: 0,
				transform: "translateY(-4px)",
				transition: "opacity 0.15s ease, transform 0.15s ease",
			}}
		/>,
		document.body
	);
}