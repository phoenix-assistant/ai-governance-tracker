import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Integer, Boolean, DateTime, ForeignKey, Table
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import relationship

from app.database import Base


# Many-to-many relationship tables
event_organizations = Table(
    "event_organizations",
    Base.metadata,
    Column("event_id", UUID(as_uuid=True), ForeignKey("events.id"), primary_key=True),
    Column("org_id", UUID(as_uuid=True), ForeignKey("organizations.id"), primary_key=True),
)

event_people = Table(
    "event_people", 
    Base.metadata,
    Column("event_id", UUID(as_uuid=True), ForeignKey("events.id"), primary_key=True),
    Column("person_id", UUID(as_uuid=True), ForeignKey("people.id"), primary_key=True),
)


class Event(Base):
    __tablename__ = "events"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    type = Column(String(50), nullable=False, index=True)
    title = Column(String(500), nullable=False)
    description = Column(Text)
    date = Column(String(10), nullable=False, index=True)  # YYYY-MM-DD
    
    # Source
    source_url = Column(String(500))
    source_type = Column(String(50), nullable=False, default="manual")
    
    # Classification
    significance = Column(Integer, nullable=False, default=5)  # 1-10
    categories = Column(ARRAY(String), default=[])
    
    # Verification
    verified = Column(Boolean, default=False, nullable=False)
    verified_by = Column(String(255))
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    organizations = relationship("Organization", secondary=event_organizations, lazy="selectin")
    people = relationship("Person", secondary=event_people, lazy="selectin")
    alerts = relationship("Alert", back_populates="event", lazy="selectin")
