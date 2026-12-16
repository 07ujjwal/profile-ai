
from langchain_text_splitters import RecursiveCharacterTextSplitter


def split_documents(documents):

    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200,

        separators=[
            "\nclass ",
            "\ndef ",
            "\nasync def ",
            "\n\n",
            "\n",
            " ",
            "",
        ],

        add_start_index=True,
    )

    chunks = text_splitter.split_documents(documents)

    print("\n========== CHUNKING SUMMARY ==========")

    print(
        f"Original documents: {len(documents)}"
    )

    print(
        f"Generated chunks: {len(chunks)}"
    )

    if chunks:

        print("\nSample chunk:")

        # print(
        #     chunks[0].page_content[:500]
        # )

        # print("\nSample metadata:")

        # print(
        #     chunks[0].metadata
        # )

    return chunks
