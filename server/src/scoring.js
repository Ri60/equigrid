export function calculateScore(community) {
  const score =
    community.income_risk * 0.30 +
    community.outage_risk * 0.25 +
    community.heat_risk * 0.20 +
    community.housing_risk * 0.15 +
    community.clean_energy_gap * 0.10;
  return Math.round(score);
}

export function priorityLevel(score) {
  if (score >= 80) return "Critical Priority";
  if (score >= 65) return "High Priority";
  if (score >= 50) return "Moderate Priority";
  return "Low Priority";
}

export function mainIssue(community) {
  const factors = [
    ["Energy affordability", community.income_risk],
    ["Outage vulnerability", community.outage_risk],
    ["Heat and climate risk", community.heat_risk],
    ["Housing efficiency", community.housing_risk],
    ["Clean energy access", community.clean_energy_gap]
  ];
  return factors.sort((a, b) => b[1] - a[1])[0][0];
}

export function getRecommendations(community) {
  const recommendations = [];

  if (community.income_risk >= 75) {
    recommendations.push({
      type: "Affordability Support",
      action: "Launch targeted bill relief and home energy retrofit rebate outreach.",
      why: "High affordability risk means residents may struggle to manage energy costs."
    });
  }

  if (community.outage_risk >= 75) {
    recommendations.push({
      type: "Grid Reliability",
      action: "Prioritize grid maintenance, transformer upgrades, and backup power hubs.",
      why: "Higher outage vulnerability can affect safety, comfort, and essential services."
    });
  }

  if (community.heat_risk >= 75) {
    recommendations.push({
      type: "Climate Resilience",
      action: "Expand cooling-centre access and emergency AC or fan support during heat alerts.",
      why: "Heat risk increases energy demand and health vulnerability during extreme weather."
    });
  }

  if (community.housing_risk >= 75) {
    recommendations.push({
      type: "Home Efficiency",
      action: "Offer insulation, window sealing, smart thermostat, and heat-pump incentives.",
      why: "Older or inefficient homes waste energy and increase monthly bills."
    });
  }

  if (community.clean_energy_gap >= 75) {
    recommendations.push({
      type: "Clean Energy Access",
      action: "Install EV chargers and community solar access points near apartments, transit, and public buildings.",
      why: "Clean-energy programs should be accessible beyond high-income neighbourhoods."
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      type: "Monitor",
      action: "Continue monitoring this area and maintain current energy support programs.",
      why: "Risk is not currently high enough for urgent intervention."
    });
  }

  return recommendations;
}

export function enrichCommunity(community) {
  const score = calculateScore(community);
  return {
    ...community,
    equity_score: score,
    priority_level: priorityLevel(score),
    main_issue: mainIssue(community),
    recommendations: getRecommendations(community),
    impact_estimate: {
      households_supported: Math.round(community.households * (score / 100)),
      suggested_first_step: getRecommendations(community)[0].action
    }
  };
}
