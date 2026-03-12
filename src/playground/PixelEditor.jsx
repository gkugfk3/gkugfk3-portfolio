import React from "react";
import styles from '../../playground/PixelEditor/index.module.css';
import { TooltipProvider } from "../FX/Tooltips";
import { HighlightProvider } from "../FX/Highlighter";
// import { Canvas } from "../../playground/PixelEditor/deps/Canvas"

export default function PixelEditor() {
    return (
        <>
            <TooltipProvider>
                <HighlightProvider>

                    {/* <Canvas /> */}
                    <div></div>

                </HighlightProvider>
            </TooltipProvider>
        </>
    )
}