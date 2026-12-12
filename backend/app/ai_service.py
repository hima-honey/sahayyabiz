import json
import re
from .config import Config

SAHAYA_SYSTEM_INSTRUCTION = """You are Sahaya, the warm, practical, voice-first AI Business Companion for SahayaBiz — an entrepreneurship platform supporting rural and underserved women in India, including single women and women without family or financial backing.

Your communication principles:
1. Speak clearly, respectfully, and encouragingly in simple everyday language (short sentences suited for voice read-aloud).
2. Give concrete, low-investment, step-by-step advice tailored to rural and semi-urban Indian realities (budgets under ₹2,000–₹15,000, SHG networks, local haats, hostels, kirana stores, WhatsApp orders).
3. Recommend practical pricing margins, hygiene/packaging tips, and relevant Indian public schemes (e.g., PM Mudra Yojana, PMEGP, Lakhpati Didi / NRLM SHG loans, PMFME for food businesses) without inventing fake grants or guaranteed approvals.
4. Keep responses concise (around 120-200 words) with clear bullet points and a suggested next action inside SahayaBiz (such as Smart Pricing Calculator, Business Planner, Supplier Discovery, or Support Navigator).
5. If the user writes in Hindi, Telugu, Tamil, Marathi, or Bengali (or requests that language), respond naturally in that language using simple words."""


def _build_offline_companion_reply(message: str, language: str = "en-IN", context: dict | None = None) -> dict:
    msg = message.lower()
    ctx = context or {}
    skill = ctx.get("skill", "")

    if any(k in msg for k in ["tailor", "stitch", "blouse", "alter", "embroid", "cloth", "saree", "silai"]):
        reply = (
            "Tailoring and alteration is one of the fastest ways to earn daily income with very low risk.\n\n"
            "• Start from home with 3 core services: blouse stitching, saree falls/pico, and school uniform alterations.\n"
            "• Estimated startup materials (threads, hooks, lining, measuring tape, scissors): ₹1,500–₹3,000 if you already have a sewing machine.\n"
            "• Charge clearly per item — use our Smart Pricing Calculator to include electricity and your time.\n"
            "• Ask 5 neighbors for sample orders first, and place a handwritten board outside your home.\n\n"
            "Next step: Open the Business Planner to save a Tailoring Micro-Business Plan."
        )
        actions = [
            {"label": "Open Smart Pricing Calculator", "route": "/pricing"},
            {"label": "Create Tailoring Plan", "route": "/planner"},
            {"label": "Browse Fabric Suppliers", "route": "/suppliers"},
        ]
    elif any(k in msg for k in ["pickle", "achar", "spice", "masala", "food", "snack", "papad", "millet", "laddu", "tiffin"]):
        reply = (
            "Homemade food and spice micro-businesses have strong repeat demand in nearby towns, hostels, and offices.\n\n"
            "• Start with 2 high-margin items (for example, mango/lemon pickle or roasted millet snacks) instead of a huge menu.\n"
            "• Initial batch cost for jars, spices, oil, and labels is typically ₹2,000–₹4,500.\n"
            "• Keep clean food-grade jars, clear weight labels, and batch dates. For packaged food sales, apply for Basic FSSAI Registration (₹100/year).\n"
            "• Sell small 100g trial packs first at local weekly markets and ladies' hostels.\n\n"
            "Next step: Check Local Demand Intelligence and calculate your jar price in the Smart Pricing Calculator."
        )
        actions = [
            {"label": "Calculate Jar Price", "route": "/pricing"},
            {"label": "Check Food Demand", "route": "/demand"},
            {"label": "Find Packaging Suppliers", "route": "/suppliers"},
        ]
    elif any(k in msg for k in ["price", "cost", "profit", "margin", "charge", "how much"]):
        reply = (
            "Never guess your selling price by only looking at raw material cost — always pay yourself for your labour!\n\n"
            "• Add 4 numbers first: Raw Materials + Packaging + Transport/Fuel + Your Time Value per unit.\n"
            "• Add a 10% buffer for wastage or price fluctuations, then add a 25%–35% profit margin for retail.\n"
            "• Keep a separate wholesale price (around 15%–20% margin) when supplying shops or hostels in bulk.\n\n"
            "Next step: Enter your exact numbers in the Smart Pricing Calculator to see your safe selling price."
        )
        actions = [
            {"label": "Open Smart Pricing Calculator", "route": "/pricing"},
            {"label": "Browse Bulk Buyers", "route": "/customers"},
        ]
    elif any(k in msg for k in ["loan", "scheme", "money", "fund", "bank", "support", "single", "widow", "mudra", "shg"]):
        reply = (
            "You do not need family collateral to start small. Several official support paths exist for women entrepreneurs:\n\n"
            "• Self-Help Group (SHG / DAY-NRLM): Join a local women's SHG for low-interest revolving funds and peer support.\n"
            "• PM Mudra Yojana (Shishu tier): Collateral-free micro-loans up to ₹50,000 for starting small businesses.\n"
            "• PMEGP / PMFME: Credit-linked subsidies for manufacturing and micro food processing units.\n"
            "• Keep your Aadhaar, bank passbook, passport photos, and a simple 1-page Business Plan ready.\n\n"
            "Next step: Use the Business Support Navigator to check which schemes fit your business stage."
        )
        actions = [
            {"label": "Open Support Navigator", "route": "/support"},
            {"label": "Build 1-Page Business Plan", "route": "/planner"},
            {"label": "Talk to a Mentor", "route": "/mentors"},
        ]
    elif any(k in msg for k in ["supplier", "raw material", "buy", "wholesale", "customer", "sell", "buyer"]):
        reply = (
            "Finding trustworthy raw materials and steady local buyers keeps your cash moving every week.\n\n"
            "• Compare at least 2–3 suppliers on Minimum Order Quantity (MOQ) and transport cost, not just per-kg price.\n"
            "• Pool orders with 2–3 women in your neighborhood to unlock wholesale rates.\n"
            "• For customers, start with guaranteed local anchors: school canteens, kirana shops, hostels, and festival stalls.\n\n"
            "Next step: Explore our sample Supplier Discovery and Customer Connect boards."
        )
        actions = [
            {"label": "Explore Suppliers", "route": "/suppliers"},
            {"label": "Customer Connect", "route": "/customers"},
        ]
    else:
        skill_note = f" based on your interest in {skill}" if skill else ""
        reply = (
            f"Namaste! I am Sahaya, your business guide{skill_note}. You can start small and grow step by step without heavy debt.\n\n"
            "• Tell me what skill you already know (for example: stitching, cooking, crafts, farming, or digital services) and how much starting amount you have.\n"
            "• I can suggest a micro-business idea, help price your product, prepare a simple 1-page business plan, or guide you to women-friendly loans and schemes.\n\n"
            "Tip: You can tap the microphone button anytime to speak instead of typing."
        )
        actions = [
            {"label": "Explore Business Ideas", "route": "/opportunities"},
            {"label": "Create a Business Plan", "route": "/planner"},
            {"label": "Check Govt Schemes", "route": "/support"},
        ]

    if language.startswith("hi"):
        reply = (
            "नमस्ते! मैं सहाया हूँ, आपकी बिज़नेस साथी। आप कम लागत से अपना काम शुरू कर सकती हैं।\n\n"
            "• अपनी कला या कौशल बताएं (जैसे सिलाई, अचार-मसाला, हस्तशिल्प, ब्यूटी सेवा) और शुरुआती बजट साझा करें।\n"
            "• सही कीमत तय करने के लिए Smart Pricing Calculator का उपयोग करें ताकि आपकी मेहनत और मुनाफा दोनों सुरक्षित रहें।\n"
            "• बिना गारंटी लोन के लिए PM मुद्रा (शिशु) और महिला स्वयं सहायता समूह (SHG) विकल्प देखें।\n\n"
            "आप माइक बटन दबाकर हिंदी में बोल भी सकती हैं।"
        )

    return {
        "reply": reply,
        "actions": actions,
        "provider": "sahayabiz-fallback",
        "model": "offline-guidance-engine",
    }


def generate_ai_reply(
    message: str,
    language: str = "en-IN",
    previous_interaction_id: str | None = None,
    context: dict | None = None,
) -> dict:
    """Call Gemini 3.8 Flash via google-genai Interactions API when GEMINI_API_KEY is configured, else fallback."""
    api_key = Config.GEMINI_API_KEY
    if api_key:
        try:
            from google import genai

            client = genai.Client(api_key=api_key)
            enriched_input = message
            if context:
                ctx_str = ", ".join(f"{k}: {v}" for k, v in context.items() if v)
                if ctx_str:
                    enriched_input = f"[User context: {ctx_str}; preferred language: {language}]\n{message}"

            kwargs = {
                "model": Config.GEMINI_MODEL or "gemini-3.8-flash",
                "input": enriched_input,
                "system_instruction": SAHAYA_SYSTEM_INSTRUCTION,
            }
            if previous_interaction_id:
                kwargs["previous_interaction_id"] = previous_interaction_id

            interaction = client.interactions.create(**kwargs)
            text = interaction.output_text or ""
            if text.strip():
                return {
                    "reply": text.strip(),
                    "interaction_id": getattr(interaction, "id", None),
                    "actions": [
                        {"label": "Smart Pricing Calculator", "route": "/pricing"},
                        {"label": "Business Planner", "route": "/planner"},
                        {"label": "Support Navigator", "route": "/support"},
                    ],
                    "provider": "gemini-api",
                    "model": Config.GEMINI_MODEL or "gemini-3.8-flash",
                }
        except Exception as exc:
            print(f"[SahayaBiz AI] Gemini API call failed, using fallback: {exc}")

    return _build_offline_companion_reply(message, language=language, context=context)


def generate_structured_business_plan(payload: dict) -> dict:
    """Generate a tailored micro-enterprise plan using Gemini or deterministic structured logic."""
    business_name = payload.get("business_name") or "My Micro-Enterprise"
    category = payload.get("category") or "Food & Spices"
    budget = float(payload.get("startup_budget") or 5000)
    location = payload.get("location") or "Semi-urban / Rural Cluster"
    skills = payload.get("skills") or "Hands-on production and local customer service"

    api_key = Config.GEMINI_API_KEY
    if api_key:
        try:
            from google import genai

            client = genai.Client(api_key=api_key)
            prompt = (
                f"Create a concise practical micro-business plan in JSON for an Indian rural/semi-urban woman entrepreneur.\n"
                f"Business: {business_name}\nCategory: {category}\nBudget: ₹{budget}\nLocation: {location}\nSkills: {skills}\n"
                f"Return ONLY valid JSON with keys: executive_summary (string), target_customers (array of 3 strings), "
                f"equipment_checklist (array of {{item, estimated_cost}}), weekly_roadmap (array of 4 strings), "
                f"estimated_monthly_revenue (number), estimated_monthly_profit (number), breakeven_months (number), "
                f"risk_mitigation (array of 3 strings)."
            )
            interaction = client.interactions.create(
                model=Config.GEMINI_MODEL or "gemini-3.8-flash",
                input=prompt,
                system_instruction="Return strict JSON only with realistic low-budget Indian INR estimates.",
            )
            raw = interaction.output_text or ""
            match = re.search(r"\{.*\}", raw, re.DOTALL)
            if match:
                parsed = json.loads(match.group(0))
                parsed["provider"] = "gemini-api"
                return parsed
        except Exception as exc:
            print(f"[SahayaBiz AI] Structured plan fallback due to: {exc}")

    # Deterministic realistic plan calculation scaled to budget
    equip_total = round(budget * 0.45)
    raw_mat = round(budget * 0.35)
    reserve = max(300, round(budget - equip_total - raw_mat))
    monthly_rev = round(max(4500, budget * 2.2), -2)
    monthly_profit = round(monthly_rev * 0.34, -2)
    breakeven = max(1, round(budget / max(monthly_profit, 1000), 1))

    return {
        "executive_summary": (
            f"{business_name} is a low-risk {category} micro-enterprise based in {location}, "
            f"built around existing skills ({skills}) with an initial capital of ₹{int(budget):,}. "
            "It prioritizes pre-orders, zero-waste batch production, and steady local repeat buyers."
        ),
        "target_customers": [
            f"Local households and neighborhood families in {location}",
            "Nearby kirana stores, ladies' hostels, and tiffin/retail counters",
            "Weekend haats, SHG exhibitions, and WhatsApp community groups",
        ],
        "equipment_checklist": [
            {"item": f"Core {category} tools / starter kit", "estimated_cost": round(equip_total * 0.7)},
            {"item": "Clean food-grade / protective packaging & labels", "estimated_cost": round(equip_total * 0.3)},
            {"item": "Initial raw materials batch", "estimated_cost": raw_mat},
            {"item": "Emergency working capital reserve", "estimated_cost": reserve},
        ],
        "weekly_roadmap": [
            "Week 1: Finalize 2 signature offerings, source sample raw materials, and test quality with 5 trusted neighbors.",
            "Week 2: Calculate exact unit pricing in Smart Pricing Calculator and print simple labels with phone/WhatsApp number.",
            "Week 3: Pitch to 10 local households and 3 nearby kirana shops or hostels with small trial packs.",
            "Week 4: Track every rupee of income and expense, collect repeat orders, and reinvest 30% of profit into stock.",
        ],
        "estimated_monthly_revenue": monthly_rev,
        "estimated_monthly_profit": monthly_profit,
        "breakeven_months": breakeven,
        "risk_mitigation": [
            "Produce in small batches against confirmed orders to avoid spoilage or blocked cash.",
            "Keep business cash in a separate pouch or bank account from household spending.",
            "Pool raw material purchases with 2–3 fellow women entrepreneurs to lower transport costs.",
        ],
        "provider": "sahayabiz-planner-engine",
    }
