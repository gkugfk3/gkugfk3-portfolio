import { useState, useEffect } from "react";

export function Settings({ isOpen, onClose }) {
	const [inertia, setInertia] = useState(() => {
		return localStorage.getItem("scrollInertia") !== "false";
	});

	useEffect(() => {
		localStorage.setItem("scrollInertia", inertia);
		window.dispatchEvent(new CustomEvent("inertiaToggle", { detail: { enabled: inertia } }));
	}, [inertia]);

	if (!isOpen) return null;

	return (
		<>
			<div className="settings-backdrop" onClick={onClose} />
			<div className="settings-modal">
				<div className="settings-header">
					<span className="settings-title">// Settings</span>
					<button className="settings-close" onClick={onClose}>✕</button>
				</div>
				<div className="settings-row">
					<div>
						<div disabled className="settings-row-label disabled">Scroll Inertia</div>
						<div className="settings-row-desc" data-oldtext="Smooth momentum-based scrolling">disabled this because it breaks mobile scrolling</div>
					</div>
					<button
						disabled
						className={`settings-toggle ${inertia ? "settings-toggle--on" : ""}`}
						onClick={() => setInertia(v => !v)}
					>
						<span className="settings-toggle-knob" />
					</button>
				</div>
			</div>
		</>
	);
}