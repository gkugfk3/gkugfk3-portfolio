import React, { useState, useEffect, useRef } from 'react';
import styles from '../../playground/AudioVisualizer/index.module.css';
import { TooltipProvider } from '../FX/Tooltips';
import * as jsmediatags from "jsmediatags";

export default function ASCIIVisualizer() {
	const dropZoneRef = useRef(null);
	const fileInputRef = useRef(null);
	const [isDragging, setIsDragging] = useState(false);
	let dragCounter = useRef(0);

	const [isPlaying, setIsPlaying] = useState(false);
	const [audioFile, setAudioFile] = useState(null);
	const [videoFile, setVideoFile] = useState(null);
	const [visualMode, setVisualMode] = useState(
		localStorage.getItem('visualMode') || 'bars'
	);


	const [advancedOpen, setAdvancedOpen] = useState(false);
	const [showUnlockModal, setShowUnlockModal] = useState(false);
	const [unlocked, setUnlocked] = useState(false);

	const [eqLowGain, setEqLowGain] = useState(
		parseFloat(localStorage.getItem('eqLowGain')) || 0
	);
	const [eqMidGain, setEqMidGain] = useState(
		parseFloat(localStorage.getItem('eqMidGain')) || 0
	);
	const [eqHighGain, setEqHighGain] = useState(
		parseFloat(localStorage.getItem('eqHighGain')) || 0
	);


	const [limThreshold, setLimThreshold] = useState(
		parseFloat(localStorage.getItem('limThreshold')) || -1
	);
	const [limRatio, setLimRatio] = useState(
		parseFloat(localStorage.getItem('limRatio')) || 20
	);
	const [limAttack, setLimAttack] = useState(
		parseFloat(localStorage.getItem('limAttack')) || 0.003
	);
	const [limRelease, setLimRelease] = useState(
		parseFloat(localStorage.getItem('limRelease')) || 0.1
	);
	const [limiterEnabled, setLimiterEnabled] = useState(
		parseFloat(localStorage.getItem('limRellimiterEnabledease')) || true
	);

	const [volume, setVolume] = useState(
		parseFloat(localStorage.getItem('volume')) || 0.0
	);

	const [looping, setLooping] = useState(
		parseFloat(localStorage.getItem('looping')) || false
	);

	const [metadata, setMetadata] = useState({
		title: '',
		artist: '',
		album: '',
		cover: 'https://placehold.co/128/222222/000000?text=No\\nAlbum Cover'
	});


	useEffect(() => {
		try {
			localStorage.setItem('visualMode', visualMode);

			localStorage.setItem('eqLowGain', eqLowGain.toString());
			localStorage.setItem('eqMidGain', eqMidGain.toString());
			localStorage.setItem('eqHighGain', eqHighGain.toString());

			localStorage.setItem('limThreshold', limThreshold.toString());
			localStorage.setItem('limRatio', limRatio.toString());
			localStorage.setItem('limAttack', limAttack.toString());
			localStorage.setItem('limRelease', limRelease.toString());

			localStorage.setItem('volume', volume.toString());

			localStorage.setItem('looping', looping.toString());
		} catch (e) {
			console.warn('Could not save settings:', e);
		}
	}, [
		visualMode,
		eqLowGain, eqMidGain, eqHighGain,
		limThreshold, limRatio, limAttack, limRelease,
		volume, looping
	]);


	const audioRef = useRef(null);
	const videoRef = useRef(null);
	const canvasRef = useRef(null);
	const audioContextRef = useRef(null);
	const sourceRef = useRef(null);
	const analyserRef = useRef(null);
	const gainRef = useRef(null);
	const limiterRef = useRef(null);
	const eqRefs = useRef({ low: null, mid: null, high: null });
	const animationRef = useRef(null);

	const ASCII_CHARS = {
		bars: [' ', '░', '▒', '▓', '█'],
		waves: [' ', '.', ':', '-', '=', '+', '*', '#', '%', '@'],
		blocks: [' ', '▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'],
		dots: [' ', '·', '•', '●', '◉', '⬤'],
		matrix: ['0', '1', ' ', '|', '-', '+', '*', '#'],
		circle: [' ', '.', 'o', 'O', '◯', '◉', '⬤'],
		spectrum: [' ', '▁', '▂', '▃', '▄', '▅', '▆', '▇', '█'],
		//waveform: [' ', '~', '≈', '∿', '〜']
		waveform: [' ', '░', '▒', '▓', '█'],
	};


	// refreshed section (used ai to polish up and fix bugs from the original code)
	// FIX: Simplified audio setup - only recreate when file changes or limiter toggles
	useEffect(() => {
		// Cleanup function for previous audio context and nodes
		const cleanup = () => {
			if (animationRef.current) {
				cancelAnimationFrame(animationRef.current);
				animationRef.current = null;
			}

			try {
				if (sourceRef.current) {
					sourceRef.current.disconnect();
					sourceRef.current = null;
				}
				if (eqRefs.current.low) {
					eqRefs.current.low.disconnect();
					eqRefs.current.mid.disconnect();
					eqRefs.current.high.disconnect();
					eqRefs.current = { low: null, mid: null, high: null };
				}
				if (analyserRef.current) {
					analyserRef.current.disconnect();
					analyserRef.current = null;
				}
				if (limiterRef.current) {
					limiterRef.current.disconnect();
					limiterRef.current = null;
				}
				if (gainRef.current) {
					gainRef.current.disconnect();
					gainRef.current = null;
				}
				if (audioContextRef.current) {
					const ctx = audioContextRef.current;
					audioContextRef.current = null;
					if (typeof ctx.close === "function") ctx.close().catch(() => { });
				}
			} catch (e) {
				console.warn("Audio cleanup failed:", e);
			}
		};

		cleanup();

		// Exit early if there's no audio or video file
		const mediaElement = audioFile ? audioRef.current : (videoFile ? videoRef.current : null);
		if (!mediaElement) return () => { };

		// Create new AudioContext
		const AudioCtx = window.AudioContext || window.webkitAudioContext;
		const audioContext = new AudioCtx();
		audioContextRef.current = audioContext;

		// Create analyser for visualization
		const analyser = audioContext.createAnalyser();
		analyser.fftSize = 512;
		analyserRef.current = analyser;

		// Create EQ nodes
		const low = audioContext.createBiquadFilter();
		low.type = "lowshelf";
		low.frequency.value = 120;
		low.gain.value = eqLowGain;

		const mid = audioContext.createBiquadFilter();
		mid.type = "peaking";
		mid.frequency.value = 1000;
		mid.Q.value = 1;
		mid.gain.value = eqMidGain;

		const high = audioContext.createBiquadFilter();
		high.type = "highshelf";
		high.frequency.value = 6000;
		high.gain.value = eqHighGain;

		eqRefs.current = { low, mid, high };

		// Create gain node
		const gainNode = audioContext.createGain();
		gainNode.gain.value = volume;
		gainRef.current = gainNode;

		// Create limiter
		const limiter = audioContext.createDynamicsCompressor();
		limiter.threshold.value = limThreshold;
		limiter.knee.value = 0;
		limiter.ratio.value = limRatio;
		limiter.attack.value = limAttack;
		limiter.release.value = limRelease;
		limiterRef.current = limiter;

		// Create media element source from audio or video element
		const source = audioContext.createMediaElementSource(mediaElement);
		sourceRef.current = source;

		// Connect nodes: source → EQ → analyser → [limiter] → gain → destination
		if (limiterEnabled) {
			source.connect(low);
			low.connect(mid);
			mid.connect(high);
			high.connect(analyser);
			analyser.connect(limiter);
			limiter.connect(gainNode);
			gainNode.connect(audioContext.destination);
		} else {
			source.connect(low);
			low.connect(mid);
			mid.connect(high);
			high.connect(analyser);
			analyser.connect(gainNode);
			gainNode.connect(audioContext.destination);
		}

		// Resume audio context if suspended
		const resumeIfNeeded = async () => {
			if (audioContext.state === "suspended") {
				try {
					await audioContext.resume();
				} catch (e) {
					console.warn("Failed to resume audio context:", e);
				}
			}
		};
		resumeIfNeeded();

		// Cleanup when component unmounts or audioFile/videoFile changes
		return () => {
			cleanup();
		};
	}, [audioFile, videoFile]); // FIX: Only recreate when file changes, not when properties change


	// FIX: Update EQ values without recreating audio context
	useEffect(() => {
		if (eqRefs.current.low) eqRefs.current.low.gain.value = eqLowGain;
		if (eqRefs.current.mid) eqRefs.current.mid.gain.value = eqMidGain;
		if (eqRefs.current.high) eqRefs.current.high.gain.value = eqHighGain;
	}, [eqLowGain, eqMidGain, eqHighGain]);

	// FIX: Update limiter values without recreating audio context
	useEffect(() => {
		if (limiterRef.current) {
			limiterRef.current.threshold.value = limThreshold;
			limiterRef.current.ratio.value = limRatio;
			limiterRef.current.attack.value = limAttack;
			limiterRef.current.release.value = limRelease;
		}
	}, [limThreshold, limRatio, limAttack, limRelease]);

	// FIX: Handle limiter enable/disable by reconnecting nodes
	useEffect(() => {
		if (limiterRef.current && gainRef.current && analyserRef.current && eqRefs.current.high) {
			try {
				// Disconnect everything
				analyserRef.current.disconnect();
				if (limiterRef.current) limiterRef.current.disconnect();
				gainRef.current.disconnect();

				// Reconnect based on limiter state
				if (limiterEnabled) {
					analyserRef.current.connect(limiterRef.current);
					limiterRef.current.connect(gainRef.current);
				} else {
					analyserRef.current.connect(gainRef.current);
				}
				gainRef.current.connect(audioContextRef.current.destination);
			} catch (e) {
				console.warn("Failed to toggle limiter:", e);
			}
		}
	}, [limiterEnabled]);

	// FIX: Update volume without recreating audio context
	useEffect(() => {
		if (gainRef.current) {
			gainRef.current.gain.value = volume;
		}
	}, [volume]);

	useEffect(() => {
		if (isPlaying && analyserRef.current) {
			visualize();
		} else if (animationRef.current) {
			cancelAnimationFrame(animationRef.current);
			animationRef.current = null;
		}
		return () => {
			if (animationRef.current) {
				cancelAnimationFrame(animationRef.current);
				animationRef.current = null;
			}
		};
	}, [isPlaying, visualMode]);

	const handleFileChange = (e) => {
		const file = e.target.files[0];
		if (!file) return;

		const url = URL.createObjectURL(file);

		if (file.type.startsWith('video/')) {
			setVideoFile(url);
			setAudioFile(null);
			setMetadata({
				title: file.name.replace(/\.[^/.]+$/, ''),
				artist: '',
				album: '',
				cover: 'https://placehold.co/128/222222/000000?text=Video'
			});
		} else if (file.type.startsWith('audio/')) {
			setAudioFile(url);
			setVideoFile(null);

			jsmediatags.read(file, {
				onSuccess: (tag) => {
					const { title, artist, album, picture } = tag.tags;

					let coverUrl = 'https://placehold.co/128/222222/000000?text=No\\nAlbum Cover';
					if (picture) {
						const { data, format } = picture;
						let base64String = '';
						for (let i = 0; i < data.length; i++) base64String += String.fromCharCode(data[i]);
						coverUrl = `data:${format};base64,${window.btoa(base64String)}`;
					}

					setMetadata({
						title: title || file.name.replace(/\.[^/.]+$/, ''),
						artist: artist || '',
						album: album || '',
						cover: coverUrl
					});
				},
				onError: () => {
					setMetadata({
						title: file.name.replace(/\.[^/.]+$/, ''),
						artist: '',
						album: '',
						cover: 'https://placehold.co/128/222222/000000?text=No\\nAlbum Cover'
					});
				}
			});
		}
	};



	//d&d
	useEffect(() => {
		const handleDragEnter = (e) => {
			e.preventDefault();
			dragCounter.current++;
			setIsDragging(true);
		};

		const handleDragLeave = (e) => {
			e.preventDefault();
			dragCounter.current--;
			if (dragCounter.current <= 0) {
				dragCounter.current = 0;
				setIsDragging(false);
			}
		};

		const handleDragOver = (e) => {
			e.preventDefault();
		};

		const handleDrop = (e) => {
			e.preventDefault();
			setIsDragging(false);
			dragCounter.current = 0;

			const files = e.dataTransfer.files;
			if (fileInputRef.current) {
				fileInputRef.current.files = files;
			}

			// Optional: call your file change handler
			if (files[0]) {
				handleFileChange({ target: { files } });
			}
		};

		window.addEventListener('dragenter', handleDragEnter);
		window.addEventListener('dragleave', handleDragLeave);
		window.addEventListener('dragover', handleDragOver);
		window.addEventListener('drop', handleDrop);

		return () => {
			window.removeEventListener('dragenter', handleDragEnter);
			window.removeEventListener('dragleave', handleDragLeave);
			window.removeEventListener('dragover', handleDragOver);
			window.removeEventListener('drop', handleDrop);
		};
	}, []);

	const toggleLoop = () => {
		const newLoop = !looping;
		if (audioRef.current) audioRef.current.loop = newLoop;
		if (videoRef.current) videoRef.current.loop = newLoop;
		setLooping(newLoop);
	};


	const togglePlay = async () => {
		if (!audioFile && !videoFile) return;

		const audioEl = audioRef.current;
		const videoEl = videoRef.current;

		// Resume audio context if suspended
		if (audioContextRef.current && audioContextRef.current.state === 'suspended') {
			await audioContextRef.current.resume().catch(() => { });
		}

		if (isPlaying) {
			audioEl?.pause();
			videoEl?.pause();
			setIsPlaying(false);
		} else {
			try {
				if (audioEl && audioFile) {
					await audioEl.play();
					setIsPlaying(true);
				} else if (videoEl && videoFile) {
					await videoEl.play();
					setIsPlaying(true);
				}
			} catch (e) {
				console.warn('Play failed:', e);
				setIsPlaying(false);
			}
		}
	};

	useEffect(() => {
		const audioEl = audioRef.current;
		const videoEl = videoRef.current;

		const handleEnded = () => setIsPlaying(false);
		const handlePlay = () => setIsPlaying(true);
		const handlePause = () => setIsPlaying(false);

		if (audioEl) {
			audioEl.addEventListener('ended', handleEnded);
			audioEl.addEventListener('play', handlePlay);
			audioEl.addEventListener('pause', handlePause);
		}

		if (videoEl) {
			videoEl.addEventListener('ended', handleEnded);
			videoEl.addEventListener('play', handlePlay);
			videoEl.addEventListener('pause', handlePause);
		}

		return () => {
			if (audioEl) {
				audioEl.removeEventListener('ended', handleEnded);
				audioEl.removeEventListener('play', handlePlay);
				audioEl.removeEventListener('pause', handlePause);
			}
			if (videoEl) {
				videoEl.removeEventListener('ended', handleEnded);
				videoEl.removeEventListener('play', handlePlay);
				videoEl.removeEventListener('pause', handlePause);
			}
		};
	}, [audioFile, videoFile]);



	const getChar = (value, mode) => {
		const chars = ASCII_CHARS[mode];
		const index = Math.floor((value / 255) * (chars.length - 1));
		return chars[Math.min(index, chars.length - 1)];
	};

	// Visualize: auto-scale numBars based on analyser bin count
	const visualize = () => {
		const analyser = analyserRef.current;
		const canvas = canvasRef.current;
		if (!analyser || !canvas) return;

		const bufferLength = analyser.frequencyBinCount;
		const dataArray = new Uint8Array(bufferLength);

		const cols = 256;
		const rows = 24;

		const draw = () => {
			analyser.getByteFrequencyData(dataArray);

			let output = '';

			switch (visualMode) {
				case 'bars':
					output = drawBars(dataArray, cols, rows);
					break;
				case 'dots':
					output = drawDots(dataArray, cols, rows);
					break;
				case 'spectrum':
					output = drawSpectrum(dataArray, cols, rows);
					break;
				case 'circle':
					output = drawCircle(dataArray, cols, rows);
					break;
				case 'waveform':
					output = drawWaveform(dataArray, cols, rows);
					break;
				default:
					output = drawBars(dataArray, cols, rows);
			}

			canvas.textContent = output;
			animationRef.current = requestAnimationFrame(draw);
		};

		draw();
	};

	// drawBars uses as many bars as sensible from the analyser bins
	const drawBars = (data, cols, rows) => {
		let output = '';

		const maxBars = Math.min(128, data.length);
		const estimateBarWidth = 1;
		const numBars = Math.min(maxBars, Math.floor(cols / estimateBarWidth) || maxBars);

		const barWidth = Math.max(1, Math.floor(cols / numBars));
		const sampledData = [];

		for (let i = 0; i < numBars; i++) {
			const start = Math.floor((i * data.length) / numBars);
			const end = Math.floor(((i + 1) * data.length) / numBars);
			let sum = 0;
			let count = 0;
			for (let j = start; j < end; j++) {
				sum += data[j] || 0;
				count++;
			}
			const avg = count > 0 ? Math.round(sum / count) : 0;
			sampledData.push(avg);
		}

		for (let row = 0; row < rows; row++) {
			const threshold = (rows - row) * (255 / rows);
			for (let i = 0; i < sampledData.length; i++) {
				const value = sampledData[i];
				const char = value > threshold ? getChar(value, 'bars') : ' ';
				output += char.repeat(barWidth);
			}
			output += '\n';
		}

		return output;
	};

	const drawDots = (data, cols, rows) => {
		let output = '';
		const numCols = Math.min(160, cols);

		for (let row = 0; row < rows; row++) {
			for (let col = 0; col < numCols; col++) {
				const dataIndex = Math.floor((col / numCols) * data.length);
				const value = data[dataIndex];
				const rowValue = ((rows - row) / rows) * 255;
				output += value > rowValue ? getChar(value, 'dots') : ' ';
			}
			output += '\n';
		}
		return output;
	};

	// NEW: Spectrum analyzer - horizontal bars showing frequency bands
	const drawSpectrum = (data, cols, rows) => {
		let output = '';
		const bands = rows;
		
		for (let band = 0; band < bands; band++) {
			const start = Math.floor((band * data.length) / bands);
			const end = Math.floor(((band + 1) * data.length) / bands);
			let sum = 0;
			let count = 0;
			for (let j = start; j < end; j++) {
				sum += data[j] || 0;
				count++;
			}
			const avg = count > 0 ? Math.round(sum / count) : 0;
			
			const barLength = Math.floor((avg / 255) * (cols*0.35));
			const char = getChar(avg, 'spectrum');
			
			// Frequency label (bass at bottom, treble at top)
			const freqLabel = band === 0 ? 'BASS  ' : 
			                  band === bands - 1 ? 'TREBLE' : 
			                  '      ';
			
			output += freqLabel.substring(0, 6) + ' ';
			output += char.repeat(barLength);
			output += ' '.repeat(Math.max(0, cols - barLength - 7));
			output += '\n';
		}
		
		return output;
	};

	// NEW: Circle/radial visualization
	const drawCircle = (data, cols, rows) => {
		let output = '';
		const centerX = cols / 2;
		const centerY = rows / 2;
		const maxRadius = Math.min(centerX, centerY) - 2;
		
		const numPoints = 64;
		const sampledData = [];
		
		for (let i = 0; i < numPoints; i++) {
			const start = Math.floor((i * data.length) / numPoints);
			const end = Math.floor(((i + 1) * data.length) / numPoints);
			let sum = 0;
			let count = 0;
			for (let j = start; j < end; j++) {
				sum += data[j] || 0;
				count++;
			}
			const avg = count > 0 ? Math.round(sum / count) : 0;
			sampledData.push(avg);
		}
		
		for (let row = 0; row < rows; row++) {
			for (let col = 0; col < cols; col++) {
				const dx = col - centerX;
				const dy = (row - centerY) * 2; // Compensate for character aspect ratio
				const distance = Math.sqrt(dx * dx + dy * dy);
				const angle = Math.atan2(dy, dx);
				const normalizedAngle = (angle + Math.PI) / (2 * Math.PI);
				const dataIndex = Math.floor(normalizedAngle * numPoints) % numPoints;
				const value = sampledData[dataIndex];
				const radius = (value / 255) * maxRadius;
				
				if (Math.abs(distance - radius) < 1.5) {
					output += getChar(value, 'circle');
				} else if (distance < 2) {
					output += '·';
				} else {
					output += ' ';
				}
			}
			output += '\n';
		}
		
		return output;
	};

	// NEW: Waveform visualization
	const drawWaveform = (data, cols, rows) => {
		let output = '';
		const sampledData = [];
		const numSamples = cols;
		
		for (let i = 0; i < numSamples; i++) {
			const start = Math.floor((i * data.length) / numSamples);
			const end = Math.floor(((i + 1) * data.length) / numSamples);
			let sum = 0;
			let count = 0;
			for (let j = start; j < end; j++) {
				sum += data[j] || 0;
				count++;
			}
			const avg = count > 0 ? Math.round(sum / count) : 0;
			sampledData.push(avg);
		}
		
		const grid = Array(rows).fill(null).map(() => Array(cols).fill(' '));
		
		for (let col = 0; col < sampledData.length; col++) {
			const value = sampledData[col];
			const rowPos = Math.floor(rows - (value / 255) * rows);
			const clampedRow = Math.max(0, Math.min(rows - 1, rowPos));
			grid[clampedRow][col] = getChar(value, 'waveform');
			
			// Draw connecting line
			if (col > 0) {
				const prevValue = sampledData[col - 1];
				const prevRowPos = Math.floor(rows - (prevValue / 255) * rows);
				const clampedPrevRow = Math.max(0, Math.min(rows - 1, prevRowPos));
				
				const minRow = Math.min(clampedRow, clampedPrevRow);
				const maxRow = Math.max(clampedRow, clampedPrevRow);
				
				for (let r = minRow; r <= maxRow; r++) {
					if (grid[r][col] === ' ') {
						grid[r][col] = '░';
					}
				}
			}
		}
		
		for (let row = 0; row < rows; row++) {
			output += grid[row].join('') + '\n';
		}
		
		return output;
	};

	const gradient = `
  linear-gradient(
    to right,
    white 0%,
    var(--purple) 25%,
    var(--amber) 50%,
    var(--crimson) 100%
  )
`;
	const getVolumeBar = (value) => {
		const min = -0.5;
		const max = 3;
		const width = 44;

		const clamped = Math.min(Math.max(value, min), max);
		const percent = Math.round(clamped * 50);
		const normalized = (clamped - min) / (max - min);

		const filled = Math.round(normalized * width);
		const empty = width - filled;

		const getColor = (v) => {
			if (v < 0) return 'white';
			if (v <= 1) return 'var(--purple)';
			if (v <= 2) return 'var(--amber)';
			return 'var(--crimson)';
		};

		return (
			<div style={{ fontFamily: 'monospace' }}>
				<span style={{ color: getColor(clamped) }}>
					{'█'.repeat(filled)}
				</span>
				<span style={{ opacity: 0.2 }}>
					{'█'.repeat(empty)}
				</span>
				{' '}
				{percent >= 0 ? `+${percent.toString().padStart(3, "0")}%` : `-${Math.abs(percent).toString().padStart(3, "0")}%`}
			</div>
		);
	};




	const handleUnlockClick = () => setShowUnlockModal(true);
	const confirmUnlock = () => {
		setUnlocked(true);
		setShowUnlockModal(false);
		if (volume > 3) setVolume(3);
	};
	const cancelUnlock = () => setShowUnlockModal(false);

	return (
		<TooltipProvider>
			<div
				ref={dropZoneRef}
				className={styles.dropZone}
				style={{ display: isDragging ? 'flex' : 'none' }}
			>
				<span>Drop to load</span>
			</div>
			<div className={styles.visualizerContainer}>
				<div className={styles.header}>
					<h1 className={styles.title}>
						<span className={styles.bracket} id='l'>{'<<< '}</span>
						Audio Visualizer
						<span className={styles.bracket} id='r'>{' >>>'}</span>
					</h1>
					<div className={styles.statusBar}>
						<span className={styles.statusIndicator}>{isPlaying ? '▶ PLAYING' : '⏸ PAUSED'}</span>
						<span className={styles.separator}>|</span>
						<span className={styles.modeIndicator}>MODE: {visualMode.toUpperCase()}</span>
					</div>
				</div>

				<div className={styles.canvasWrapper}>
					{(audioFile || videoFile) && (
						<div className={styles.songInfoHolder}>
							<div className={styles.infoholder}>
								<div className={styles.songTitle}>
									{metadata.title}
								</div>

								<div className={styles.songInfo}>
									{metadata.artist}
									{metadata.artist && metadata.album ? ' • ' : ''}
									{metadata.album}
								</div>

							</div>
							<img
								className={styles.coverArt}
								src={metadata.cover}
								alt="album cover"
							/>
						</div>
					)}
					{videoFile && (
						<div className={styles.videoHolder}>
							<video
								ref={videoRef}
								src={videoFile}
								className={styles.videoPreview}
								loop={looping}
							/>
						</div>
					)}
					<pre ref={canvasRef} className={styles.asciiCanvas}>
						{!audioFile && !videoFile && (
							<div className={styles.welcomeScreen}>
								{`                                                 
                                                 
                                                 
    ##     ##    ##  #####:     ######    .####. 
   :##:    ##    ##  #######    ######    ###### 
   ####    ##    ##  ##  :##:     ##     :##  ##:
   ####    ##    ##  ##   :##     ##     ##:  :## 
   #  #    ##    ##  ##   .##     ##     ##    ## 
  :#::#:   ##    ##  ##    ##     ##     ##    ## 
  ##  ##   ##    ##  ##    ##     ##     ##    ## 
  ######   ##    ##  ##   .##     ##     ##    ## 
 .######.  ##    ##  ##   :##     ##     ##:  :## 
 :##  ##:  ##    ##  ##  :##:     ##     :##  ##:
 ###  ###  :######:  #######    ######    ###### 
 ##:  :##   :####:   #####:     ######    \`####' 
                                                 
                      VISUALIZER                 
                                                 
                                                 
                 LOAD A FILE TO BEGIN            `}
							</div>
						)}
					</pre>
				</div>
				{!advancedOpen && (
					<div className={styles.controls}>
						<div className={styles.controlGroup}>
							<label className={styles.fileInputLabel}>
								<input
									type="file"
									accept="audio/*,video/*"
									ref={fileInputRef}
									onChange={handleFileChange}
									className={styles.fileInput}
								/>
								<span className={`${styles.button} ${styles.fileButton}`}>
									<span className={styles.icon}>📁</span>
									LOAD FILE
								</span>
							</label>

							<button
								onClick={togglePlay}
								disabled={!audioFile && !videoFile}
								className={`${styles.button} ${styles.playButton}`}
							>
								<span className={styles.icon}>{isPlaying ? '⏸' : '▶'}</span>
								{isPlaying ? 'PAUSE' : 'PLAY'}
							</button>

							<button
								className={`${styles.loopButton} ${looping ? 'active' : ''}`}
								onClick={toggleLoop}
							>
								<img
									src={looping ? "../../src/assets/repeat-on.svg" : "../../src/assets/repeat.svg"}
									alt="loop icon"
								/>

							</button>
						</div>

						<div className={styles.modeControls}>
							<span className={styles.label}>VISUAL MODE:</span>
							{['bars', 'dots', 'spectrum', 'waveform'].map((mode) => (
								<button
									key={mode}
									onClick={() => setVisualMode(mode)}
									className={`${styles.button} ${styles.modeButton} ${visualMode === mode ? styles.active : ''}`}
								>
									{mode.toUpperCase()}
								</button>
							))}
						</div>
					</div>
				)}

				<div className={styles.advancedWrapper}>
					<button
						className={`${styles.button} ${styles.advancedToggle}`}
						onClick={() => setAdvancedOpen((s) => !s)}
					>
						{advancedOpen ? '▾ Advanced Settings' : '▸ Advanced Settings'}
					</button>

					{advancedOpen && (
						<div className={styles.advancedPanel}>
							<div className={styles.advancedSection}>
								<h3 data-tooltip="An equalizer is a tool<br>
							that adjusts the volume of specific frequency ranges<br>
such as bass, mids, or treble within a sound signal.<sub style='color:#5a5a5a90;'>- google ai</sub>">Equalizer</h3>
								<div className={styles.eqRow}>
									<label>Low (±12 dB)</label>
									<input
										type="range"
										min={-12}
										max={12}
										step={0.5}
										value={eqLowGain}
										onChange={(e) => setEqLowGain(Number(e.target.value))}
									/>
									<code>{eqLowGain} dB</code>
								</div>

								<div className={styles.eqRow}>
									<label>Mid (±12 dB)</label>
									<input
										type="range"
										min={-12}
										max={12}
										step={0.5}
										value={eqMidGain}
										onChange={(e) => setEqMidGain(Number(e.target.value))}
									/>
									<code>{eqMidGain} dB</code>
								</div>

								<div className={styles.eqRow}>
									<label>High (±12 dB)</label>
									<input
										type="range"
										min={-12}
										max={12}
										step={0.5}
										value={eqHighGain}
										onChange={(e) => setEqHighGain(Number(e.target.value))}
									/>
									<code>{eqHighGain} dB</code>
								</div>
							</div>

							<div className={styles.advancedSection}>
								<h3 data-tooltip="Limits the output to prevent clipping<br>
							or extremely loud sounds
							<sup style='color:#5a5a5a90;'><br>
							(i personally dont recommend having this on)</sup>">Limiter</h3>

								<div className={styles.eqRow}>
									<label>Threshold (dB)</label>
									<input
										type="range"
										min={-60}
										max={0}
										step={0.5}
										value={limThreshold}
										onChange={(e) => setLimThreshold(Number(e.target.value))}
									/>
									<code>{limThreshold} dB</code>
								</div>

								<div className={styles.eqRow}>
									<label>Ratio</label>
									<input
										type="range"
										min={1}
										max={20}
										step={0.5}
										value={limRatio}
										onChange={(e) => setLimRatio(Number(e.target.value))}
									/>
									<code>{limRatio}:1</code>
								</div>

								<div className={styles.eqRow}>
									<label>Attack (ms)</label>
									<input
										type="range"
										min={0}
										max={100}
										step={1}
										value={limAttack * 1000}
										onChange={(e) => setLimAttack(Number(e.target.value) / 1000)}
									/>
									<code>{Math.round(limAttack * 1000)} ms</code>
								</div>

								<div className={styles.eqRow}>
									<label>Release (ms)</label>
									<input
										type="range"
										min={10}
										max={1000}
										step={10}
										value={limRelease * 1000}
										onChange={(e) => setLimRelease(Number(e.target.value) / 1000)}
									/>
									<code>{Math.round(limRelease * 1000)} ms</code>
								</div>

								<button
									style={{ width: "100%" }}
									onClick={() => setLimiterEnabled(prev => !prev)}
									className={`${styles.button} ${limiterEnabled ? styles.active : ''}`}
								>
									{limiterEnabled ? 'ON' : 'OFF'}
								</button>
							</div>
							<div className={styles.advancedSection}>
								<h3 data-tooltip="Simply boosts the output volume,<br>
							also called bassboost.">Volume Boost</h3>

								<div className={`${styles.eqRow} ${styles.flexbox}`}>
									<label>Boost</label>
									{getVolumeBar(volume)}
									<input style={{ flexBasis: "100%" }}
										type="range"
										min={-0.5}
										max={unlocked ? 3 : 1}
										step={0.01}
										value={volume}
										onChange={(e) => setVolume(Number(e.target.value))}
									/>

									<code>
										{volume.toFixed(2).padStart(4, '0')} / {unlocked ? '3.00' : '1.00'}
									</code>
								</div>
								<div style={{ marginTop: 8 }}>
									{unlocked ? (
										<span className={styles.unlockedTag}>Unlocked (max 3.00)</span>
									) : (
										<button className={styles.button} onClick={handleUnlockClick}>
											Unlock slider
										</button>
									)}
								</div>
							</div>

						</div>
					)}
				</div>

				{showUnlockModal && (
					<div className={styles.modalOverlay}>
						<div className={styles.modal}>
							<h3>Unlock Volume</h3>
							<p>
								Unlocking will allow the boost slider to go up to +150% (which can be louder than normal
								and can cause clipping).
								Do you want to continue?
							</p>
							<div className={styles.modalButtons}>
								<button className={`${styles.button}`} onClick={confirmUnlock}>Yes, unlock</button>
								<button className={`${styles.button}`} onClick={cancelUnlock}>Cancel</button>
							</div>
						</div>
					</div>
				)}

				<audio ref={audioRef} src={audioFile} loop={looping} />
				<video ref={videoRef} src={videoFile} loop={looping} style={{ display: 'none' }} />

			</div></TooltipProvider>
	);
}