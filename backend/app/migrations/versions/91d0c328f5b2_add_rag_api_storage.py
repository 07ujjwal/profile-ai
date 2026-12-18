"""add PostgreSQL storage for the separate RAG API

Revision ID: 91d0c328f5b2
Revises: 5be067dad970
Create Date: 2026-12-18
"""

from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "91d0c328f5b2"
down_revision: Union[str, Sequence[str], None] = "5be067dad970"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "documents",
        sa.Column("file_data", sa.LargeBinary(), nullable=True),
    )
    op.create_table(
        "rag_indexes",
        sa.Column("id", sa.String(length=36), primary_key=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
        ),
    )
    op.create_table(
        "rag_chunks",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column(
            "index_id",
            sa.String(length=36),
            sa.ForeignKey("rag_indexes.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("metadata", sa.JSON(), nullable=False),
        sa.Column("embedding", sa.JSON(), nullable=False),
    )
    op.create_index("ix_rag_chunks_index_id", "rag_chunks", ["index_id"])
    op.create_table(
        "rag_active_index",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column(
            "index_id",
            sa.String(length=36),
            sa.ForeignKey("rag_indexes.id", ondelete="CASCADE"),
            nullable=False,
        ),
    )
    op.create_table(
        "rag_chat_messages",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("session_id", sa.String(length=100), nullable=False),
        sa.Column("role", sa.String(length=20), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
        ),
    )
    op.create_index(
        "ix_rag_chat_messages_session_created",
        "rag_chat_messages",
        ["session_id", "created_at"],
    )


def downgrade() -> None:
    op.drop_index(
        "ix_rag_chat_messages_session_created",
        table_name="rag_chat_messages",
    )
    op.drop_table("rag_chat_messages")
    op.drop_table("rag_active_index")
    op.drop_index("ix_rag_chunks_index_id", table_name="rag_chunks")
    op.drop_table("rag_chunks")
    op.drop_table("rag_indexes")
    op.drop_column("documents", "file_data")
