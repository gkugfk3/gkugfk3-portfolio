import React from "react";
import Bowser from "bowser";

/* ══════════════════════════════════════════════
   HERO
══════════════════════════════════════════════ */
export function Hero({ name = "gkugfk3", title = "// <s>FULL</s> HALFSTACK DEVELOPER", description = "\"what is fullstacking\" -me" }) {
	let browser = (() => {
		const name = Bowser
			.getParser(window.navigator.userAgent)
			.getBrowserName()
			.trim()
			.toLowerCase();

		const windowsOnly = ["internet explorer", "ie", "microsoft edge"];

		return windowsOnly.includes(name)
			? `wine ${name.replace("microsoft", "ms").replace(/\s+/g, "")}.exe`
			: name;
	})();

	return (
		<section id="hero">
			<div className="hero-prompt"><span className="accent">~/portfolio</span> $ <span style={{ color: "white" }}>{browser} ./index.html</span></div>
			<h1 className="hero-name">{name}<span className="hero-cursor">_</span></h1>
			<p className="hero-title" dangerouslySetInnerHTML={{ __html: title }} />
			<p className="hero-desc">{description}</p>
			<div className="hero-status">
				<span className="status-dot" />
				<span>AVAILABLE FOR WORK</span>
				<span style={{ color: "#2a2a2a" }}>·</span>
				<span>EXISTS IN THE VOID</span>
			</div>
		</section>
	);
}

/* ══════════════════════════════════════════════
   ABOUT
══════════════════════════════════════════════ */
export function About({ stack = ["Javascript / jQuery", "React", "Node.js ( + Discord.js)", "Python", "MySQL", "Windows Powershell", "Lua(u)", "C / C# / C++ / .NET"] }) {
	return (
		<section id="about" className="section">
			<div className="section-label">// 01 — about</div>
			<div className="about-grid">
				<div className="about-bio">
					<p>
						hey. im a developer who cares about the details <span className="accent-dim">(INSERT EM DASH HERE) </span>
						the ones users never notice but always feel.
					</p>
					<p>
						ive been writing code since <span className="accent">[ 2018 ] </span>
						and i still find it inspiring and fun.
					</p>
					<p>
						i tend to work closest to the <span style={{ textDecoration: "underline" }} data-tooltip="BECAUSE I HATE DOING BACKEND &gt;:(">frontend</span> but im
						comfortable going wherever the problem takes me
					</p>
					<p>
						when im not at a keyboard im probably <span className="accent-crimson">dead</span>.
					</p>
				</div>
				<div className="about-stack">
					<h3>$ ls ./stack</h3>
					<ul className="stack-list">
						{stack.map((item, i) => (
							<li key={i}>{item}</li>
						))}
					</ul>
				</div>
			</div>
		</section>
	);
}

/* ══════════════════════════════════════════════
   PROJECTS
══════════════════════════════════════════════ */
const PROJECTS = [
	{ name: "RO-INC.XYZ", desc: "a little website i code for", tags: ["HTML", "PHP", "JS", "MariaDB", "Node.JS", "Lua", "jQuery", "Perl", "CGI", "Java"], link: "https://ro-inc.xyz" },
	{ name: "elco.box", desc: "me and my friend's roblox 2018 spinoff", tags: ["PHP", "ASP.NEt", "Luau", ".NET (Launcher)"] },
	{ name: "PROJECT_GAMMA", desc: "this is a placeholder", tags: ["Rust", "WebAssembly"] },
	{ name: "PROJECT_DELTA", desc: "this is a placeholder", tags: ["Next.js", "Tailwind"] },
	{ name: "PROJECT_EPSILON", desc: "this is a placeholder", tags: ["TypeScript", "GraphQL"] },
	{ name: "PROJECT_ZETA", desc: "this is a placeholder", tags: ["Go", "Docker", "Redis"] },
	{ name: "PROJECT_ETA", desc: "this is a placeholder", tags: ["C++", "OpenGL"] },
	{ name: "PROJECT_THETA", desc: "this is a placeholder", tags: ["Swift", "iOS"] },
	{ name: "PROJECT_IOTA", desc: "this is a placeholder", tags: ["Vue", "Firebase"] },
	{ name: "PROJECT_KAPPA", desc: "this is a placeholder", tags: ["Python", "ML", "PyTorch"] },
];

export function Projects({ projects = PROJECTS }) {
	return (
		<section id="projects" className="section">
			<div className="section-label">// 02 — projects</div>
			<div className="projects-grid">
				{projects.map((p, i) => (
					<div className="project-card" key={i}>
						<div className="project-card-index">
							{String(i + 1).padStart(2, "0")}
						</div>
						<a href={p.link}><div className="project-card-name">{p.name}</div></a>
						<div className="project-card-desc">{p.desc}</div>
						<div className="project-tags">
							{p.tags.map((t, j) => (
								<span className="project-tag" key={j}>{t}</span>
							))}
						</div>
						<span className="project-card-arrow">↗</span>
					</div>
				))}
			</div>
		</section>
	);
}

/* ══════════════════════════════════════════════
   MUSIC
══════════════════════════════════════════════ */
const MUSIC = [
	{ name: "A HEART OF COLD [UB]", desc: "Cover of 'A Heart Of Cold' by Heaven Pierce Her", platform: "soundcloud", url: "https://soundcloud.com/gkugfk3/a-heart-of-cold-ub-cover-mp3" },
	{ name: "DEAD HEAT PULSE [UB]", desc: "Cover of 'Dead Heat Pulse' by Heaven Pierce Her", platform: "soundcloud", url: "https://soundcloud.com/gkugfk3/dead-heat-pulse-ub-mp3" },
	{ name: "BLACK KNIFE", desc: "Cover of 'Black Knife' by Toby Fox", platform: "soundcloud", url: "https://soundcloud.com/gkugfk3/black-knife-deltarune-chapter" },
	{ name: "TWLR", desc: "Cover of 'The World Looks Red'   by Heaven Pierce Her\n", platform: "soundcloud", url: "https://soundcloud.com/gkugfk3/the-world-looks-red-heaven" },
	{ name: "DEEP BLUE", desc: "Cover of 'Deep Blue'   by Heaven Pierce Her\n", platform: "soundcloud", url: "https://soundcloud.com/gkugfk3/deep-blue-heaven-pierced-her" }
];

const MUSIC_LINKS = [
	{ label: "SoundCloud", url: "https://soundcloud.com/gkugfk3" },
	{ label: "YouTube", url: "https://www.youtube.com/@gkugfk3" },
];

function getEmbedSrc(platform, url) {
	if (platform === "soundcloud") {
		return `https://w.soundcloud.com/player/?url=${encodeURIComponent(url)}&color=%23a855f7&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`;
	}
	if (platform === "youtube") {
		const id = url.match(/(?:v=|youtu\.be\/)([^&?/]+)/)?.[1];
		return `https://www.youtube-nocookie.com/embed/${id}`;
	}
	return null;
}

function MusicEmbed({ platform, url }) {
	const src = getEmbedSrc(platform, url);
	if (!src) return null;

	return platform === "youtube" ? (
		<iframe
			className="music-embed music-embed--yt"
			src={src}
			allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
			allowFullScreen
			loading="lazy"
		/>
	) : (
		<iframe
			className="music-embed music-embed--sc"
			src={src}
			allow="autoplay"
			loading="lazy"
		/>
	);
}

export function Music({ music = MUSIC, links = MUSIC_LINKS }) {
	return (
		<section id="music" className="section">
			<div className="section-label">// 03 — Music</div>
			<div className="music-header">
				<p className="music-desc">
					i make music from time to time, but its mostly covers or remixes, im not a creative sharky yknow?
				</p>
				<div className="music-find">
					<span className="music-find-label">Find me on:</span>
					{links.map((l, i) => (
						<a key={i} href={l.url} target="_blank" rel="noreferrer" className="music-find-link">
							{l.label} ↗
						</a>
					))}
				</div>
			</div>
			<div className="music-grid">
				{music.map((p, i) => (
					<div className="music-card" key={i}>
						<div className="music-card-index">
							{String(i + 1).padStart(2, "0")}
						</div>
						<div className="music-card-name">{p.name}</div>
						<div className="music-card-desc">{p.desc}</div>
						<MusicEmbed platform={p.platform} url={p.url} />
					</div>
				))}
			</div>
		</section>
	);
}

/* ══════════════════════════════════════════════
   PLAYGROUND
══════════════════════════════════════════════ */
const EXPERIMENTS = [
	{ icon: "▓▒░", name: "ASCII renderer", desc: "Converts images to ASCII art in the browser." },
	{ icon: "∿∿∿", name: "Audio visualizer", desc: "WebAudio API frequency visualizer.", link: "#/playground/AudioVisualizer" },
	{ icon: "█▀▄", name: "Pixel editor", desc: "Tiny in-browser pixel art tool." },
	{ icon: "⌘⌘⌘", name: "Keyboard trainer", desc: "WPM trainer with custom word sets." },
	{ icon: "◈◈◈", name: "Shader sandbox", desc: "Live GLSL fragment shader editor." },
	{ icon: "⟳⟳⟳", name: "Sorting visualizer", desc: "Animated comparison of sort algorithms." },
	{ icon: "+++", name: "Find More", desc: "Find more here!" },
];

export function Playground({ experiments = EXPERIMENTS }) {
	return (
		<section id="playground" className="section">
			<div className="section-label">// 04 — playground</div>
			<p className="playground-intro">
				side experiments half-finished ideas and things i built
				because i wanted to see if i could
				no guarantees anything works perfectly<br/>

				<strong style={{textDecoration: "underline"}}>(this is useless for now and just a placeholder)</strong>
			</p>
			<div className="playground-grid">
				{experiments.map((e, i) => (
					<a href={e.link} className="playground-item" key={i}>
						<div className="playground-item-icon">{e.icon}</div>
						<div className="playground-item-name">{e.name}</div>
						<div className="playground-item-desc">{e.desc}</div>
					</a>
				))}
			</div>
			{/* <div className="playground-fatass-text" data-tooltip="yeah idk what to put here">¯\_(ツ)_/¯</div> */}
		</section>
	);
}

/* ══════════════════════════════════════════════
   CONTACT
══════════════════════════════════════════════ */
const LINKS = [
	{ prefix: "EMAIL", label: "gkugfk3@ro-inc.xyz", href: "mailto:gkugfk3+ld@ro-inc.xyz" },
	{ prefix: "GITHUB", label: "github.com/gkugfk3", href: "https://github.com/gkugfk3" },
	{ prefix: "DISCORD", label: "discord.gg/CVDURQHmTD", href: "https://discord.gg/CVDURQHmTD" },
	{ prefix: "WORK POLICY", label: "click here to view", href: "#/policy/work_policy" },
];

export function Contact({ links = LINKS }) {
	return (
		<section id="contact" className="section">
			<div className="section-label">// 05 — contact</div>
			<div className="contact-layout">
				<div>
					<div className="contact-heading">LET'S<br />TALK.</div>
					<p className="contact-sub">
						open to freelance work full-time roles
						or just a conversation about something interesting
						response time: <span className="accent">usually NEVER</span>.
					</p>
				</div>
				<div className="contact-links">
					{links.map((l, i) => (
						<a className="contact-link" href={l.href} key={i}>
							<span className="contact-link-prefix">{l.prefix}</span>
							<span className="contact-link-label">{l.label}</span>
							<span className="contact-link-arrow">↗</span>
						</a>
					))}
				</div>
			</div>
		</section>
	);
}

/* ══════════════════════════════════════════════
   FOOTER
══════════════════════════════════════════════ */
export function Footer({ name = "gkugfk3" }) {
	const year = new Date().getFullYear();
	return (
		<footer id="footer">
			<div className="footer-top">
				<div className="footer-wordmark">{name}</div>
				<div className="footer-sys">
					<div>SYS: <span className="accent">ONLINE</span></div>
					<div>BUILD: <span className="accent">{year}.RELEASE</span></div>
					<div>ENV: <span className="accent">PRODUCTION</span></div>
				</div>
			</div>
			<div className="footer-bottom">
				<div className="footer-copy">© {year} — ALL RIGHTS RESERVED</div>
				<center>
					<div className="footer-copy" style={{ fontSize: "18pt" }}>ALSO MADE WITH <a href="https://react.dev/"><img title="React" className="reactLogo" src="./src	/assets/react.svg" /></a></div>
				</center>
				<div className="footer-built">
					BUILT WITH <span>♥</span> AND TOO MUCH COFFEE
				</div>
			</div>
		</footer>
	);
}

export function Scanlines() {
	return <div className="scanlines" />;
}

export function PageStyles() {
	return <style>".what"</style>;
}