from app.routers.alerts import router as alerts_router
from app.routers.dashboard import router as dashboard_router
from app.routers.events import router as events_router
from app.routers.organizations import router as organizations_router
from app.routers.people import router as people_router

__all__ = [
    "organizations_router",
    "people_router",
    "events_router",
    "alerts_router",
    "dashboard_router",
]
