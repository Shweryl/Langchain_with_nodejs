from huggingface_hub import snapshot_download

# Download the model to the local folder
snapshot_download(
    repo_id="sentence-transformers/all-MiniLM-L6-v2",
    local_dir="./models/all-MiniLM-L6-v2"
)
