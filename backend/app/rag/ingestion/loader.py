
import logging
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.orm import selectinload
from langchain_core.documents import Document
from langchain_community.document_loaders import PyPDFLoader

from app.core.config import settings
from app.db.database import SessionLocal
from app.models import (
    Project,
    Skill,
    Experience,
    Education,
    Certification,
    Document as DocumentModel,
)
from app.rag.processing.context import format_portfolio_record


logger = logging.getLogger(__name__)


class KnowledgeBaseLoader:

    def __init__(self):
        self.knowledge_base_path = (
            Path(__file__).resolve().parents[3] / "knowledge_base"
        )

        self.github_raw_path = (
            self.knowledge_base_path / "github" / "raw"
        )

        self.allowed_code_extensions = {
            ".py", ".js", ".jsx", ".ts", ".tsx", ".html",
            ".css", ".scss", ".sql", ".java", ".c", ".cpp",
            ".h", ".go", ".rs", ".php", ".rb", ".md",
            ".json", ".yaml", ".yml", ".toml", ".xml", ".sh",
        }

        self.excluded_directories = {
            ".git", "node_modules", ".venv", "venv",
            "__pycache__", "dist", "build", ".next",
        }

        self.excluded_files = {
            ".env", ".env.local", ".env.production",
        }

    def load_profile_document(self) -> Document:
        owner_name = settings.PORTFOLIO_OWNER_NAME.strip()
        return Document(
            page_content=(
                f"Portfolio owner: {owner_name}.\n"
                f"{owner_name} is the person this portfolio represents. "
                "The portfolio documents the owner's projects, skills, "
                "professional experience, education, and certifications."
            ),
            metadata={
                "source": "profile",
                "source_type": "profile",
                "category": "profile",
                "title": owner_name,
            },
        )

    # --------------------------------------------------
    # 1. LOAD STRUCTURED DATA FROM POSTGRESQL
    # --------------------------------------------------

    def load_postgres_documents(self) -> list[Document]:

        documents = []

        model_mapping = [
            ("projects", Project),
            ("skills", Skill),
            ("experience", Experience),
            ("education", Education),
            ("certifications", Certification),
        ]

        db = SessionLocal()

        try:
            for category, model in model_mapping:
                statement = select(model)
                if category in {"projects", "experience"}:
                    statement = statement.options(
                        selectinload(model.skills)
                    )
                records = db.scalars(statement).all()

                for record in records:
                    record_data = {
                        column.name: getattr(record, column.name)
                        for column in model.__table__.columns
                    }
                    if category in {"projects", "experience"}:
                        record_data["skills"] = [
                            skill.name for skill in record.skills
                        ]
                    content = format_portfolio_record(
                        category,
                        record_data,
                    )

                    record_id = getattr(record, "id", None)
                    title_field = {
                        "projects": "title",
                        "skills": "name",
                        "experience": "role",
                        "education": "degree",
                        "certifications": "name",
                    }[category]

                    metadata = {
                        "source": "postgresql",
                        "source_type": category,
                        "category": category,
                        "title": str(record_data.get(title_field, "")),
                        "record_id": str(record_id)
                        if record_id is not None else "",
                    }

                    documents.append(
                        Document(
                            page_content=content,
                            metadata=metadata,
                        )
                    )

                logger.info(
                    "Loaded %d PostgreSQL records from %s",
                    len(records),
                    category,
                )

        except Exception:
            logger.exception("PostgreSQL knowledge-base loading failed")
            raise

        finally:
            db.close()

        return documents

    # --------------------------------------------------
    # 2. LOAD UPLOADED PDF DOCUMENTS
    # --------------------------------------------------

    def load_uploaded_pdf_documents(self) -> list[Document]:

        documents = []
        db = SessionLocal()

        try:
            # Include pending PDFs so they can be indexed
            # during the knowledge-base loading process.
            records = db.scalars(
                select(DocumentModel).where(
                    DocumentModel.status.in_(["pending", "completed"])
                )
            ).all()

            for record in records:

                pdf_path = Path(record.file_path)

                if not pdf_path.exists():
                    raise FileNotFoundError(
                        f"Uploaded PDF is missing: {record.filename}"
                    )

                try:
                    pdf_loader = PyPDFLoader(str(pdf_path))
                    pdf_documents = pdf_loader.load()

                    for document in pdf_documents:
                        document.metadata.update({
                            "source": "pdf",
                            "source_type": "uploaded_pdf",
                            "document_id": str(record.id),
                            "title": record.title,
                            "file_name": record.filename,
                            "file_path": str(pdf_path),
                            "checksum": record.checksum or "",
                        })

                    documents.extend(pdf_documents)

                    logger.info(
                        "Loaded uploaded PDF %s (%d pages)",
                        record.filename,
                        len(pdf_documents),
                    )

                except Exception as error:
                    logger.exception(
                        "Failed to load uploaded PDF %s",
                        record.filename,
                    )
                    raise RuntimeError(
                        f"Failed to load uploaded PDF: {record.filename}"
                    ) from error

        except Exception:
            logger.exception("Uploaded PDF knowledge-base loading failed")
            raise

        finally:
            db.close()

        return documents

    # --------------------------------------------------
    # 3. LOAD GITHUB SOURCE CODE
    # --------------------------------------------------

    def load_github_documents(self) -> list[Document]:

        documents = []

        if not self.github_raw_path.exists():
            logger.info("GitHub raw directory not found.")
            return documents

        for file_path in self.github_raw_path.rglob("*"):

            if not file_path.is_file():
                continue

            if any(
                part.lower() in self.excluded_directories
                for part in file_path.parts
            ):
                continue

            file_name = file_path.name.lower()
            extension = file_path.suffix.lower()

            if file_name in self.excluded_files:
                continue

            if (
                "secret" in file_name
                or "credential" in file_name
                or "private_key" in file_name
            ):
                continue

            if extension not in self.allowed_code_extensions:
                continue

            try:
                content = file_path.read_text(
                    encoding="utf-8",
                    errors="replace",
                )

                if not content.strip():
                    continue

                relative_path = file_path.relative_to(
                    self.github_raw_path
                )

                repository_name = relative_path.parts[0]

                metadata = {
                    "source": "github",
                    "source_type": "github_code",
                    "repository": repository_name,
                    "file_path": str(relative_path),
                    "file_name": file_path.name,
                    "extension": extension,
                }

                documents.append(
                    Document(
                        page_content=content,
                        metadata=metadata,
                    )
                )

                logger.debug("Loaded GitHub file %s", relative_path)

            except Exception as error:
                logger.exception("Failed to load GitHub source %s", file_path)
                raise RuntimeError(
                    f"Failed to load GitHub source: {file_path}"
                ) from error

        return documents

    # --------------------------------------------------
    # 4. UNIFIED KNOWLEDGE BASE LOADER
    # --------------------------------------------------

    def load_knowledge_base(self) -> list[Document]:

        print("\nLoading PostgreSQL portfolio data...")
        postgres_documents = self.load_postgres_documents()

        print("\nLoading uploaded PDF documents...")
        uploaded_pdf_documents = (
            self.load_uploaded_pdf_documents()
        )

        print("\nLoading GitHub source code...")
        github_documents = self.load_github_documents()

        documents = (
            [self.load_profile_document()]
            + postgres_documents
            + uploaded_pdf_documents
            + github_documents
        )

        print("\n========== LOADING SUMMARY ==========")
        print("Profile documents: 1")
        print(
            f"PostgreSQL records: {len(postgres_documents)}"
        )
        print(
            f"Uploaded PDF pages: {len(uploaded_pdf_documents)}"
        )
        print(
            f"GitHub documents: {len(github_documents)}"
        )
        print(f"Total documents: {len(documents)}")

        return documents


def load_local_github_files():
    loader = KnowledgeBaseLoader()
    return loader.load_knowledge_base()
