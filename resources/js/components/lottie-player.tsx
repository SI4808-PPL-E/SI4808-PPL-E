import { useEffect, useRef, useState } from 'react';

interface LottieAnimationInstance {
    play: () => void;
    pause: () => void;
    destroy: () => void;
    goToAndStop: (frame: number, isFrame?: boolean) => void;
}

interface LottieGlobal {
    loadAnimation: (params: {
        container: HTMLElement;
        renderer: 'svg' | 'canvas' | 'html';
        loop: boolean;
        autoplay: boolean;
        path: string;
    }) => LottieAnimationInstance;
}

declare global {
    interface Window {
        lottie?: LottieGlobal;
    }
}

interface LottiePlayerProps {
    src: string;
    label: string;
    className?: string;
}

const LOTTIE_CDN_URL = 'https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js';

function loadLottieScript(): Promise<LottieGlobal> {
    if (window.lottie) {
        return Promise.resolve(window.lottie);
    }

    return new Promise((resolve, reject) => {
        const existing = document.querySelector<HTMLScriptElement>(`script[src="${LOTTIE_CDN_URL}"]`);
        if (existing) {
            existing.addEventListener('load', () => {
                if (window.lottie) resolve(window.lottie);
                else reject(new Error('Lottie global not available'));
            });
            existing.addEventListener('error', () => reject(new Error('Failed to load lottie-web')));
            return;
        }

        const script = document.createElement('script');
        script.src = LOTTIE_CDN_URL;
        script.async = true;
        script.onload = () => {
            if (window.lottie) resolve(window.lottie);
            else reject(new Error('Lottie global not available'));
        };
        script.onerror = () => reject(new Error('Failed to load lottie-web'));
        document.body.appendChild(script);
    });
}

export default function LottiePlayer({ src, label, className = '' }: LottiePlayerProps) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const animRef = useRef<LottieAnimationInstance | null>(null);
    const [isPlaying, setIsPlaying] = useState(true);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let cancelled = false;

        loadLottieScript()
            .then((lottie) => {
                if (cancelled || !containerRef.current) return;

                const instance = lottie.loadAnimation({
                    container: containerRef.current,
                    renderer: 'svg',
                    loop: true,
                    autoplay: true,
                    path: src,
                });

                animRef.current = instance;
            })
            .catch(() => {
                if (!cancelled) {
                    setFailed(true);
                }
            });

        return () => {
            cancelled = true;
            animRef.current?.destroy();
            animRef.current = null;
        };
    }, [src]);

    const togglePlayback = () => {
        if (!animRef.current) return;
        if (isPlaying) {
            animRef.current.pause();
            setIsPlaying(false);
        } else {
            animRef.current.play();
            setIsPlaying(true);
        }
    };

    if (failed) {
        return null;
    }

    return (
        <div className={`relative flex items-center justify-center ${className}`}>
            <div ref={containerRef} role="img" aria-label={label} className="h-full w-full" />
            <button
                type="button"
                onClick={togglePlayback}
                aria-label={isPlaying ? 'Jeda animasi ilustrasi' : 'Putar animasi ilustrasi'}
                className="absolute right-3 bottom-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#E4E4E7] bg-white/90 text-[#52525B] shadow-xs backdrop-blur-xs transition-colors hover:bg-white hover:text-[#0F1115] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6D28D9]"
            >
                <span translate="no" className="notranslate material-symbols-outlined text-lg" aria-hidden="true">
                    {isPlaying ? 'pause' : 'play_arrow'}
                </span>
            </button>
        </div>
    );
}
