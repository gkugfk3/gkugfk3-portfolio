/* ══════════════════════════════════════════════
   PORTRAIT OVERLAY
══════════════════════════════════════════════ */
import { useState, useEffect } from "react";

export function PortraitOverlay() {
	const [show, setShow] = useState(false);

	useEffect(() => {
		const check = () => {
			setShow(window.innerWidth <= 768 && window.matchMedia("(orientation: portrait)").matches);
		};
		check();
		window.addEventListener("resize", check);
		window.addEventListener("orientationchange", check);
		return () => {
			window.removeEventListener("resize", check);
			window.removeEventListener("orientationchange", check);
		};
	}, []);

	if (!show) return null;

	return (
		<div className="portrait-overlay">
			<div className="portrait-overlay-text"> ~ $ ./isMobile.sh<br/>
                Please rotate your device to landscape mode to continue.
                <br/> ~ $ <span></span>█</div>
		</div>
	);
}