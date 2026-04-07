from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, Field
from typing import Literal


EventType = Literal[
    "hire", "departure", "promotion", "team_change", "funding",
    "acquisition", "incident", "policy_change", "announcement", "publication", "other"
]

SourceType = Literal[
    "linkedin", "twitter", "press_release", "news_article", 
    "sec_filing", "blog_post", "academic_paper", "manual", "community_tip"
]

EventCategory = Literal[
    "safety", "governance", "personnel", "funding", "product", "research", "policy", "controversy"
]


class EventBase(BaseModel):
    type: EventType
    title: str = Field(..., min_length=1, max_length=500)
    description: str | None = None
    date: str = Field(..., pattern=r"^\d{4}-\d{2}-\d{2}$")


class EventCreate(EventBase):
    org_ids: list[UUID] = []
    person_ids: list[UUID] = []
    source_url: str | None = None
    source_type: SourceType = "manual"
    significance: int = Field(default=5, ge=1, le=10)
    categories: list[EventCategory] = []
    verified: bool = False
    verified_by: str | None = None


class EventUpdate(BaseModel):
    type: EventType | None = None
    title: str | None = None
    description: str | None = None
    date: str | None = None
    org_ids: list[UUID] | None = None
    person_ids: list[UUID] | None = None
    source_url: str | None = None
    source_type: SourceType | None = None
    significance: int | None = Field(default=None, ge=1, le=10)
    categories: list[EventCategory] | None = None
    verified: bool | None = None
    verified_by: str | None = None


class OrgReference(BaseModel):
    id: UUID
    name: str
    slug: str

    class Config:
        from_attributes = True


class PersonReference(BaseModel):
    id: UUID
    name: str
    slug: str

    class Config:
        from_attributes = True


class EventResponse(EventBase):
    id: UUID
    source_url: str | None
    source_type: str
    significance: int
    categories: list[str]
    verified: bool
    verified_by: str | None
    created_at: datetime
    updated_at: datetime
    
    organizations: list[OrgReference] = []
    people: list[PersonReference] = []

    class Config:
        from_attributes = True


class TimelineEvent(BaseModel):
    id: UUID
    type: str
    title: str
    date: str
    significance: int
    orgs: list[OrgReference]
    people: list[PersonReference]
    categories: list[str]

    class Config:
        from_attributes = True
