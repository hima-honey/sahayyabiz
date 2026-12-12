from .auth import auth_bp
from .opportunities import opportunities_bp
from .ai_companion import ai_bp
from .planner import planner_bp
from .pricing import pricing_bp
from .demand import demand_bp
from .suppliers import suppliers_bp
from .customers import customers_bp
from .mentors import mentors_bp
from .support import support_bp
from .dashboard import dashboard_bp

ALL_BLUEPRINTS = [
    auth_bp,
    opportunities_bp,
    ai_bp,
    planner_bp,
    pricing_bp,
    demand_bp,
    suppliers_bp,
    customers_bp,
    mentors_bp,
    support_bp,
    dashboard_bp,
]
