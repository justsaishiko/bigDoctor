import styles from './styles/MapPicker.module.css'

export default function MapPicker({ onSelectCoordinates }) {
  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          onSelectCoordinates(position.coords.latitude, position.coords.longitude);
          alert("Coordinates updated from your device browser location!");
        },
        () => alert("Unable to retrieve device location automatically.")
      );
    } else {
      alert("Geolocation is not supported by this browser.");
    }
  };

  return (
    <div>
      <button className={styles.submitButton} type="button" onClick={handleGetCurrentLocation}>
        📍 Use Current Device Location
      </button>
      
      <div 
        onClick={(e) => {
          const bounds = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - bounds.left;
          const y = e.clientY - bounds.top;
          const mockLat = (50.0647 + (y / 1000)).toFixed(5);
          const mockLng = (19.9450 + (x / 1000)).toFixed(5);
          onSelectCoordinates(Number(mockLat), Number(mockLng));
        }}
        style={{ 
          height: "120px", 
          background: "#e0f2fe", 
          marginTop: "10px", 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center",
          cursor: "crosshair",
          border: "1px solid #bae6fd"
        }}
      >
        <span style={{ fontSize: "0.85em", color: "#0369a1" }}>
          Mapa symulator :3
        </span>
      </div>
    </div>
  );
}