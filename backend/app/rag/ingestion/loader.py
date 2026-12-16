
import json
from pathlib import Path

from sqlalchemy import select
from langchain_core.documents import Document
from langchain_community.document_loaders import PyPDFLoader

from app.db.database import SessionLocal
from app.models import (
    Project,
    Skill,
    Experience,
    Education,
    Certification,
    Document as DocumentModel,
)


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

                records = db.scalars(
                    select(model)
                ).all()

                for record in records:

                    # Convert ORM columns into a dictionary.
                    record_data = {
                        column.name: getattr(record, column.name)
                        for column in model.__table__.columns
                    }

                    content = json.dumps(
                        record_data,
                        indent=2,
                        ensure_ascii=False,
                        default=str,
                    )

                    record_id = getattr(record, "id", None)

                    metadata = {
                        "source": "postgresql",
                        "source_type": category,
                        "category": category,
                        "record_id": str(record_id)
                        if record_id is not None else "",
                    }

                    documents.append(
                        Document(
                            page_content=content,
                            metadata=metadata,
                        )
                    )

                print(
                    f"Loaded {len(records)} PostgreSQL records "
                    f"from {category}"
                )

        except Exception as error:
            print(f"PostgreSQL loading failed: {error}")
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
                    print(
                        f"Uploaded PDF not found: {record.filename}"
                    )
                    continue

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

                    print(
                        f"Loaded uploaded PDF: {record.filename} "
                        f"({len(pdf_documents)} pages)"
                    )

                except Exception as error:
                    print(
                        f"Failed to load uploaded PDF "
                        f"{record.filename}: {error}"
                    )

        except Exception as error:
            print(f"Uploaded PDF loading failed: {error}")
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
            print("GitHub raw directory not found.")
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

                print(f"Loaded GitHub file: {relative_path}")

            except Exception as error:
                print(f"Failed to load {file_path}: {error}")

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
            postgres_documents
            + uploaded_pdf_documents
            + github_documents
        )

        print("\n========== LOADING SUMMARY ==========")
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
