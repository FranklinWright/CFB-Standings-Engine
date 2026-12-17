import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  getGameWeek, isPastDate, getWeekLabel, getWeekShortLabel,
  getDatesForWeek, isWeekPast, ALL_WEEKS, CURRENT_WEEK,
} from '../data/weekMap';
import { liveScores as liveScoresData } from '../data/liveResults';
import { cfpPoll } from '../data/cfpPoll';

const CONF_CHIPS = [
  { key: 'SEC',           label: 'SEC',      bg: '#f5ce42', fg: '#000' },
  { key: 'Big Ten',       label: 'Big Ten',  bg: '#25bee8', fg: '#fff' },
  { key: 'ACC',           label: 'ACC',      bg: '#003087', fg: '#fff' },
  { key: 'Big 12',        label: 'Big 12',   bg: '#C41230', fg: '#fff' },
  { key: 'American',      label: 'AAC',      bg: '#006747', fg: '#fff' },
  { key: 'Mountain West', label: 'Mtn West', bg: '#4A2580', fg: '#fff' },
  { key: 'Sun Belt',      label: 'Sun Belt', bg: '#004B87', fg: '#fff' },
  { key: 'CUSA',          label: 'C-USA',    bg: '#C5B783', fg: '#000' },
  { key: 'MAC',           label: 'MAC',      bg: '#000000', fg: '#fff' },
  { key: 'Pac-12',        label: 'Pac-12',   bg: '#ff4d4d', fg: '#fff' },
  { key: 'Independent',   label: 'Ind.',     bg: '#0c2340', fg: '#fff' },
];

const CONF_COLORS = {
  'SEC': '#f5ce42', 'Big Ten': '#25bee8', 'ACC': '#003087',
  'Big 12': '#C41230', 'Pac-12': '#ff4d4d', 'American': '#006747',
  'Independent': '#0c2340', 'CUSA': '#C5B783', 'Mountain West': '#4A2580',
  'Sun Belt': '#004B87', 'MAC': '#000000',
};

const DAY_NAMES = {
  'Aug 29': 'Saturday', 'Sep 3': 'Thursday', 'Sep 4': 'Friday', 'Sep 5': 'Saturday',
  'Sep 6': 'Sunday', 'Sep 7': 'Monday', 'Sep 10': 'Thursday', 'Sep 11': 'Friday',
  'Sep 12': 'Saturday', 'Sep 17': 'Thursday', 'Sep 18': 'Friday', 'Sep 19': 'Saturday',
  'Sep 24': 'Thursday', 'Sep 25': 'Friday', 'Sep 26': 'Saturday',
  'Oct 1': 'Thursday', 'Oct 2': 'Friday', 'Oct 3': 'Saturday',
  'Oct 6': 'Tuesday', 'Oct 7': 'Wednesday', 'Oct 8': 'Thursday', 'Oct 9': 'Friday', 'Oct 10': 'Saturday',
  'Oct 13': 'Tuesday', 'Oct 14': 'Wednesday', 'Oct 15': 'Thursday', 'Oct 16': 'Friday', 'Oct 17': 'Saturday',
  'Oct 20': 'Tuesday', 'Oct 21': 'Wednesday', 'Oct 22': 'Thursday', 'Oct 23': 'Friday', 'Oct 24': 'Saturday',
  'Oct 27': 'Tuesday', 'Oct 28': 'Wednesday', 'Oct 29': 'Thursday', 'Oct 30': 'Friday', 'Oct 31': 'Saturday',
  'Nov 3': 'Tuesday', 'Nov 4': 'Wednesday', 'Nov 5': 'Thursday', 'Nov 6': 'Friday', 'Nov 7': 'Saturday',
  'Nov 10': 'Tuesday', 'Nov 11': 'Wednesday', 'Nov 12': 'Thursday', 'Nov 13': 'Friday', 'Nov 14': 'Saturday',
  'Nov 17': 'Tuesday', 'Nov 18': 'Wednesday', 'Nov 19': 'Thursday', 'Nov 20': 'Friday', 'Nov 21': 'Saturday',
  'Nov 24': 'Tuesday', 'Nov 27': 'Friday', 'Nov 28': 'Saturday',
  'Dec 4': 'Friday', 'Dec 5': 'Saturday', 'Dec 12': 'Saturday',
  'Dec 15': 'Tuesday', 'Dec 16': 'Wednesday',
  'Dec 18': 'Friday', 'Dec 19': 'Saturday',
  'Dec 21': 'Monday', 'Dec 22': 'Tuesday', 'Dec 23': 'Wednesday', 'Dec 24': 'Thursday',
  'Dec 26': 'Saturday', 'Dec 28': 'Monday', 'Dec 29': 'Tuesday',
  'Dec 30': 'Wednesday', 'Dec 31': 'Thursday',
  'Jan 1': 'Friday', 'Jan 2': 'Saturday',
  'Jan 14': 'Wednesday', 'Jan 15': 'Thursday',
  'Jan 25': 'Sunday',
};

function Schedule({ teams, schedule, results, onPick, liveResults = {} }) {
  const [selectedWeek, setSelectedWeek] = useState(CURRENT_WEEK);
  const [pinnedConfs, setPinnedConfs] = useState(new Set());

  const toggleConf = (key) => {
    setPinnedConfs(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  // CFP rankings map: teamId → rank
  const cfpRankMap = useMemo(() => {
    if (!cfpPoll.isLoaded || !cfpPoll.rankings?.length) return {};
    const CFP_ALIASES = {
      'ole miss': 'miss', 'mississippi': 'miss', 'southern california': 'usc',
      'louisiana state': 'lsu', 'brigham young': 'byu', 'southern methodist': 'smu',
      'texas christian': 'tcu', 'central florida': 'ucf', 'connecticut': 'uconn',
      'pittsburgh': 'pitt', 'appalachian state': 'appst', 'app state': 'appst',
      'miami (fl)': 'miami',
    };
    const map = {};
    cfpPoll.rankings.forEach(e => {
      if (e.rank > 25) return;
      const lower = e.school.toLowerCase();
      const aliasId = CFP_ALIASES[lower];
      const team = aliasId
        ? teams.find(t => t.id === aliasId)
        : teams.find(t => t.name.toLowerCase() === lower);
      if (team) map[team.id] = e.rank;
    });
    return map;
  }, [teams]);

  // Team records from results
  const teamRecords = useMemo(() => {
    const rec = {};
    teams.forEach(t => { rec[t.id] = { w: 0, l: 0 }; });
    schedule.forEach(g => {
      const winner = liveResults[g.id] || results[g.id];
      if (!winner) return;
      const loser = winner === g.home ? g.away : g.home;
      if (rec[winner]) rec[winner].w++;
      if (rec[loser]) rec[loser].l++;
    });
    return rec;
  }, [teams, schedule, results, liveResults]);

  const gamesByWeek = useMemo(() => {
    const map = {};
    schedule.forEach(game => {
      const w = getGameWeek(game.date);
      if (w === null) return;
      if (!map[w]) map[w] = [];
      map[w].push(game);
    });
    return map;
  }, [schedule]);

  const weekGames = useMemo(() => gamesByWeek[selectedWeek] || [], [gamesByWeek, selectedWeek]);
  const weekDates = useMemo(() => getDatesForWeek(selectedWeek), [selectedWeek]);
  const selectorWeeks = ALL_WEEKS.filter(w => gamesByWeek[w]?.length > 0);

  const gamesByDate = useMemo(() => {
    const map = {};
    weekGames.forEach(g => {
      if (!map[g.date]) map[g.date] = [];
      map[g.date].push(g);
    });
    return map;
  }, [weekGames]);

  const progress = useMemo(() => {
    const fbs = weekGames.filter(g => {
      const h = teams.find(t => t.id === g.home);
      const a = teams.find(t => t.id === g.away);
      return h && a && h.conf !== 'FCS/Other' && a.conf !== 'FCS/Other';
    });
    const picked = fbs.filter(g => results[g.id]).length;
    return { picked, total: fbs.length };
  }, [weekGames, teams, results]);

  const weekStatus =
    selectedWeek < CURRENT_WEEK ? 'past' :
    selectedWeek === CURRENT_WEEK ? 'current' : 'upcoming';

  const findTeam = id => teams.find(t => t.id === id);

  // ─── Game Card ───────────────────────────────────────────────────────────────
  function GameCard({ game }) {
    const awayTeam = findTeam(game.away);
    const homeTeam = findTeam(game.home);
    const picked = results[game.id];
    const liveWinner = liveResults[game.id];
    const liveScore = liveScoresData[game.id] ?? null;
    const isLocked = !!liveWinner || isPastDate(game.date);
    const isFinal = !!liveWinner;
    const teamUnknown = !awayTeam || !homeTeam;
    const isCCG = !!game.ccg;
    const isCFP = !!game.cfp;
    const isBowl = typeof game.bowl === 'string' && !game.cfp;

    function TeamSide({ team, side }) {
      if (!team) {
        return (
          <div className="flex-1 flex flex-col items-center gap-2 py-5 px-3 rounded-2xl bg-gray-50">
            <div className="w-14 h-14 bg-gray-200 rounded-full" />
            <p className="text-xs font-black uppercase text-slate-400">TBD</p>
          </div>
        );
      }

      const isPickedTeam = picked === team.id;
      const isOtherPicked = !!picked && picked !== team.id;
      const isWinner = isFinal && liveWinner === team.id;
      const isLoser = isFinal && liveWinner && liveWinner !== team.id;
      const rank = cfpRankMap[team.id];
      const rec = teamRecords[team.id];

      return (
        <button
          onClick={() => !isLocked && !teamUnknown && onPick(game.id, team.id)}
          disabled={isLocked || teamUnknown}
          className={`relative flex-1 flex flex-col items-center gap-2 py-5 px-3 rounded-2xl overflow-hidden transition-all duration-200
            ${!isLocked ? 'cursor-pointer active:scale-[0.97] hover:shadow-md' : 'cursor-default'}
            ${isLoser ? 'opacity-30' : ''}
            ${isOtherPicked && !isFinal ? 'opacity-40' : ''}
            ${isWinner ? 'bg-emerald-50' : isPickedTeam ? 'bg-white shadow-lg' : 'bg-white'}
          `}
          style={isPickedTeam && !isFinal ? {
            boxShadow: `0 8px 32px ${team.color}40`,
          } : {}}
        >
          {/* Color tint wash for picked */}
          {isPickedTeam && !isFinal && (
            <div className="absolute inset-0 pointer-events-none rounded-2xl"
              style={{ backgroundColor: team.color, opacity: 0.07 }} />
          )}

          {/* Rank badge */}
          {rank && rank <= 25 && (
            <div className="absolute top-2 left-2 text-[9px] font-black text-slate-900 bg-white/90 border border-gray-200 rounded-full px-1.5 py-0.5 leading-none shadow-sm z-10">
              #{rank}
            </div>
          )}

          {/* Check / win badge */}
          {(isPickedTeam && !isFinal) && (
            <div className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center z-10 shadow-sm"
              style={{ backgroundColor: team.color }}>
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}
          {isWinner && (
            <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center z-10 shadow-sm">
              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}

          {/* Logo */}
          <div className="w-14 h-14 md:w-16 md:h-16 flex items-center justify-center relative z-10">
            {team.logo ? (
              <img src={team.logo} alt={team.name}
                onError={e => { e.target.src = '/favicon.ico'; }}
                className="w-full h-full object-contain drop-shadow-sm" />
            ) : (
              <div className="w-full h-full bg-gray-200 rounded-full" />
            )}
          </div>

          <div className="text-center relative z-10">
            <p className="text-[11px] md:text-xs font-black uppercase tracking-tight leading-tight text-slate-900">
              {team.name}
            </p>
            {rec && (
              <p className="text-[9px] font-bold tabular-nums text-slate-400 mt-0.5">
                {rec.w}-{rec.l}
              </p>
            )}
          </div>

          {/* Conf badge */}
          <div className="relative z-10 text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full text-white"
            style={{ backgroundColor: CONF_COLORS[team.conf] || '#94a3b8', color: team.conf === 'SEC' || team.conf === 'CUSA' ? '#000' : '#fff' }}>
            {team.conf === 'Mountain West' ? 'MWC' : team.conf === 'Independent' ? 'Ind.' : team.conf === 'American' ? 'AAC' : team.conf}
          </div>

          {isPickedTeam && !isFinal && (
            <span className="relative z-10 text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full text-white"
              style={{ backgroundColor: team.color }}>
              Your Pick
            </span>
          )}
        </button>
      );
    }

    const borderColor = isCFP ? '#f5ce42' : isBowl ? '#f97316' : isCCG ? '#25bee8' : awayTeam?.color || '#e2e8f0';

    return (
      <div className="bg-white rounded-[1.5rem] shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all duration-200 border-l-4"
        style={{ borderLeftColor: borderColor }}>

        {/* Teams */}
        <div className="flex gap-2 md:gap-3 p-3 md:p-4 bg-gray-50/40">
          <TeamSide team={awayTeam} side="away" />

          {/* Center */}
          <div className="flex flex-col items-center justify-center gap-1.5 shrink-0 w-16 md:w-20 text-center">
            {isFinal && liveScore ? (
              <>
                <div className="flex items-center gap-1">
                  <span className="text-2xl font-black text-slate-900 tabular-nums leading-none">{liveScore.away}</span>
                  <span className="text-sm text-slate-300 font-bold">–</span>
                  <span className="text-2xl font-black text-slate-900 tabular-nums leading-none">{liveScore.home}</span>
                </div>
                <span className="text-[7px] font-black uppercase tracking-widest bg-slate-900 text-white px-2 py-0.5 rounded-full">
                  FINAL
                </span>
                <Link to={`/game/${game.id}`}
                  className="text-[7px] font-black uppercase tracking-widest text-[#25bee8] hover:underline mt-0.5">
                  Stats →
                </Link>
              </>
            ) : (
              <>
                <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">vs</span>
                <span className="text-[8px] font-bold text-slate-500 uppercase tracking-wider leading-tight">{game.date}</span>
                {game.time && !isCCG && !isCFP && !isBowl && (
                  <span className="text-[7px] text-slate-400 font-bold leading-tight">{game.time}</span>
                )}
                {isCCG && game.time && (
                  <span className="text-[7px] font-bold text-[#25bee8] leading-tight">{game.time}</span>
                )}
                {isCFP && game.time && (
                  <span className="text-[7px] font-bold text-[#f5ce42] leading-tight">{game.time}</span>
                )}
                {isBowl && game.time && (
                  <span className="text-[7px] font-bold leading-tight" style={{ color: '#f97316' }}>{game.time}</span>
                )}
                {!isFinal && isPastDate(game.date) && (
                  <span className="mt-1 text-[7px] font-black uppercase tracking-widest bg-slate-200 text-slate-500 px-2 py-0.5 rounded-full">
                    PAST
                  </span>
                )}
              </>
            )}
          </div>

          <TeamSide team={homeTeam} side="home" />
        </div>

        {/* Footer — location + CCG/CFP/Bowl badge */}
        {(game.location || isCCG || isCFP || isBowl) && (
          <div className="px-4 py-2 border-t border-gray-100 flex items-center gap-2">
            {isCCG && (
              <span className="text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border shrink-0"
                style={{ color: '#25bee8', borderColor: '#25bee8' }}>
                🏆 {game.conf} Champ.
              </span>
            )}
            {isCFP && game.bowl && (
              <span className="text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border shrink-0"
                style={{ color: '#f5ce42', borderColor: '#f5ce42' }}>
                🏈 {game.bowl}
              </span>
            )}
            {isBowl && (
              <span className="text-[7px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border shrink-0"
                style={{ color: '#f97316', borderColor: '#f97316' }}>
                🏈 {game.bowl}
              </span>
            )}
            {game.location && (
              <>
                {(isCCG || isCFP || isBowl) && <span className="text-slate-200 text-[8px]">·</span>}
                <svg className="w-3 h-3 text-slate-300 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-[8px] text-slate-400 uppercase tracking-wider font-bold truncate">{game.location}</span>
              </>
            )}
          </div>
        )}
      </div>
    );
  }

  // ─── Render ──────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 pb-24">

      {/* Header */}
      <div className="bg-white border-b border-gray-200 py-12 px-6 mb-8 text-center shadow-sm">
        <h1 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter leading-none text-slate-900">
          <span style={{ color: '#25bee8' }}>WEEKLY</span>{' '}
          <span style={{ color: '#f5ce42' }}>SCHEDULE</span>
        </h1>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-3">
          Pick your winners · 2026 Season
        </p>
      </div>

      {/* Sticky controls */}
      <div className="sticky top-[65px] z-30 bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm">

        {/* Week selector */}
        <div className="relative max-w-5xl mx-auto">
          <div className="px-4 pt-3 pb-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            <div className="flex gap-2 min-w-max">
              {selectorWeeks.map(w => {
                const isPast = w < CURRENT_WEEK;
                const isCurrent = w === CURRENT_WEEK;
                const isSelected = w === selectedWeek;
                const short = getWeekShortLabel(w);
                const label = getWeekLabel(w);
                return (
                  <button
                    key={w}
                    onClick={() => setSelectedWeek(w)}
                    title={label}
                    className={`relative flex flex-col items-center justify-center gap-0.5 px-3 py-2.5 rounded-xl min-w-[52px] transition-all duration-150 cursor-pointer
                      ${isSelected
                        ? isPast ? 'bg-slate-700 text-white shadow-md'
                          : isCurrent ? 'text-white shadow-md'
                          : 'bg-slate-900 text-white shadow-md'
                        : isPast ? 'bg-gray-100 text-slate-400 hover:bg-gray-200'
                          : isCurrent ? 'text-white/90'
                          : 'bg-white border border-gray-200 text-slate-500 hover:bg-gray-50'
                      }`}
                    style={isCurrent ? { backgroundColor: '#25bee8' } : {}}
                  >
                    <span className="text-[9px] font-black uppercase tracking-widest leading-none">
                      {short}
                    </span>
                    {isCurrent && (
                      <span className="text-[6px] font-black uppercase tracking-widest opacity-80">NOW</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-white/95 to-transparent pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-white/95 to-transparent pointer-events-none" />
        </div>

        {/* Conference filter */}
        <div className="border-t border-gray-100">
          <div className="relative max-w-5xl mx-auto">
            <div className="px-4 py-2 overflow-x-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
              <div className="flex items-center gap-2 min-w-max">
                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-slate-300 shrink-0 select-none">Conf:</span>
                {CONF_CHIPS.map(({ key, label, bg, fg }) => {
                  const active = pinnedConfs.has(key);
                  return (
                    <button key={key} onClick={() => toggleConf(key)}
                      className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest whitespace-nowrap transition-all duration-150 cursor-pointer
                        ${active ? 'shadow-md scale-105' : 'bg-gray-100 text-slate-500 hover:bg-gray-200'}`}
                      style={active ? { backgroundColor: bg, color: fg } : {}}>
                      {label}
                    </button>
                  );
                })}
                {pinnedConfs.size > 0 && (
                  <button onClick={() => setPinnedConfs(new Set())}
                    className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-red-400 hover:bg-red-50 transition-all cursor-pointer">
                    Clear ×
                  </button>
                )}
              </div>
            </div>
            <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-white/95 to-transparent pointer-events-none" />
            <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-white/95 to-transparent pointer-events-none" />
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 mt-6">

        {/* Week status bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-3xl font-black uppercase tracking-tighter text-slate-900">
                {getWeekLabel(selectedWeek)}
              </h2>
              {weekStatus === 'current' && (
                <span className="text-[10px] font-black uppercase tracking-widest text-white px-2.5 py-1 rounded-full"
                  style={{ backgroundColor: '#25bee8' }}>Live</span>
              )}
              {weekStatus === 'past' && (
                <span className="text-[10px] font-black uppercase tracking-widest bg-slate-200 text-slate-500 px-2.5 py-1 rounded-full">Done</span>
              )}
              {weekStatus === 'upcoming' && (
                <span className="text-[10px] font-black uppercase tracking-widest bg-gray-100 text-slate-400 px-2.5 py-1 rounded-full">Upcoming</span>
              )}
            </div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mt-1">
              {weekDates.length > 0 && `${weekDates[0]} – ${weekDates[weekDates.length - 1]}`}
              {' · '}{weekGames.length} games
            </p>
          </div>

          {progress.total > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 px-5 py-3 shadow-sm">
              <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-2">
                {weekStatus === 'past' ? 'Results Logged' : 'Picks Made'}
              </p>
              <div className="flex items-center gap-3">
                <div className="w-28 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all"
                    style={{
                      width: `${(progress.picked / progress.total) * 100}%`,
                      backgroundColor: progress.picked === progress.total ? '#10b981' : '#25bee8',
                    }} />
                </div>
                <p className="text-sm font-black text-slate-900 tabular-nums">
                  {progress.picked}<span className="text-slate-300 mx-0.5">/</span>{progress.total}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Games by date */}
        {weekDates.map(date => {
          let gamesOnDate = gamesByDate[date] || [];
          if (gamesOnDate.length === 0) return null;

          if (pinnedConfs.size > 0) {
            gamesOnDate = [...gamesOnDate].sort((a, b) => {
              const aPin = [findTeam(a.home), findTeam(a.away)].some(t => t && pinnedConfs.has(t.conf));
              const bPin = [findTeam(b.home), findTeam(b.away)].some(t => t && pinnedConfs.has(t.conf));
              return aPin === bPin ? 0 : aPin ? -1 : 1;
            });
          }

          const dayName = DAY_NAMES[date] || '';

          return (
            <div key={date} className="mb-10">
              {/* Day header */}
              <div className="flex items-center gap-4 mb-4">
                <div className="h-px flex-1 bg-gray-200" />
                <div className="flex items-center gap-2 shrink-0">
                  {dayName && (
                    <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">{dayName}</span>
                  )}
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-300">·</span>
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400">{date}</span>
                  <span className="ml-1 text-[8px] font-black uppercase tracking-widest bg-gray-100 text-slate-400 px-2 py-0.5 rounded-full">
                    {gamesOnDate.length} games
                  </span>
                </div>
                <div className="h-px flex-1 bg-gray-200" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                {gamesOnDate.map(game => (
                  <GameCard key={game.id} game={game} />
                ))}
              </div>
            </div>
          );
        })}

        {weekGames.length === 0 && (
          <div className="bg-white rounded-[2rem] border-2 border-dashed border-gray-200 p-16 text-center">
            <p className="text-slate-400 font-black uppercase tracking-widest text-sm">No games scheduled this week.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Schedule;
