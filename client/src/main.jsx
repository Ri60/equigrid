import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { MapPin, Zap, Shield, Home, ThermometerSun, BatteryCharging, Upload, Target } from "lucide-react";
import "@arcgis/core/assets/esri/themes/light/main.css";
import Map from "@arcgis/core/Map";
import MapView from "@arcgis/core/views/MapView";
import Graphic from "@arcgis/core/Graphic";
import GraphicsLayer from "@arcgis/core/layers/GraphicsLayer";
import "./styles.css";

const API_URL = "http://localhost:5050/api";

function scoreClass(score) {
  if (score >= 80) return "critical";
  if (score >= 65) return "high";
  if (score >= 50) return "moderate";
  return "low";
}

function factorIcon(key) {
  const icons = {
    income_risk: <Zap size={18} />,
    outage_risk: <Shield size={18} />,
    heat_risk: <ThermometerSun size={18} />,
    housing_risk: <Home size={18} />,
    clean_energy_gap: <BatteryCharging size={18} />
  };
  return icons[key];
}

function App() {
  const [communities, setCommunities] = useState([]);
  const [summary, setSummary] = useState(null);
  const [selected, setSelected] = useState(null);
  const [view, setView] = useState("dashboard");

  useEffect(() => {
    async function loadData() {
      const [communityRes, summaryRes] = await Promise.all([
        fetch(`${API_URL}/communities`),
        fetch(`${API_URL}/summary`)
      ]);
      const communityData = await communityRes.json();
      const summaryData = await summaryRes.json();
      setCommunities(communityData);
      setSelected(communityData[0]);
      setSummary(summaryData);
    }
    loadData().catch(console.error);
  }, []);

  const topThree = useMemo(() => communities.slice(0, 3), [communities]);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">EG</div>
          <div>
            <h1>EquiGrid</h1>
            <p>Mapping energy need. Guiding fair action.</p>
          </div>
        </div>
        <button className={view === "dashboard" ? "active nav-btn" : "nav-btn"} onClick={() => setView("dashboard")}>Dashboard</button>
        <button className={view === "map" ? "active nav-btn" : "nav-btn"} onClick={() => setView("map")}>Esri Map</button>
        <button className={view === "recommendations" ? "active nav-btn" : "nav-btn"} onClick={() => setView("recommendations")}>Recommendations</button>
        <button className={view === "upload" ? "active nav-btn" : "nav-btn"} onClick={() => setView("upload")}>Data Upload</button>
        <div className="sidebar-note">
          <strong>Hackathon focus</strong>
          <span>Community energy, equity, climate resilience, and targeted investment.</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="hero">
          <div>
            <span className="eyebrow">Seneca Energy Hackathon 2026</span>
            <h2>Community Energy Equity Decision Tool</h2>
            <p>
              EquiGrid turns community, outage, climate, housing, and clean-energy access data into one simple priority score so utilities and cities know where to act first.
            </p>
          </div>
          <div className="hero-card">
            <Target size={26} />
            <strong>Core value</strong>
            <span>Not just a map — a decision tool with ranked actions and impact estimates.</span>
          </div>
        </header>

        {view === "dashboard" && <Dashboard summary={summary} communities={communities} selected={selected} setSelected={setSelected} topThree={topThree} />}
        {view === "map" && <MapPage communities={communities} selected={selected} setSelected={setSelected} />}
        {view === "recommendations" && <RecommendationsPage selected={selected} communities={communities} setSelected={setSelected} />}
        {view === "upload" && <UploadPage />}
      </main>
    </div>
  );
}

function Dashboard({ summary, communities, selected, setSelected, topThree }) {
  if (!summary || !selected) return <p>Loading EquiGrid...</p>;
  return (
    <section className="grid-section">
      <div className="stats-grid">
        <Stat title="Highest Risk" value={summary.highest_risk_community} detail={`${summary.highest_score}/100`} />
        <Stat title="Average Score" value={summary.average_score} detail="across demo communities" />
        <Stat title="Communities" value={summary.communities_analyzed} detail="analyzed in MVP" />
        <Stat title="Top Need" value={summary.top_need} detail="recommended focus" />
      </div>

      <div className="two-column">
        <div className="card large-card">
          <h3>Priority Ranking</h3>
          <p className="muted">A ranked list helps utilities and municipalities decide where funding, outreach, and infrastructure upgrades should go first.</p>
          <div className="ranking-list">
            {communities.map((community, index) => (
              <button key={community.id} className="ranking-row" onClick={() => setSelected(community)}>
                <span className="rank">#{index + 1}</span>
                <span>
                  <strong>{community.name}</strong>
                  <small>{community.city} · {community.main_issue}</small>
                </span>
                <span className={`pill ${scoreClass(community.equity_score)}`}>{community.equity_score}</span>
              </button>
            ))}
          </div>
        </div>
        <CommunityProfile community={selected} />
      </div>

      <div className="card">
        <h3>Top three immediate targets</h3>
        <div className="mini-grid">
          {topThree.map((item) => (
            <div className="mini-card" key={item.id}>
              <span className={`pill ${scoreClass(item.equity_score)}`}>{item.priority_level}</span>
              <h4>{item.name}</h4>
              <p>{item.summary}</p>
              <strong>{item.impact_estimate.households_supported.toLocaleString()} households could be supported</strong>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stat({ title, value, detail }) {
  return (
    <div className="stat-card">
      <span>{title}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}

function CommunityProfile({ community }) {
  const factors = [
    ["Energy Affordability Risk", "income_risk"],
    ["Outage Vulnerability", "outage_risk"],
    ["Heat / Climate Risk", "heat_risk"],
    ["Housing Efficiency Risk", "housing_risk"],
    ["Clean Energy Access Gap", "clean_energy_gap"]
  ];

  return (
    <div className="card profile-card">
      <div className="profile-header">
        <div>
          <h3>{community.name}</h3>
          <p>{community.city}</p>
        </div>
        <span className={`score-badge ${scoreClass(community.equity_score)}`}>{community.equity_score}</span>
      </div>
      <p className="muted">{community.summary}</p>
      <div className="factor-list">
        {factors.map(([label, key]) => (
          <div className="factor" key={key}>
            <span>{factorIcon(key)} {label}</span>
            <div className="bar"><div style={{ width: `${community[key]}%` }} /></div>
            <strong>{community[key]}</strong>
          </div>
        ))}
      </div>
      <div className="impact-box">
        <strong>Estimated impact</strong>
        <p>{community.impact_estimate.households_supported.toLocaleString()} households could benefit from the first recommended intervention.</p>
      </div>
    </div>
  );
}

function MapPage({ communities, selected, setSelected }) {
  const mapDiv = useRef(null);

  useEffect(() => {
    if (!mapDiv.current || communities.length === 0) return;
    const graphicsLayer = new GraphicsLayer();
    const map = new Map({ basemap: "arcgis-light-gray", layers: [graphicsLayer] });
    const view = new MapView({
      container: mapDiv.current,
      map,
      center: [-79.2, 43.85],
      zoom: 9
    });

    communities.forEach((community) => {
      const point = { type: "point", longitude: community.longitude, latitude: community.latitude };
      const color = community.equity_score >= 80 ? [180, 43, 43, 0.85] : community.equity_score >= 65 ? [230, 126, 34, 0.85] : [71, 123, 204, 0.85];
      const graphic = new Graphic({
        geometry: point,
        symbol: { type: "simple-marker", color, size: "18px", outline: { color: [255, 255, 255], width: 2 } },
        attributes: community,
        popupTemplate: {
          title: community.name,
          content: `Score: ${community.equity_score}/100<br/>Priority: ${community.priority_level}<br/>Main issue: ${community.main_issue}`
        }
      });
      graphicsLayer.add(graphic);
    });

    view.on("click", async (event) => {
      const response = await view.hitTest(event);
      const result = response.results.find((hit) => hit.graphic?.attributes?.id);
      if (result) setSelected(result.graphic.attributes);
    });

    return () => view.destroy();
  }, [communities, setSelected]);

  return (
    <section className="two-column map-layout">
      <div className="card map-card">
        <h3>ArcGIS Energy Equity Map</h3>
        <p className="muted">Click a marker to inspect a community score and priority level.</p>
        <div ref={mapDiv} className="map-view" />
      </div>
      {selected && <CommunityProfile community={selected} />}
    </section>
  );
}

function RecommendationsPage({ selected, communities, setSelected }) {
  if (!selected) return null;
  return (
    <section className="two-column">
      <div className="card">
        <h3>Select community</h3>
        <div className="ranking-list compact">
          {communities.map((community) => (
            <button key={community.id} className="ranking-row" onClick={() => setSelected(community)}>
              <MapPin size={16} />
              <span><strong>{community.name}</strong><small>{community.priority_level}</small></span>
              <span className={`pill ${scoreClass(community.equity_score)}`}>{community.equity_score}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="card large-card">
        <h3>Action Plan: {selected.name}</h3>
        <p className="muted">EquiGrid translates the score into clear actions for utilities, municipalities, and community partners.</p>
        <div className="recommendation-list">
          {selected.recommendations.map((rec, index) => (
            <div className="recommendation" key={index}>
              <span className="rec-number">{index + 1}</span>
              <div>
                <strong>{rec.type}</strong>
                <p>{rec.action}</p>
                <small>{rec.why}</small>
              </div>
            </div>
          ))}
        </div>
        <div className="impact-box big">
          <strong>First step</strong>
          <p>{selected.impact_estimate.suggested_first_step}</p>
          <span>{selected.impact_estimate.households_supported.toLocaleString()} households estimated to benefit.</span>
        </div>
      </div>
    </section>
  );
}

function UploadPage() {
  return (
    <section className="card large-card">
      <div className="upload-box">
        <Upload size={36} />
        <h3>CSV Upload Concept</h3>
        <p>
          In the demo, explain that a utility or city could upload a CSV with community, affordability, outage, heat, housing, and clean-energy access data. The backend would calculate scores instantly.
        </p>
        <code>community,income_risk,outage_risk,heat_risk,housing_risk,clean_energy_gap</code>
        <p className="muted">This section is included to show future scalability even if the hackathon MVP uses mock data.</p>
      </div>
    </section>
  );
}

createRoot(document.getElementById("root")).render(<App />);
