import React from "react";
import { useLocation } from "react-router-dom";

function Topbar() {
    const location = useLocation();
    const isHome = location.pathname === "/";

    return (
        <div className="Topbar">
            <div id="l">
                <a data-highlight
                    onClick={() => {
                        document.getElementById('hero')?.scrollIntoView({ behavior: 'smooth' })
                    }}
                >
                    THIS PORTFOLIO
                </a>
            </div>
            <div id="m">
                {isHome && (
                    <>
                        <span data-highlight
                            onClick={() => {
                                document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })
                            }}
                        >ABOUT</span>
                        <span data-highlight
                            onClick={() => {
                                document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })
                            }}>PROJECTS</span>
                        <span data-highlight
                            onClick={() => {
                                document.getElementById('music')?.scrollIntoView({ behavior: 'smooth' })
                            }}>MUSIC</span>
                        <span data-highlight
                            onClick={() => {
                                document.getElementById('playground')?.scrollIntoView({ behavior: 'smooth' })
                            }}>PLAYGROUND</span>
                        <span data-highlight
                            onClick={() => {
                                document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
                            }}>CONTACT</span>
                    </>
                )}
            </div>
            <div id="r">
                <span data-highlight onClick={(e) => {
                    e.preventDefault();
                    window.dispatchEvent(new CustomEvent("openSettings"));
                }}>
                    SETTINGS
                </span>
            </div>
        </div>
    );
}

export default Topbar