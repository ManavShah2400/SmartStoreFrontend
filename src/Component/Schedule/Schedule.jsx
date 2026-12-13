import { useEffect, useState } from "react";
import { Calendar, dateFnsLocalizer, Views } from "react-big-calendar";
import { parse, startOfWeek, format, getDay } from "date-fns";
import { Icons } from "../Assest/icons";
import enUS from "date-fns/locale/en-US";
import AddShiftModal from "./AddShiftModal";
import './Schdeule.css';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import Modal from "react-modal";
import { baseUrl, toLocalDate } from "../Common/utils";
const locales = { "en-US": enUS };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

// Join a shift's date with a "HH:mm:ss" time
const shiftTime = (shift, time, addDays = 0) => {
    const date = toLocalDate(shift.shift_date);
    const [hours, minutes] = time.split(':').map(Number);
    date.setDate(date.getDate() + addDays);
    date.setHours(hours, minutes);
    return date;
};

function Schedule() {
    const { Add } = Icons;
    const [view, setView] = useState(Views.MONTH)
    const [date, setDate] = useState(new Date())
    const [, setLoading] = useState(false);
    const [events, setEvents] = useState([]);
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [storeId, setStoreId] = useState(null);
    const [modalMode, setModalMode] = useState(null);

    const fetchShifts = async (storeIdParam) => {
        const token = localStorage.getItem('token');
        if (!storeIdParam) return null;
        try {
            setLoading(true);
            const response = await fetch(`${baseUrl}/schedule/get/${storeIdParam}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            const result = await response.json();

            if (response.ok) {
                const formattedEvents = result.data.map(item => ({
                    title: `${item.name || 'Unknown Staff'} (${item.start_time.slice(0, 5)}-${item.end_time.slice(0, 5)})`,
                    start: shiftTime(item, item.start_time),
                    // A shift that ends before it starts runs past midnight
                    end: shiftTime(item, item.end_time, item.end_time <= item.start_time ? 1 : 0),
                    role: item.role || 'Unknown',
                    staffName: item.name || 'Unknown',
                    raw: item
                }));

                setEvents(formattedEvents);
                // console.log("Schedule fetched:", formattedEvents);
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

    const handleSelectEvent = (event) => {
        setModalMode('edit');
        setSelectedEvent(event);
    }
    const handleClose = () => {
        setModalMode(null);
        setSelectedEvent(null);
    }

    const eventStyleGetter = (event) => {
        const roleColors = {
            Manager: "#8b5cf6",
            Cashier: "#0e9f78",
            Cleaner: "#f59e0b",
        };

        return {
            style: {
                backgroundColor: roleColors[event.role] || "#0ea5e9",
                color: "#fff",
                borderRadius: "6px",
                border: "none",
            },
        };
    };

    return (
        <div className="main schedule">
            <div className="actionBar">
                <h1>Staff Schedule</h1>
                <button type="button" className="btnInv" onClick={() => setModalMode('add')}>
                    <Add className="iconAction" /> Add Shift
                </button>
            </div>
            <Modal
                isOpen={modalMode != null}
                onRequestClose={handleClose}
                ariaHideApp={false}
                id="add-shift"
                className="demo">
                <AddShiftModal
                    onClose={handleClose}
                    event={modalMode === 'edit' ? selectedEvent : null}
                    onSuccess={() => fetchShifts(storeId)}
                    storeId={storeId}
                />
            </Modal>
            <Calendar
                localizer={localizer}
                events={events}
                startAccessor="start"
                endAccessor="end"
                onSelectEvent={handleSelectEvent}
                eventPropGetter={eventStyleGetter}
                view={view}
                onView={setView}
                date={date}
                onNavigate={setDate}
                style={{ height: 640 }}
            />

        </div>
    );
}

export default Schedule;
