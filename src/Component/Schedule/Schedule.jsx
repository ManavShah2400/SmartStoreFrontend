import { useEffect, useState } from "react";
import { Calendar, dateFnsLocalizer, Views } from "react-big-calendar";
import { parse, startOfWeek, format, getDay } from "date-fns";
import { Icons } from "../Assest/icons";
import enUS from "date-fns/locale/en-US";
import AddShiftModal from "./AddShiftModal";
import '/Users/manavshah/Study/Company/ims_frontend/src/Component/Schedule/Schdeule.css';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import Modal from "react-modal";
import { baseUrl } from "../Common/utils";
const locales = { "en-US": enUS };
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales });

function Schedule() {
    const { Add } = Icons;
    const [view, setView] = useState(Views.MONTH)
    const [date, setDate] = useState(new Date())
    const [loading, setLoading] = useState(false);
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
                    title: `${item.staffId?.name || 'Unknown Staff'} (${item.startTime}-${item.endTime})`,
                    start: new Date(`${item.shiftDate.slice(0, 10)}T${item.startTime}`),
                    end: new Date(`${item.shiftDate.slice(0, 10)}T${item.endTime}`),
                    role: item.staffId?.role || 'Unknown',
                    location: item.location,
                    staffName: item.staffId?.name || 'Unknown',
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
                style={{ height: 500 }}
            />

        </div>
    );
}

export default Schedule;
