import { useEffect, useState } from 'react';

function lensMap() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const context = canvas.getContext('2d');
    if (!context) return;
    const image = context.createImageData(64, 64);
    for (let i = 0; i < 4096; i++) {
        const x = ((i % 64) - 31.5) / 32;
        const y = (Math.floor(i / 64) - 31.5) / 32;
        const strength = Math.max(0, 1 - x * x - y * y) * 240;
        image.data.set([128 - x * strength, 128 - y * strength, 128, 255], i * 4);
    }
    context.putImageData(image, 0, 0);
    return canvas.toDataURL();
}

export default function ThemeLens() {
    const [map, setMap] = useState<string>();
    useEffect(() => setMap(lensMap()), []);
    if (!map) return null;
    return (
        <svg width="0" height="0" aria-hidden="true" className="absolute">
            <defs>
                <filter id="jm-theme-lens" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
                    <feImage href={map} result="lens" preserveAspectRatio="none" />
                    <feDisplacementMap in="SourceGraphic" in2="lens" xChannelSelector="R" yChannelSelector="G" scale="8" />
                </filter>
            </defs>
        </svg>
    );
}
