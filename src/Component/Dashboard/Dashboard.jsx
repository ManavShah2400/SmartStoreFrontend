import React from "react";
import './Dashboard.css';
import {FaMoneyBillTrendUp} from 'react-icons/fa6';

function Dashboard() {
    return (
        <>
            <div className="cards">
                <div className="card">
                    Inventory
                </div>
                <div className="card">
                    Top Seller
                </div>
                <div className="card">
                    <FaMoneyBillTrendUp /> Profit This month
                </div>
            </div>
            <div className="charts">
                <div className="chart">
                    Sales
                </div>
                <div className="task">
                    Tasks
                </div>
            </div>
        </>
    );
}

export default Dashboard;