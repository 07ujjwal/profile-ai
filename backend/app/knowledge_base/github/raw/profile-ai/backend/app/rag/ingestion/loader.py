import json
from pathlib import Path

from langchain_core.documents import Document
from langchain_community.document_loaders import PyPDFLoader


class KnowledgeBaseLoader:

    def __init__(self):
        # backend/knowledge_base
        self.knowledge_base_path = (
            Path(__file__).resolve().parents[3] / "knowledge_base"
        )
        self.github_raw_path = self.knowledge_base_path / "github" / "raw"
        self.pdf_path = self.knowledge_base_path / "pdf"

        self.allowed_code_extensions = {
            ".py", ".js", ".jsx", ".ts", ".tsx", ".html", ".css",
            ".scss", ".sql", ".java", ".c", ".cpp", ".h", ".go",
            ".rs", ".php", ".rb", ".md", ".json", ".yaml", ".yml",
            ".toml", ".xml", ".sh",
        }

        self.excluded_directories = {
            ".git", "node_modules", ".venv", "venv", "__pycache__",
            "dist", "build", ".next",
        }

        self.excluded_files = {
            ".env", ".env.local", ".env.production",
        }

    # -----------------------------------------
    # Load Personal / Education / Experience JSON
    # -----------------------------------------
    def load_json_documents(self) -> list[Document]:
        documents = []

        for json_file in self.knowledge_base_path.rglob("*.json"):
            # JSON files belonging to downloaded GitHub repos
            if "github" in json_file.parts:
                continue
            
            # Skip ChromaDB internal files
            if "_chroma_db" in json_file.parts:
                continue
    

            try:
                with open(json_file, "r", encoding="utf-8") as file:
                    data = json.load(file)

                content = json.dumps(data, indent=2, ensure_ascii=False)
                category = json_file.parent.name

                metadata = {
                    "source": "personal_knowledge_base",
                    "category": category,
                    "file_name": json_file.name,
                    "file_path": str(
                        json_file.relative_to(self.knowledge_base_path)
                    ),
                }

                documents.append(
                    Document(page_content=content, metadata=metadata)
                )
                print(f"Loaded JSON: {json_file.name}")

            except Exception as error:
                print(f"Failed to load {json_file}: {error}")

        return documents

    # -----------------------------------------
    # Load PDF Documents
    # -----------------------------------------
    def load_pdf_documents(self) -> list[Document]:

        documents = []

        if not self.pdf_path.exists():
            print("PDF directory not found.")
            return documents

        for pdf_file in self.pdf_path.rglob("*.pdf"):

            # Skip ChromaDB storage
            if "_chroma_db" in pdf_file.parts:
                continue

            try:
                pdf_loader = PyPDFLoader(str(pdf_file))
                pdf_documents = pdf_loader.load()

                relative_path = pdf_file.relative_to(
                    self.knowledge_base_path
                )

                for document in pdf_documents:
                    document.metadata.update({
                        "source": "pdf",
                        "file_name": pdf_file.name,
                        "file_path": str(relative_path),
                    })

                documents.extend(pdf_documents)

                print(
                    f"Loaded PDF: {relative_path} "
                    f"({len(pdf_documents)} pages)"
                )

            except Exception as error:
                print(f"Failed to load PDF {pdf_file}: {error}")

        return documents

    # -----------------------------------------
    # Load GitHub Source Code
    # -----------------------------------------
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
                    "repository": repository_name,
                    "file_path": str(relative_path),
                    "file_name": file_path.name,
                    "extension": extension,
                }

                documents.append(
                    Document(page_content=content, metadata=metadata)
                )
                print(f"Loaded GitHub file: {relative_path}")

            except Exception as error:
                print(f"Failed to load {file_path}: {error}")

        return documents

    # -----------------------------------------
    # Unified Loader
    # -----------------------------------------
    def load_knowledge_base(self) -> list[Document]:
        print("\nLoading personal knowledge base...")
        json_documents = self.load_json_documents()

        print("\nLoading PDF documents...")
        pdf_documents = self.load_pdf_documents()

        print("\nLoading GitHub source code...")
        github_documents = self.load_github_documents()

        documents = json_documents + pdf_documents + github_documents

        print("\n========== LOADING SUMMARY ==========")
        print(f"JSON documents: {len(json_documents)}")
        print(f"PDF pages: {len(pdf_documents)}")
        print(f"GitHub documents: {len(github_documents)}")
        print(f"Total documents: {len(documents)}")

        return documents


# Convenience function for scripts
def load_local_github_files():
    loader = KnowledgeBaseLoader()
    return loader.load_knowledge_base()
