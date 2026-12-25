'use client';

import { useState, useCallback, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { GameEngine, GameMode, GameState, FractionDifficulty, formatFractionAnswer } from '@/lib/game/game-engine';
import { getHighScore, updateHighScore } from '@/lib/game/storage';
import GameShell from '@/components/game/GameShell';
import ProblemDisplay from '@/components/game/ProblemDisplay';
import AnswerInput from '@/components/game/AnswerInput';
import Feedback from '@/components/game/Feedback';
import ScoreDisplay from '@/components/game/ScoreDisplay';
import Timer from '@/components/game/Timer';
import GameSummary from '@/components/game/GameSummary';
import { Play, Clock, Zap, Settings } from 'lucide-react';

type GamePhase = 'setup' | 'playing' | 'feedback' | 'summary';

export default function FractionsGameClient() {
    const t = useTranslations('games');
    const metaT = useTranslations('meta');
    const [gameEngine] = useState(() => new GameEngine());

    const breadcrumbItems = [
        { label: metaT('breadcrumb.home'), href: '/' },
        { label: metaT('breadcrumb.play'), href: '/play' },
        { label: metaT('breadcrumb.fractions') },
    ];
    const [gameState, setGameState] = useState<GameState | null>(null);
    const [phase, setPhase] = useState<GamePhase>('setup');
    const [feedbackResult, setFeedbackResult] = useState<{ correct: boolean; answer: number; displayAnswer?: string } | null>(null);
    const [isNewHighScore, setIsNewHighScore] = useState(false);
    const [previousHighScore, setPreviousHighScore] = useState(0);

    // Load high score from localStorage after mount to avoid hydration mismatch
    useEffect(() => {
        const loadHighScore = () => {
            const highScore = getHighScore('fractions', 'practice');
            setPreviousHighScore(highScore?.score || 0);
        };
        // Use requestAnimationFrame to avoid synchronous setState in effect
        const frameId = requestAnimationFrame(loadHighScore);
        return () => cancelAnimationFrame(frameId);
    }, []);

    // Setup options
    const [selectedMode, setSelectedMode] = useState<GameMode>('practice');
    const [selectedDifficulty, setSelectedDifficulty] = useState<FractionDifficulty>('level1');
    const [selectedDuration, setSelectedDuration] = useState(60);

    // Update high score when mode changes
    const handleModeChange = (mode: GameMode) => {
        setSelectedMode(mode);
        const highScore = getHighScore('fractions', mode);
        setPreviousHighScore(highScore?.score || 0);
    };

    const startGame = () => {
        const duration = selectedMode === 'quiz' ? selectedDuration : 0;
        gameEngine.startGame(selectedMode, 'fractions', duration);
        gameEngine.nextProblem(undefined, undefined, selectedDifficulty);
        setGameState(gameEngine.getState());
        setPhase('playing');
    };

    const handleAnswer = (answer: number) => {
        const result = gameEngine.checkAnswer(answer);

        if (result.correct && selectedMode === 'quiz') {
            gameEngine.addTimeBonus(3); // More bonus for fractions
        }

        // Get display format for the correct answer
        const state = gameEngine.getState();
        const displayAnswer = state.currentProblem?.fractionAnswer
            ? formatFractionAnswer(state.currentProblem.fractionAnswer)
            : result.correctAnswer.toString();

        setFeedbackResult({
            correct: result.correct,
            answer: result.correctAnswer,
            displayAnswer
        });
        setGameState(gameEngine.getState());
        setPhase('feedback');
    };

    const endGame = useCallback(() => {
        const state = gameEngine.endGame();
        setGameState(state);

        const isNew = updateHighScore('fractions', state.mode, state.score, state.bestStreak, state.correctCount, state.wrongCount);
        setIsNewHighScore(isNew);
        setPhase('summary');
    }, [gameEngine]);

    const handleFeedbackComplete = useCallback(() => {
        setFeedbackResult(null);

        const state = gameEngine.getState();

        // Check if game should end
        if (state.mode === 'quiz' && state.timeRemaining !== null && state.timeRemaining <= 0) {
            endGame();
            return;
        }

        // Generate next problem
        gameEngine.nextProblem(undefined, undefined, selectedDifficulty);
        setGameState(gameEngine.getState());
        setPhase('playing');
    }, [selectedDifficulty, gameEngine, endGame]);

    const handleTick = useCallback(() => {
        const state = gameEngine.tick();
        setGameState({ ...state });

        if (state.timeRemaining !== null && state.timeRemaining <= 0) {
            endGame();
        }
    }, [gameEngine, endGame]);

    const handlePlayAgain = () => {
        setPhase('setup');
        setGameState(null);
        setIsNewHighScore(false);
        const highScore = getHighScore('fractions', selectedMode);
        setPreviousHighScore(highScore?.score || 0);
    };

    const difficultyLabels: Record<FractionDifficulty, { title: string; description: string }> = {
        level1: { title: t('fractionDifficulty.level1.title'), description: t('fractionDifficulty.level1.description') },
        level2: { title: t('fractionDifficulty.level2.title'), description: t('fractionDifficulty.level2.description') },
        level3: { title: t('fractionDifficulty.level3.title'), description: t('fractionDifficulty.level3.description') },
        level4: { title: t('fractionDifficulty.level4.title'), description: t('fractionDifficulty.level4.description') },
    };

    // Setup screen
    if (phase === 'setup') {
        return (
            <GameShell title={t('gameTitle.fractions')} breadcrumbItems={breadcrumbItems}>
                <div className="flex-1 flex items-center justify-center p-4">
                    <div className="w-full max-w-md">
                        {/* Mode Selection */}
                        <div className="mb-8">
                            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                                <Settings className="w-5 h-5" />
                                {t('setup.gameMode')}
                            </h2>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={() => handleModeChange('practice')}
                                    aria-pressed={selectedMode === 'practice'}
                                    className={`p-4 rounded-xl border-2 transition ${
                                        selectedMode === 'practice'
                                            ? 'border-green-500 bg-green-500/20'
                                            : 'border-slate-600 bg-slate-800/50 hover:border-slate-500'
                                    }`}
                                >
                                    <Zap className={`w-6 h-6 mx-auto mb-2 ${selectedMode === 'practice' ? 'text-green-400' : 'text-slate-400'}`} />
                                    <span className="font-bold">{t('setup.freePractice')}</span>
                                    <p className="text-xs text-slate-400 mt-1">{t('setup.noTimeLimit')}</p>
                                </button>
                                <button
                                    onClick={() => handleModeChange('quiz')}
                                    aria-pressed={selectedMode === 'quiz'}
                                    className={`p-4 rounded-xl border-2 transition ${
                                        selectedMode === 'quiz'
                                            ? 'border-orange-500 bg-orange-500/20'
                                            : 'border-slate-600 bg-slate-800/50 hover:border-slate-500'
                                    }`}
                                >
                                    <Clock className={`w-6 h-6 mx-auto mb-2 ${selectedMode === 'quiz' ? 'text-orange-400' : 'text-slate-400'}`} />
                                    <span className="font-bold">{t('setup.quiz')}</span>
                                    <p className="text-xs text-slate-400 mt-1">{t('setup.againstClock')}</p>
                                </button>
                            </div>
                        </div>

                        {/* Quiz Duration */}
                        {selectedMode === 'quiz' && (
                            <div className="mb-8">
                                <h2 className="text-lg font-bold mb-4">{t('setup.quizDuration')}</h2>
                                <div className="grid grid-cols-3 gap-3">
                                    {[60, 90, 120].map((duration) => (
                                        <button
                                            key={duration}
                                            onClick={() => setSelectedDuration(duration)}
                                            aria-pressed={selectedDuration === duration}
                                            className={`p-3 rounded-xl border-2 transition ${
                                                selectedDuration === duration
                                                    ? 'border-orange-500 bg-orange-500/20'
                                                    : 'border-slate-600 bg-slate-800/50 hover:border-slate-500'
                                            }`}
                                        >
                                            <span className="font-bold">{t('setup.seconds', { duration })}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Difficulty Selection */}
                        <div className="mb-8">
                            <h2 className="text-lg font-bold mb-4">{t('setup.difficulty')}</h2>
                            <div className="grid grid-cols-2 gap-3">
                                {(Object.keys(difficultyLabels) as FractionDifficulty[]).map((level) => (
                                    <button
                                        key={level}
                                        onClick={() => setSelectedDifficulty(level)}
                                        aria-pressed={selectedDifficulty === level}
                                        className={`p-3 rounded-xl border-2 transition text-right ${
                                            selectedDifficulty === level
                                                ? 'border-purple-500 bg-purple-500/20'
                                                : 'border-slate-600 bg-slate-800/50 hover:border-slate-500'
                                        }`}
                                    >
                                        <span className="font-bold block">{difficultyLabels[level].title}</span>
                                        <span className="text-xs text-slate-400">{difficultyLabels[level].description}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* High Score Display */}
                        {previousHighScore > 0 && (
                            <div className="mb-6 text-center">
                                <span className="text-slate-400">{t('setup.previousHighScore')} </span>
                                <span className="text-yellow-400 font-bold">{previousHighScore}</span>
                            </div>
                        )}

                        {/* Start Button */}
                        <button
                            onClick={startGame}
                            className="w-full py-4 px-6 bg-gradient-to-r from-purple-500 to-violet-600 text-white font-bold text-xl rounded-xl hover:from-purple-600 hover:to-violet-700 transition flex items-center justify-center gap-2"
                        >
                            <Play className="w-6 h-6" />
                            <span>{t('setup.startPlaying')}</span>
                        </button>
                    </div>
                </div>
            </GameShell>
        );
    }

    // Game screen
    if (gameState && (phase === 'playing' || phase === 'feedback')) {
        return (
            <GameShell
                title={t('gameTitle.fractions')}
                breadcrumbItems={breadcrumbItems}
                topBar={
                    gameState.mode === 'quiz' && gameState.timeRemaining !== null ? (
                        <Timer
                            timeRemaining={gameState.timeRemaining}
                            onTick={handleTick}
                            isActive={phase === 'playing'}
                        />
                    ) : undefined
                }
                onExit={handlePlayAgain}
            >
                <div className="flex-1 flex flex-col">
                    {/* Score Display */}
                    <ScoreDisplay
                        score={gameState.score}
                        streak={gameState.streak}
                        correctCount={gameState.correctCount}
                        wrongCount={gameState.wrongCount}
                    />

                    {/* Problem */}
                    <div className="flex-1 flex flex-col justify-center px-4">
                        {gameState.currentProblem && (
                            <ProblemDisplay problem={gameState.currentProblem} />
                        )}

                        {/* Answer Input */}
                        <div className="mt-4 md:mt-8">
                            <AnswerInput
                                onSubmit={handleAnswer}
                                disabled={phase === 'feedback'}
                                showFractionInput={true}
                            />
                        </div>
                    </div>

                    {/* End button for practice mode */}
                    {gameState.mode === 'practice' && (
                        <div className="p-4 text-center">
                            <button
                                onClick={endGame}
                                className="text-slate-400 hover:text-white transition text-sm"
                            >
                                {t('setup.endGame')}
                            </button>
                        </div>
                    )}
                </div>

                {/* Feedback overlay */}
                <Feedback
                    correct={feedbackResult?.correct ?? null}
                    correctAnswer={feedbackResult?.displayAnswer}
                    onComplete={handleFeedbackComplete}
                />
            </GameShell>
        );
    }

    // Summary screen
    if (phase === 'summary' && gameState) {
        return (
            <GameShell title={t('gameTitle.fractions')} breadcrumbItems={breadcrumbItems}>
                <GameSummary
                    score={gameState.score}
                    correctCount={gameState.correctCount}
                    wrongCount={gameState.wrongCount}
                    bestStreak={gameState.bestStreak}
                    isNewHighScore={isNewHighScore}
                    previousHighScore={previousHighScore}
                    onPlayAgain={handlePlayAgain}
                />
            </GameShell>
        );
    }

    return null;
}
