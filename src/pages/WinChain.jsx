import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { liveScores as liveScoresData } from '../data/liveResults';
import { cfpPoll } from '../data/cfpPoll';
import { apPoll } from '../data/apPoll';

const CFP_ALIASES = {
  'ole miss': 'miss', 'mississippi': 'miss', 'southern california': 'usc',
  'louisiana state': 'lsu', 'brigham young': 'byu', 'southern methodist': 'smu',
  'texas christian': 'tcu', 'central florida': 'ucf', 'connecticut': 'uconn',
  'pittsburgh': 'pitt', 'appalachian state': 'app', 'miami (fl)': 'mia',
};

const MAX_DEPTH = 20;

function WinChain({ teams, schedule, liveResults = {} }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [teamA, setTeamA] = useState(searchParams.get('a') || null);
  const [teamB, setTeamB] = useState(searchParams.get('b') || null);

  // What-If overrides state
  const [overrides, setOverrides] = useState([]);
  const [showWhatIf, setShowWhatIf] = useState(false);
  const [removeWinner, setRemoveWinner] = useState(null);
  const [removeLoser, setRemoveLoser] = useState(null);
  const [removeError, setRemoveError] = useState(null);
  const [addWinner, setAddWinner] = useState(null);
  const [addLoser, setAddLoser] = useState(null);
  const [activeFlow, setActiveFlow] = useState(null); // 'remove' | 'add' | null

  // Sync URL params when teams change
  useEffect(() => {
    const params = {};
    if (teamA) params.a = teamA;
    if (teamB) params.b = teamB;
    setSearchParams(params, { replace: true });
  }, [teamA, teamB]);

  const fbsTeams = useMemo(
    () => teams.filter(t => t.conf !== 'FCS/Other' && !t.id.startsWith('x_')),
    [teams]
  );
  const fbsIds = useMemo(() => new Set(fbsTeams.map(t => t.id)), [fbsTeams]);

  const rankMap = useMemo(() => {
    const src = (cfpPoll.isLoaded && cfpPoll.rankings?.length) ? cfpPoll : apPoll;
    if (!src.isLoaded || !src.rankings?.length) return {};
    const map = {};
    src.rankings.forEach(e => {
      if (e.rank > 25) return;
      const lower = e.school.toLowerCase();
      const id = CFP_ALIASES[lower];
      const team = id ? teams.find(t => t.id === id) : teams.find(t => t.name.toLowerCase() === lower);
      if (team) map[team.id] = e.rank;
    });
    return map;
  }, [teams]);

  // Build directed win graph with overrides applied
  const effectiveWinsMap = useMemo(() => {
    const removedPairs = new Set(
      overrides.filter(o => o.type === 'remove').map(o => `${o.winner}→${o.loser}`)
    );
    const map = {};
    Object.entries(liveResults).forEach(([gameId, winnerId]) => {
      if (!fbsIds.has(winnerId)) return;
      const game = schedule.find(g => String(g.id) === gameId);
      if (!game) return;
      const loserId = game.home === winnerId ? game.away : game.home;
      if (!fbsIds.has(loserId)) return;
      if (removedPairs.has(`${winnerId}→${loserId}`)) return;
      if (!map[winnerId]) map[winnerId] = [];
      map[winnerId].push({ loserId, gameId, hypothetical: false });
    });
    overrides.filter(o => o.type === 'add').forEach(o => {
      if (!map[o.winner]) map[o.winner] = [];
      map[o.winner].push({ loserId: o.loser, gameId: `hypo_${o.winner}_${o.loser}`, hypothetical: true });
    });
    return map;
  }, [liveResults, schedule, fbsIds, overrides]);

  // BFS: returns { teams, games, hypotheticals } or null or 'same'
  const chain = useMemo(() => {
    if (!teamA || !teamB) return undefined;
    if (teamA === teamB) return 'same';

    const queue = [{ path: [teamA], games: [], hypotheticals: [] }];
    const visited = new Set([teamA]);

    while (queue.length) {
      const { path, games, hypotheticals } = queue.shift();
      if (path.length > MAX_DEPTH) continue;
      const current = path[path.length - 1];

      for (const { loserId, gameId, hypothetical } of (effectiveWinsMap[current] || [])) {
        if (loserId === teamB) return {
          teams: [...path, teamB],
          games: [...games, gameId],
          hypotheticals: [...hypotheticals, !!hypothetical],
        };
        if (!visited.has(loserId)) {
          visited.add(loserId);
          queue.push({
            path: [...path, loserId],
            games: [...games, gameId],
            hypotheticals: [...hypotheticals, !!hypothetical],
          });
        }
      }
    }
    return null;
  }, [teamA, teamB, effectiveWinsMap]);

  const steps = chain && chain !== 'same' ? chain.teams.length - 1 : 0;
  const hasHypo = chain && chain !== 'same' && chain.hypotheticals?.some(Boolean);

  const stepColor =
    steps === 1 ? '#10b981' :
    steps <= 3 ? '#22c55e' :
    steps <= 5 ? '#f5ce42' :
    steps <= 7 ? '#f97316' : '#ef4444';

  const findTeam = id => fbsTeams.find(t => t.id === id);

  function swap() {
    setTeamA(teamB);
    setTeamB(teamA);
  }

  // ─── Override helpers ─────────────────────────────────────────────────────
  function commitRemoveOverride() {
    if (!removeWinner || !removeLoser) return;
    const winExists = Object.entries(liveResults).some(([gameId, winnerId]) => {
      if (winnerId !== removeWinner) return false;
      const game = schedule.find(g => String(g.id) === gameId);
      if (!game) return false;
      const loserId = game.home === winnerId ? game.away : game.home;
      return loserId === removeLoser;
    });
    if (!winExists) {
      setRemoveError(`No recorded win found — ${findTeam(removeWinner)?.name} did not beat ${findTeam(removeLoser)?.name}`);
      return;
    }
    const isDupe = overrides.some(o => o.type === 'remove' && o.winner === removeWinner && o.loser === removeLoser);
    if (!isDupe) {
      setOverrides(prev => [...prev, { type: 'remove', winner: removeWinner, loser: removeLoser }]);
      setShowWhatIf(true);
    }
    setRemoveWinner(null);
    setRemoveLoser(null);
    setRemoveError(null);
    setActiveFlow(null);
  }

  function commitAddOverride() {
    if (!addWinner || !addLoser || addWinner === addLoser) return;
    const isDupe = overrides.some(o => o.type === 'add' && o.winner === addWinner && o.loser === addLoser);
    if (!isDupe) {
      setOverrides(prev => [...prev, { type: 'add', winner: addWinner, loser: addLoser }]);
      setShowWhatIf(true);
    }
    setAddWinner(null);
    setAddLoser(null);
    setActiveFlow(null);
  }

  function deleteOverride(idx) {
    setOverrides(prev => prev.filter((_, i) => i !== idx));
  }

  function clearAllOverrides() {
    setOverrides([]);
    setActiveFlow(null);
    setRemoveWinner(null);
    setRemoveLoser(null);
    setRemoveError(null);
    setAddWinner(null);
    setAddLoser(null);
  }

  function cancelFlow() {
    setActiveFlow(null);
    setRemoveWinner(null);
    setRemoveLoser(null);
    setRemoveError(null);
    setAddWinner(null);
    setAddLoser(null);
  }

  // ─── Team Search Picker ───────────────────────────────────────────────────
  function TeamPicker({ value, onChange, label, exclude, placeholder = 'Search team…' }) {
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(false);
    const ref = useRef(null);
    const selected = value ? findTeam(value) : null;

    useEffect(() => {
      function handleClick(e) {
        if (ref.current && !ref.current.contains(e.target)) setOpen(false);
      }
      document.addEventListener('mousedown', handleClick);
      return () => document.removeEventListener('mousedown', handleClick);
    }, []);

    const filtered = useMemo(() => {
      if (!query.trim()) return [];
      const q = query.toLowerCase();
      return fbsTeams
        .filter(t => t.id !== exclude && t.name.toLowerCase().includes(q))
        .sort((a, b) => {
          const aStarts = a.name.toLowerCase().startsWith(q);
          const bStarts = b.name.toLowerCase().startsWith(q);
          if (aStarts && !bStarts) return -1;
          if (!aStarts && bStarts) return 1;
          return a.name.localeCompare(b.name);
        })
        .slice(0, 8);
    }, [query, exclude]);

    return (
      <div ref={ref} className="relative flex-1 min-w-0">
        {label && <p className="text-[9px] font-black uppercase tracking-widest text-slate-400 mb-1.5">{label}</p>}

        {selected ? (
          <div className="bg-white rounded-2xl border-2 border-gray-200 p-3 flex items-center gap-3 hover:border-gray-300 transition-colors"
            style={{ borderLeftWidth: 4, borderLeftColor: selected.color }}>
            <div className="w-10 h-10 shrink-0">
              {selected.logo && <img src={selected.logo} alt={selected.name} className="w-full h-full object-contain" />}
            </div>
            <div className="flex-1 min-w-0">
              {rankMap[selected.id] && (
                <span className="text-[8px] font-black text-slate-400">#{rankMap[selected.id]} </span>
              )}
              <p className="font-black uppercase text-sm text-slate-900 truncate">{selected.name}</p>
              <p className="text-[8px] font-bold text-slate-400 uppercase tracking-wide">{selected.conf}</p>
            </div>
            <button onClick={() => { onChange(null); setQuery(''); }}
              className="text-slate-300 hover:text-slate-600 font-black text-lg cursor-pointer shrink-0">
              ✕
            </button>
          </div>
        ) : (
          <div className="relative">
            <input
              type="text"
              value={query}
              onChange={e => { setQuery(e.target.value); setOpen(true); }}
              onFocus={() => setOpen(true)}
              placeholder={placeholder}
              className="w-full border-2 border-gray-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-700 outline-none focus:border-[#25bee8] transition-colors bg-white"
            />
            {open && filtered.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50">
                {filtered.map(team => (
                  <button key={team.id}
                    onMouseDown={e => { e.preventDefault(); onChange(team.id); setQuery(''); setOpen(false); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors text-left cursor-pointer">
                    <div className="w-7 h-7 shrink-0">
                      {team.logo && <img src={team.logo} alt={team.name} className="w-full h-full object-contain" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        {rankMap[team.id] && (
                          <span className="text-[8px] font-black text-slate-400">#{rankMap[team.id]}</span>
                        )}
                        <span className="text-xs font-black uppercase text-slate-900 truncate">{team.name}</span>
                      </div>
                      <span className="text-[8px] font-bold text-slate-400 uppercase">{team.conf}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // ─── Chain Node (team card in chain) ─────────────────────────────────────
  function ChainNode({ teamId }) {
    const team = findTeam(teamId);
    if (!team) return null;
    const rank = rankMap[team.id];
    return (
      <div className="flex flex-col items-center gap-1.5">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-3 flex flex-col items-center gap-2 w-28 hover:shadow-md transition-shadow"
          style={{ borderTopWidth: 3, borderTopColor: team.color }}>
          {rank && (
            <span className="text-[8px] font-black text-slate-400 self-start">#{rank}</span>
          )}
          <div className="w-12 h-12">
            {team.logo && <img src={team.logo} alt={team.name} className="w-full h-full object-contain drop-shadow-sm" />}
          </div>
          <p className="text-[10px] font-black uppercase text-slate-900 text-center leading-tight">{team.name}</p>
          <p className="text-[7px] font-bold text-slate-400 uppercase tracking-wide">{team.conf}</p>
        </div>
      </div>
    );
  }

  // ─── Chain Edge (win arrow between two teams) ─────────────────────────────
  function ChainEdge({ gameId, winnerId, hypothetical }) {
    const score = liveScoresData[gameId];
    const game = schedule.find(g => String(g.id) === gameId);

    let winnerScore, loserScore;
    if (score && game && !hypothetical) {
      winnerScore = game.home === winnerId ? score.home : score.away;
      loserScore  = game.home === winnerId ? score.away : score.home;
    }

    const lineColor   = hypothetical ? '#c084fc' : '#d1d5db';
    const arrowColor  = hypothetical ? 'text-purple-400' : 'text-gray-400';
    const cardBg      = hypothetical ? 'bg-purple-50 border-purple-200' : 'bg-gray-50 border-gray-200';

    return (
      <div className="flex flex-col items-center gap-1 px-1">
        <div className="flex flex-col items-center">
          <div className="w-px h-4" style={{ backgroundColor: lineColor }} />
          <svg className={`w-3 h-3 ${arrowColor}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
        <div className={`rounded-xl border px-2.5 py-1.5 text-center min-w-[72px] ${cardBg}`}>
          {hypothetical ? (
            <p className="text-[8px] font-black text-purple-600 uppercase tracking-wide">HYPOTHETICAL</p>
          ) : score && winnerScore != null ? (
            <>
              <p className="text-[10px] font-black text-slate-900 tabular-nums leading-none">
                {winnerScore}–{loserScore}
              </p>
              {game?.date && (
                <p className="text-[7px] font-bold text-slate-400 uppercase tracking-wide mt-0.5">{game.date}</p>
              )}
            </>
          ) : (
            <p className="text-[8px] font-bold text-slate-400">Win</p>
          )}
        </div>
        <div className="flex flex-col items-center">
          <svg className={`w-3 h-3 ${arrowColor}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
          <div className="w-px h-4" style={{ backgroundColor: lineColor }} />
        </div>
      </div>
    );
  }

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-gray-50 pb-24">

      {/* Header */}
      <div className="bg-white border-b border-gray-200 py-12 px-6 mb-8 text-center shadow-sm">
        <h1 className="text-5xl md:text-7xl font-black italic uppercase tracking-tighter leading-none text-slate-900">
          <span style={{ color: '#25bee8' }}>WIN</span>{' '}
          <span style={{ color: '#f5ce42' }}>CHAIN</span>
        </h1>
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs mt-3">
          Find the shortest chain of wins connecting any two teams
        </p>
      </div>

      <div className="max-w-3xl mx-auto px-4 space-y-6">

        {/* Team pickers */}
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-4">
            <TeamPicker value={teamA} onChange={setTeamA} label="Team A — Start" exclude={teamB} />

            <div className="flex flex-col items-center gap-2 sm:pb-1 shrink-0">
              <div className="hidden sm:block text-slate-300 font-black text-2xl">→</div>
              <button onClick={swap}
                title="Swap teams"
                className="cursor-pointer w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors text-slate-500 hover:text-slate-800 text-sm font-black">
                ⇄
              </button>
            </div>

            <TeamPicker value={teamB} onChange={setTeamB} label="Team B — End" exclude={teamA} />
          </div>

          {(!teamA || !teamB) && (
            <p className="mt-4 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
              Search and select both teams to find a chain
            </p>
          )}
        </div>

        {/* What-If Panel */}
        <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
          {/* Panel header — always visible */}
          <button
            onClick={() => setShowWhatIf(v => !v)}
            className="cursor-pointer w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              
              <span className="font-black uppercase tracking-widest text-sm text-slate-900">What-If Overrides</span>
              {overrides.length > 0 && (
                <span className="text-[9px] font-black uppercase tracking-widest text-white bg-purple-500 px-2 py-0.5 rounded-full">
                  {overrides.length} active
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              {overrides.length > 0 && (
                <button
                  onClick={e => { e.stopPropagation(); clearAllOverrides(); }}
                  className="cursor-pointer text-[9px] font-black uppercase tracking-widest text-slate-400 hover:text-red-500 transition-colors"
                >
                  Clear All
                </button>
              )}
              <svg className={`w-4 h-4 text-slate-400 transition-transform ${showWhatIf ? 'rotate-180' : ''}`}
                fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </button>

          {/* Panel body */}
          {showWhatIf && (
            <div className="border-t border-gray-100 px-6 py-5 space-y-4">

              {/* Flow buttons */}
              {!activeFlow && (
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => setActiveFlow('remove')}
                    className="cursor-pointer flex items-center gap-2 px-4 py-2.5 rounded-2xl border-2 border-red-200 text-red-600 bg-red-50 hover:bg-red-100 transition-colors text-xs font-black uppercase tracking-wide"
                  >
                   Remove a Real Win
                  </button>
                  <button
                    onClick={() => setActiveFlow('add')}
                    className="cursor-pointer flex items-center gap-2 px-4 py-2.5 rounded-2xl border-2 border-purple-200 text-purple-600 bg-purple-50 hover:bg-purple-100 transition-colors text-xs font-black uppercase tracking-wide"
                  >
                   Add a Hypothetical Win
                  </button>
                </div>
              )}

              {/* Remove real win flow */}
              {activeFlow === 'remove' && (
                <div className="bg-red-50 border border-red-100 rounded-2xl p-4 space-y-3">
                  <p className="text-[9px] font-black uppercase tracking-widest text-red-500 mb-1">Remove a Real Win</p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <TeamPicker value={removeWinner} onChange={v => { setRemoveWinner(v); setRemoveError(null); }} label="Winner" exclude={removeLoser} placeholder="Who won?" />
                    <div className="flex items-center justify-center sm:pb-1 shrink-0">
                      <span className="text-slate-300 font-black text-xs uppercase tracking-wider">beat</span>
                    </div>
                    <TeamPicker value={removeLoser} onChange={v => { setRemoveLoser(v); setRemoveError(null); }} label="Loser" exclude={removeWinner} placeholder="Who lost?" />
                  </div>
                  {removeError && (
                    <p className="text-[9px] font-black text-red-500 uppercase tracking-wide">{removeError}</p>
                  )}
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={commitRemoveOverride}
                      disabled={!removeWinner || !removeLoser}
                      className="cursor-pointer px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 disabled:opacity-30 text-white text-[10px] font-black uppercase tracking-widest transition-colors"
                    >
                      Remove This Win
                    </button>
                    <button
                      onClick={cancelFlow}
                      className="cursor-pointer px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-slate-600 text-[10px] font-black uppercase tracking-widest transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Add hypothetical win flow */}
              {activeFlow === 'add' && (
                <div className="bg-purple-50 border border-purple-100 rounded-2xl p-4 space-y-3">
                  <p className="text-[9px] font-black uppercase tracking-widest text-purple-500 mb-1">Add a Hypothetical Win</p>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <TeamPicker value={addWinner} onChange={setAddWinner} label="Winner" exclude={addLoser} placeholder="Who wins?" />
                    <div className="flex items-center justify-center sm:pb-1 shrink-0">
                      <span className="text-slate-300 font-black text-xs uppercase tracking-wider">beats</span>
                    </div>
                    <TeamPicker value={addLoser} onChange={setAddLoser} label="Loser" exclude={addWinner} placeholder="Who loses?" />
                  </div>
                  {addWinner && addLoser && addWinner === addLoser && (
                    <p className="text-[9px] font-black text-red-500 uppercase tracking-wide">A team cannot beat itself</p>
                  )}
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={commitAddOverride}
                      disabled={!addWinner || !addLoser || addWinner === addLoser}
                      className="cursor-pointer px-4 py-2 rounded-xl bg-purple-500 hover:bg-purple-600 disabled:opacity-30 text-white text-[10px] font-black uppercase tracking-widest transition-colors"
                    >
                      Add Hypothetical
                    </button>
                    <button
                      onClick={cancelFlow}
                      className="cursor-pointer px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-slate-600 text-[10px] font-black uppercase tracking-widest transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Active overrides list */}
              {overrides.length > 0 && (
                <div className="space-y-2">
                  <p className="text-[9px] font-black uppercase tracking-widest text-slate-400">Active Overrides</p>
                  {overrides.map((o, idx) => {
                    const winnerTeam = findTeam(o.winner);
                    const loserTeam  = findTeam(o.loser);
                    return (
                      <div key={idx}
                        className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl border ${
                          o.type === 'remove'
                            ? 'bg-red-50 border-red-100'
                            : 'bg-purple-50 border-purple-100'
                        }`}>
                        <div className="flex items-center gap-2 min-w-0">
                          <span className={`text-[8px] font-black uppercase tracking-wide px-2 py-0.5 rounded-full text-white shrink-0 ${
                            o.type === 'remove' ? 'bg-red-400' : 'bg-purple-500'
                          }`}>
                            {o.type === 'remove' ? 'REMOVED' : 'HYPO'}
                          </span>
                          <span className={`text-xs font-bold truncate ${o.type === 'remove' ? 'text-red-700' : 'text-purple-700'}`}>
                            {winnerTeam?.name ?? o.winner} beat{o.type === 'add' ? 's' : ''} {loserTeam?.name ?? o.loser}
                          </span>
                        </div>
                        <button onClick={() => deleteOverride(idx)}
                          className="cursor-pointer text-slate-300 hover:text-red-500 font-black text-sm transition-colors shrink-0">
                          ✕
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {overrides.length === 0 && !activeFlow && (
                <p className="text-[10px] font-bold text-slate-400 text-center py-2">
                  No overrides active — real 2026 results are used as-is.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Result */}
        {teamA && teamB && (
          <div>
            {chain === 'same' && (
              <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-10 text-center">
                <p className="text-2xl font-black uppercase tracking-tight text-slate-900 mb-2">Same Team</p>
                <p className="text-slate-400 font-bold text-sm">Select two different teams to find a chain.</p>
              </div>
            )}

            {chain === null && (
              <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-10 text-center">
                <p className="text-2xl font-black uppercase tracking-tight text-slate-900 mb-2">No Chain Found</p>
                <p className="text-slate-400 font-bold text-sm max-w-xs mx-auto">
                  No path exists within {MAX_DEPTH} steps. Try swapping the teams, picking different ones, or adding a hypothetical win above.
                </p>
                <button onClick={swap}
                  className="cursor-pointer mt-5 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 rounded-full text-xs font-black uppercase tracking-widest text-slate-600 transition-colors">
                  Try Reverse ⇄
                </button>
              </div>
            )}

            {chain && chain !== 'same' && (
              <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-6">
                {/* Result header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-3xl font-black uppercase tracking-tight text-slate-900">
                        {steps === 1 ? 'Direct Win' : `${steps}-Step Chain`}
                      </span>
                      <span className="text-xs font-black uppercase tracking-widest text-white px-3 py-1 rounded-full"
                        style={{ backgroundColor: stepColor }}>
                        {steps} step{steps !== 1 ? 's' : ''}
                      </span>
                      {hasHypo && (
                        <span className="text-xs font-black uppercase tracking-widest text-purple-600 bg-purple-100 px-3 py-1 rounded-full">
                          Hypothetical
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                      {steps === 1
                        ? `${findTeam(teamA)?.name} beat ${findTeam(teamB)?.name} directly`
                        : `${findTeam(teamA)?.name} → … → ${findTeam(teamB)?.name}`}
                    </p>
                  </div>
                  <button onClick={swap}
                    title="Reverse chain"
                    className="cursor-pointer px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-xs font-black uppercase tracking-widest text-slate-500 transition-colors">
                    Reverse ⇄
                  </button>
                </div>

                {/* Chain display */}
                <div className="flex flex-col items-center gap-0">
                  {chain.teams.map((tid, i) => (
                    <React.Fragment key={tid + i}>
                      <ChainNode teamId={tid} />
                      {i < chain.games.length && (
                        <ChainEdge
                          gameId={chain.games[i]}
                          winnerId={chain.teams[i]}
                          hypothetical={chain.hypotheticals[i]}
                        />
                      )}
                    </React.Fragment>
                  ))}
                </div>

                {/* Logic explainer */}
                <div className="mt-6 bg-gray-50 rounded-2xl p-4 text-center">
                  <p className="text-[10px] font-bold text-slate-500 leading-relaxed">
                    {chain.teams.map((tid, i) => {
                      const t = findTeam(tid);
                      if (!t) return null;
                      const gameId = chain.games[i];
                      const isHypo = chain.hypotheticals?.[i];
                      const game = gameId && !isHypo ? schedule.find(g => String(g.id) === gameId) : null;
                      const score = gameId && !isHypo ? liveScoresData[gameId] : null;
                      if (i === 0) return <span key={tid}><span className="font-black text-slate-900">{t.name}</span></span>;
                      let scoreStr = '';
                      if (score && game) {
                        scoreStr = game.home === chain.teams[i - 1]
                          ? ` (${score.home}–${score.away})`
                          : ` (${score.away}–${score.home})`;
                      }
                      return (
                        <span key={tid}>
                          {' '}
                          {isHypo
                            ? <span className="text-purple-500 font-black">beats (hypothetical)</span>
                            : <>beat{scoreStr}</>
                          }
                          {' '}
                          <span className="font-black text-slate-900">{t.name}</span>
                        </span>
                      );
                    })}
                    {steps > 1 && (
                      <span className="text-slate-400">
                        {' '}— therefore{' '}
                        <span className="font-black text-slate-700">{findTeam(teamA)?.name}</span>
                        {' '}could theoretically beat{' '}
                        <span className="font-black text-slate-700">{findTeam(teamB)?.name}</span>.
                      </span>
                    )}
                  </p>
                </div>

                {/* Game links — skip hypothetical ones */}
                {chain.games.some((gid, i) => !chain.hypotheticals[i]) && (
                  <div className="mt-4 flex flex-wrap gap-2 justify-center">
                    {chain.games.map((gameId, i) => {
                      if (chain.hypotheticals[i]) return null;
                      return (
                        <Link key={gameId} to={`/game/${gameId}`}
                          className="text-[8px] font-black uppercase tracking-widest text-[#25bee8] hover:underline px-3 py-1 rounded-full bg-blue-50 hover:bg-blue-100 transition-colors">
                          Game {i + 1}: {findTeam(chain.teams[i])?.name} vs {findTeam(chain.teams[i + 1])?.name} →
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Info box */}
        {!teamA && !teamB && (
          <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm p-8 text-center">
            <div className="flex justify-center gap-6 mb-6 opacity-40">
              <div className="flex flex-col items-center gap-1">
                <div className="w-12 h-12 bg-gray-200 rounded-full" />
                <div className="w-16 h-2 bg-gray-200 rounded" />
              </div>
              <div className="flex items-center text-gray-300 font-black text-2xl">→</div>
              <div className="flex flex-col items-center gap-1">
                <div className="w-12 h-12 bg-gray-200 rounded-full" />
                <div className="w-16 h-2 bg-gray-200 rounded" />
              </div>
              <div className="flex items-center text-gray-300 font-black text-2xl">→</div>
              <div className="flex flex-col items-center gap-1">
                <div className="w-12 h-12 bg-gray-200 rounded-full" />
                <div className="w-16 h-2 bg-gray-200 rounded" />
              </div>
            </div>
            <p className="font-black uppercase tracking-tight text-slate-900 text-lg mb-2">How It Works</p>
            <p className="text-slate-400 font-medium text-sm max-w-sm mx-auto leading-relaxed">
              Pick any two FBS teams. The app finds the shortest path of real 2026 wins connecting them —
              proving Team A could "beat" Team B through a chain of results.
            </p>
            <p className="text-slate-300 font-bold text-xs mt-3 uppercase tracking-widest">
              Use the What-If panel above to remove real wins or add hypothetical ones
            </p>
            <p className="text-slate-300 font-bold text-xs mt-1 uppercase tracking-widest">
              Based on 2026 season results · Max {MAX_DEPTH} steps
            </p>
          </div>
        )}

      </div>
    </div>
  );
}

export default WinChain;
