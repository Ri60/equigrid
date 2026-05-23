import express from "express";
import cors from "cors";
import morgan from "morgan";
import { communities } from "./data.js";
import { enrichCommunity, calculateScore, priorityLevel, getRecommendations } from "./scoring.js";

const app = express();
const PORT = process.env.PORT || 5050;

app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.json({ message: "EquiGrid API is running", endpoints: ["/api/communities", "/api/summary"] });
});

app.get("/api/communities", (req, res) => {
  const data = communities.map(enrichCommunity).sort((a, b) => b.equity_score - a.equity_score);
  res.json(data);
});

app.get("/api/communities/:id", (req, res) => {
  const community = communities.find((item) => item.id === Number(req.params.id));
  if (!community) return res.status(404).json({ error: "Community not found" });
  res.json(enrichCommunity(community));
});

app.get("/api/communities/:id/recommendations", (req, res) => {
  const community = communities.find((item) => item.id === Number(req.params.id));
  if (!community) return res.status(404).json({ error: "Community not found" });
  res.json(getRecommendations(community));
});

app.get("/api/summary", (req, res) => {
  const data = communities.map(enrichCommunity);
  const average = Math.round(data.reduce((sum, item) => sum + item.equity_score, 0) / data.length);
  const highest = data.sort((a, b) => b.equity_score - a.equity_score)[0];
  res.json({
    communities_analyzed: data.length,
    average_score: average,
    highest_risk_community: highest.name,
    highest_score: highest.equity_score,
    top_need: highest.main_issue,
    recommended_first_action: highest.recommendations[0].action
  });
});

app.post("/api/score", (req, res) => {
  const required = ["income_risk", "outage_risk", "heat_risk", "housing_risk", "clean_energy_gap"];
  for (const field of required) {
    if (typeof req.body[field] !== "number") {
      return res.status(400).json({ error: `${field} must be a number` });
    }
  }
  const score = calculateScore(req.body);
  res.json({ equity_score: score, priority_level: priorityLevel(score), recommendations: getRecommendations(req.body) });
});

app.listen(PORT, () => {
  console.log(`EquiGrid API running on http://localhost:${PORT}`);
});
