// let velocity = 0;
// let rafId = null;
// let enabled = localStorage.getItem("scrollInertia") !== "false";
// const FRICTION = 0.92;

// window.addEventListener("inertiaToggle", (e) => {
// 	enabled = e.detail.enabled;
// 	if (!enabled) {
// 		cancelAnimationFrame(rafId);
// 		rafId = null;
// 		velocity = 0;
// 	}
// });
// const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

// if (isMobile) {
// 	enabled = false; // disable inertia for touch devices
// }

// window.addEventListener("touchstart", (e) => {
// 	if (!isMobile) return;
// 	touchStartY = e.touches[0].clientY;
// });

// let touchStartY = 0;

// window.addEventListener("touchmove", (e) => {
// 	if (!isMobile) return;
// 	const touchY = e.touches[0].clientY;
// 	const delta = touchStartY - touchY;
// 	touchStartY = touchY;

// 	velocity += delta * 0.5; // tweak multiplier for mobile
// 	if (!rafId) rafId = requestAnimationFrame(ScrollInertia);
// 	e.preventDefault(); // optional, if you want to fully control scrolling
// }, { passive: false });


// window.addEventListener("wheel", (e) => {
// 	if (!enabled || isMobile) return;
// 	e.preventDefault();
// 	velocity += e.deltaY * 0.22;

// 	if (rafId) {
// 		cancelAnimationFrame(rafId);
// 		rafId = null;
// 	}

// 	rafId = requestAnimationFrame(ScrollInertia);
// }, { passive: false });

// function ScrollInertia() {
// 	velocity *= FRICTION;
// 	window.scrollBy(0, velocity);

// 	if (Math.abs(velocity) > 0.5) {
// 		rafId = requestAnimationFrame(ScrollInertia);
// 	} else {
// 		velocity = 0;
// 		rafId = null;
// 	}
// }
// export { ScrollInertia };

const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);

if (isMobile) {
	let touchStartY = 0;
	let touchStartTime = 0;
	let velocityY = 0;
	let lastTouchY = 0;
	let lastTouchTime = 0;
	let rafId = null;

	window.addEventListener("touchstart", (e) => {
		// Cancel any ongoing momentum scroll
		if (rafId) {
			cancelAnimationFrame(rafId);
			rafId = null;
		}
		
		touchStartY = e.touches[0].clientY;
		lastTouchY = touchStartY;
		touchStartTime = Date.now();
		lastTouchTime = touchStartTime;
		velocityY = 0;
	}, { passive: true });

	window.addEventListener("touchmove", (e) => {
		const touchY = e.touches[0].clientY;
		const currentTime = Date.now();
		const delta = lastTouchY - touchY;
		const timeDelta = currentTime - lastTouchTime;

		// Calculate velocity (pixels per millisecond)
		if (timeDelta > 0) {
			velocityY = delta / timeDelta;
		}

		lastTouchY = touchY;
		lastTouchTime = currentTime;

		// Smooth scroll on mobile
		window.scrollBy(0, delta);
	}, { passive: true });

	window.addEventListener("touchend", () => {
		// Apply momentum/flinging effect
		const friction = 0.9;
		const minVelocity = 0.1;
		
		const fling = () => {
			if (Math.abs(velocityY) > minVelocity) {
				window.scrollBy(0, velocityY);
				velocityY *= friction;
				rafId = requestAnimationFrame(fling);
			} else {
				rafId = null;
			}
		};
		
		if (Math.abs(velocityY) > minVelocity) {
			fling();
		}
	}, { passive: true });
} else {
	// PC smooth scrolling with momentum
	let targetScrollY = window.scrollY;
	let currentScrollY = window.scrollY;
	let rafId = null;

	window.addEventListener("wheel", (e) => {
		e.preventDefault();
		targetScrollY += e.deltaY;
		targetScrollY = Math.max(0, Math.min(targetScrollY, document.documentElement.scrollHeight - window.innerHeight));

		if (!rafId) {
			const smoothScroll = () => {
				const diff = targetScrollY - currentScrollY;
				
				if (Math.abs(diff) > 0.5) {
					currentScrollY += diff * 0.15; // Smooth factor (0.1-0.3)
					window.scrollTo(0, currentScrollY);
					rafId = requestAnimationFrame(smoothScroll);
				} else {
					currentScrollY = targetScrollY;
					window.scrollTo(0, currentScrollY);
					rafId = null;
				}
			};
			smoothScroll();
		}
	}, { passive: false });
}

export default {
	scrollTo: (x, y) => window.scrollTo(x, y),
	scrollBy: (x, y) => window.scrollBy(x, y),
};