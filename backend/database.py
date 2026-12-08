from __future__ import annotations

import json
import os
from datetime import datetime, timezone
from typing import Any, Dict, Optional

from sqlalchemy import Column, DateTime, Integer, String, Text, create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = os.getenv("DATABASE_URL", "")

if DATABASE_URL and DATABASE_URL.startswith("postgresql"):
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)
else:
    base_dir = "/tmp" if os.getenv("VERCEL") else os.path.dirname(__file__)
    db_path = os.path.join(base_dir, "resqswarm.db")
    engine = create_engine(f"sqlite:///{db_path}", connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class OperationalSnapshotORM(Base):
    __tablename__ = "operational_snapshots"

    id = Column(Integer, primary_key=True, index=True)
    scenario_id = Column(String(64), index=True, nullable=False)
    cycle = Column(Integer, default=0)
    state_json = Column(Text, nullable=False)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


class DecisionAuditORM(Base):
    __tablename__ = "decision_audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    decision_id = Column(String(64), unique=True, index=True)
    cycle = Column(Integer, default=0)
    agent = Column(String(64), nullable=False)
    decision = Column(Text, nullable=False)
    rationale = Column(Text, nullable=False)
    evidence_json = Column(Text, default="[]")
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))


def init_db() -> None:
    Base.metadata.create_all(bind=engine)


def save_snapshot(scenario_id: str, cycle: int, state: Dict[str, Any]) -> None:
    db = SessionLocal()
    try:
        existing = (
            db.query(OperationalSnapshotORM)
            .filter(OperationalSnapshotORM.scenario_id == scenario_id)
            .first()
        )
        payload = json.dumps(state, default=str)
        if existing:
            existing.cycle = cycle
            existing.state_json = payload
            existing.updated_at = datetime.now(timezone.utc)
        else:
            db.add(
                OperationalSnapshotORM(
                    scenario_id=scenario_id,
                    cycle=cycle,
                    state_json=payload,
                )
            )
        db.commit()
    finally:
        db.close()


def load_snapshot(scenario_id: str) -> Optional[Dict[str, Any]]:
    db = SessionLocal()
    try:
        row = (
            db.query(OperationalSnapshotORM)
            .filter(OperationalSnapshotORM.scenario_id == scenario_id)
            .first()
        )
        if not row:
            return None
        return json.loads(row.state_json)
    finally:
        db.close()


def persist_decision_log(
    decision_id: str, cycle: int, agent: str, decision: str, rationale: str, evidence: list[str]
) -> None:
    db = SessionLocal()
    try:
        exists = db.query(DecisionAuditORM).filter(DecisionAuditORM.decision_id == decision_id).first()
        if not exists:
            db.add(
                DecisionAuditORM(
                    decision_id=decision_id,
                    cycle=cycle,
                    agent=agent,
                    decision=decision,
                    rationale=rationale,
                    evidence_json=json.dumps(evidence),
                )
            )
            db.commit()
    finally:
        db.close()
