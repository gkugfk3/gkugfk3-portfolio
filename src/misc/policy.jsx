import React from "react";

export default function WorkPolicy() {
	return (<>
		<style>
			{`
         @media (max-width: 768px) {

  #work-policy {
    padding: 60px 24px;
  }

  #work-policy h1 {
    font-size: clamp(28px, 8vw, 42px) !important;
    line-height: 1.05;
  }

  #work-policy h2 {
    font-size: 13px !important;
  }

  #work-policy h3 {
    font-size: 11px !important;
  }

  #work-policy p {
    font-size: 12px !important;
    line-height: 1.8;
  }

  #work-policy div[style*="maxWidth"] {
    gap: 36px !important;
  }

  #work-policy div[style*="border-left"] {
    padding-left: 14px !important;
  }

}
        `}
		</style>
		<section className="section" id="work-policy">
			<div className="section-label">
				<span>DOCUMENT</span>
				<span className="accent">Work Policy</span>
			</div>

			<h1
				style={{
					fontFamily: "var(--font-display)",
					fontSize: "clamp(40px, 6vw, 72px)",
					color: "var(--purple)",
					lineHeight: 0.95,
					marginBottom: "40px",
					textShadow: "0 0 40px var(--dim-purple)",
				}}
			>
				Contributor Asset Usage & Removal
			</h1>

			<div
				style={{
					maxWidth: "820px",
					display: "flex",
					flexDirection: "column",
					gap: "48px",
				}}
			>
				{/* Scope */}
				<div>
					<h3 className="accent" style={{ marginBottom: "12px", fontSize: "12px", letterSpacing: "0.15em", textTransform: "uppercase" }}>
						Scope
					</h3>
					<p style={{ lineHeight: 1.9, fontSize: "14px", color: "var(--text)" }}>
						This policy applies to all individuals contributing files, scripts,
						models, textures, code, data, or other materials (“Assets”) to any
						project owned or managed by the Project Owner.
					</p>
				</div>

				{/* Section Block Component Style */}
				{[
					{
						title: "1. License to Use Contributed Assets",
						text: `By contributing Assets, the Contributor grants the Project Owner a non-exclusive, perpetual license to use, modify, reproduce, and integrate those Assets within the Project. This license remains valid for the lifetime of the Project, even if the Contributor leaves.`,
					},
					{
						title: "2. Use Outside the Project",
						text: `Assets created specifically for this Project may not be reused or transferred to other external projects without prior written permission from the Project Owner.`,
					},
					{
						title: "3. Ownership",
						text: `Contributors retain ownership of their original work unless otherwise agreed in writing. The Project Owner receives a permanent license for use within the Project only and does not gain resale or external redistribution rights.`,
					},
					{
						title: "4. Asset Removal After Departure",
						text: `Integrated or released Assets cannot be required to be deleted. Unused or standalone Assets may be considered for removal upon review.`,
					},
					{
						title: "5. Removal Procedure",
						text: `Removal requests must be submitted formally. The Project Owner will evaluate feasibility and impact. Approved removals will occur within a reasonable timeframe.`,
					},
					{
						title: "6. Public Releases",
						text: `Assets included in public builds, compiled products, or distributed releases cannot be retroactively removed unless a prior written agreement allows it.`,
					},
					{
						title: "7. Enforcement",
						text: `Unauthorized extraction, redistribution, or external use of Project Assets may result in removal from the Project and potential legal action.`,
					},
				].map((section, i) => (
					<div
						key={i}
						style={{
							paddingLeft: "20px",
							borderLeft: "2px solid var(--border)",
						}}
					>
						<h2
							style={{
								fontSize: "14px",
								marginBottom: "14px",
								color: "var(--purple)",
								letterSpacing: "0.05em",
							}}
						>
							{section.title}
						</h2>
						<p
							style={{
								fontSize: "13px",
								lineHeight: 1.9,
								color: "var(--text)",
							}}
						>
							{section.text}
						</p>
					</div>
				))}

				<div
					style={{
						marginTop: "32px",
						fontSize: "11px",
						color: "var(--text-dim)",
						letterSpacing: "0.08em",
						textTransform: "uppercase",
						borderTop: "1px solid var(--border)",
						paddingTop: "20px",
					}}
				>
					Effective immediately for all Contributors
				</div>

				<div
					style={{
						textAlign: "center",
						fontSize: "11px",
						color: "var(--text-dim)",
						marginTop: "20px",
					}}
				>
					© gkugfk3
				</div>
			</div>
		</section></>
	);
}