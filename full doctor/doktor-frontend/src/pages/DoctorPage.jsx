import { useState, useEffect } from "react";
import {
  getMyAppointments, cancelAppointment,
  addAvailability, 
  getAllLocations, createLocation,
  getAllSpecializations, createSpecialization, addMySpecialization, removeMySpecialization,
  logout,
} from "../api";
import styles from "./styles/DoctorPage.module.css";
import MapPicker from "./MapPicker";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function DoctorPage({ user, onLogout }) {
  const [tab, setTab] = useState("appointments");

  const [appointments, setAppointments] = useState([]);
  const [locations, setLocations] = useState([]);
  const [mySpecializationIds, setMySpecializationIds] = useState([]); 
  const [allSpecializations, setAllSpecializations] = useState([]);

  const [avail, setAvail] = useState({ locationId: "", start: "", end: "", dayOfWeek: 1 });
  const [bulkAvail, setBulkAvail] = useState({ locationId: "", start: "", end: "", days: [] });
  const [bulkResult, setBulkResult] = useState(null);
  const [availMode, setAvailMode] = useState("single");

  const [loc, setLoc] = useState({
    name: "", description: "", latitude: "", longitude: "", city: "", address: "", postalCode: "",
  });

  const [newSpec, setNewSpec] = useState({ name: "", description: "" });

  useEffect(() => {
    refreshData();
  }, []);

  function refreshData() {
    getMyAppointments().then(setAppointments).catch(console.error);
    getAllLocations().then(setLocations).catch(console.error);
    getAllSpecializations().then(setAllSpecializations).catch(console.error);
    
    if (user.specializations) {
      setMySpecializationIds(user.specializations.map(s => s.id));
    }
  }

  const handleCreateLocation = (e) => {
    e.preventDefault();
    createLocation(loc.name, loc.description, Number(loc.latitude), Number(loc.longitude), loc.city, loc.address, loc.postalCode)
      .then(() => {
        setLoc({ name: "", description: "", latitude: "", longitude: "", city: "", address: "", postalCode: "" });
        getAllLocations().then(setLocations);
      })
      .catch((err) => {
        alert(`Failed to create location: ${err.message} (Are you logged in as an administrator?)`);
      });
  };

  const handleAddAvail = (e) => {
    e.preventDefault();
    addAvailability(Number(avail.locationId), avail.start, avail.end, Number(avail.dayOfWeek))
      .then(() => refreshData())
      .catch(err => alert(err.message));
  };

  const handleBulkAvail = async (e) => {
    e.preventDefault();
    setBulkResult(null);
    let succeeded = [];
    let failed = [];

    for (const day of bulkAvail.days) {
      try {
        await addAvailability(Number(bulkAvail.locationId), bulkAvail.start, bulkAvail.end, Number(day));
        succeeded.push(DAYS[day - 1]);
      } catch (err) {
        failed.push({ day: DAYS[day - 1], reason: err.message });
      }
    }

    setBulkResult({ succeeded, failed });
    refreshData();
  };

  const handleCreateSpecialization = (e) => {
    e.preventDefault();
    createSpecialization(newSpec.name, newSpec.description)
      .then(() => {
        setNewSpec({ name: "", description: "" });
        getAllSpecializations().then(setAllSpecializations); 
      })
      .catch((err) => alert(`Failed to create specialization: ${err.message}`));
  };

  const handleToggleSpecialization = (specId) => {
    const isAssigned = mySpecializationIds.includes(specId);
    
    if (isAssigned) {
      removeMySpecialization(specId)
        .then(() => {
          setMySpecializationIds(prev => prev.filter(id => id !== specId));
        })
        .catch(alert);
    } else {
      addMySpecialization(specId)
        .then(() => {
          setMySpecializationIds(prev => [...prev, specId]);
        })
        .catch(alert);
    }
  };

  return (
    <div className={styles.main}>
      <header>
        <div className={styles.welcome}>
          <div className={styles.robimyTrick}></div>
          <h2>Dr. {user.username}</h2>
          <p>Medical Practitioner Hub</p>
        </div>
        <nav className={styles.navigation}>
          <button className={tab === "appointments" ? styles.active : ""} onClick={() => setTab("appointments")}>Bookings</button>
          <button className={tab === "availability" ? styles.active : ""} onClick={() => setTab("availability")}>Availability</button>
          <button className={tab === "locations" ? styles.active : ""} onClick={() => setTab("locations")}>Clinics</button>
          <button className={tab === "specializations" ? styles.active : ""} onClick={() => setTab("specializations")}>Specializations</button>
          <button onClick={onLogout}>Sign Out</button>
        </nav>
        
      </header>

      {tab === "appointments" && (
        <div className={styles.section}>
          <h2>Patient Consultations</h2>
          {appointments.length === 0 && <p className={styles.emptyMessage}>No active scheduled consults found.</p>}
          {appointments.map(a => (
            <div key={a.uuid} className={styles.card}>
              <p className={styles.appointmentInfo}><strong>Patient Profile:</strong> {a.customerEmail || "Anonymous Case"}</p>
              <p className={styles.appointmentInfo}><strong>Time:</strong> {a.date} ({a.start} - {a.end})</p>
              <button className={styles.cancelButton} onClick={() => cancelAppointment(a.uuid).then(refreshData)}>Cancel Session</button>
            </div>
          ))}
        </div>
      )}

      {tab === "availability" && (
        <div className={styles.section}>
          <h2>Set Schedule Slots</h2>

          <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
            <button
              type="button"
              onClick={() => setAvailMode("single")}
              style={{
                padding: "8px 18px", borderRadius: "6px", fontWeight: "bold", cursor: "pointer",
                background: availMode === "single" ? "#099078" : "transparent",
                color: availMode === "single" ? "white" : "#099078",
                border: "2px solid #099078",
              }}
            >
              Single day
            </button>
            <button
              type="button"
              onClick={() => setAvailMode("bulk")}
              style={{
                padding: "8px 18px", borderRadius: "6px", fontWeight: "bold", cursor: "pointer",
                background: availMode === "bulk" ? "#099078" : "transparent",
                color: availMode === "bulk" ? "white" : "#099078",
                border: "2px solid #099078",
              }}
            >
              Entire week
            </button>
          </div>

          {availMode === "single" && (
            <form onSubmit={handleAddAvail}>
              <label className={styles.label}>Select Clinic Facility</label>
              <select className={styles.select} value={avail.locationId} onChange={e => setAvail(a => ({ ...a, locationId: e.target.value }))} required>
                <option value="">Choose Clinic...</option>
                {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>

              <label className={styles.label}>Day of Week</label>
              <select className={styles.select} value={avail.dayOfWeek} onChange={e => setAvail(a => ({ ...a, dayOfWeek: e.target.value }))}>
                {DAYS.map((d, i) => <option key={d} value={i + 1}>{d}</option>)}
              </select>

              <label className={styles.label}>Start Window</label>
              <input className={styles.input} type="time" value={avail.start} onChange={e => setAvail(a => ({ ...a, start: e.target.value }))} required />

              <label className={styles.label}>End Window</label>
              <input className={styles.input} type="time" value={avail.end} onChange={e => setAvail(a => ({ ...a, end: e.target.value }))} required />

              <button className={styles.submitButton} type="submit">Establish Availability</button>
            </form>
          )}

          {availMode === "bulk" && (
            <form onSubmit={handleBulkAvail}>
              <label className={styles.label}>Select Clinic Facility</label>
              <select className={styles.select} value={bulkAvail.locationId} onChange={e => setBulkAvail(a => ({ ...a, locationId: e.target.value }))} required>
                <option value="">Choose Clinic...</option>
                {locations.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select>

              <label className={styles.label}>Time Window (same for all selected days)</label>
              <div style={{ display: "flex", gap: "12px", alignItems: "center", marginBottom: "12px" }}>
                <input className={styles.input} style={{ margin: 0, flex: 1 }} type="time" value={bulkAvail.start} onChange={e => setBulkAvail(a => ({ ...a, start: e.target.value }))} required />
                <span style={{ color: "#666" }}>to</span>
                <input className={styles.input} style={{ margin: 0, flex: 1 }} type="time" value={bulkAvail.end} onChange={e => setBulkAvail(a => ({ ...a, end: e.target.value }))} required />
              </div>

              <label className={styles.label}>Days</label>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "16px" }}>
                {DAYS.map((d, i) => {
                  const val = i + 1;
                  const selected = bulkAvail.days.includes(val);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setBulkAvail(a => ({
                        ...a,
                        days: selected ? a.days.filter(x => x !== val) : [...a.days, val]
                      }))}
                      style={{
                        padding: "8px 14px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold",
                        background: selected ? "#099078" : "transparent",
                        color: selected ? "white" : "#099078",
                        border: "2px solid #099078",
                        transition: "all 0.15s",
                      }}
                    >
                      {d.slice(0, 3)}
                    </button>
                  );
                })}
              </div>

              <div style={{ display: "flex", gap: "10px", alignItems: "center", marginBottom: "8px" }}>
                <button
                  type="button"
                  onClick={() => setBulkAvail(a => ({ ...a, days: [1,2,3,4,5] }))}
                  style={{ fontSize: "0.85rem", background: "none", border: "none", color: "#099078", cursor: "pointer", textDecoration: "underline", padding: 0 }}
                >
                  Weekdays
                </button>
                <button
                  type="button"
                  onClick={() => setBulkAvail(a => ({ ...a, days: [6,7] }))}
                  style={{ fontSize: "0.85rem", background: "none", border: "none", color: "#099078", cursor: "pointer", textDecoration: "underline", padding: 0 }}
                >
                  Weekend
                </button>
                <button
                  type="button"
                  onClick={() => setBulkAvail(a => ({ ...a, days: [1,2,3,4,5,6,7] }))}
                  style={{ fontSize: "0.85rem", background: "none", border: "none", color: "#099078", cursor: "pointer", textDecoration: "underline", padding: 0 }}
                >
                  All week
                </button>
                <button
                  type="button"
                  onClick={() => setBulkAvail(a => ({ ...a, days: [] }))}
                  style={{ fontSize: "0.85rem", background: "none", border: "none", color: "#888", cursor: "pointer", textDecoration: "underline", padding: 0 }}
                >
                  Clear
                </button>
              </div>

              <button
                className={styles.submitButton}
                type="submit"
                disabled={bulkAvail.days.length === 0}
                style={{ opacity: bulkAvail.days.length === 0 ? 0.5 : 1 }}
              >
                Schedule {bulkAvail.days.length > 0 ? `${bulkAvail.days.length} day${bulkAvail.days.length > 1 ? "s" : ""}` : "selected days"}
              </button>

              {bulkResult && (
                <div style={{ marginTop: "16px", padding: "12px", borderRadius: "8px", background: "rgba(9,144,120,0.07)", border: "1px solid rgba(9,144,120,0.2)" }}>
                  {bulkResult.succeeded.length > 0 && (
                    <p style={{ color: "#099078", margin: "0 0 6px 0" }}>
                      ✓ Scheduled: {bulkResult.succeeded.join(", ")}
                    </p>
                  )}
                  {bulkResult.failed.length > 0 && (
                    <div>
                      {bulkResult.failed.map(f => (
                        <p key={f.day} style={{ color: "#a86e4c;", margin: "2px 0", fontSize: "0.9rem" }}>
                          ✗ {f.day}: {f.reason}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </form>
          )}
        </div>
      )}

      {tab === "locations" && (
        <div className={styles.section}>
          <h2>Clinic Facilities</h2>
          {locations.map(l => (
            <div key={l.id} className={styles.locationCard}>
              <h3>{l.name}</h3>
              <p>{l.city} — Coordinates: [{l.latitude}, {l.longitude}]</p>
            </div>
          ))}

          <form onSubmit={handleCreateLocation} style={{ marginTop: "25px" }}>
            <h3>Register New Location Point</h3>
            <p className={styles.emptyMessage} style={{ marginBottom: "10px", fontSize: "0.85rem" }}>
            </p>
            <label className={styles.label}>Facility Name</label>
            <input className={styles.input} value={loc.name} onChange={e => setLoc(l => ({ ...l, name: e.target.value }))} required />

            <label className={styles.label}>Latitude Location</label>
            <input className={styles.input} type="number" step="any" value={loc.latitude} onChange={e => setLoc(l => ({ ...l, latitude: e.target.value }))} required />

            <label className={styles.label}>Longitude Location</label>
            <input className={styles.input} type="number" step="any" value={loc.longitude} onChange={e => setLoc(l => ({ ...l, longitude: e.target.value }))} required />

            <MapPicker onSelectCoordinates={(lat, lng) => setLoc(l => ({ ...l, latitude: lat, longitude: lng }))} />

            <label className={styles.label}>City</label>
            <input className={styles.input} value={loc.city} onChange={e => setLoc(l => ({ ...l, city: e.target.value }))} />
            <button className={styles.submitButton} type="submit">Create Facility</button>
          </form>
        </div>
      )}

      {tab === "specializations" && (
        <div className={styles.section}>
          <h2>Manage My Medical Practices</h2>
          <p className={styles.emptyMessage} style={{ marginBottom: "20px" }}>
          </p>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px", marginBottom: "35px" }}>
            {allSpecializations.map(s => {
              const hasSpec = mySpecializationIds.includes(s.id);
              return (
                <div 
                  key={s.id} 
                  className={styles.specCard} 
                  style={{ 
                    display: "flex", 
                    justifyContent: "space-between", 
                    alignItems: "center",
                    borderLeft: hasSpec ? "6px solid #099078" : "2px solid black"
                  }}
                >
                  <div style={{ flexGrow: 1, paddingRight: "15px" }}>
                    <strong style={{ color: hasSpec ? "#099078" : "inherit" }}>{s.name}</strong>
                    <p style={{ fontSize: "0.85rem", margin: "4px 0 0 0", color: "#666" }}>{s.description || "No description provided."}</p>
                  </div>
                  <button 
                    type="button"
                    onClick={() => handleToggleSpecialization(s.id)}
                    style={{
                      backgroundColor: hasSpec ? "#fff1f0" : "#099078",
                      color: hasSpec ? "#a86e4c" : "white",
                      borderColor: hasSpec ? "#fca5a5" : "transparent",
                      padding: "8px 16px",
                      borderRadius: "6px",
                      fontWeight: "bold",
                      cursor: "pointer",
                      whiteSpace: "nowrap"
                    }}
                  >
                    {hasSpec ? "Remove Qualification" : "Add Practice"}
                  </button>
                </div>
              );
            })}
            {allSpecializations.length === 0 && (
              <p className={styles.emptyMessage}>No medical specializations found</p>
            )}
          </div>

          <hr style={{ border: "0", borderTop: "1px solid rgba(100, 70, 53, 0.2)", margin: "25px 0" }} />

          <form onSubmit={handleCreateSpecialization} style={{ marginTop: "15px", maxWidth: "100%", width: "100%" }}>
            <h3>Create New Global Specialization</h3>
            <p className={styles.emptyMessage} style={{ marginBottom: "15px", fontSize: "0.85rem" }}>
              Add a new practice.
            </p>

            <label className={styles.label}>Specialization Title</label>
            <input 
              className={styles.input} 
              type="text" 
              placeholder="e.g., Dermatology" 
              value={newSpec.name} 
              onChange={e => setNewSpec(prev => ({ ...prev, name: e.target.value }))} 
              required 
            />

            <label className={styles.label}>Description / Scope of Work</label>
            <textarea 
              className={styles.input} 
              rows="3"
              placeholder="Sumarry..." 
              value={newSpec.description} 
              onChange={e => setNewSpec(prev => ({ ...prev, description: e.target.value }))} 
            />

            <button className={styles.submitButton} type="submit" style={{ marginTop: "5px" }}>
              Deploy New Specialization
            </button>
          </form>
        </div>
      )}
    </div>
  );
}