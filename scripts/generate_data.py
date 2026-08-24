#!/usr/bin/env python3
"""Generate SIH 2026 PS explorer dataset with team relevance + 10-factor analysis."""
import csv, json, re, hashlib
from pathlib import Path

CSV = Path(r"c:\Users\thahs\Downloads\sih2026_problem_statements.csv")
OUT = Path(r"C:\Users\thahs\Documents\sih2026-ps-explorer\public\data\problem_statements.json")
OUT.parent.mkdir(parents=True, exist_ok=True)

csv.field_size_limit(10_000_000)

# --- Team profile (from conversation) ---
LIKES = {
    "energy": 10, "disaster": 9, "defence": 9, "soldier": 9, "warehouse": 8, "amr": 8,
    "robotics": 8, "iot": 9, "hardware": 10, "embedded": 10, "ece": 10, "space": 6,
    "marine": 5, "cyber": 3, "climate": 5, "rail": 5, "env": 7, "voltify": 8,
}
DISLIKES = {
    "mining_ore": -8, "dairy": -10, "cattle": -10, "agri_craft": -6, "health_ayush": -7,
    "land_gis": -8, "governance": -9, "education": -9, "cad_autodesk": -8, "weather_forecast": -5,
}

DOMAIN_RULES = [
    ("Student Innovation", r"^Student Innovation$"),
    ("Mining & minerals", r"\b(mine|mining|coal|iron ore|subsidence|conveyor|opencast|NMDC)\b"),
    ("Marine / ocean / polar", r"\b(ocean|marine|sonar|auv|underwater|antarctic|polar|seafloor)\b"),
    ("Space / GNSS / ISRO", r"\b(isro|chandrayaan|gnss|dead reckoning|navic|voice activator|itantra)\b"),
    ("Dairy / livestock", r"\b(mastitis|dairy|milk|bovine|cattle|livestock|silage)\b"),
    ("Agriculture / rural craft", r"\b(farmer|crop|agriculture|cold storage|khadi|honey|agarbatti|onion)\b"),
    ("Land / GIS", r"\b(land record|cadastral|parcel|ulpin|land acquisition|land governance)\b"),
    ("Disaster / climate sensing", r"\b(disaster|flood|landslide|heatwave|early warning|forest fire|environmental monitoring|flash flood)\b"),
    ("Weather forecasting", r"\b(nowcast|weather forecast|monsoon|aws|mausam|weathergpt)\b"),
    ("Defence / soldiers", r"\b(drdo|defence|defense|nsg|tactical|soldier|uniformed|anti-drone|cqb|ladakh|artillery|electronic warfare|noise cancellation|helmet)\b"),
    ("Energy / renewables", r"\b(energy management|solar|renewable|fuel optimization|smart energy)\b"),
    ("Rail / warehouse / robotics", r"\b(railway|amr|warehouse|ugv|quadruped|autonomous mobile|fleet coordination)\b"),
    ("Cyber / forensics", r"\b(cyber|forensic|bitcoin|cryptocurrenc|vpn|dark web|malware|network attack)\b"),
    ("Health / Ayush / MedTech", r"\b(patient|clinical|ayush|kwath|diabetic|osteoarthritis|dementia|mental health|trauma)\b"),
    ("Oil & gas / industrial test", r"\b(refinery|petroleum|mcb|cable specimen|h2s|oil india|gem procurement)\b"),
    ("Governance / social", r"\b(scheme|cooperative|crowdsource|marginalized|procurement|mplad)\b"),
    ("Education / skilling", r"\b(education|pedagogy|skilling|learning platform|internship|competency)\b"),
    ("CAD / Autodesk design", r"\b(autodesk fusion|autodesk forma|autodesk revit)\b"),
    ("Water / air / environment", r"\b(water purification|water quality|air quality|pollution)\b"),
]

def clean(s):
    return re.sub(r"\s+", " ", (s or "")).strip()

def domain_of(r):
    title = clean(r["title"])
    if title == "Student Innovation":
        return "Student Innovation"
    txt = title + " " + r["description"]
    for name, rx in DOMAIN_RULES:
        if name == "Student Innovation":
            continue
        if re.search(rx, txt, re.I):
            return name
    return "Other / niche"

def signals(txt):
    t = txt.lower()
    return {
        "hw": bool(re.search(r"\b(sensor|hardware|esp32|arduino|embedded|pcb|iot|wearable|drone|robot|microcontroller|stm32)\b", t)),
        "ai": bool(re.search(r"\b(ai|ml|machine learning|deep learning|neural|computer vision|nlp|predict)\b", t)),
        "iot": bool(re.search(r"\b(iot|lora|zigbee|wireless|telemetry|mqtt|nb-iot)\b", t)),
        "energy": bool(re.search(r"\b(energy|solar|battery|power|renewable|electric)\b", t)),
        "robotics": bool(re.search(r"\b(robot|drone|amr|ugv|uav|quadruped|autonomous)\b", t)),
        "dataset": bool(re.search(r"\b(dataset|open data|github\.com)\b", t)),
        "demoable": bool(re.search(r"\b(prototype|demo|dashboard|mobile app|real-time)\b", t)),
    }

def score_relevance(r, domain, sig):
    score = 50
    flags = []
    cat = r["category"]
    title = clean(r["title"]).lower()
    desc = r["description"].lower()
    org = r["organization"]

    if cat == "Hardware":
        score += 18
        flags.append({"id": "hardware", "label": "Hardware PS", "tone": "good"})
    else:
        score -= 5
        flags.append({"id": "software", "label": "Software PS", "tone": "neutral"})

    if sig["hw"]:
        score += 10
        flags.append({"id": "hw-signal", "label": "HW/IoT in text", "tone": "good"})
    if sig["iot"]:
        score += 8
    if sig["energy"]:
        score += 10
        flags.append({"id": "energy", "label": "Energy angle", "tone": "good"})
    if sig["robotics"]:
        score += 8
        flags.append({"id": "robotics", "label": "Robotics", "tone": "good"})
    if sig["ai"]:
        score += 4

    # Domain preferences
    dom_boost = {
        "Defence / soldiers": 22,
        "Disaster / climate sensing": 18,
        "Energy / renewables": 20,
        "Rail / warehouse / robotics": 16,
        "Space / GNSS / ISRO": 8,
        "Marine / ocean / polar": 4,
        "Student Innovation": 12 if "renewable" in (r.get("theme") or "").lower() or "energy" in desc else 2,
        "Cyber / forensics": -8,
        "Dairy / livestock": -25,
        "Mining & minerals": -18,
        "Agriculture / rural craft": -12,
        "Health / Ayush / MedTech": -15,
        "Land / GIS": -16,
        "Governance / social": -18,
        "Education / skilling": -18,
        "CAD / Autodesk design": -20,
        "Weather forecasting": -10,
        "Oil & gas / industrial test": -8,
    }
    score += dom_boost.get(domain, 0)

    # Explicit rejects / likes from conversation
    if re.search(r"mastitis|bovine|cattle", desc + title):
        score -= 30
        flags.append({"id": "cattle", "label": "Cattle — you said no", "tone": "bad"})
    if re.search(r"iron ore|conveyor belt|manganese", desc + title) and "subsidence" not in desc:
        score -= 20
        flags.append({"id": "ore", "label": "Ore/mining — you said no", "tone": "bad"})
    if "26058" in r["psNumber"] or re.search(r"sonar transmitter", title):
        score -= 25
        flags.append({"id": "sonar", "label": "Sonar TX — rejected", "tone": "bad"})
    if "Autodesk" in org:
        score -= 22
        flags.append({"id": "cad", "label": "CAD contest, not electronics", "tone": "bad"})
    if re.search(r"noise cancellation|ladakh|anti-drone|helmet|uniformed|soldier|commando|nsg", desc + title):
        score += 12
        flags.append({"id": "soldier", "label": "Soldier / defence interest", "tone": "good"})
    if re.search(r"environmental monitoring|flood|forest fire|sensor network", desc + title):
        score += 10
        flags.append({"id": "env", "label": "Env sensing (reopened)", "tone": "good"})
    if clean(r["title"]) == "Student Innovation" and "Renewable" in (r.get("theme") or ""):
        score += 15
        flags.append({"id": "voltify", "label": "Voltify / energy open slot", "tone": "good"})
    if re.search(r"amr|warehouse|fleet coordination", desc + title):
        flags.append({"id": "amr", "label": "AMR — teammates liked", "tone": "good"})
        score += 10

    # Feasibility heuristics
    if re.search(r"10,?000\s*a|anechoic|vna|jetson agx|quadruped", desc, re.I):
        score -= 15
        flags.append({"id": "hard-kit", "label": "Expensive / hard kit", "tone": "warn"})
    if sig["dataset"] or (r.get("datasetLink") or "").strip() not in ("", "#"):
        score += 6
        flags.append({"id": "data", "label": "Dataset mentioned", "tone": "good"})

    score = max(0, min(100, score))
    if score >= 72:
        fit = "strong"
        light = "green"
    elif score >= 52:
        fit = "possible"
        light = "yellow"
    else:
        fit = "weak"
        light = "red"

    # Dedupe flags by id
    seen = set()
    uniq = []
    for f in flags:
        if f["id"] not in seen:
            seen.add(f["id"])
            uniq.append(f)
    return score, fit, light, uniq[:8]

def extract_bullets(text, limit=4):
    # Split into sentences-ish
    parts = re.split(r"(?<=[.!?])\s+|\n+", text)
    parts = [clean(p) for p in parts if len(clean(p)) > 40]
    return parts[:limit]

def stakeholders(txt, domain):
    found = []
    pairs = [
        (r"\bfarmer", "Farmers"),
        (r"\bsoldier|army|commando|uniformed|nsg", "Soldiers / uniformed forces"),
        (r"\bminer|mine operator", "Mine operators"),
        (r"\bpassenger|railway|rpf", "Railways / RPF"),
        (r"\bfarmer|dairy", "Dairy farmers"),
        (r"\bcitizen|public", "Citizens"),
        (r"\bministry|government|regulator", "Government / regulators"),
        (r"\bdisaster|ndma|rescue", "Disaster agencies"),
        (r"\bindustry|operator|plant", "Industry operators"),
        (r"\bpatient|doctor|hospital", "Patients / clinicians"),
        (r"\bstudent|learner", "Students / learners"),
    ]
    for rx, label in pairs:
        if re.search(rx, txt, re.I) and label not in found:
            found.append(label)
    if not found:
        found = ["Sponsoring organization users", "Field operators"]
    return found[:5]

def tech_stack(sig, cat, txt):
    stack = []
    if cat == "Hardware" or sig["hw"]:
        stack += ["Embedded (ESP32/STM32)", "Sensors + signal conditioning", "PCB / prototype enclosure"]
    if sig["iot"]:
        stack += ["IoT (LoRa/Wi-Fi/MQTT)", "Edge gateway"]
    if sig["ai"]:
        stack += ["AI/ML models", "Python training pipeline"]
    if re.search(r"dashboard|web|mobile|app", txt, re.I):
        stack += ["Web/mobile dashboard"]
    if re.search(r"computer vision|camera|image", txt, re.I):
        stack += ["Computer vision"]
    if not stack:
        stack = ["Software backend", "UI dashboard"]
    return list(dict.fromkeys(stack))[:7]

def competitors_hint(domain):
    hints = {
        "Defence / soldiers": [
            {"name": "Military ANC / Bose / 3M PELTOR headsets", "gap": "Defence impulsive noise + edge AI still open"},
            {"name": "Commercial anti-drone vendors", "gap": "High-altitude / thin-air optimization is niche"},
        ],
        "Disaster / climate sensing": [
            {"name": "IMD / NDMA early warning systems", "gap": "Hyper-local edge sensing still weak"},
            {"name": "Worldsensing / IoT geotech networks", "gap": "Cost and India-scale deployability"},
        ],
        "Energy / renewables": [
            {"name": "Smart meters / home energy apps", "gap": "Cheap hardware + actionable automation"},
            {"name": "Ecozen / solar cold chain (adjacent)", "gap": "Avoid saturated cold-storage clones"},
        ],
        "Rail / warehouse / robotics": [
            {"name": "Geek+ / GreyOrange AMR fleets", "gap": "Decentralized edge coordination"},
            {"name": "Open-source ROS nav stacks", "gap": "India outdoor / GPS-denied robustness"},
        ],
        "Space / GNSS / ISRO": [
            {"name": "Google Maps / MapmyIndia", "gap": "True GNSS-denied dead reckoning on phones"},
            {"name": "TinyML wake-word tutorials", "gap": "Strict RAM/CPU budgets + custom keywords"},
        ],
        "Cyber / forensics": [
            {"name": "Commercial SIEM / SOC tools", "gap": "Sovereign / India-specific workflows"},
        ],
        "Marine / ocean / polar": [
            {"name": "Commercial side-scan / AUV vendors", "gap": "Low-cost student-grade payloads"},
        ],
        "Dairy / livestock": [
            {"name": "DeLaval / Afimilk mastitis sensors", "gap": "Smallholder-affordable prediction"},
        ],
        "Mining & minerals": [
            {"name": "ContiTech belt monitors / Worldsensing", "gap": "Low-cost Indian conditions"},
        ],
        "Student Innovation": [
            {"name": "Prior SIH Student Innovation entries", "gap": "Needs strong ministry-like narrative"},
        ],
        "CAD / Autodesk design": [
            {"name": "Industrial CAD portfolios", "gap": "Not an electronics build — Fusion contest"},
        ],
        "Health / Ayush / MedTech": [
            {"name": "Hospital HIS / telehealth apps", "gap": "Workflow fit for Indian clinics"},
        ],
        "Agriculture / rural craft": [
            {"name": "Agri advisory apps / Fasal / CropIn", "gap": "Hardware + last-mile affordability"},
        ],
        "Land / GIS": [
            {"name": "Bhuvan / state land portals", "gap": "Automation accuracy vs field GT"},
        ],
        "Governance / social": [
            {"name": "MyGov / DigiLocker style portals", "gap": "Adoption and integration"},
        ],
        "Weather forecasting": [
            {"name": "IMD Mausam / private weather APIs", "gap": "Model skill vs operational trust"},
        ],
    }
    return hints.get(domain, [
        {"name": "Existing ministry / industry tools in this domain", "gap": "Find the unsolved edge, not a clone"},
    ])

def verdict_for(score, fit, domain, sig, cat):
    if fit == "strong":
        return "green", f"Strong match for a hardware/ECE/IoT/energy team in the {domain} domain."
    if fit == "possible":
        return "yellow", f"Possible pick — workable, but check team alignment and demo path carefully."
    return "red", f"Weak fit for your stated preferences / team skills as currently framed."

def analyze(r, domain, sig, score, fit, light, flags):
    title = clean(r["title"])
    desc = r["description"].strip()
    bullets = extract_bullets(desc, 5)
    stakes = stakeholders(desc + " " + title, domain)
    stack = tech_stack(sig, r["category"], desc)
    comps = competitors_hint(domain)
    v_light, v_reason = verdict_for(score, fit, domain, sig, r["category"])

    problem_one_liner = bullets[0] if bullets else title
    if len(problem_one_liner) > 220:
        problem_one_liner = problem_one_liner[:217] + "..."

    # Expected solution sniff
    m = re.search(r"Expected Solution[:\s]*(.+?)(?:\n\n|\Z)", desc, re.I | re.S)
    expected = clean(m.group(1))[:400] if m else "Build a functional prototype that addresses the stated objectives and can be demonstrated to evaluators."

    mvp = []
    if r["category"] == "Hardware" or sig["hw"]:
        mvp.append("Working sensor/device prototype with live readings")
    if sig["ai"]:
        mvp.append("Model demo on sample/synthetic data with metrics")
    mvp.append("Dashboard or UI showing alerts / status")
    mvp.append("1–2 minute demo script with clear before/after")

    blockers = []
    if not sig["dataset"] and (r.get("datasetLink") or "").strip() in ("", "#"):
        blockers.append("No official dataset link — plan synthetic or self-collected data")
    if re.search(r"field|farm|mine|hospital|cattle|ship|ocean", desc, re.I):
        blockers.append("True field validation may be impossible in internal SIH window — design a sandbox demo")
    if r["category"] == "Hardware":
        blockers.append("Component sourcing lead time before 27 Aug internal start")
    if "Autodesk" in r["organization"]:
        blockers.append("This is a CAD contest — electronics/IoT skills barely apply")

    skills = []
    if r["category"] == "Hardware" or sig["hw"]:
        skills += ["ECE/Embedded", "Hardware prototyping"]
    if sig["iot"]:
        skills.append("IoT / networking")
    if sig["ai"]:
        skills.append("AI/ML")
    skills += ["Backend/API", "Frontend/dashboard", "Presentation"]
    skills = list(dict.fromkeys(skills))

    qa = [
        {
            "q": "How is this different from existing solutions?",
            "a": f"Existing tools in {domain} typically miss: {comps[0]['gap']}. Our angle targets that gap with a student-buildable prototype.",
            "followup": "Can you name a specific product and the exact missing feature?",
        },
        {
            "q": "What can you actually demo in under 2 minutes?",
            "a": "A live MVP path: " + "; ".join(mvp[:3]) + ".",
            "followup": "What happens if the sensor/network fails during the demo?",
        },
        {
            "q": "Where will you get data?",
            "a": ("Use the linked dataset / mentioned sources." if (r.get("datasetLink") or "").strip() not in ("", "#")
                  else "Primary: synthetic or self-collected bench data. Backup: public domain datasets + clearly labelled simulation."),
            "followup": "How do you prevent overfitting to synthetic data?",
        },
        {
            "q": "Why is your team the right team for this?",
            "a": f"We have ECE/hardware/IoT/energy capacity; this PS needs {', '.join(skills[:4])}.",
            "followup": "Who owns the hardest 30% of the build?",
        },
    ]

    return {
        "oneLiner": problem_one_liner,
        "painPoints": {
            "problem": problem_one_liner,
            "rootCauses": bullets[1:3] or ["Operational gaps and outdated manual processes described in the PS."],
            "stakeholders": stakes,
            "currentChallenges": bullets[2:5] or ["Limited real-time visibility, costly legacy tools, or slow manual workflows."],
        },
        "feasibility": {
            "timelineOk": fit != "weak" and "hard-kit" not in [f["id"] for f in flags],
            "techRequirements": stack,
            "blockers": blockers or ["Scope creep if you try to solve every bullet in the PS"],
            "mvp": mvp,
        },
        "impact": {
            "beneficiaries": stakes,
            "realWorld": f"Directly tied to {clean(r['organization'])} priorities in {domain}.",
            "scalability": "Pilot → org deployment → potential national scale if validated.",
            "whyJudgesCare": f"Sponsored by {clean(r['organization'])}; clear national/operational relevance.",
        },
        "innovation": {
            "existing": comps,
            "limitations": [c["gap"] for c in comps],
            "ourAngle": f"Student-grade, India-deployable approach in {domain} with measurable demo metrics.",
            "standoutTech": [x for x in ["Edge AI", "IoT mesh", "Embedded sensing", "Explainable alerts", "Offline-first"] if True][:3],
        },
        "clarity": {
            "deliverables": expected,
            "misinterpretations": [
                "Building a generic chatbot/dashboard with no domain core",
                "Over-scoping every optional bullet instead of one sharp MVP",
                "Ignoring Hardware vs Software category constraints",
            ],
            "framing": "State the user, the pain, the MVP demo, and the metric in the first 30 seconds.",
        },
        "evaluator": {
            "judgesOn": ["Problem understanding", "Working demo", "Innovation vs existing", "Team fit", "Feasibility"],
            "redFlags": [
                "Buzzword AI with no measurable output",
                "Hardware claimed but only slides",
                "No competitor awareness",
            ],
        },
        "teamStrategy": {
            "skillsNeeded": skills,
            "idealRatio": "2 ECE/HW · 1 IoT · 1 AI/ML · 1 Full-stack · 1 Pitch/docs" if (r["category"] == "Hardware" or sig["hw"]) else "1 Domain · 2 Full-stack · 1 AI/ML · 1 UI · 1 Pitch",
            "researchSteps": [
                "Re-read Expected Solution and underline must-haves",
                "Search GitHub + Scholar + Play Store for 3 competitors",
                "Define MVP that fits 8-day internal SIH window",
                "Assign owners for hardest 30% before coding",
            ],
        },
        "aiSplit": {
            "aiCanBuild20": ["UI scaffolds", "Boilerplate APIs", "Dashboard charts", "Doc drafts", "Simple classical ML baselines"],
            "humansMustOwn80": ["Architecture", "Sensor/electronics design", "Domain validation", "Demo reliability", "Judge Q&A"],
            "aiOnlyRisk": "Shallow clone that collapses under domain questions.",
            "liveChange": "Judge asks to add a new alert rule / sensor channel — can you wire it in 10 minutes?",
        },
        "data": {
            "datasetLink": (r.get("datasetLink") or "").strip(),
            "availability": "Linked in PS" if (r.get("datasetLink") or "").strip() not in ("", "#") else "Not provided — synthetic/self-collect",
            "backup": "Generate labelled synthetic streams + clearly disclose limitations in the pitch.",
        },
        "judgeQA": qa,
        "swot": {
            "strengths": [
                f"Clear sponsor: {clean(r['organization'])}",
                "Category: " + r["category"],
                "Team hardware/IoT edge applies" if (r["category"] == "Hardware" or sig["hw"]) else "Software-heavy — faster to stub UI",
            ],
            "weaknesses": blockers[:3] or ["May need domain mentor"],
            "opportunities": [
                f"Differentiator gap: {comps[0]['gap']}",
                "Internal SIH demo can be sandbox-first",
            ],
            "threats": [
                "Many teams may pick popular ministry PSs",
                "Scope balloon from long Expected Solution lists",
            ],
            "verdict": "Favorable to proceed for shortlist research" if fit != "weak" else "Look at alternate PSs unless passion is very high",
        },
        "goNoGo": {
            "clarity": True,
            "aiBuildability": True,
            "competitive": fit != "weak",
            "resources": "hard-kit" not in [f["id"] for f in flags],
            "judgeReady": fit == "strong",
            "teamAlignment": fit != "weak",
        },
        "verdict": {"light": v_light, "reason": v_reason},
    }

def main():
    with CSV.open(encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))

    items = []
    for r in rows:
        title = clean(r["title"])
        domain = domain_of(r)
        txt = title + " " + r["description"]
        sig = signals(txt)
        score, fit, light, flags = score_relevance(r, domain, sig)
        analysis = analyze(r, domain, sig, score, fit, light, flags)
        items.append({
            "psNumber": r["psNumber"],
            "psId": r["psId"],
            "sNo": r["sNo"],
            "title": title,
            "organization": clean(r["organization"]),
            "department": clean(r.get("department") or ""),
            "category": r["category"],
            "themeSite": clean(r.get("theme") or ""),
            "domain": domain,
            "description": r["description"].strip(),
            "datasetLink": (r.get("datasetLink") or "").strip(),
            "youtubeLink": (r.get("youtubeLink") or "").strip(),
            "deadline": clean(r.get("deadline") or ""),
            "signals": sig,
            "relevance": {"score": score, "fit": fit, "light": light, "flags": flags},
            "analysis": analysis,
        })

    items.sort(key=lambda x: (-x["relevance"]["score"], x["psNumber"]))
    payload = {
        "meta": {
            "source": "sih2026_problem_statements.csv",
            "count": len(items),
            "generatedFor": "Hardware / ECE / IoT / Energy team — SIH 2026 internal prep",
            "note": "Site Theme field is unreliable; use `domain` (content-inferred). Analyses are structured from each PS text + team profile heuristics — deepen competitor research for your final 3.",
            "teamLikes": ["energy/voltify", "disaster", "defence/soldiers", "warehouse/AMR", "env sensing", "space (mixed)", "marine (maybe)"],
            "teamDislikes": ["ore/mining", "cattle/dairy", "agri craft", "health/ayush", "land/GIS", "governance", "education", "CAD contests", "pure weather forecasting"],
        },
        "problemStatements": items,
    }
    OUT.write_text(json.dumps(payload, ensure_ascii=False), encoding="utf-8")
    print(f"Wrote {OUT} ({len(items)} PSs)")
    print("Top 10 by relevance:")
    for it in items[:10]:
        print(f"  {it['relevance']['score']:3d} {it['psNumber']} [{it['category'][0]}] {it['title'][:70]}")

if __name__ == "__main__":
    main()
