import React from "react";
import Topbar from "./assets/Topbar.jsx"
import { TooltipProvider } from "./FX/Tooltips.jsx";
import { HighlightProvider } from "./FX/Highlighter.jsx";
import {
	PageStyles, Scanlines,
	Hero, About, Projects, Music, Playground, Contact, Footer
} from "./Pages";
import "./FX/ScrollInertia";  // no curly braces
import { Settings } from "./Settings";
import { useState, useEffect } from "react";
import { PortraitOverlay } from "./FX/NoMobilePortrait.jsx";

function Main() {
	const [settingsOpen, setSettingsOpen] = useState(false);
	useEffect(() => {
		const open = () => setSettingsOpen(true);
		window.addEventListener("openSettings", open);
		return () => window.removeEventListener("openSettings", open);
	}, []);
	return (
		<>
			<PortraitOverlay />
			<TooltipProvider>
				<HighlightProvider>
					<Topbar />
					<PageStyles />
					<Scanlines />
					<Hero />
					<About />
					<Projects />
					<Music />
					<Playground />
					<Contact />
					<Footer />
					<Settings isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
				</HighlightProvider>
			</TooltipProvider></>
	);
}

export default Main;