from app.chroma_utils import retrieve_chunks

results = retrieve_chunks(
    report_id="YOUR_REPORT_ID",
    question="What is hemoglobin?"
)

print(results)