import React, { useEffect, useState } from "react";
import { Calendar, dateFnsLocalizer, Views, momentLocalizer } from "react-big-calendar";
import { parse, startOfWeek, format, getDay } from "date-fns";
import enUS from "date-fns/locale/en-US";
import AddShiftModal from "./AddShiftModal";
import ShiftDetailsModal from "./ShiftDetailsModal";
import '/Users/manavshah/Study/Company/ims_frontend/src/Component/Schedule/Schdeule.css';
import 'react-big-calendar/lib/css/react-big-calendar.css';

const locales = { "en-US": enUS };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

function Schedule() {
    const [view, setView] = useState(Views.MONTH)
    const [date, setDate] = useState(new Date())
    const [loading, setLoading] = useState(false);
    const [events, setEvents] = useState([]);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [storeId, setStoreId] = useState(null);

    const fetchShifts = async (storeIdParam) => {
        const token = localStorage.getItem('token');
        if (!storeIdParam) return null;
        try {
            setLoading(true);
            const response = await fetch(`http://localhost:8080/schedule/store/${storeIdParam}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();

            if (response.ok) {
                const formattedEvents = result.data.map(item => ({
                    title: `${item.staffId?.name || 'Unknown Staff'} (${item.startTime}-${item.endTime})`,
                    start: new Date(`${item.shiftDate.slice(0, 10)}T${item.startTime}`),
                    end: new Date(`${item.shiftDate.slice(0, 10)}T${item.endTime}`),
                    role: item.staffId?.role || 'Unknown',
                    location: item.location,
                    staffName: item.staffId?.name || 'Unknown',
                    raw: item
                }));

                setEvents(formattedEvents);
                console.log("Schedule fetched:", formattedEvents);
            } else {
                console.error("Error fetching schedule:", result.message);
                setEvents([]);
            }

        } catch (err) {
            console.error("Fetch error:", err);
            setEvents([]);
        } finally {
            setLoading(false);
        }
    };

    // On component load, set storeId from localStorage
    useEffect(() => {
        const savedStoreId = localStorage.getItem('storeId');
        setStoreId(savedStoreId);
    }, []);

    // Whenever storeId updates, fetch schedule
    useEffect(() => {
        if (storeId) {
            fetchShifts(storeId);
        }
    }, [storeId]);

    const handleSelectEvent = (event) => setSelectedEvent(event);
    const handleCloseDetails = () => setSelectedEvent(null);
    const handleCloseAdd = () => {
        setShowDetailModal(false);
        setShowAddModal(false);
        fetchShifts(storeId);
    };

    const eventStyleGetter = (event) => {
        const roleColors = {
            Manager: "#5cb85c",
            Cashier: "#f0ad4e",
            Cleaner: "#d9534f",
        };

        return {
            style: {
                backgroundColor: roleColors[event.role] || "#3174ad",
                color: "#fff",
                borderRadius: "5px",
            },
        };
    };

    return (
        <div className="schedule">
            <div className="schedule__header">
                <h2 className="schedule__title">Staff Schedule</h2>
                <button onClick={() => setShowAddModal(true)} className="schedule__add-btn">
                    + Add Shift
                </button>
            </div>

            <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                onSelectEvent={handleSelectEvent}
                eventPropGetter={eventStyleGetter}
                view={view}               // controlled view
                onView={setView}          // handle user view changes
                date={date}               // controlled date
                onNavigate={setDate}      // handle user navigation (prev/next)
                style={{ height: 500 }}
            />

            {showAddModal && (
                <AddShiftModal
                    onClose={handleCloseAdd}
                    onSuccess={() => fetchShifts(storeId)}
                    storeId={storeId}
                />
            )}
            {selectedEvent && (
                <ShiftDetailsModal
                    event={selectedEvent}
                    onClose={handleCloseDetails}
                />
            )}
        </div>
    );
}

export default Schedule;
