from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field


class AlertResponse(BaseModel):
    id: UUID
    event_id: UUID
    type: str
    title: str
    body: str
    sent_at: datetime | None
    created_at: datetime

    class Config:
        from_attributes = True


class AlertSubscriptionCreate(BaseModel):
    email: EmailStr
    webhook_url: str | None = None
    org_ids: list[UUID] | None = None
    event_types: list[str] | None = None
    min_significance: int = Field(default=5, ge=1, le=10)


class AlertSubscriptionResponse(BaseModel):
    id: UUID
    email: str
    webhook_url: str | None
    org_ids: list[UUID] | None
    event_types: list[str] | None
    min_significance: int
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
