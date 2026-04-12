from typing import Generic, TypeVar

from pydantic import BaseModel

T = TypeVar("T")


class PaginatedResponse(BaseModel, Generic[T]):
    data: list[T]
    total: int
    page: int
    page_size: int
    total_pages: int


class DashboardMetrics(BaseModel):
    total_organizations: int
    total_people: int
    total_events: int
    events_last_30_days: int
    notable_departures_last_90_days: int
    total_safety_headcount: int
    avg_safety_percentage: float
