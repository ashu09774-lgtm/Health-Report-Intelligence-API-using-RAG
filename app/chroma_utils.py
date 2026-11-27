import chromadb
from sentence_transformers import SentenceTransformer

# Create / Connect ChromaDB
client = chromadb.PersistentClient(
    path="chroma_db"
)

# Create Collection
collection = client.get_or_create_collection(
    name="health_reports"
)

# Embedding Model
model = SentenceTransformer(
    "all-MiniLM-L6-v2"
)


def store_chunks(report_id, chunks):
    """
    Store report chunks in ChromaDB
    """

    embeddings = model.encode(
        chunks
    ).tolist()

    ids = [
        f"{report_id}_{i}"
        for i in range(len(chunks))
    ]

    metadatas = [
        {
            "report_id": report_id,
            "chunk_index": i
        }
        for i in range(len(chunks))
    ]

    collection.add(
        ids=ids,
        documents=chunks,
        embeddings=embeddings,
        metadatas=metadatas
    )


def retrieve_chunks(report_id, question, k=3):
    """
    Retrieve top-k relevant chunks
    """

    query_embedding = model.encode(
        question
    ).tolist()

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=k,
        where={
            "report_id": report_id
        }
    )

    return results["documents"][0]