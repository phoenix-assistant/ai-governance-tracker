from datetime import datetime
from uuid import UUID
from pydantic import BaseModel, Field
from typing import Literal


class PersonBase(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    slug: str = Field(..., min_length=1, max_length=255)
    
    linkedin_url: str | None = None
    twitter_handle: str | None = None
    website_url: str | None = None
    photo_url: str | None = None
    bio: str | None = None


class PersonCreate(PersonBase):
    current_org_id: UUID | None = None
    current_title: str | None = None
    current_start_date: str | None = None
    is_notable: bool = False
    tags: list[str] = []


class PersonUpdate(BaseModel):
    name: str | None = None
    linkedin_url: str | None = None
    twitter_handle: str | None = None
    website_url: str | None = None
    photo_url: str | None = None
    bio: str | None = None
    current_org_id: UUID | None = None
    current_title: str | None = None
    current_start_date: str | None = None
    is_notable: bool | None = None
    tags: list[str] | None = None


class EmploymentResponse(BaseModel):
    id: UUID
    person_id: UUID
    org_id: UUID
    title: str
    department: str | None
    start_date: str
    end_date: str | None
    is_current: bool
    source_url: str | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class OrgReference(BaseModel):
    id: UUID
    name: str
    slug: str

    class Config:
        from_attributes = True


class PersonResponse(PersonBase):
    id: UUID
    current_org_id: UUID | None
    current_title: str | None
    current_start_date: str | None
    is_notable: bool
    tags: list[str]
    created_at: datetime
    updated_at: datetime
    
    employment_history: list[EmploymentResponse] = []
    current_organization: OrgReference | None = None

    class Config:
        from_attributes = True
