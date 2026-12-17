import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { liveResults as playedResults, liveScores } from '../data/liveResults';
import { apPoll } from '../data/apPoll';
import { cfpPoll } from '../data/cfpPoll';

const DISPLAY_FONT = "'Anton', sans-serif";
const CONDENSED_FONT = "'Barlow Condensed', sans-serif";
const ACCENT = '#8b5cf6';

const CONF_ORDER = [
  'SEC', 'Big Ten', 'ACC', 'Big 12', 'Pac-12',
  'American', 'Mountain West', 'Sun Belt', 'MAC', 'CUSA', 'Independent',
];

const CFBD_TO_APP_ID = {
  'ole miss': 'miss',
  'mississippi': 'miss',
  'southern california': 'usc',
  'louisiana state': 'lsu',
  'brigham young': 'byu',
  'southern methodist': 'smu',
  'texas christian': 'tcu',
  'central florida': 'ucf',
  'connecticut': 'uconn',
  'pittsburgh': 'pitt',
  'appalachian state': 'app',
  'app state': 'app',
  'miami (fl)': 'mia',
};

function findAppTeam(school, teams) {
  if (!school) return null;
  const lower = school.toLowerCase();
  const aliasId = CFBD_TO_APP_ID[lower];
  if (aliasId) return teams.find(t => t.id === aliasId) || null;
  return teams.find(t => t.name.toLowerCase() === lower) || null;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function grade(pct) {
  if (pct >= 0.9) return { letter: 'A', color: '#10b981', label: 'Logo Expert' };
  if (pct >= 0.75) return { letter: 'B', color: '#25bee8', label: 'Sharp Eye' };
  if (pct >= 0.6) return { letter: 'C', color: '#f5ce42', label: 'Getting There' };
  if (pct >= 0.45) return { letter: 'D', color: '#f97316', label: 'Needs Work' };
  return { letter: 'F', color: '#e63946', label: 'Back to Basics' };
}

function normalize(str) {
  return str.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
}

function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = a[i-1] === b[j-1] ? dp[i-1][j-1] : 1 + Math.min(dp[i-1][j], dp[i][j-1], dp[i-1][j-1]);
  return dp[m][n];
}

function isCloseEnough(typed, correct) {
  const a = normalize(typed), b = normalize(correct);
  if (a === b) return true;
  const dist = levenshtein(a, b);
  const threshold = b.length <= 5 ? 1 : b.length <= 10 ? 2 : 3;
  return dist <= threshold;
}

// ── Question builders ────────────────────────────────────────────────────────

function buildQuestions(pool, scopedPool, count) {
  return shuffle(scopedPool).slice(0, count).map(correct => {
    const sameConf = pool.filter(t => t.id !== correct.id && t.conf === correct.conf);
    const other = pool.filter(t => t.id !== correct.id && t.conf !== correct.conf);
    const wrongs = shuffle([...sameConf, ...other]).slice(0, 3);
    return { type: 'logo', correct, options: shuffle([correct, ...wrongs]) };
  });
}

function buildBlindQuestions(pool, scopedPool, count, teamStats) {
  return shuffle(scopedPool).slice(0, count).map(correct => {
    const stats = teamStats[correct.id] || { wins: 0, losses: 0, winGames: [], lossGames: [] };
    const notableWins = [...stats.winGames]
      .sort((a, b) => (teamStats[b.oppId]?.wins || 0) - (teamStats[a.oppId]?.wins || 0))
      .slice(0, 3)
      .map(g => ({ name: g.oppName, record: `${teamStats[g.oppId]?.wins ?? '?'}-${teamStats[g.oppId]?.losses ?? '?'}` }));
    const notableLosses = [...stats.lossGames]
      .sort((a, b) => (teamStats[b.oppId]?.wins || 0) - (teamStats[a.oppId]?.wins || 0))
      .slice(0, 2)
      .map(g => ({ name: g.oppName, record: `${teamStats[g.oppId]?.wins ?? '?'}-${teamStats[g.oppId]?.losses ?? '?'}` }));
    const resume = { wins: stats.wins, losses: stats.losses, conf: correct.conf, notableWins, notableLosses };
    const sameConf = pool.filter(t => t.id !== correct.id && t.conf === correct.conf);
    const other = pool.filter(t => t.id !== correct.id && t.conf !== correct.conf);
    const wrongs = shuffle([...sameConf, ...other]).slice(0, 3);
    return { type: 'blind', correct, options: shuffle([correct, ...wrongs]), resume };
  });
}

function buildColorQuestions(pool, scopedPool, count) {
  return shuffle(scopedPool.filter(t => t.color)).slice(0, count).map(correct => {
    const sameConf = pool.filter(t => t.id !== correct.id && t.conf === correct.conf && t.color);
    const other = pool.filter(t => t.id !== correct.id && t.conf !== correct.conf && t.color);
    const wrongs = shuffle([...sameConf, ...other]).slice(0, 3);
    return { type: 'color', correct, options: shuffle([correct, ...wrongs]) };
  });
}

function buildDropoutQuestions(pool, scopedPool, count) {
  const byConf = {};
  scopedPool.forEach(t => { (byConf[t.conf] = byConf[t.conf] || []).push(t); });
  const eligibleConfs = Object.keys(byConf).filter(c => byConf[c].length >= 3);
  if (eligibleConfs.length === 0) return [];

  const allByConf = {};
  pool.forEach(t => { (allByConf[t.conf] = allByConf[t.conf] || []).push(t); });

  const questions = [];
  let attempts = 0;
  while (questions.length < count && attempts < count * 6) {
    attempts++;
    const mainConf = eligibleConfs[Math.floor(Math.random() * eligibleConfs.length)];
    const otherScoped = eligibleConfs.filter(c => c !== mainConf);
    const otherAny = Object.keys(allByConf).filter(c => c !== mainConf && allByConf[c].length > 0);
    const outlierConfs = otherScoped.length > 0 ? otherScoped : otherAny;
    if (outlierConfs.length === 0) continue;
    const threeTeams = shuffle(byConf[mainConf]).slice(0, 3);
    const outlierConf = outlierConfs[Math.floor(Math.random() * outlierConfs.length)];
    const outlierSource = otherScoped.length > 0 ? byConf[outlierConf] : allByConf[outlierConf];
    const outlier = shuffle(outlierSource)[0];
    questions.push({ type: 'dropout', correct: outlier, options: shuffle([...threeTeams, outlier]), sameConf: mainConf });
  }
  return questions;
}

function buildScoreQuestions(schedule, teamsById, scopedPool, count) {
  const scopedIds = new Set(scopedPool.map(t => t.id));
  const eligible = shuffle(schedule.filter(g => {
    const sc = liveScores[g.id];
    const winner = playedResults[g.id];
    if (!sc || !winner) return false;
    const ht = teamsById[g.home], at = teamsById[g.away];
    return ht && at && ht.conf !== 'FCS/Other' && at.conf !== 'FCS/Other'
      && !ht.id.startsWith('x_') && !at.id.startsWith('x_')
      && scopedIds.has(ht.id) && scopedIds.has(at.id);
  })).slice(0, count);

  return eligible.map(game => {
    const { home: hScore, away: aScore } = liveScores[game.id];
    const ht = teamsById[game.home], at = teamsById[game.away];
    const correctLabel = `${ht.name} ${hScore} – ${at.name} ${aScore}`;
    const wrongs = [
      `${ht.name} ${hScore + 7} – ${at.name} ${aScore}`,
      `${ht.name} ${hScore} – ${at.name} ${aScore + 7}`,
      `${ht.name} ${aScore} – ${at.name} ${hScore}`,
    ];
    const unique = [...new Set(wrongs)].filter(l => l !== correctLabel);
    while (unique.length < 3) unique.push(`${ht.name} ${hScore + 14} – ${at.name} ${aScore + 7}`);
    return { type: 'score', homeTeam: ht, awayTeam: at, correctLabel, options: shuffle([correctLabel, ...unique.slice(0, 3)]) };
  });
}

function buildDuelQuestions(rankedTeams, count) {
  if (rankedTeams.length < 2) return [];
  const questions = [];
  const usedPairs = new Set();
  let attempts = 0;
  while (questions.length < count && attempts < count * 10) {
    attempts++;
    const [a, b] = shuffle(rankedTeams);
    const key = [a.team.id, b.team.id].sort().join('-');
    if (usedPairs.has(key)) continue;
    usedPairs.add(key);
    questions.push({ type: 'duel', teamA: a, teamB: b, correct: (a.rank < b.rank ? a : b).team });
  }
  return questions;
}

function buildWinRankQuestions(pool, scopedPool, count, teamStats) {
  const eligible = scopedPool.filter(t => teamStats[t.id] !== undefined);
  if (eligible.length < 3) return [];
  const questions = [];
  let attempts = 0;
  while (questions.length < count && attempts < count * 10) {
    attempts++;
    const trio = shuffle(eligible).slice(0, 3);
    const sorted = [...trio].sort((a, b) => {
      const wa = teamStats[a.id]?.wins || 0, wb = teamStats[b.id]?.wins || 0;
      if (wb !== wa) return wb - wa;
      return (teamStats[a.id]?.losses || 0) - (teamStats[b.id]?.losses || 0);
    });
    const wins = sorted.map(t => teamStats[t.id]?.wins || 0);
    if (wins[0] === wins[1] || wins[1] === wins[2]) continue;
    questions.push({
      type: 'winrank',
      teams: shuffle([...trio]),
      correctOrder: sorted.map(t => ({
        team: t,
        wins: teamStats[t.id]?.wins || 0,
        losses: teamStats[t.id]?.losses || 0,
      })),
    });
  }
  return questions;
}

function buildH2HQuestions(schedule, teamsById, scopedPool, count) {
  const scopedIds = new Set(scopedPool.map(t => t.id));
  const eligible = shuffle(schedule.filter(g => {
    const winner = playedResults[g.id];
    if (!winner) return false;
    const ht = teamsById[g.home], at = teamsById[g.away];
    return ht && at && ht.conf !== 'FCS/Other' && at.conf !== 'FCS/Other'
      && !ht.id.startsWith('x_') && !at.id.startsWith('x_')
      && scopedIds.has(ht.id) && scopedIds.has(at.id);
  })).slice(0, count);
  return eligible.map(game => ({
    type: 'h2h',
    homeTeam: teamsById[game.home],
    awayTeam: teamsById[game.away],
    correct: teamsById[playedResults[game.id]],
    score: liveScores[game.id] || null,
  }));
}

// ── Component ────────────────────────────────────────────────────────────────

export default function LogoQuiz({ teams, schedule = [], results = {} }) {
  const [phase, setPhase] = useState('config');
  const [selectedConfs, setSelectedConfs] = useState(new Set());
  const [quizMode, setQuizMode] = useState(null);
  const [colorSubMode, setColorSubMode] = useState(null); // 'mc' | 'type'
  const [countChoice, setCountChoice] = useState(10);
  const [questions, setQuestions] = useState([]);
  const [qIndex, setQIndex] = useState(0);
  const [answered, setAnswered] = useState(null);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState([]);
  const [typedValue, setTypedValue] = useState('');
  const [typeStatus, setTypeStatus] = useState(null);
  const [rankPicks, setRankPicks] = useState([]);
  const inputRef = useRef(null);

  const pool = useMemo(() =>
    teams.filter(t => t.conf !== 'FCS/Other' && !t.id.startsWith('x_') && t.logo),
    [teams]
  );

  const teamsById = useMemo(() => Object.fromEntries(teams.map(t => [t.id, t])), [teams]);

  const teamStats = useMemo(() => {
    const stats = {};
    pool.forEach(t => { stats[t.id] = { wins: 0, losses: 0, winGames: [], lossGames: [] }; });
    schedule.forEach(game => {
      const winnerId = playedResults[game.id];
      if (!winnerId) return;
      const loserId = winnerId === game.home ? game.away : game.home;
      const oppWinner = teamsById[loserId];
      const oppLoser = teamsById[winnerId];
      if (stats[winnerId] && oppWinner && oppWinner.conf !== 'FCS/Other') {
        stats[winnerId].wins++;
        stats[winnerId].winGames.push({ oppId: loserId, oppName: oppWinner.name });
      } else if (stats[winnerId]) {
        stats[winnerId].wins++;
      }
      if (stats[loserId] && oppLoser && oppLoser.conf !== 'FCS/Other') {
        stats[loserId].losses++;
        stats[loserId].lossGames.push({ oppId: winnerId, oppName: oppLoser.name });
      } else if (stats[loserId]) {
        stats[loserId].losses++;
      }
    });
    return stats;
  }, [pool, schedule, teamsById]);

  const rankedTeams = useMemo(() => {
    const activePoll = cfpPoll.isLoaded ? cfpPoll : apPoll.isLoaded ? apPoll : null;
    if (!activePoll) return [];
    return activePoll.rankings
      .filter(r => r.rank <= 25)
      .map(r => {
        const appTeam = findAppTeam(r.school, teams);
        return appTeam ? { rank: r.rank, team: appTeam } : null;
      })
      .filter(Boolean);
  }, [teams]);

  const availableConfs = useMemo(() => {
    const counts = {};
    pool.forEach(t => { counts[t.conf] = (counts[t.conf] || 0) + 1; });
    return CONF_ORDER.filter(c => (counts[c] || 0) >= 4);
  }, [pool]);

  const toggleConf = useCallback((key) => {
    setSelectedConfs(prev => {
      const next = new Set(prev);
      if (key === 'all') {
        if (next.has('all')) next.delete('all');
        else { next.clear(); next.add('all'); }
      } else {
        next.delete('all');
        if (next.has(key)) next.delete(key);
        else next.add(key);
      }
      return next;
    });
  }, []);

  const scopedPool = useMemo(() => {
    if (selectedConfs.has('all')) return pool;
    if (selectedConfs.size === 0) return [];
    return pool.filter(t => selectedConfs.has(t.conf));
  }, [selectedConfs, pool]);

  // Only 'duel' skips pool selection — all other modes need a conference pool
  const needsPool = quizMode !== 'duel';

  const countOptions = useMemo(() => {
    let total;
    if (quizMode === 'duel') {
      const n = rankedTeams.length;
      total = Math.min(25, n > 1 ? Math.floor(n * (n - 1) / 2) : 0);
    } else if (quizMode === 'score' || quizMode === 'h2h') {
      const scopedIds = new Set(scopedPool.map(t => t.id));
      total = schedule.filter(g => {
        const winner = playedResults[g.id];
        if (!winner) return false;
        const ht = teamsById[g.home], at = teamsById[g.away];
        if (!ht || !at || ht.conf === 'FCS/Other' || at.conf === 'FCS/Other') return false;
        if (ht.id.startsWith('x_') || at.id.startsWith('x_')) return false;
        if (!scopedIds.has(ht.id) || !scopedIds.has(at.id)) return false;
        return quizMode === 'score' ? !!liveScores[g.id] : true;
      }).length;
    } else {
      total = scopedPool.length;
    }
    const opts = [10, 20].filter(n => n < total);
    if (total > 0) opts.push(total);
    return [...new Set(opts)];
  }, [quizMode, scopedPool, rankedTeams.length, schedule, teamsById]);

  const maxQuestions = countOptions.length > 0 ? countOptions[countOptions.length - 1] : 0;

  // Reset count if larger than available questions
  useEffect(() => {
    if (maxQuestions > 0 && countChoice > maxQuestions) setCountChoice(Math.min(10, maxQuestions));
  }, [maxQuestions, countChoice]);

  // Reset count + colorSubMode when mode changes
  useEffect(() => { setCountChoice(10); }, [quizMode]);
  useEffect(() => { if (quizMode !== 'color') setColorSubMode(null); }, [quizMode]);

  const hasScope = selectedConfs.size > 0;
  const canStart = !!quizMode && (!needsPool || hasScope) && (quizMode !== 'color' || !!colorSubMode);

  const scopeLabel = useMemo(() => {
    if (quizMode === 'duel') return 'CFP / AP Poll';
    if (selectedConfs.has('all')) return 'All FBS Teams';
    if (selectedConfs.size === 0) return '';
    if (selectedConfs.size <= 3) return [...selectedConfs].join(' + ');
    return `${selectedConfs.size} Conferences`;
  }, [selectedConfs, quizMode]);

  const modeName = {
    mc: 'Multiple Choice', type: 'Type It', blind: 'Blind Resume',
    color: colorSubMode === 'type' ? 'Color Match (Type)' : 'Color Match',
    dropout: 'Conference Dropout', score: 'Score Blitz', duel: 'Rankings Duel',
    winrank: 'Win Rank', h2h: 'Head to Head',
  }[quizMode];

  const startQuiz = useCallback(() => {
    if (!canStart) return;
    let qs;
    if (quizMode === 'mc' || quizMode === 'type') {
      qs = buildQuestions(pool, scopedPool, countChoice);
    } else if (quizMode === 'blind') {
      qs = buildBlindQuestions(pool, scopedPool, countChoice, teamStats);
    } else if (quizMode === 'color') {
      qs = buildColorQuestions(pool, scopedPool, countChoice);
    } else if (quizMode === 'dropout') {
      qs = buildDropoutQuestions(pool, scopedPool, countChoice);
    } else if (quizMode === 'score') {
      qs = buildScoreQuestions(schedule, teamsById, scopedPool, countChoice);
    } else if (quizMode === 'duel') {
      qs = buildDuelQuestions(rankedTeams, countChoice);
    } else if (quizMode === 'winrank') {
      qs = buildWinRankQuestions(pool, scopedPool, countChoice, teamStats);
    } else if (quizMode === 'h2h') {
      qs = buildH2HQuestions(schedule, teamsById, scopedPool, countChoice);
    } else {
      qs = [];
    }
    if (!qs || qs.length === 0) return;
    setQuestions(qs);
    setQIndex(0);
    setScore(0);
    setMissed([]);
    setAnswered(null);
    setTypedValue('');
    setTypeStatus(null);
    setRankPicks([]);
    setPhase('quiz');
  }, [canStart, quizMode, countChoice, pool, scopedPool, teamStats, schedule, teamsById, rankedTeams]);

  const advance = useCallback((isCorrect, pickedName, q) => {
    if (isCorrect) setScore(s => s + 1);
    else setMissed(m => [...m, { q, pickedName }]);
    setTimeout(() => {
      setQIndex(i => {
        const next = i + 1;
        if (next >= questions.length) setPhase('results');
        return next;
      });
      setAnswered(null);
      setTypedValue('');
      setTypeStatus(null);
      setRankPicks([]);
    }, 900);
  }, [questions.length]);

  const handleMCAnswer = useCallback((option) => {
    if (answered) return;
    const q = questions[qIndex];
    const isCorrect = option.id === q.correct.id;
    setAnswered({ correct: isCorrect, pickedId: option.id });
    advance(isCorrect, option.name, q);
  }, [answered, questions, qIndex, advance]);

  const handleScoreAnswer = useCallback((option) => {
    if (answered) return;
    const q = questions[qIndex];
    const isCorrect = option === q.correctLabel;
    setAnswered({ correct: isCorrect, pickedLabel: option });
    advance(isCorrect, option, q);
  }, [answered, questions, qIndex, advance]);

  // Used for both Rankings Duel and Head to Head (both have q.correct = winning team)
  const handleDuelAnswer = useCallback((pickedTeam) => {
    if (answered) return;
    const q = questions[qIndex];
    const isCorrect = pickedTeam.id === q.correct.id;
    setAnswered({ correct: isCorrect, pickedId: pickedTeam.id });
    advance(isCorrect, pickedTeam.name, q);
  }, [answered, questions, qIndex, advance]);

  const handleTypeChange = useCallback((e) => {
    if (typeStatus) return;
    const val = e.target.value;
    setTypedValue(val);
    const q = questions[qIndex];
    if (normalize(val) === normalize(q.correct.name)) {
      setTypeStatus('correct');
      setAnswered({ correct: true });
      advance(true, val, q);
    }
  }, [typeStatus, questions, qIndex, advance]);

  const handleTypeSubmit = useCallback((e) => {
    e.preventDefault();
    if (typeStatus || !typedValue.trim()) return;
    const q = questions[qIndex];
    const isCorrect = isCloseEnough(typedValue, q.correct.name);
    setTypeStatus(isCorrect ? 'correct' : 'wrong');
    setAnswered({ correct: isCorrect });
    advance(isCorrect, typedValue, q);
  }, [typeStatus, typedValue, questions, qIndex, advance]);

  const handleRankPick = useCallback((team) => {
    if (answered || rankPicks.includes(team.id)) return;
    const q = questions[qIndex];
    const newPicks = [...rankPicks, team.id];
    setRankPicks(newPicks);
    if (newPicks.length === 3) {
      const isCorrect = newPicks.every((id, i) => id === q.correctOrder[i].team.id);
      setAnswered({ correct: isCorrect });
      const pickStr = newPicks.map((id, i) => `${['1st','2nd','3rd'][i]}: ${q.correctOrder.find(r => r.team.id === id)?.team.name || id}`).join(', ');
      advance(isCorrect, pickStr, q);
    }
  }, [answered, rankPicks, questions, qIndex, advance]);

  const isTypeMode = quizMode === 'type' || quizMode === 'blind' || (quizMode === 'color' && colorSubMode === 'type');
  useEffect(() => {
    if (phase === 'quiz' && isTypeMode && inputRef.current) inputRef.current.focus();
  }, [phase, isTypeMode, qIndex]);

  const playAgain = useCallback(() => { startQuiz(); }, [startQuiz]);
  const changeSettings = useCallback(() => {
    setPhase('config');
    setSelectedConfs(new Set());
    setQuizMode(null);
    setColorSubMode(null);
    setAnswered(null);
    setTypedValue('');
    setTypeStatus(null);
    setRankPicks([]);
  }, []);

  // ── CONFIG ──────────────────────────────────────────────────────────────────
  if (phase === 'config') {
    const mCls = m => `cursor-pointer p-4 rounded-2xl border text-left transition-all ${quizMode === m ? 'border-transparent' : 'border-gray-200 bg-white hover:border-purple-200 hover:bg-purple-50'}`;
    const mSty = m => quizMode === m ? { backgroundColor: ACCENT } : {};
    const mT = m => `font-black uppercase tracking-tight text-sm ${quizMode === m ? 'text-white' : 'text-slate-900'}`;
    const mS = m => `text-xs mt-0.5 font-medium leading-tight ${quizMode === m ? 'text-white/70' : 'text-slate-500'}`;

    return (
      <div className="min-h-screen bg-gray-50 pb-24">
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:wght@500;600;700&display=swap');`}</style>

        <div className="bg-white border-b border-gray-200 shadow-sm px-6 py-6">
          <div className="max-w-2xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.4em] mb-4 border border-gray-200 bg-gray-50" style={{ color: ACCENT }}>
              🏈 Bonus Round
            </div>
            <h1 className="text-5xl md:text-6xl uppercase tracking-tight text-slate-900" style={{ fontFamily: DISPLAY_FONT }}>
              Logo <span style={{ color: ACCENT }}>Quiz</span>
            </h1>
            <p className="text-slate-500 font-medium mt-3">Think you know every helmet in college football? Pick your settings and find out.</p>
          </div>
        </div>

        <div className="max-w-2xl mx-auto px-6 mt-8 space-y-6">

          {/* Step 1: Mode (always shown first) */}
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8">
            <p className="text-[11px] font-black uppercase tracking-[0.3em] mb-1" style={{ fontFamily: CONDENSED_FONT, color: ACCENT }}>Step 1</p>
            <p className="font-black text-slate-900 uppercase tracking-tight text-lg mb-4">Quiz Mode</p>
            <div className="grid grid-cols-3 gap-2.5">
              <button onClick={() => setQuizMode('mc')} className={mCls('mc')} style={mSty('mc')}>
                <p className="text-xl mb-1.5">🔘</p>
                <p className={mT('mc')}>Multiple Choice</p>
                <p className={mS('mc')}>Pick from 4 names</p>
              </button>
              <button onClick={() => setQuizMode('type')} className={mCls('type')} style={mSty('type')}>
                <p className="text-xl mb-1.5">⌨️</p>
                <p className={mT('type')}>Type It</p>
                <p className={mS('type')}>Type the team name</p>
              </button>
              <button onClick={() => setQuizMode('blind')} className={mCls('blind')} style={mSty('blind')}>
                <p className="text-xl mb-1.5">📋</p>
                <p className={mT('blind')}>Blind Resume</p>
                <p className={mS('blind')}>Guess from record</p>
              </button>
              <button onClick={() => setQuizMode('color')} className={mCls('color')} style={mSty('color')}>
                <p className="text-xl mb-1.5">🎨</p>
                <p className={mT('color')}>Color Match</p>
                <p className={mS('color')}>See a color, name the team</p>
              </button>
              <button onClick={() => setQuizMode('dropout')} className={mCls('dropout')} style={mSty('dropout')}>
                <p className="text-xl mb-1.5">🚪</p>
                <p className={mT('dropout')}>Conf. Dropout</p>
                <p className={mS('dropout')}>Which team doesn't belong?</p>
              </button>
              <button onClick={() => setQuizMode('score')} className={mCls('score')} style={mSty('score')}>
                <p className="text-xl mb-1.5">🏈</p>
                <p className={mT('score')}>Score Blitz</p>
                <p className={mS('score')}>Pick the real final score</p>
              </button>
              <button onClick={() => setQuizMode('duel')} className={mCls('duel')} style={mSty('duel')}>
                <p className="text-xl mb-1.5">📊</p>
                <p className={mT('duel')}>Rankings Duel</p>
                <p className={mS('duel')}>Which team ranks higher?</p>
              </button>
              <button onClick={() => setQuizMode('winrank')} className={mCls('winrank')} style={mSty('winrank')}>
                <p className="text-xl mb-1.5">🏆</p>
                <p className={mT('winrank')}>Win Rank</p>
                <p className={mS('winrank')}>Rank 3 teams by wins</p>
              </button>
              <button onClick={() => setQuizMode('h2h')} className={mCls('h2h')} style={mSty('h2h')}>
                <p className="text-xl mb-1.5">⚔️</p>
                <p className={mT('h2h')}>Head to Head</p>
                <p className={mS('h2h')}>Pick the matchup winner</p>
              </button>
            </div>

            {/* Color sub-mode toggle */}
            {quizMode === 'color' && (
              <div className="mt-5 pt-4 border-t border-gray-100">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2.5" style={{ fontFamily: CONDENSED_FONT }}>Answer style</p>
                <div className="flex gap-2">
                  {['mc', 'type'].map(sub => (
                    <button
                      key={sub}
                      onClick={() => setColorSubMode(sub)}
                      className={`cursor-pointer px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all border ${
                        colorSubMode === sub ? 'text-white border-transparent shadow-md' : 'text-slate-500 border-gray-200 hover:border-purple-300 hover:bg-purple-50 bg-white'
                      }`}
                      style={colorSubMode === sub ? { backgroundColor: ACCENT } : {}}
                    >
                      {sub === 'mc' ? '🔘 Multiple Choice' : '⌨️ Type It'}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Pool (all modes except duel) */}
          {quizMode && needsPool && (
            <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8">
              <p className="text-[11px] font-black uppercase tracking-[0.3em] mb-1" style={{ fontFamily: CONDENSED_FONT, color: ACCENT }}>Step 2</p>
              <p className="font-black text-slate-900 uppercase tracking-tight text-lg mb-1">Choose Your Pool</p>
              <p className="text-slate-400 text-xs font-medium mb-4">Pick one or more conferences</p>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => toggleConf('all')}
                  className={`cursor-pointer px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all border ${
                    selectedConfs.has('all') ? 'text-white shadow-md border-transparent' : 'text-slate-500 border-gray-200 hover:border-purple-300 hover:bg-purple-50 bg-white'
                  }`}
                  style={selectedConfs.has('all') ? { backgroundColor: ACCENT } : {}}
                >
                  All FBS ({pool.length})
                </button>
                {availableConfs.map(conf => (
                  <button
                    key={conf}
                    onClick={() => toggleConf(conf)}
                    className={`cursor-pointer px-4 py-2 rounded-full text-xs font-black uppercase tracking-widest transition-all border ${
                      selectedConfs.has(conf) ? 'text-white shadow-md border-transparent' : 'text-slate-500 border-gray-200 hover:border-purple-300 hover:bg-purple-50 bg-white'
                    }`}
                    style={selectedConfs.has(conf) ? { backgroundColor: ACCENT } : {}}
                  >
                    {conf} ({pool.filter(t => t.conf === conf).length})
                  </button>
                ))}
              </div>
              {selectedConfs.size > 0 && !selectedConfs.has('all') && (
                <p className="mt-3 text-[10px] font-black uppercase tracking-widest text-slate-400">
                  {scopedPool.length} teams selected
                </p>
              )}
            </div>
          )}

          {/* Step 3 (or Step 2 for duel): Count */}
          {canStart && (
            <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8">
              <p className="text-[11px] font-black uppercase tracking-[0.3em] mb-1" style={{ fontFamily: CONDENSED_FONT, color: ACCENT }}>
                {needsPool ? 'Step 3' : 'Step 2'}
              </p>
              <p className="font-black text-slate-900 uppercase tracking-tight text-lg mb-4">How Many Questions?</p>
              <div className="flex flex-wrap gap-3">
                {countOptions.map(n => (
                  <button
                    key={n}
                    onClick={() => setCountChoice(n)}
                    className={`cursor-pointer px-6 py-3 rounded-2xl text-sm font-black uppercase tracking-widest transition-all border ${
                      countChoice === n ? 'text-white shadow-md border-transparent' : 'text-slate-500 border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                    style={countChoice === n ? { backgroundColor: ACCENT } : {}}
                  >
                    {n === maxQuestions ? `All ${n}` : n}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={startQuiz}
            disabled={!canStart}
            className={`w-full py-4 rounded-2xl font-black uppercase tracking-widest text-sm transition-all ${
              canStart ? 'text-white shadow-md hover:opacity-90 hover:scale-[1.01] cursor-pointer' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
            style={canStart ? { backgroundColor: ACCENT } : {}}
          >
            {canStart ? 'Start Quiz →' : 'Complete all steps to begin'}
          </button>

          <div className="text-center">
            <Link to="/" className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors">← Back to Home</Link>
          </div>
        </div>
      </div>
    );
  }

  // ── QUIZ ─────────────────────────────────────────────────────────────────────
  if (phase === 'quiz' && questions.length > 0) {
    const q = questions[qIndex] || questions[questions.length - 1];
    const progress = (qIndex / questions.length) * 100;

    // MC buttons for logo/color modes (team-object options)
    const renderMCButtons = () => (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {q.options.map(option => {
          const isCorrect = option.id === q.correct.id;
          const isSelected = answered?.pickedId === option.id;
          const hasAnswered = !!answered;
          let cls = 'bg-white border-gray-200 text-slate-900 hover:border-purple-300 hover:bg-purple-50';
          let sty = {};
          if (hasAnswered) {
            if (isCorrect) { cls = 'border-transparent text-white'; sty = { backgroundColor: '#10b981' }; }
            else if (isSelected) { cls = 'border-transparent text-white'; sty = { backgroundColor: '#e63946' }; }
            else { cls = 'bg-gray-50 border-gray-100 text-slate-400'; }
          }
          return (
            <button key={option.id} onClick={() => handleMCAnswer(option)} disabled={hasAnswered}
              className={`cursor-pointer border rounded-2xl px-5 py-4 font-black uppercase tracking-tight text-sm text-left transition-all shadow-sm ${cls}`}
              style={sty}>
              {option.name}
            </button>
          );
        })}
      </div>
    );

    // Shared type input for logo/color/blind type modes
    const renderTypeInput = () => (
      <form onSubmit={handleTypeSubmit} className="space-y-3">
        <div className={`bg-white rounded-2xl border-2 shadow-sm overflow-hidden transition-colors ${
          typeStatus === 'correct' ? 'border-emerald-400' : typeStatus === 'wrong' ? 'border-red-400' : 'border-gray-200 focus-within:border-purple-400'
        }`}>
          <input ref={inputRef} type="text" value={typedValue} onChange={handleTypeChange} disabled={!!typeStatus}
            placeholder="Type the team name..."
            className="w-full px-5 py-4 font-black uppercase tracking-tight text-slate-900 outline-none bg-transparent text-sm placeholder:text-slate-300 placeholder:font-medium placeholder:normal-case placeholder:tracking-normal"
            autoComplete="off" autoCorrect="off" spellCheck={false} />
        </div>
        {typeStatus === 'correct' && <p className="text-center text-xs font-black uppercase tracking-widest text-emerald-600">✓ Correct!</p>}
        {typeStatus === 'wrong' && <p className="text-center text-xs font-black uppercase tracking-widest text-red-500">✗ It was {q.correct.name}</p>}
        {!typeStatus && (
          <button type="submit" disabled={!typedValue.trim()}
            className={`w-full py-3 rounded-2xl font-black uppercase tracking-widest text-sm transition-all ${
              typedValue.trim() ? 'text-white cursor-pointer hover:opacity-90' : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
            style={typedValue.trim() ? { backgroundColor: ACCENT } : {}}>
            Submit Answer
          </button>
        )}
      </form>
    );

    return (
      <div className="min-h-screen bg-gray-50 pb-24">
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:wght@500;600;700&display=swap');`}</style>

        <div className="bg-white border-b border-gray-200 shadow-sm px-6 py-4">
          <div className="max-w-2xl mx-auto flex items-center gap-4">
            <span className="text-[11px] font-black uppercase tracking-[0.3em] text-slate-500 shrink-0" style={{ fontFamily: CONDENSED_FONT }}>
              {qIndex + 1} / {questions.length}
            </span>
            <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progress}%`, backgroundColor: ACCENT }} />
            </div>
            <span className="text-[11px] font-black uppercase tracking-[0.3em] tabular-nums shrink-0" style={{ color: ACCENT }}>
              {score} pts
            </span>
          </div>
        </div>

        <div className="max-w-2xl mx-auto px-6 mt-8 space-y-5">

          {/* ── Logo (mc / type) ── */}
          {(quizMode === 'mc' || quizMode === 'type') && (
            <>
              <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-10 flex items-center justify-center">
                <img key={q.correct.id} src={q.correct.logo} alt="Which team?"
                  className="w-32 h-32 md:w-44 md:h-44 object-contain drop-shadow-xl"
                  onError={e => { e.target.src = '/favicon.ico'; }} />
              </div>
              <p className="text-center text-[11px] font-black uppercase tracking-[0.3em] text-slate-400" style={{ fontFamily: CONDENSED_FONT }}>
                Which team is this?
              </p>
            </>
          )}

          {/* ── Color Match ── */}
          {quizMode === 'color' && (
            <>
              <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-10 flex items-center justify-center">
                <div key={q.correct.id} className="w-40 h-40 md:w-52 md:h-52 rounded-3xl shadow-xl" style={{ backgroundColor: q.correct.color }} />
              </div>
              <p className="text-center text-[11px] font-black uppercase tracking-[0.3em] text-slate-400" style={{ fontFamily: CONDENSED_FONT }}>
                Which team's color is this?
              </p>
            </>
          )}

          {/* ── Blind Resume ── */}
          {quizMode === 'blind' && q.resume && (
            <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-1" style={{ fontFamily: CONDENSED_FONT }}>Mystery Team</p>
                  <p className="text-5xl font-black text-slate-900 tabular-nums" style={{ fontFamily: DISPLAY_FONT }}>{q.resume.wins}–{q.resume.losses}</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-1" style={{ fontFamily: CONDENSED_FONT }}>Conference</p>
                  <span className="inline-block px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-widest text-white" style={{ backgroundColor: ACCENT }}>
                    {q.resume.conf}
                  </span>
                </div>
              </div>
              {q.resume.notableWins.length > 0 && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-600 mb-2" style={{ fontFamily: CONDENSED_FONT }}>Notable Wins</p>
                  <div className="space-y-1.5">
                    {q.resume.notableWins.map((w, i) => (
                      <div key={i} className="flex items-center justify-between bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-2">
                        <span className="font-black uppercase tracking-tight text-slate-800 text-sm">Beat {w.name}</span>
                        <span className="text-xs font-black text-emerald-700 tabular-nums">{w.record}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {q.resume.notableLosses.length > 0 && (
                <div>
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-red-500 mb-2" style={{ fontFamily: CONDENSED_FONT }}>Notable Losses</p>
                  <div className="space-y-1.5">
                    {q.resume.notableLosses.map((l, i) => (
                      <div key={i} className="flex items-center justify-between bg-red-50 border border-red-100 rounded-xl px-4 py-2">
                        <span className="font-black uppercase tracking-tight text-slate-800 text-sm">Lost to {l.name}</span>
                        <span className="text-xs font-black text-red-600 tabular-nums">{l.record}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <p className="text-center text-[11px] font-black uppercase tracking-[0.3em] text-slate-400" style={{ fontFamily: CONDENSED_FONT }}>Name this team</p>
            </div>
          )}

          {/* ── MC answer buttons (mc / color-mc) ── */}
          {(quizMode === 'mc' || (quizMode === 'color' && colorSubMode === 'mc')) && renderMCButtons()}

          {/* ── Type input (type / blind / color-type) ── */}
          {isTypeMode && renderTypeInput()}

          {/* ── Conference Dropout: conf hidden until answered ── */}
          {quizMode === 'dropout' && (
            <>
              <p className="text-center text-[11px] font-black uppercase tracking-[0.3em] text-slate-400" style={{ fontFamily: CONDENSED_FONT }}>
                Which team doesn't belong?
              </p>
              <div className="grid grid-cols-2 gap-3">
                {q.options.map(option => {
                  const isCorrect = option.id === q.correct.id;
                  const isSelected = answered?.pickedId === option.id;
                  const hasAnswered = !!answered;
                  let border = 'border-gray-200 bg-white hover:border-purple-300 hover:bg-purple-50';
                  let sty = {}, textCls = 'text-slate-900', subCls = 'text-slate-400';
                  if (hasAnswered) {
                    if (isCorrect) { border = 'border-transparent'; sty = { backgroundColor: '#10b981' }; textCls = 'text-white'; subCls = 'text-white/70'; }
                    else if (isSelected) { border = 'border-transparent'; sty = { backgroundColor: '#e63946' }; textCls = 'text-white'; subCls = 'text-white/70'; }
                    else { border = 'bg-gray-50 border-gray-100'; textCls = 'text-slate-400'; subCls = 'text-slate-300'; }
                  }
                  return (
                    <button key={option.id} onClick={() => handleMCAnswer(option)} disabled={hasAnswered}
                      className={`cursor-pointer border rounded-2xl p-4 text-center transition-all shadow-sm ${border}`} style={sty}>
                      <img src={option.logo} alt={option.name} className="w-14 h-14 object-contain mx-auto mb-2"
                        onError={e => { e.target.src = '/favicon.ico'; }} />
                      <p className={`font-black uppercase tracking-tight text-xs ${textCls}`}>{option.name}</p>
                      {/* conf revealed only after answering */}
                      {hasAnswered && (
                        <p className={`text-[9px] font-black uppercase tracking-widest mt-0.5 ${subCls}`}>{option.conf}</p>
                      )}
                    </button>
                  );
                })}
              </div>
              {answered && (
                <p className="text-center text-xs font-black uppercase tracking-widest text-slate-500">
                  {q.correct.name} ({q.correct.conf}) was the odd one out
                </p>
              )}
            </>
          )}

          {/* ── Score Blitz ── */}
          {quizMode === 'score' && (
            <>
              <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 flex items-center justify-around gap-4">
                <div className="text-center flex-1">
                  <img src={q.homeTeam.logo} alt={q.homeTeam.name} className="w-20 h-20 md:w-28 md:h-28 object-contain mx-auto mb-2 drop-shadow-md"
                    onError={e => { e.target.src = '/favicon.ico'; }} />
                  <p className="font-black uppercase tracking-tight text-sm text-slate-900">{q.homeTeam.name}</p>
                </div>
                <p className="text-xl font-black text-slate-300 shrink-0" style={{ fontFamily: DISPLAY_FONT }}>VS</p>
                <div className="text-center flex-1">
                  <img src={q.awayTeam.logo} alt={q.awayTeam.name} className="w-20 h-20 md:w-28 md:h-28 object-contain mx-auto mb-2 drop-shadow-md"
                    onError={e => { e.target.src = '/favicon.ico'; }} />
                  <p className="font-black uppercase tracking-tight text-sm text-slate-900">{q.awayTeam.name}</p>
                </div>
              </div>
              <p className="text-center text-[11px] font-black uppercase tracking-[0.3em] text-slate-400" style={{ fontFamily: CONDENSED_FONT }}>
                What was the final score?
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((option, i) => {
                  const isCorrect = option === q.correctLabel;
                  const isSelected = answered?.pickedLabel === option;
                  const hasAnswered = !!answered;
                  let cls = 'bg-white border-gray-200 text-slate-900 hover:border-purple-300 hover:bg-purple-50';
                  let sty = {};
                  if (hasAnswered) {
                    if (isCorrect) { cls = 'border-transparent text-white'; sty = { backgroundColor: '#10b981' }; }
                    else if (isSelected) { cls = 'border-transparent text-white'; sty = { backgroundColor: '#e63946' }; }
                    else { cls = 'bg-gray-50 border-gray-100 text-slate-400'; }
                  }
                  return (
                    <button key={i} onClick={() => handleScoreAnswer(option)} disabled={hasAnswered}
                      className={`cursor-pointer border rounded-2xl px-5 py-4 font-black tracking-tight text-sm text-left transition-all shadow-sm ${cls}`}
                      style={sty}>
                      {option}
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* ── Rankings Duel + Head to Head (same layout) ── */}
          {(quizMode === 'duel' || quizMode === 'h2h') && (
            <>
              <p className="text-center text-[11px] font-black uppercase tracking-[0.3em] text-slate-400" style={{ fontFamily: CONDENSED_FONT }}>
                {quizMode === 'duel' ? 'Which team is ranked higher?' : 'Who won this matchup?'}
              </p>
              <div className="grid grid-cols-2 gap-4">
                {(quizMode === 'duel'
                  ? [q.teamA, q.teamB]
                  : [{ team: q.homeTeam }, { team: q.awayTeam }]
                ).map(({ team, rank }) => {
                  const isCorrect = team.id === q.correct.id;
                  const isSelected = answered?.pickedId === team.id;
                  const hasAnswered = !!answered;
                  let cls = 'bg-white border-gray-200 hover:border-purple-300 hover:bg-purple-50';
                  let sty = {}, textCls = 'text-slate-900', subCls = 'text-slate-400';
                  if (hasAnswered) {
                    if (isCorrect) { cls = 'border-transparent'; sty = { backgroundColor: '#10b981' }; textCls = 'text-white'; subCls = 'text-white/80'; }
                    else if (isSelected) { cls = 'border-transparent'; sty = { backgroundColor: '#e63946' }; textCls = 'text-white'; subCls = 'text-white/80'; }
                    else { cls = 'bg-gray-50 border-gray-100'; textCls = 'text-slate-400'; }
                  }
                  return (
                    <button key={team.id} onClick={() => handleDuelAnswer(team)} disabled={hasAnswered}
                      className={`cursor-pointer border rounded-3xl p-6 text-center transition-all shadow-sm ${cls}`} style={sty}>
                      <img src={team.logo} alt={team.name} className="w-20 h-20 object-contain mx-auto mb-3 drop-shadow-md"
                        onError={e => { e.target.src = '/favicon.ico'; }} />
                      <p className={`font-black uppercase tracking-tight text-sm ${textCls}`}>{team.name}</p>
                      {hasAnswered && rank && <p className={`text-xs font-black mt-1 ${subCls}`}>#{rank}</p>}
                    </button>
                  );
                })}
              </div>
              {answered && quizMode === 'h2h' && q.score && (
                <p className="text-center text-xs font-black uppercase tracking-widest text-slate-500">
                  Final: {q.homeTeam.name} {q.score.home} – {q.awayTeam.name} {q.score.away}
                </p>
              )}
            </>
          )}

          {/* ── Win Rank ── */}
          {quizMode === 'winrank' && (
            <>
              <p className="text-center text-[11px] font-black uppercase tracking-[0.3em] text-slate-400" style={{ fontFamily: CONDENSED_FONT }}>
                Click teams in order — most wins first
              </p>
              <div className="grid grid-cols-3 gap-3">
                {q.teams.map(team => {
                  const pickIndex = rankPicks.indexOf(team.id);
                  const hasAnswered = !!answered;
                  const correctRank = q.correctOrder.findIndex(r => r.team.id === team.id);
                  const isCorrectPick = hasAnswered && pickIndex >= 0 && pickIndex === correctRank;
                  const isWrongPick = hasAnswered && pickIndex >= 0 && pickIndex !== correctRank;
                  const notPicked = hasAnswered && pickIndex === -1;
                  const isPicked = !hasAnswered && pickIndex >= 0;

                  let cls = 'bg-white border-gray-200 hover:border-purple-300 hover:bg-purple-50';
                  let sty = {}, nameCls = 'text-slate-900', badgeCls = 'text-white/80';
                  if (isPicked) { cls = 'border-transparent'; sty = { backgroundColor: ACCENT }; nameCls = 'text-white'; }
                  else if (isCorrectPick) { cls = 'border-transparent'; sty = { backgroundColor: '#10b981' }; nameCls = 'text-white'; }
                  else if (isWrongPick) { cls = 'border-transparent'; sty = { backgroundColor: '#e63946' }; nameCls = 'text-white'; }
                  else if (notPicked) { cls = 'bg-gray-50 border-gray-100'; nameCls = 'text-slate-400'; badgeCls = 'text-slate-400'; }

                  return (
                    <button key={team.id} onClick={() => handleRankPick(team)}
                      disabled={hasAnswered || rankPicks.includes(team.id)}
                      className={`cursor-pointer border rounded-2xl p-3 text-center transition-all shadow-sm ${cls}`} style={sty}>
                      <img src={team.logo} alt={team.name} className="w-14 h-14 object-contain mx-auto mb-2"
                        onError={e => { e.target.src = '/favicon.ico'; }} />
                      <p className={`font-black uppercase tracking-tight text-[11px] leading-tight ${nameCls}`}>{team.name}</p>
                      <div className="mt-2 min-h-[2.5rem] flex flex-col items-center justify-center">
                        {!hasAnswered && pickIndex >= 0 && (
                          <span className={`text-xs font-black ${badgeCls}`}>{['1st ✓','2nd ✓','3rd ✓'][pickIndex]}</span>
                        )}
                        {!hasAnswered && pickIndex === -1 && (
                          <span className="text-[10px] font-black text-slate-300">tap to rank</span>
                        )}
                        {hasAnswered && (
                          <>
                            <p className={`text-[10px] font-black ${badgeCls}`}>{['1st','2nd','3rd'][correctRank]} correct</p>
                            <p className={`text-[10px] font-black tabular-nums ${badgeCls}`}>{q.correctOrder[correctRank]?.wins}–{q.correctOrder[correctRank]?.losses}</p>
                            {pickIndex >= 0 && pickIndex !== correctRank && (
                              <p className={`text-[9px] font-black ${badgeCls}`}>you: {['1st','2nd','3rd'][pickIndex]}</p>
                            )}
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
              {!answered && rankPicks.length > 0 && rankPicks.length < 3 && (
                <p className="text-center text-xs font-black uppercase tracking-widest text-slate-400">
                  {rankPicks.length}/3 — {3 - rankPicks.length} more to go
                </p>
              )}
            </>
          )}
        </div>
      </div>
    );
  }

  // ── RESULTS ──────────────────────────────────────────────────────────────────
  const finalPct = questions.length > 0 ? score / questions.length : 0;
  const g = grade(finalPct);

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:wght@500;600;700&display=swap');`}</style>

      <div className="bg-white border-b border-gray-200 shadow-sm px-6 py-8 text-center">
        <div className="max-w-2xl mx-auto">
          <p className="text-[11px] font-black uppercase tracking-[0.3em] mb-3" style={{ fontFamily: CONDENSED_FONT, color: ACCENT }}>Final Score</p>
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full text-white mb-4 shadow-lg" style={{ backgroundColor: g.color }}>
            <span className="text-5xl" style={{ fontFamily: DISPLAY_FONT }}>{g.letter}</span>
          </div>
          <h2 className="text-3xl md:text-4xl uppercase tracking-tight text-slate-900 mb-1" style={{ fontFamily: DISPLAY_FONT }}>{g.label}</h2>
          <p className="text-slate-500 font-medium text-lg">
            <span className="font-black text-slate-900">{score}</span> / {questions.length} correct
            <span className="ml-2 text-sm">({Math.round(finalPct * 100)}%)</span>
          </p>
          <p className="text-xs text-slate-400 font-black uppercase tracking-widest mt-1">
            {scopeLabel} · {modeName} · {questions.length} questions
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-6 mt-8 space-y-6">
        <div className="flex gap-3">
          <button onClick={playAgain} className="cursor-pointer flex-1 py-4 rounded-2xl font-black uppercase tracking-widest text-sm text-white shadow-md hover:opacity-90 transition-all" style={{ backgroundColor: ACCENT }}>
            Play Again →
          </button>
          <button onClick={changeSettings} className="cursor-pointer flex-1 py-4 rounded-2xl font-black uppercase tracking-widest text-sm bg-white border border-gray-200 text-slate-700 shadow-sm hover:bg-gray-50 transition-all">
            Change Settings
          </button>
        </div>

        {missed.length > 0 && (
          <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8">
            <p className="text-[11px] font-black uppercase tracking-[0.3em] mb-5" style={{ fontFamily: CONDENSED_FONT, color: '#e63946' }}>
              Missed — {missed.length} {missed.length === 1 ? 'question' : 'questions'}
            </p>
            <div className="grid gap-3">
              {missed.map(({ q, pickedName }, idx) => {

                if (q?.type === 'score') return (
                  <div key={idx} className="p-4 bg-red-50 rounded-2xl border border-red-100">
                    <div className="flex items-center gap-3 mb-2">
                      <img src={q.homeTeam.logo} alt={q.homeTeam.name} className="w-8 h-8 object-contain shrink-0" onError={e => { e.target.src = '/favicon.ico'; }} />
                      <span className="font-black uppercase text-slate-700 text-xs flex-1">{q.homeTeam.name} vs {q.awayTeam.name}</span>
                      <img src={q.awayTeam.logo} alt={q.awayTeam.name} className="w-8 h-8 object-contain shrink-0" onError={e => { e.target.src = '/favicon.ico'; }} />
                    </div>
                    <p className="text-xs font-black text-emerald-700">✓ {q.correctLabel}</p>
                    {pickedName && <p className="text-[10px] font-black text-red-600 mt-0.5">✗ You said: {pickedName}</p>}
                  </div>
                );

                if (q?.type === 'duel') {
                  const correctRank = q.teamA.team.id === q.correct.id ? q.teamA.rank : q.teamB.rank;
                  return (
                    <div key={idx} className="flex items-center gap-4 p-3 bg-red-50 rounded-2xl border border-red-100">
                      <img src={q.correct.logo} alt={q.correct.name} className="w-10 h-10 object-contain shrink-0" onError={e => { e.target.src = '/favicon.ico'; }} />
                      <div className="flex-1 min-w-0">
                        <p className="font-black uppercase tracking-tight text-slate-900 text-sm">{q.correct.name}</p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Ranked higher — #{correctRank}</p>
                      </div>
                      {pickedName && <div className="text-right shrink-0">
                        <p className="text-[9px] font-black uppercase tracking-widest text-red-400">You said</p>
                        <p className="text-xs font-black uppercase tracking-tight text-red-600">{pickedName}</p>
                      </div>}
                    </div>
                  );
                }

                if (q?.type === 'h2h') return (
                  <div key={idx} className="flex items-center gap-4 p-3 bg-red-50 rounded-2xl border border-red-100">
                    <img src={q.correct.logo} alt={q.correct.name} className="w-10 h-10 object-contain shrink-0" onError={e => { e.target.src = '/favicon.ico'; }} />
                    <div className="flex-1 min-w-0">
                      <p className="font-black uppercase tracking-tight text-slate-900 text-sm">{q.correct.name}</p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        Won this matchup{q.score ? ` — ${q.homeTeam.name} ${q.score.home}–${q.score.away} ${q.awayTeam.name}` : ''}
                      </p>
                    </div>
                    {pickedName && <div className="text-right shrink-0">
                      <p className="text-[9px] font-black uppercase tracking-widest text-red-400">You said</p>
                      <p className="text-xs font-black uppercase tracking-tight text-red-600">{pickedName}</p>
                    </div>}
                  </div>
                );

                if (q?.type === 'dropout') return (
                  <div key={idx} className="flex items-center gap-4 p-3 bg-red-50 rounded-2xl border border-red-100">
                    <img src={q.correct.logo} alt={q.correct.name} className="w-10 h-10 object-contain shrink-0" onError={e => { e.target.src = '/favicon.ico'; }} />
                    <div className="flex-1 min-w-0">
                      <p className="font-black uppercase tracking-tight text-slate-900 text-sm">{q.correct.name}</p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{q.correct.conf} — the odd one out</p>
                    </div>
                    {pickedName && <div className="text-right shrink-0">
                      <p className="text-[9px] font-black uppercase tracking-widest text-red-400">You said</p>
                      <p className="text-xs font-black uppercase tracking-tight text-red-600">{pickedName}</p>
                    </div>}
                  </div>
                );

                if (q?.type === 'winrank') return (
                  <div key={idx} className="p-4 bg-red-50 rounded-2xl border border-red-100">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-red-500 mb-3" style={{ fontFamily: CONDENSED_FONT }}>Correct order</p>
                    <div className="grid grid-cols-3 gap-2">
                      {q.correctOrder.map((item, rank) => (
                        <div key={item.team.id} className="text-center">
                          <img src={item.team.logo} alt={item.team.name} className="w-10 h-10 object-contain mx-auto mb-1" onError={e => { e.target.src = '/favicon.ico'; }} />
                          <p className="font-black uppercase tracking-tight text-slate-900 text-[10px] leading-tight">{item.team.name}</p>
                          <p className="text-[9px] font-black text-slate-500">{['1st','2nd','3rd'][rank]} · {item.wins}–{item.losses}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                );

                if (q?.type === 'color') return (
                  <div key={idx} className="flex items-center gap-4 p-3 bg-red-50 rounded-2xl border border-red-100">
                    <div className="w-10 h-10 rounded-lg shrink-0 shadow-sm" style={{ backgroundColor: q.correct.color }} />
                    <div className="flex-1 min-w-0">
                      <p className="font-black uppercase tracking-tight text-slate-900 text-sm">{q.correct.name}</p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{q.correct.conf}</p>
                    </div>
                    {pickedName && <div className="text-right shrink-0">
                      <p className="text-[9px] font-black uppercase tracking-widest text-red-400">You said</p>
                      <p className="text-xs font-black uppercase tracking-tight text-red-600">{pickedName}</p>
                    </div>}
                  </div>
                );

                // logo / blind
                const correct = q?.correct || {};
                return (
                  <div key={idx} className="flex items-center gap-4 p-3 bg-red-50 rounded-2xl border border-red-100">
                    <img src={correct.logo} alt={correct.name} className="w-10 h-10 object-contain shrink-0" onError={e => { e.target.src = '/favicon.ico'; }} />
                    <div className="flex-1 min-w-0">
                      <p className="font-black uppercase tracking-tight text-slate-900 text-sm">{correct.name}</p>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{correct.conf}</p>
                    </div>
                    {pickedName && <div className="text-right shrink-0">
                      <p className="text-[9px] font-black uppercase tracking-widest text-red-400">You said</p>
                      <p className="text-xs font-black uppercase tracking-tight text-red-600">{pickedName}</p>
                    </div>}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {missed.length === 0 && (
          <div className="bg-emerald-50 rounded-3xl border border-emerald-200 p-8 text-center">
            <p className="text-4xl mb-2">🏆</p>
            <p className="font-black uppercase tracking-widest text-emerald-700 text-sm">Perfect Score! You got every single one.</p>
          </div>
        )}

        <div className="text-center">
          <Link to="/" className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
