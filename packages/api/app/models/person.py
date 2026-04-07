import uuid
from datetime import datetime
from sqlalchemy import Column, String, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import relationship

from app.database import Base


class Person(Base):
    __tablename__ = "people"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String(255), nullable=False, index=True)
    slug = Column(String(255), nullable=False, unique=True, index=True)
    
    linkedin_url = Column(String(500))
    twitter_handle = Column(String(100))
    website_url = Column(String(500))
    photo_url = Column(String(500))
    bio = Column(Text)
    
    # Current position (denormalized for easy querying)
    current_org_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id"))
    current_title = Column(String(255))
    current_start_date = Column(String(10))  # YYYY-MM-DD
    
    # Classification
    is_notable = Column(Boolean, default=False, nullable=False)
    tags = Column(ARRAY(String), default=[])
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    employment_history = relationship("Employment", back_populates="person", lazy="selectin")
    current_organization = relationship("Organization", foreign_keys=[current_org_id])


class Employment(Base):
    __tablename__ = "employments"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    person_id = Column(UUID(as_uuid=True), ForeignKey("people.id"), nullable=False)
    org_id = Column(UUID(as_uuid=True), ForeignKey("organizations.id"), nullable=False)
    
    title = Column(String(255), nullable=False)
    department = Column(String(50))
    start_date = Column(String(10), nullable=False)  # YYYY-MM-DD
    end_date = Column(String(10))  # YYYY-MM-DD, null if current
    is_current = Column(Boolean, default=True, nullable=False)
    
    source_url = Column(String(500))
    
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    
    # Relationships
    person = relationship("Person", back_populates="employment_history")
    organization = relationship("Organization", back_populates="employees")
