import React, { useCallback, useEffect, useState } from 'react';
import Modal from 'react-modal';
import { lotteryApi, money, todayISO, STATUS_LABEL } from './api';
import { handleError, handleSuccess, dateFormat } from '../Common/utils';
import { Icons } from '../Assest/icons';

const FILTERS = [
    { id: 'active', label: 'Active' },
    { id: 'received', label: 'In stock' },
    { id: 'sold_out', label: 'Sold out' },
    { id: 'settled,returned', label: 'Settled / returned' },
    { id: '', label: 'All' },
];

const STATUS_PILL = { active: 'in-stock', received: 'pill-info', sold_out: 'low-stock', settled: '', returned: 'out-stock' };

const emptyGame = { game_number: '', name: '', ticket_price: '', tickets_per_pack: '' };

function Packs() {
    const { Add } = Icons;
    const isManager = ['Owner', 'Manager'].includes(localStorage.getItem('role'));
    const [games, setGames] = useState([]);
    const [packs, setPacks] = useState([]);
    const [filter, setFilter] = useState('active');
    const [gameModal, setGameModal] = useState(null); // {mode, game}
    const [packModal, setPackModal] = useState(null); // {mode: 'receive'|'activate', pack}
    const [gameForm, setGameForm] = useState(emptyGame);
    const [packForm, setPackForm] = useState({});

    const loadGames = useCallback(async () => {
        try { setGames(await lotteryApi('/games')); } catch (err) { handleError(err.message); }
    }, []);
    const loadPacks = useCallback(async () => {
        try { setPacks(await lotteryApi(`/packs${filter ? `?status=${filter}` : ''}`)); } catch (err) { handleError(err.message); }
    }, [filter]);

    useEffect(() => { loadGames(); }, [loadGames]);
    useEffect(() => { loadPacks(); }, [loadPacks]);
    const reload = () => { loadGames(); loadPacks(); };

    const openGame = (game) => {
        setGameForm(game ? { ...game } : emptyGame);
        setGameModal({ mode: game ? 'edit' : 'add', game });
    };
    const saveGame = async (e) => {
        e.preventDefault();
        try {
            if (gameModal.mode === 'edit') await lotteryApi(`/games/${gameModal.game.id}`, { method: 'PUT', body: gameForm });
            else await lotteryApi('/games', { method: 'POST', body: gameForm });
            handleSuccess(gameModal.mode === 'edit' ? 'Game updated' : 'Game added');
            setGameModal(null);
            reload();
        } catch (err) { handleError(err.message); }
    };

    const openPack = (mode, pack) => {
        const nextBin = Math.max(0, ...packs.filter((p) => p.status === 'active').map((p) => p.bin_number || 0)) + 1;
        setPackForm(mode === 'receive'
            ? { game_id: games.find((g) => g.active)?.id || '', pack_number: '', received_date: todayISO(), activate: true, bin_number: nextBin, start_ticket: 0 }
            : { bin_number: pack.bin_number || nextBin, start_ticket: 0, date: todayISO() });
        setPackModal({ mode, pack });
    };
    const savePack = async (e) => {
        e.preventDefault();
        try {
            if (packModal.mode === 'receive') await lotteryApi('/packs', { method: 'POST', body: packForm });
            else await lotteryApi(`/packs/${packModal.pack.id}/activate`, { method: 'POST', body: packForm });
            handleSuccess(packModal.mode === 'receive' ? (packForm.activate ? 'Pack activated' : 'Pack received') : 'Pack activated');
            setPackModal(null);
            reload();
        } catch (err) { handleError(err.message); }
    };

    const setStatus = async (pack, status) => {
        try {
            await lotteryApi(`/packs/${pack.id}/status`, { method: 'POST', body: { status, date: todayISO() } });
            handleSuccess(`Pack ${pack.pack_number} ${STATUS_LABEL[status].toLowerCase()}`);
            reload();
        } catch (err) { handleError(err.message); }
    };

    const remaining = (p) => p.tickets_per_pack - (p.last_ticket ?? p.start_ticket);

    return (
        <>
            <section className="main">
                <div className="actionBar">
                    <div className="lottery-title">
                        <h2>Packs</h2>
                        <p className="card-subtitle">Receive packs from the lottery, put them in a bin, then settle or return them.</p>
                    </div>
                    <div className="segmented">
                        {FILTERS.map((f) => (
                            <button key={f.label} type="button" className={filter === f.id ? 'active' : ''} onClick={() => setFilter(f.id)}>{f.label}</button>
                        ))}
                    </div>
                    <button type="button" className="btnInv" disabled={!games.length} onClick={() => openPack('receive')}>
                        Receive pack <Add className="iconAction" />
                    </button>
                </div>

                {packs.length === 0 ? (
                    <div className="empty-state">{games.length ? 'No packs here.' : 'Add your scratch-off games first, then receive packs.'}</div>
                ) : (
                    <table className="Expense-table lottery-table">
                        <thead>
                            <tr>
                                <th>Bin</th><th>Game</th><th>Pack</th><th className="num">Price</th><th>Status</th>
                                <th className="num">Sold</th><th className="num">Left</th><th className="num">Sales</th><th>Dates</th><th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {packs.map((p) => (
                                <tr key={p.id}>
                                    <td><span className="bin-badge">{p.bin_number ?? '–'}</span></td>
                                    <td><strong>{p.game_number}</strong> <span className="muted">{p.game_name}</span></td>
                                    <td>{p.pack_number}</td>
                                    <td className="num">{money(p.ticket_price)}</td>
                                    <td><span className={`status ${STATUS_PILL[p.status]}`}>{STATUS_LABEL[p.status]}</span></td>
                                    <td className="num">{p.tickets_sold}</td>
                                    <td className="num">{['active', 'received'].includes(p.status) ? remaining(p) : '–'}</td>
                                    <td className="num">{money(p.sales_amount)}</td>
                                    <td className="muted small">
                                        {p.activated_date ? `On ${dateFormat(p.activated_date)}` : `Received ${dateFormat(p.received_date)}`}
                                        {p.closed_date && <><br />Closed {dateFormat(p.closed_date)}</>}
                                    </td>
                                    <td>
                                        {p.status === 'received' && <button className="btn edit" onClick={() => openPack('activate', p)}>Activate</button>}
                                        {p.status === 'received' && <button className="btn" onClick={() => setStatus(p, 'returned')}>Return</button>}
                                        {['active', 'sold_out'].includes(p.status) && <button className="btn edit" onClick={() => setStatus(p, 'settled')}>Settle</button>}
                                        {p.status === 'active' && <button className="btn" onClick={() => setStatus(p, 'returned')}>Return</button>}
                                        {['settled', 'returned', 'sold_out'].includes(p.status) && <button className="btn" onClick={() => setStatus(p, 'active')}>Reopen</button>}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>

            <section className="main">
                <div className="actionBar">
                    <div className="lottery-title">
                        <h2>Scratch-off games</h2>
                        <p className="card-subtitle">Game number, ticket price and tickets per pack, as printed on the pack.</p>
                    </div>
                    <button type="button" className="btnInv" onClick={() => openGame(null)}>Add game <Add className="iconAction" /></button>
                </div>
                {games.length === 0 ? <div className="empty-state">No games yet.</div> : (
                    <table className="Expense-table lottery-table">
                        <thead>
                            <tr><th>Game #</th><th>Name</th><th className="num">Price</th><th className="num">Tickets / pack</th><th className="num">Pack value</th><th className="num">Active</th><th className="num">In stock</th><th>Action</th></tr>
                        </thead>
                        <tbody>
                            {games.map((g) => (
                                <tr key={g.id} className={g.active ? '' : 'row-muted'}>
                                    <td><strong>{g.game_number}</strong></td>
                                    <td>{g.name}{!g.active && <span className="muted"> (inactive)</span>}</td>
                                    <td className="num">{money(g.ticket_price)}</td>
                                    <td className="num">{g.tickets_per_pack}</td>
                                    <td className="num">{money(g.ticket_price * g.tickets_per_pack)}</td>
                                    <td className="num">{g.active_packs}</td>
                                    <td className="num">{g.packs_in_stock}</td>
                                    <td>
                                        <button className="btn edit" onClick={() => openGame(g)}>Edit</button>
                                        {isManager && (
                                            <button className="btn delete" onClick={async () => {
                                                try { await lotteryApi(`/games/${g.id}`, { method: 'DELETE' }); handleSuccess('Game deleted'); reload(); }
                                                catch (err) { handleError(err.message); }
                                            }}>Delete</button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>

            <Modal isOpen={!!gameModal} onRequestClose={() => setGameModal(null)} ariaHideApp={false} className="demo lottery-modal">
                <form onSubmit={saveGame}>
                    <h2>{gameModal?.mode === 'edit' ? 'Edit game' : 'Add scratch-off game'}</h2>
                    <label className="lottery-field"><span>Game number</span>
                        <input value={gameForm.game_number} onChange={(e) => setGameForm({ ...gameForm, game_number: e.target.value })} placeholder="e.g. 1234" required /></label>
                    <label className="lottery-field"><span>Name</span>
                        <input value={gameForm.name} onChange={(e) => setGameForm({ ...gameForm, name: e.target.value })} placeholder="e.g. Lucky 7s" required /></label>
                    <div className="two-col">
                        <label className="lottery-field"><span>Ticket price ($)</span>
                            <input inputMode="decimal" value={gameForm.ticket_price} onChange={(e) => setGameForm({ ...gameForm, ticket_price: e.target.value })} placeholder="5" required /></label>
                        <label className="lottery-field"><span>Tickets per pack</span>
                            <input inputMode="numeric" value={gameForm.tickets_per_pack} onChange={(e) => setGameForm({ ...gameForm, tickets_per_pack: e.target.value })} placeholder="60" required /></label>
                    </div>
                    {gameModal?.mode === 'edit' && (
                        <label className="check-row"><input type="checkbox" checked={!!gameForm.active} onChange={(e) => setGameForm({ ...gameForm, active: e.target.checked })} /> Still selling this game</label>
                    )}
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={() => setGameModal(null)}>Cancel</button>
                        <button type="submit">Save</button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={!!packModal} onRequestClose={() => setPackModal(null)} ariaHideApp={false} className="demo lottery-modal">
                <form onSubmit={savePack}>
                    <h2>{packModal?.mode === 'receive' ? 'Receive pack' : `Activate pack ${packModal?.pack?.pack_number}`}</h2>
                    {packModal?.mode === 'receive' && (
                        <>
                            <label className="lottery-field"><span>Game</span>
                                <select value={packForm.game_id} onChange={(e) => setPackForm({ ...packForm, game_id: Number(e.target.value) })} required>
                                    {games.filter((g) => g.active).map((g) => <option key={g.id} value={g.id}>{g.game_number} · {g.name} · {money(g.ticket_price)}</option>)}
                                </select></label>
                            <div className="two-col">
                                <label className="lottery-field"><span>Pack number</span>
                                    <input value={packForm.pack_number} onChange={(e) => setPackForm({ ...packForm, pack_number: e.target.value })} placeholder="e.g. 0451" required /></label>
                                <label className="lottery-field"><span>Received on</span>
                                    <input type="date" value={packForm.received_date} max={todayISO()} onChange={(e) => setPackForm({ ...packForm, received_date: e.target.value })} /></label>
                            </div>
                            <label className="check-row"><input type="checkbox" checked={packForm.activate} onChange={(e) => setPackForm({ ...packForm, activate: e.target.checked })} /> Activate now and put it in a bin</label>
                        </>
                    )}
                    {(packModal?.mode === 'activate' || packForm.activate) && (
                        <div className="two-col">
                            <label className="lottery-field"><span>Bin / slot</span>
                                <input inputMode="numeric" value={packForm.bin_number} onChange={(e) => setPackForm({ ...packForm, bin_number: e.target.value })} /></label>
                            <label className="lottery-field"><span>First ticket #</span>
                                <input inputMode="numeric" value={packForm.start_ticket} onChange={(e) => setPackForm({ ...packForm, start_ticket: e.target.value })} /></label>
                        </div>
                    )}
                    <div className="modal-actions">
                        <button type="button" className="btn-secondary" onClick={() => setPackModal(null)}>Cancel</button>
                        <button type="submit">{packModal?.mode === 'receive' && !packForm.activate ? 'Receive' : 'Activate'}</button>
                    </div>
                </form>
            </Modal>
        </>
    );
}

export default Packs;
