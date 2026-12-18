import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import './Lottery.css';
import CountSheet from './CountSheet';
import TerminalReport from './TerminalReport';
import Packs from './Packs';
import MonthlyReport from './MonthlyReport';
import { todayISO } from './api';

const TABS = [
    { id: 'count', label: 'Scratch-off count' },
    { id: 'terminal', label: 'Terminal & day close' },
    { id: 'packs', label: 'Packs & games' },
    { id: 'monthly', label: 'Monthly report', managers: true },
];

function Lottery() {
    const [params, setParams] = useSearchParams();
    const [date, setDate] = useState(params.get('date') || todayISO());
    const isManager = ['Owner', 'Manager'].includes(localStorage.getItem('role'));
    const tabs = TABS.filter((t) => !t.managers || isManager);
    const tab = tabs.some((t) => t.id === params.get('tab')) ? params.get('tab') : 'count';

    const pick = (id) => setParams({ tab: id, date }, { replace: true });
    const changeDate = (value) => {
        setDate(value);
        setParams({ tab, date: value }, { replace: true });
    };

    return (
        <div className="page lottery">
            <div className="page-header">
                <div>
                    <h1>Lottery</h1>
                    <p className="page-subtitle">Instant scratch-off packs, terminal sales and the daily lottery close.</p>
                </div>
                {tab !== 'monthly' && tab !== 'packs' && (
                    <label className="lottery-date">
                        Business day
                        <input type="date" value={date} max={todayISO()} onChange={(e) => e.target.value && changeDate(e.target.value)} />
                    </label>
                )}
            </div>

            <div className="lottery-tabs" role="tablist">
                {tabs.map((t) => (
                    <button key={t.id} type="button" role="tab" aria-selected={tab === t.id}
                        className={`lottery-tab ${tab === t.id ? 'active' : ''}`} onClick={() => pick(t.id)}>
                        {t.label}
                    </button>
                ))}
            </div>

            {tab === 'count' && <CountSheet date={date} />}
            {tab === 'terminal' && <TerminalReport date={date} />}
            {tab === 'packs' && <Packs />}
            {tab === 'monthly' && <MonthlyReport />}
        </div>
    );
}

export default Lottery;
