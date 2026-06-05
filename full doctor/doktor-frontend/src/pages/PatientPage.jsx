import { useState, useEffect } from "react";
import {
  getMyAppointments,
  bookAppointment,
  cancelAppointment,
  getAllDoctors,
  getAllLocations,
  searchLocations,
  logout,
} from "../api";
import styles from "./styles/PatientPage.module.css";

export default function PatientPage({ user, onLogout }) {
  const [tab, setTab] = useState("appointments");

  const [appointments, setAppointments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [locations, setLocations] = useState([]);
  const [nearbyLocations, setNearbyLocations] = useState([]);

  const [booking, setBooking] = useState({
    doctorUuid: "",
    locationId: "",
    date: "",
    start: "",
    end: "",
  });

  const [search, setSearch] = useState({
    latitude: "",
    longitude: "",
    radius: 5000,
  });

  useEffect(() => {
    getMyAppointments().then(setAppointments).catch(console.error);
    getAllDoctors().then(setDoctors).catch(console.error);
    getAllLocations().then(setLocations).catch(console.error);
  }, []);

  async function handleCancel(uuid) {
    if (!confirm("Cancel this appointment?")) return;
    try {
      await cancelAppointment(uuid);
      setAppointments((a) => a.filter((x) => x.uuid !== uuid));
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleBook(e) {
    e.preventDefault();
    try {
      const appt = await bookAppointment(
        booking.doctorUuid,
        Number(booking.locationId),
        booking.date,
        booking.start,
        booking.end
      );
      setAppointments((a) => [...a, appt]);
      setBooking({
        doctorUuid: "",
        locationId: "",
        date: "",
        start: "",
        end: "",
      });
      alert("Appointment booked!");
      setTab("appointments");
    } catch (err) {
      alert(err.message);
    }
  }

  async function handleSearch(e) {
    e.preventDefault();
    try {
      const results = await searchLocations(
        Number(search.latitude),
        Number(search.longitude),
        Number(search.radius)
      );
      setNearbyLocations(results);
    } catch (err) {
      alert(err.message);
    }
  }

  function selectDoctor(uuid) {
    setBooking((b) => ({ ...b, doctorUuid: uuid }));
    setTab("book");
  }

  async function handleLogout() {
    await logout().catch(() => {});
    onLogout();
  }

  return (
    <div className={styles.main}>
      <div className={styles.headerZone}>
        <div className={styles.welcome}>
          <h2>Patient Dashboard</h2>
          <p>Welcome back, {user.username}</p>
        </div>
        <button className={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>

      <nav className={styles.navigation}>
        <button
          className={tab === "appointments" ? styles.activeTab : ""}
          onClick={() => setTab("appointments")}
        >
          My Appointments
        </button>
        <button
          className={tab === "find" ? styles.activeTab : ""}
          onClick={() => setTab("find")}
        >
          Find Doctors
        </button>
        <button
          className={tab === "book" ? styles.activeTab : ""}
          onClick={() => setTab("book")}
        >
          Book Appointment
        </button>
      </nav>

      {tab === "appointments" && (
        <div className={styles.section}>
          <h2>My Appointments</h2>
          {appointments.length === 0 && (
            <p className={styles.emptyMessage}>No upcoming appointments.</p>
          )}
          <div className={styles.listGrid}>
            {appointments.map((a) => (
              <div key={a.uuid} className={styles.card}>
                <div className={styles.appointmentInfo}>
                  <strong>{a.date}</strong> {a.start}–{a.end} · Dr.{" "}
                  {a.doctorUsername} · {a.locationName}
                </div>
                <button
                  className={styles.cancelButton}
                  onClick={() => handleCancel(a.uuid)}
                >
                  Cancel
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "find" && (
        <div className={styles.section}>
          <h2>All Doctors</h2>
          {doctors.length === 0 && (
            <p className={styles.emptyMessage}>No doctors found.</p>
          )}
          <div className={styles.listGrid}>
            {doctors.map((d) => (
              <div key={d.uuid} className={styles.card}>
                <div className={styles.appointmentInfo}>
                  <strong>{d.username}</strong>
                  {d.specializations?.length > 0 && (
                    <span>
                      {" "}
                      — {d.specializations.map((s) => s.name).join(", ")}
                    </span>
                  )}
                </div>
                <button
                  className={styles.bookButton}
                  onClick={() => selectDoctor(d.uuid)}
                >
                  Book with this doctor
                </button>
              </div>
            ))}
          </div>

          <h3 className={styles.subHeading}>Search Doctors by Location</h3>
          <p className={styles.tabSubText}>
            Enter coordinates and a radius to find clinics near a point.
          </p>
          <form className={styles.formContainer} onSubmit={handleSearch}>
            <div className={styles.formRow}>
              <div>
                <label className={styles.label}>Latitude</label>
                <input
                  type="number"
                  step="any"
                  className={styles.input}
                  value={search.latitude}
                  onChange={(e) =>
                    setSearch((s) => ({ ...s, latitude: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className={styles.label}>Longitude</label>
                <input
                  type="number"
                  step="any"
                  className={styles.input}
                  value={search.longitude}
                  onChange={(e) =>
                    setSearch((s) => ({ ...s, longitude: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className={styles.label}>Radius (meters)</label>
                <input
                  type="number"
                  className={styles.input}
                  value={search.radius}
                  onChange={(e) =>
                    setSearch((s) => ({ ...s, radius: e.target.value }))
                  }
                />
              </div>
            </div>
            <button type="submit" className={styles.submitButton}>
              Search
            </button>
          </form>

          {nearbyLocations.length > 0 && (
            <div>
              <h3 className={styles.subHeading}>Nearby locations</h3>
              <div className={styles.listGrid}>
                {nearbyLocations.map((l) => (
                  <div key={l.id} className={styles.locationCard}>
                    <strong>{l.name}</strong> — {l.city}, {l.address}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "book" && (
        <div className={styles.section}>
          <h2>Book an Appointment</h2>
          <p className={styles.tabSubText}>
            The time slot must fall within the doctor's availability for that
            day.
          </p>
          <form className={styles.formContainer} onSubmit={handleBook}>
            <label className={styles.label}>Doctor</label>
            <select
              className={styles.select}
              value={booking.doctorUuid}
              onChange={(e) =>
                setBooking((b) => ({ ...b, doctorUuid: e.target.value }))
              }
              required
            >
              <option value="">Select doctor</option>
              {doctors.map((d) => (
                <option key={d.uuid} value={d.uuid}>
                  {d.username}
                </option>
              ))}
            </select>

            <label className={styles.label}>Location</label>
            <select
              className={styles.select}
              value={booking.locationId}
              onChange={(e) =>
                setBooking((b) => ({ ...b, locationId: e.target.value }))
              }
              required
            >
              <option value="">Select location</option>
              {locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} — {l.city}
                </option>
              ))}
            </select>

            <div className={styles.formRow}>
              <div>
                <label className={styles.label}>Date</label>
                <input
                  type="date"
                  className={styles.input}
                  value={booking.date}
                  onChange={(e) =>
                    setBooking((b) => ({ ...b, date: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className={styles.label}>Start time</label>
                <input
                  type="time"
                  className={styles.input}
                  value={booking.start}
                  onChange={(e) =>
                    setBooking((b) => ({ ...b, start: e.target.value }))
                  }
                  required
                />
              </div>
              <div>
                <label className={styles.label}>End time</label>
                <input
                  type="time"
                  className={styles.input}
                  value={booking.end}
                  onChange={(e) =>
                    setBooking((b) => ({ ...b, end: e.target.value }))
                  }
                  required
                />
              </div>
            </div>

            <button type="submit" className={styles.submitButton}>
              Book appointment
            </button>
          </form>
        </div>
      )}
    </div>
  );
}