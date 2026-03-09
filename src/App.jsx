import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import './App.css';

const issIcon = new L.Icon({
  iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
  iconSize: [50, 50], // Tamaño en píxeles
  iconAnchor: [25, 25], // El punto exacto del ícono que apunta a la coordenada (el centro)
  popupAnchor: [0, -25] // Dónde sale el cuadrito de texto respecto al centro
});

function App() {
  const [issPosition, setIssPosition] = useState([0, 0]);
  const [path, setPath] = useState([]); 
  const [loading, setLoading] = useState(true);

  const fetchISSPosition = async () => {
    try {
      const response = await fetch('https://api.wheretheiss.at/v1/satellites/25544');
      const data = await response.json();
      
      const lat = data.latitude;
      const lon = data.longitude;
      
      setIssPosition([lat, lon]);
      setPath((prevPath) => [...prevPath, [lat, lon]]);
      setLoading(false);
    } catch (error) {
      console.error("Error al obtener datos de la ISS:", error);
    }
  };

  useEffect(() => {
    fetchISSPosition();
    const intervalId = setInterval(fetchISSPosition, 5000);
    return () => clearInterval(intervalId);
  }, []);

  if (loading) {
    return <div style={{ textAlign: 'center', marginTop: '20vh' }}>Rastreando la Estación Espacial...</div>;
  }

  return (
    <MapContainer center={issPosition} zoom={3} minZoom={2} scrollWheelZoom={true}>
      <TileLayer
        attribution='&copy; OpenStreetMap'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        noWrap={true} 
      />
      
      <Polyline positions={path} color="red" weight={3} />
      
      <Marker position={issPosition}
              icon={issIcon}>
        <Popup>
          ¡La ISS está aquí!<br />
          Lat: {issPosition[0].toFixed(4)} <br />
          Lon: {issPosition[1].toFixed(4)}
        </Popup>
      </Marker>
    </MapContainer>
  );
}

export default App;